import {
    AlignCenter,
    AlignJustify,
    AlignLeft,
    AlignRight,
    WrapText,
} from 'lucide-react';
import { useId } from 'react';
import { ColorPicker } from '@label-printer/ui-kit/color-picker';
import { Textarea } from '@label-printer/ui-kit/textarea';
import { NumberSetter } from '@/components/number-setter';
import { Row } from '@label-printer/ui-kit/row';
import { Button } from '@label-printer/ui-kit/button';
import { Select } from '@label-printer/ui-kit/select';
import { useTranslate } from '@/i18n/use-translate';
import {
    FONT_FALLBACK,
    FONT_FAMILIES,
    FONTS,
    type FontFamily,
    TEXT_SIZE_MAX,
    type TextConfig,
} from '@/domain/config';

export interface TextFieldsProps {
    value: TextConfig;
    onChange: (patch: Partial<TextConfig>) => void;
}

export function TextFields({ value: text, onChange }: TextFieldsProps) {
    const fontFamilySelectId = useId();
    const colorSelectorId = useId();
    const wrapToggleId = useId();
    const t = useTranslate();

    return (
        <>
            <Textarea
                onChange={(event) => onChange({ data: event.target.value })}
                value={text.data}
                maxHeight={160}
            />
            <Row className="flex-wrap justify-between">
                <Row>
                    <label htmlFor={fontFamilySelectId}>
                        {t('fields.font')}
                    </label>
                    <Select.Root
                        value={text.fontFamily}
                        onValueChange={(fontFamily: string | null) =>
                            onChange({ fontFamily: fontFamily as FontFamily })
                        }
                    >
                        <Select.Trigger
                            id={fontFamilySelectId}
                            className="w-full grow"
                        >
                            <Select.Value placeholder={FONT_FALLBACK} />
                        </Select.Trigger>
                        <Select.Content>
                            <Select.Group>
                                {FONT_FAMILIES.map((font) => (
                                    <Select.Item key={font} value={font}>
                                        {font}
                                    </Select.Item>
                                ))}
                            </Select.Group>
                        </Select.Content>
                    </Select.Root>
                </Row>
                <Row>
                    <Button
                        variant={text.align === 'left' ? 'default' : 'outline'}
                        onClick={() => onChange({ align: 'left' })}
                        aria-label={t('fields.alignLeft')}
                        title={t('fields.alignLeft')}
                        aria-pressed={text.align === 'left'}
                    >
                        <AlignLeft />
                    </Button>
                    <Button
                        variant={
                            text.align === 'center' ? 'default' : 'outline'
                        }
                        onClick={() => onChange({ align: 'center' })}
                        aria-label={t('fields.alignCenter')}
                        title={t('fields.alignCenter')}
                        aria-pressed={text.align === 'center'}
                    >
                        <AlignCenter />
                    </Button>
                    <Button
                        variant={text.align === 'right' ? 'default' : 'outline'}
                        onClick={() => onChange({ align: 'right' })}
                        aria-label={t('fields.alignRight')}
                        title={t('fields.alignRight')}
                        aria-pressed={text.align === 'right'}
                    >
                        <AlignRight />
                    </Button>
                </Row>
            </Row>
            <Row className="justify-between flex-wrap">
                <Row>
                    <label htmlFor={colorSelectorId}>
                        {t('fields.textColor')}
                    </label>
                    <ColorPicker.Preset
                        id={colorSelectorId}
                        withAlpha
                        sampleColorLabel={t('fields.sampleColor')}
                        colorInputLabel={t('fields.colorAlpha')}
                        triggerLabel={t('fields.selectColor', {
                            color: text.color,
                        })}
                        value={text.color}
                        onValueChange={(color: string) => onChange({ color })}
                    />
                </Row>
                <Row>
                    <label htmlFor={wrapToggleId}>{t('fields.wrap')}</label>
                    <Button
                        id={wrapToggleId}
                        onClick={() => onChange({ wrap: !text.wrap })}
                        aria-label={t('fields.wrap')}
                        title={t('fields.wrap')}
                        aria-pressed={text.wrap}
                    >
                        {text.wrap ? <WrapText /> : <AlignJustify />}
                    </Button>
                </Row>
            </Row>
            <NumberSetter
                label={t('fields.fontSize')}
                unit="pt"
                value={text.size}
                setValue={(size) => onChange({ size })}
                max={TEXT_SIZE_MAX}
                step={0.5}
            />
            <NumberSetter
                value={text.fontWeight}
                setValue={(fontWeight) => onChange({ fontWeight })}
                label={t('fields.weight')}
                step={50}
                min={FONTS[text.fontFamily ?? FONT_FALLBACK].minWeight}
                max={FONTS[text.fontFamily ?? FONT_FALLBACK].maxWeight}
            />
            <NumberSetter
                value={text.lineHeight}
                setValue={(lineHeight) => onChange({ lineHeight })}
                label={t('fields.lineHeight')}
                step={0.05}
                min={0.9}
                max={2}
            />
            <NumberSetter
                value={text.letterSpacing}
                setValue={(letterSpacing) => onChange({ letterSpacing })}
                unit="em"
                label={t('fields.spacing')}
                step={0.01}
                min={-0.3}
                max={1}
            />
        </>
    );
}
