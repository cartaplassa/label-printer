import { ClipboardPaste, Pencil, PencilOff, Upload } from 'lucide-react';
import { type ChangeEvent, useId, useMemo, useRef, useState } from 'react';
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
    type BarcodeConfig,
    type BarcodeMode,
    type BarcodeSerialFormat,
} from '@/domain/config';
import { Row } from '@/components/Row';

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

export interface BarcodeFieldsProps {
    value: BarcodeConfig;
    onChange: (patch: Partial<BarcodeConfig>) => void;
}

export function BarcodeFields({
    value: barcode,
    onChange,
}: BarcodeFieldsProps) {
    const barsColorPickerId = useId();
    const textColorPickerId = useId();
    const includeTextToggleId = useId();
    const barcodeTypeSelectId = useId();
    const barcodeSerialFormatSelectId = useId();
    const barcodeModeSelectId = useId();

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
        if (barcode.mode !== 'serial' || serialResult.values.length === 0)
            return undefined;
        const firstBad = serialResult.values.find((value) =>
            Boolean(generateBarcodeDataUrl({ ...barcode, data: value }).error),
        );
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
        onChange({
            serialInput: text,
            ...(detected ? { serialFormat: detected } : {}),
        });
        setClipboardError(null);
    };

    const handlePaste = async () => {
        try {
            const text = await navigator.clipboard.readText();
            onChange({ serialInput: text });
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
                <label htmlFor={barcodeModeSelectId}>Mode</label>
                <Select
                    value={barcode.mode}
                    onValueChange={(value) => {
                        if (isBarcodeMode(value)) onChange({ mode: value });
                    }}
                >
                    <SelectTrigger
                        id={barcodeModeSelectId}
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
                    value={barcode.data}
                    onChange={(event) => onChange({ data: event.target.value })}
                    placeholder="Barcode value"
                    maxHeight={160}
                />
            ) : (
                <>
                    <Row>
                        <label htmlFor={barcodeSerialFormatSelectId}>
                            Format
                        </label>
                        <Select
                            value={barcode.serialFormat}
                            onValueChange={(value) => {
                                if (isBarcodeSerialFormat(value))
                                    onChange({ serialFormat: value });
                            }}
                        >
                            <SelectTrigger
                                id={barcodeSerialFormatSelectId}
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
                        value={barcode.serialInput}
                        onChange={(event) =>
                            onChange({ serialInput: event.target.value })
                        }
                        placeholder={SERIAL_PLACEHOLDERS[barcode.serialFormat]}
                        maxHeight={160}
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
                <label htmlFor={barcodeTypeSelectId}>Type</label>
                <Select
                    value={barcode.type}
                    onValueChange={(value) => {
                        if (isBarcodeType(value)) onChange({ type: value });
                    }}
                >
                    <SelectTrigger
                        id={barcodeTypeSelectId}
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
            <Row className="justify-between flex-wrap">
                <Row>
                    <label htmlFor={includeTextToggleId}>Show text</label>
                    <Button
                        id={includeTextToggleId}
                        onClick={() =>
                            onChange({ includeText: !barcode.includeText })
                        }
                    >
                        {barcode.includeText ? <Pencil /> : <PencilOff />}
                    </Button>
                </Row>
                <Row>
                    <label htmlFor={textColorPickerId}>Text&nbsp;color</label>
                    <ColorPickerPreset
                        id={textColorPickerId}
                        disabled={!barcode.includeText}
                        value={barcode.textColor}
                        onValueChange={(textColor) => onChange({ textColor })}
                    />
                </Row>
            </Row>
            <NumberSetter
                label="Bar height"
                value={barcode.height}
                setValue={(height) => onChange({ height })}
                min={1}
                max={BARCODE_HEIGHT_MAX}
                step={1}
            />
            <Row>
                <label htmlFor={barsColorPickerId}>Bars color</label>
                <ColorPickerPreset
                    id={barsColorPickerId}
                    value={barcode.color}
                    onValueChange={(color) => onChange({ color })}
                />
            </Row>
        </>
    );
}
