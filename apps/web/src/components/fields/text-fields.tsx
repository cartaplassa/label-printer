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

    return (
        <>
            <Textarea
                onChange={(event) => onChange({ data: event.target.value })}
                value={text.data}
                maxHeight={160}
            />
            <Row className="flex-wrap justify-between">
                <Row>
                    <label htmlFor={fontFamilySelectId}>Font</label>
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
                    >
                        <AlignLeft />
                    </Button>
                    <Button
                        variant={
                            text.align === 'center' ? 'default' : 'outline'
                        }
                        onClick={() => onChange({ align: 'center' })}
                    >
                        <AlignCenter />
                    </Button>
                    <Button
                        variant={text.align === 'right' ? 'default' : 'outline'}
                        onClick={() => onChange({ align: 'right' })}
                    >
                        <AlignRight />
                    </Button>
                </Row>
            </Row>
            <Row className="justify-between flex-wrap">
                <Row>
                    <label htmlFor={colorSelectorId}>Text&nbsp;color</label>
                    <ColorPicker.Preset
                        id={colorSelectorId}
                        withAlpha
                        value={text.color}
                        onValueChange={(color: string) => onChange({ color })}
                    />
                </Row>
                <Row>
                    <label htmlFor={wrapToggleId}>Wrap</label>
                    <Button
                        id={wrapToggleId}
                        onClick={() => onChange({ wrap: !text.wrap })}
                    >
                        {text.wrap ? <WrapText /> : <AlignJustify />}
                    </Button>
                </Row>
            </Row>
            <NumberSetter
                label="Font size"
                unit="pt"
                value={text.size}
                setValue={(size) => onChange({ size })}
                max={TEXT_SIZE_MAX}
                step={0.5}
            />
            <NumberSetter
                value={text.fontWeight}
                setValue={(fontWeight) => onChange({ fontWeight })}
                label="Weight"
                step={50}
                min={FONTS[text.fontFamily ?? FONT_FALLBACK].minWeight}
                max={FONTS[text.fontFamily ?? FONT_FALLBACK].maxWeight}
            />
            <NumberSetter
                value={text.lineHeight}
                setValue={(lineHeight) => onChange({ lineHeight })}
                label="Line height"
                step={0.05}
                min={0.9}
                max={2}
            />
            <NumberSetter
                value={text.letterSpacing}
                setValue={(letterSpacing) => onChange({ letterSpacing })}
                unit="em"
                label="Spacing"
                step={0.01}
                min={-0.3}
                max={1}
            />
        </>
    );
}
