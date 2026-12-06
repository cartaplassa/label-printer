import {
    AlignCenter,
    AlignJustify,
    AlignLeft,
    AlignRight,
    WrapText,
} from 'lucide-react';
import { ColorPickerPreset } from '@/components/ColorPickerPreset';
import { ExpandableTextarea } from '@/components/ExpandableTextarea';
import { NumberSetter } from '@/components/NumberSetter';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    FONT_FALLBACK,
    FONT_FAMILIES,
    FONTS,
    type FontFamily,
    TEXT_SIZE_MAX,
    type TextConfig,
} from '@/domain/config';
import { Row } from '@/components/Row';

export interface TextFieldsProps {
    value: TextConfig;
    onChange: (patch: Partial<TextConfig>) => void;
    idPrefix?: string;
}

export function TextFields({
    value: text,
    onChange,
    idPrefix = 'text',
}: TextFieldsProps) {
    return (
        <>
            <ExpandableTextarea
                onChange={(event) => onChange({ data: event.target.value })}
                value={text.data}
                maxHeight={160}
            />
            <Row className="flex-wrap justify-between">
                <Row>
                    <label htmlFor={`${idPrefix}-font-family-select`}>
                        Font
                    </label>
                    <Select
                        value={text.fontFamily}
                        onValueChange={(fontFamily) =>
                            onChange({ fontFamily: fontFamily as FontFamily })
                        }
                    >
                        <SelectTrigger
                            id={`${idPrefix}-font-family-select`}
                            className="w-full grow"
                        >
                            <SelectValue placeholder={FONT_FALLBACK} />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                {FONT_FAMILIES.map((font) => (
                                    <SelectItem key={font} value={font}>
                                        {font}
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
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
                    <label htmlFor={`${idPrefix}-color-selector`}>
                        Text&nbsp;color
                    </label>
                    <ColorPickerPreset
                        id={`${idPrefix}-color-selector`}
                        withAlpha
                        value={text.color}
                        onValueChange={(color: string) => onChange({ color })}
                    />
                </Row>
                <Row>
                    <label htmlFor={`${idPrefix}-wrap-control`}>Wrap</label>
                    <Button
                        id={`${idPrefix}-wrap-control`}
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
