import { ClipboardPaste, Pencil, PencilOff, Upload } from 'lucide-react';
import { type ChangeEvent, useId, useMemo, useRef, useState } from 'react';
import { ColorPicker } from '@label-printer/ui-kit/color-picker';
import { Textarea } from '@label-printer/ui-kit/textarea';
import { NumberSetter } from '@/components/number-setter';
import { Row } from '@label-printer/ui-kit/row';
import { Button } from '@label-printer/ui-kit/button';
import { Input } from '@label-printer/ui-kit/input';
import { Select } from '@label-printer/ui-kit/select';
import {
    BARCODE_TYPES,
    generateBarcodeDataUrl,
    isBarcodeType,
} from '@/domain/barcode';
import {
    detectFormatFromFileName,
    isBarcodeSerialFormat,
    parseSerialInput,
} from '@/domain/barcode-serial';
import {
    BARCODE_HEIGHT_MAX,
    BARCODE_MODES,
    BARCODE_SERIAL_FORMATS,
    type BarcodeConfig,
    isBarcodeMode,
} from '@/domain/config';
import { barcodeModeKey, barcodeTypeKey, serialFormatKey } from '@/i18n/keys';
import { useTranslate } from '@/i18n/use-translate';
import { Alert } from '@label-printer/ui-kit/alert';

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
    const t = useTranslate();

    const repeatResult = useMemo(
        () => generateBarcodeDataUrl(barcode, t),
        [barcode, t],
    );
    const serialResult = useMemo(
        () => parseSerialInput(barcode.serialInput, barcode.serialFormat, t),
        [barcode.serialInput, barcode.serialFormat, t],
    );
    const serialPreviewError = useMemo(() => {
        if (barcode.mode !== 'serial' || serialResult.values.length === 0)
            return undefined;
        const firstBad = serialResult.values.find((value) =>
            Boolean(
                generateBarcodeDataUrl({ ...barcode, data: value }, t).error,
            ),
        );
        if (!firstBad) return undefined;
        return generateBarcodeDataUrl({ ...barcode, data: firstBad }, t).error;
    }, [barcode, serialResult.values, t]);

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
            setClipboardError(t('fields.clipboardErrorDescription'));
        }
    };

    return (
        <>
            <Row>
                <label htmlFor={barcodeModeSelectId}>{t('fields.mode')}</label>
                <Select.Root
                    value={barcode.mode}
                    onValueChange={(value: string | null) => {
                        if (typeof value === 'string' && isBarcodeMode(value))
                            onChange({ mode: value });
                    }}
                >
                    <Select.Trigger
                        id={barcodeModeSelectId}
                        className="w-full grow"
                    >
                        <Select.Value>
                            {t(barcodeModeKey(barcode.mode))}
                        </Select.Value>
                    </Select.Trigger>
                    <Select.Content>
                        <Select.Group>
                            {BARCODE_MODES.map((mode) => (
                                <Select.Item key={mode} value={mode}>
                                    {t(barcodeModeKey(mode))}
                                </Select.Item>
                            ))}
                        </Select.Group>
                    </Select.Content>
                </Select.Root>
            </Row>

            {barcode.mode === 'repeat' ? (
                <Textarea
                    value={barcode.data}
                    onChange={(event) => onChange({ data: event.target.value })}
                    placeholder={t('fields.barcodeValue')}
                    maxHeight={160}
                />
            ) : (
                <>
                    <Row>
                        <label htmlFor={barcodeSerialFormatSelectId}>
                            {t('fields.format')}
                        </label>
                        <Select.Root
                            value={barcode.serialFormat}
                            onValueChange={(value: string | null) => {
                                if (
                                    typeof value === 'string' &&
                                    isBarcodeSerialFormat(value)
                                )
                                    onChange({ serialFormat: value });
                            }}
                        >
                            <Select.Trigger
                                id={barcodeSerialFormatSelectId}
                                className="w-full grow"
                            >
                                <Select.Value>
                                    {t(
                                        serialFormatKey(
                                            barcode.serialFormat,
                                            'label',
                                        ),
                                    )}
                                </Select.Value>
                            </Select.Trigger>
                            <Select.Content>
                                <Select.Group>
                                    {BARCODE_SERIAL_FORMATS.map((format) => (
                                        <Select.Item
                                            value={format}
                                            key={format}
                                        >
                                            {t(
                                                serialFormatKey(
                                                    format,
                                                    'label',
                                                ),
                                            )}
                                        </Select.Item>
                                    ))}
                                </Select.Group>
                            </Select.Content>
                        </Select.Root>
                    </Row>
                    <Textarea
                        value={barcode.serialInput}
                        onChange={(event) =>
                            onChange({ serialInput: event.target.value })
                        }
                        placeholder={t(
                            serialFormatKey(
                                barcode.serialFormat,
                                'placeholder',
                            ),
                        )}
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
                                {t('fields.loadFile')}
                            </Button>
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={handlePaste}
                            >
                                <ClipboardPaste />
                                {t('fields.paste')}
                            </Button>
                        </div>
                        <p className="text-sm text-muted-foreground">
                            {serialResult.values.length > 0
                                ? t('fields.values', {
                                      count: serialResult.values.length,
                                  })
                                : t('fields.noValues')}
                        </p>
                    </Row>
                    {clipboardError ? (
                        <Alert.Root variant="error">
                            <Alert.Title>
                                {t('fields.clipboardErrorTitle')}
                            </Alert.Title>
                            <Alert.Description>
                                {clipboardError}
                            </Alert.Description>
                        </Alert.Root>
                    ) : null}
                </>
            )}

            {activeError ? (
                <Alert.Root variant="error">
                    <Alert.Title>{activeError}</Alert.Title>
                </Alert.Root>
            ) : null}
            <Row>
                <label htmlFor={barcodeTypeSelectId}>{t('fields.type')}</label>
                <Select.Root
                    value={barcode.type}
                    onValueChange={(value: string | null) => {
                        if (typeof value === 'string' && isBarcodeType(value))
                            onChange({ type: value });
                    }}
                >
                    <Select.Trigger
                        id={barcodeTypeSelectId}
                        className="w-full grow"
                    >
                        <Select.Value>
                            {t(barcodeTypeKey(barcode.type))}
                        </Select.Value>
                    </Select.Trigger>
                    <Select.Content>
                        <Select.Group>
                            {BARCODE_TYPES.map((type) => (
                                <Select.Item key={type} value={type}>
                                    {t(barcodeTypeKey(type))}
                                </Select.Item>
                            ))}
                        </Select.Group>
                    </Select.Content>
                </Select.Root>
            </Row>
            <Row className="justify-between flex-wrap">
                <Row>
                    <label htmlFor={includeTextToggleId}>
                        {t('fields.showText')}
                    </label>
                    <Button
                        id={includeTextToggleId}
                        onClick={() =>
                            onChange({ includeText: !barcode.includeText })
                        }
                        aria-label={t('fields.showText')}
                        title={t('fields.showText')}
                        aria-pressed={barcode.includeText}
                    >
                        {barcode.includeText ? <Pencil /> : <PencilOff />}
                    </Button>
                </Row>
                <Row>
                    <label htmlFor={textColorPickerId}>
                        {t('fields.textColor')}
                    </label>
                    <ColorPicker.Preset
                        id={textColorPickerId}
                        disabled={!barcode.includeText}
                        sampleColorLabel={t('fields.sampleColor')}
                        colorInputLabel={t('fields.colorAlpha')}
                        triggerLabel={t('fields.selectColor', {
                            color: barcode.textColor,
                        })}
                        value={barcode.textColor}
                        onValueChange={(textColor) => onChange({ textColor })}
                    />
                </Row>
            </Row>
            <NumberSetter
                label={t('fields.barHeight')}
                value={barcode.height}
                setValue={(height) => onChange({ height })}
                min={1}
                max={BARCODE_HEIGHT_MAX}
                step={1}
            />
            <Row>
                <label htmlFor={barsColorPickerId}>
                    {t('fields.barsColor')}
                </label>
                <ColorPicker.Preset
                    id={barsColorPickerId}
                    sampleColorLabel={t('fields.sampleColor')}
                    colorInputLabel={t('fields.colorAlpha')}
                    triggerLabel={t('fields.selectColor', {
                        color: barcode.color,
                    })}
                    value={barcode.color}
                    onValueChange={(color) => onChange({ color })}
                />
            </Row>
        </>
    );
}
