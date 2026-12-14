import { load as loadYaml } from 'js-yaml';
import {
    BARCODE_SERIAL_FORMATS,
    BARCODE_SERIAL_INPUT,
    type BarcodeConfig,
    type BarcodeSerialFormat,
} from './config';

export const isBarcodeSerialFormat = (
    value: unknown,
): value is BarcodeSerialFormat =>
    BARCODE_SERIAL_FORMATS.includes(value as BarcodeSerialFormat);

export const detectFormatFromFileName = (
    name: string,
): BarcodeSerialFormat | undefined => {
    const lower = name.toLowerCase();
    for (const format of BARCODE_SERIAL_FORMATS) {
        for (const extension of BARCODE_SERIAL_INPUT[format].extensions) {
            if (lower.endsWith(extension)) return format;
        }
    }
    return undefined;
};

export interface SerialParseResult {
    values: string[];
    error?: string;
}

const isPrimitive = (value: unknown): value is string | number | boolean =>
    typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean';

const toValue = (value: unknown, index: number): string => {
    if (!isPrimitive(value)) {
        throw new Error(
            `Item ${index + 1} must be a string, number, or boolean.`,
        );
    }
    return String(value);
};

const parseJsonValues = (input: string): string[] => {
    const parsed: unknown = JSON.parse(input);
    if (!Array.isArray(parsed)) {
        throw new Error('JSON input must be a top-level array.');
    }
    return parsed.map((value, index) => toValue(value, index));
};

const parseYamlValues = (input: string): string[] => {
    const parsed: unknown = loadYaml(input);
    if (!Array.isArray(parsed)) {
        throw new Error('YAML input must be a top-level list.');
    }
    return parsed.map((value, index) => toValue(value, index));
};

const parseCsvLine = (line: string, delimiter: string): string[] => {
    const cells: string[] = [];
    let current = '';
    let quoted = false;

    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (quoted) {
            if (char === '"' && line[i + 1] === '"') {
                current += '"';
                i++;
            } else if (char === '"') {
                quoted = false;
            } else {
                current += char;
            }
            continue;
        }

        if (char === '"') {
            quoted = true;
            continue;
        }
        if (char === delimiter) {
            cells.push(current);
            current = '';
            continue;
        }
        current += char;
    }

    cells.push(current);
    return cells;
};

const detectCsvDelimiter = (input: string): string => {
    const firstLine = input.split(/\r?\n/).find((line) => line.trim() !== '');
    if (!firstLine) return ',';
    const commas = (firstLine.match(/,/g) ?? []).length;
    const tabs = (firstLine.match(/\t/g) ?? []).length;
    return tabs > commas ? '\t' : ',';
};

const parseCsvValues = (input: string): string[] => {
    const delimiter = detectCsvDelimiter(input);
    const rows = input
        .split(/\r?\n/)
        .filter((line) => line.trim() !== '')
        .map((line) => parseCsvLine(line, delimiter));

    if (rows.length === 0) {
        throw new Error(
            'CSV input must include a header row and at least one value.',
        );
    }

    rows.forEach((row, index) => {
        const extra = row.slice(1).some((cell) => cell.trim() !== '');
        if (extra) {
            throw new Error(
                `CSV row ${index + 1} has more than one column. Use a single-column CSV.`,
            );
        }
    });

    // First row is always treated as a header.
    return rows.slice(1).map((row) => row[0] ?? '');
};

const parseLineValues = (input: string): string[] =>
    input
        .split(/\r?\n/)
        .map((line) => line.replace(/\r$/, ''))
        .filter((line) => line.trim() !== '');

const detectFormat = (input: string): Exclude<BarcodeSerialFormat, 'auto'> => {
    const trimmed = input.trim();
    if (trimmed.startsWith('[')) return 'json';
    if (trimmed.startsWith('---') || /^-\s/m.test(trimmed)) return 'yaml';
    return 'lines';
};

export function parseSerialInput(
    input: string,
    format: BarcodeSerialFormat,
): SerialParseResult {
    if (!input.trim()) {
        return { values: [], error: 'Enter serial data to encode.' };
    }

    const resolved = format === 'auto' ? detectFormat(input) : format;

    try {
        const values =
            resolved === 'json'
                ? parseJsonValues(input)
                : resolved === 'yaml'
                  ? parseYamlValues(input)
                  : resolved === 'csv'
                    ? parseCsvValues(input)
                    : parseLineValues(input);

        if (values.length === 0) {
            return { values: [], error: 'No serial values found.' };
        }

        return { values };
    } catch (error) {
        const message =
            error instanceof Error ? error.message : 'Invalid serial data.';
        return { values: [], error: message };
    }
}

export function getBarcodeValues(
    barcode: Pick<
        BarcodeConfig,
        'mode' | 'data' | 'serialInput' | 'serialFormat'
    >,
): SerialParseResult {
    if (barcode.mode === 'repeat') {
        return { values: barcode.data.trim() ? [barcode.data] : [] };
    }
    return parseSerialInput(barcode.serialInput, barcode.serialFormat);
}
