import { ClipboardPaste, Pencil, PencilOff, Upload } from 'lucide-react';
import { type ChangeEvent, useMemo, useRef, useState } from 'react';
import { ColorPickerPreset } from '@/components/ColorPickerPreset';
import { ExpandableTextarea } from '@/components/ExpandableTextarea';
import { NumberSetter } from '@/components/NumberSetter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    BARCODE_TYPES,
    BARCODES,
    generateBarcodeDataUrl,
    isBarcodeType,
} from '@/domain/barcode';
import { parseSerialInput } from '@/domain/barcodeSerial';
import {
    BARCODE_HEIGHT_MAX,
    BARCODE_MODES,
    BARCODE_SERIAL_FORMATS,
    type BarcodeMode,
    type BarcodeSerialFormat,
} from '@/domain/config';
import { useBarcode, useConfigActions } from '@/store';
import { Row } from './Row';

const isBarcodeMode = (value: unknown): value is BarcodeMode =>
    BARCODE_MODES.includes(value as BarcodeMode);

const isBarcodeSerialFormat = (value: unknown): value is BarcodeSerialFormat =>
    BARCODE_SERIAL_FORMATS.includes(value as BarcodeSerialFormat);

const SERIAL_PLACEHOLDERS: Record<BarcodeSerialFormat, string> = {
    auto: 'JSON: ["ABC-001", "ABC-002"]\nLines:\nABC-001\nABC-002\nYAML:\n- ABC-001\nCSV (header required):\nvalue\nABC-001',
    json: '["ABC-001", "ABC-002", "ABC-003"]',
    yaml: '- ABC-001\n- ABC-002\n- ABC-003',
    csv: 'value\nABC-001\nABC-002\nABC-003',
    lines: 'ABC-001\nABC-002\nABC-003',
};

const detectFormatFromFileName = (
    name: string,
): BarcodeSerialFormat | undefined => {
    const lower = name.toLowerCase();
    if (lower.endsWith('.json')) return 'json';
    if (lower.endsWith('.csv')) return 'csv';
    if (lower.endsWith('.yaml') || lower.endsWith('.yml')) return 'yaml';
    if (lower.endsWith('.txt')) return 'lines';
    return undefined;
};

export function BarcodeContent() {
    const barcode = useBarcode();
    const { updateBarcode } = useConfigActions();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [clipboardError, setClipboardError] = useState<string | null>(null);

    const repeatResult = useMemo(
        () => generateBarcodeDataUrl(barcode),
        [barcode],
    );
    const serialResult = useMemo(
        () => parseSerialInput(barcode.serialInput, barcode.serialFormat),
        [barcode.serialInput, barcode.serialFormat],
    );
    const serialPreviewError = useMemo(() => {
        if (barcode.mode !== 'serial' || serialResult.values.length === 0) {
            return undefined;
        }
        const firstBad = serialResult.values.find((value) => {
            const result = generateBarcodeDataUrl({ ...barcode, data: value });
            return Boolean(result.error);
        });
        if (!firstBad) return undefined;
        return generateBarcodeDataUrl({ ...barcode, data: firstBad }).error;
    }, [barcode, serialResult.values]);

    const activeError =
        barcode.mode === 'repeat'
            ? repeatResult.error
            : (serialResult.error ?? serialPreviewError);

    const handleSerialFileChange = async (
        event: ChangeEvent<HTMLInputElement>,
    ) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;

        const text = await file.text();
        const detected = detectFormatFromFileName(file.name);
        updateBarcode({
            serialInput: text,
            ...(detected ? { serialFormat: detected } : {}),
        });
        setClipboardError(null);
    };

    const handlePaste = async () => {
        try {
            const text = await navigator.clipboard.readText();
            updateBarcode({ serialInput: text });
            setClipboardError(null);
        } catch {
            setClipboardError(
                'Could not read clipboard. Paste into the textarea instead.',
            );
        }
    };

    return (
        <>
            <Row>
                <label htmlFor="barcode-mode-select">Mode</label>
                <Select
                    value={barcode.mode}
                    onValueChange={(value) => {
                        if (isBarcodeMode(value))
                            updateBarcode({ mode: value });
                    }}
                >
                    <SelectTrigger
                        id="barcode-mode-select"
                        className="w-full grow"
                    >
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            <SelectItem value="repeat">Repeat</SelectItem>
                            <SelectItem value="serial">Serial</SelectItem>
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </Row>

            {barcode.mode === 'repeat' ? (
                <ExpandableTextarea
                    className="max-h-40"
                    scrollable=""
                    value={barcode.data}
                    onChange={(event) =>
                        updateBarcode({ data: event.target.value })
                    }
                    placeholder="Barcode value"
                />
            ) : (
                <>
                    <Row>
                        <label htmlFor="barcode-serial-format">Format</label>
                        <Select
                            value={barcode.serialFormat}
                            onValueChange={(value) => {
                                if (isBarcodeSerialFormat(value)) {
                                    updateBarcode({ serialFormat: value });
                                }
                            }}
                        >
                            <SelectTrigger
                                id="barcode-serial-format"
                                className="w-full grow"
                            >
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectItem value="auto">Auto</SelectItem>
                                    <SelectItem value="lines">Lines</SelectItem>
                                    <SelectItem value="csv">CSV</SelectItem>
                                    <SelectItem value="json">JSON</SelectItem>
                                    <SelectItem value="yaml">YAML</SelectItem>
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </Row>

                    <ExpandableTextarea
                        className="max-h-40"
                        scrollable=""
                        value={barcode.serialInput}
                        onChange={(event) =>
                            updateBarcode({ serialInput: event.target.value })
                        }
                        placeholder={SERIAL_PLACEHOLDERS[barcode.serialFormat]}
                    />

                    <Row className="justify-between">
                        <div className="flex gap-2">
                            <Input
                                ref={fileInputRef}
                                type="file"
                                accept=".json,.csv,.txt,.yaml,.yml,text/plain,application/json,text/csv,text/yaml,application/yaml"
                                className="hidden"
                                onChange={handleSerialFileChange}
                            />
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Upload />
                                Load file
                            </Button>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={handlePaste}
                            >
                                <ClipboardPaste />
                                Paste
                            </Button>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            {serialResult.values.length > 0
                                ? `${serialResult.values.length} value${serialResult.values.length === 1 ? '' : 's'}`
                                : 'No values'}
                        </p>
                    </Row>
                    {clipboardError ? (
                        <p className="text-sm text-destructive" role="alert">
                            {clipboardError}
                        </p>
                    ) : null}
                </>
            )}

            {activeError ? (
                <p className="text-sm text-destructive" role="alert">
                    {activeError}
                </p>
            ) : null}
            <Row>
                <label htmlFor="barcode-type-select">Type</label>
                <Select
                    value={barcode.type}
                    onValueChange={(value) => {
                        if (isBarcodeType(value))
                            updateBarcode({ type: value });
                    }}
                >
                    <SelectTrigger
                        id="barcode-type-select"
                        className="w-full grow"
                    >
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectGroup>
                            {BARCODE_TYPES.map((type) => (
                                <SelectItem key={type} value={type}>
                                    {BARCODES[type].label}
                                </SelectItem>
                            ))}
                        </SelectGroup>
                    </SelectContent>
                </Select>
            </Row>
            <Row className="justify-between">
                <Row>
                    <label htmlFor="text-control">Show text</label>
                    <Button
                        id="text-control"
                        onClick={() =>
                            updateBarcode({ includeText: !barcode.includeText })
                        }
                    >
                        {barcode.includeText ? <Pencil /> : <PencilOff />}
                    </Button>
                </Row>
                <Row>
                    <label htmlFor="barcode-text-color-selector">
                        Text&nbsp;color
                    </label>
                    <ColorPickerPreset
                        id="barcode-text-color-selector"
                        disabled={!barcode.includeText}
                        value={barcode.textColor}
                        onValueChange={(textColor) =>
                            updateBarcode({ textColor })
                        }
                    />
                </Row>
            </Row>
            <NumberSetter
                label="Bar height"
                value={barcode.height}
                setValue={(height) => updateBarcode({ height })}
                min={1}
                max={BARCODE_HEIGHT_MAX}
                step={1}
            />
            <Row>
                <label htmlFor="barcode-color-selector">Bars color</label>
                <ColorPickerPreset
                    id="barcode-color-selector"
                    value={barcode.color}
                    onValueChange={(color) => updateBarcode({ color })}
                />
            </Row>
        </>
    );
}
