import type { ComponentPropsWithRef } from 'react';
import { ColorPickerPreset } from '@/components/ColorPickerPreset';
import { NumberSetter } from '@/components/NumberSetter';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    BORDER_STYLES,
    BORDER_WIDTH_MAX,
    type BorderStyle,
    type LabelConfig,
} from '@/domain/config';
import { cn } from '@/lib/cn';
import { Row } from '@/components/Row';

export interface BorderFieldsProps {
    label: LabelConfig;
    onChange: (patch: Partial<LabelConfig>) => void;
    idPrefix?: string;
}

export function BorderFields({
    label,
    onChange,
    idPrefix = 'label',
}: BorderFieldsProps) {
    return (
        <>
            <NumberSetter
                label="Border"
                unit="pt"
                value={label.borderWidth}
                setValue={(borderWidth) => onChange({ borderWidth })}
                max={BORDER_WIDTH_MAX}
                step={0.01}
            />
            <Row className="flex-wrap justify-between">
                <Row>
                    <label htmlFor={`${idPrefix}-border-color-selector`}>
                        Color
                    </label>
                    <ColorPickerPreset
                        id={`${idPrefix}-border-color-selector`}
                        withAlpha
                        value={label.borderColor}
                        onValueChange={(borderColor: string) =>
                            onChange({ borderColor })
                        }
                    />
                </Row>
                <Row className="grow max-w-50">
                    <label htmlFor={`${idPrefix}-border-style-select`}>
                        Style
                    </label>
                    <Select
                        value={label.borderStyle}
                        onValueChange={(borderStyle) =>
                            onChange({
                                borderStyle: borderStyle as BorderStyle,
                            })
                        }
                    >
                        <SelectTrigger
                            id={`${idPrefix}-border-style-select`}
                            className="w-full grow min-w-20"
                        >
                            <SelectValue
                                render={(props, state) => (
                                    <BorderStyleShowcase
                                        borderStyle={String(state.value)}
                                        {...props}
                                    />
                                )}
                            />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectGroup>
                                {BORDER_STYLES.map((borderStyle) => (
                                    <SelectItem
                                        key={borderStyle}
                                        value={borderStyle}
                                    >
                                        <BorderStyleShowcase
                                            borderStyle={borderStyle}
                                        />
                                    </SelectItem>
                                ))}
                            </SelectGroup>
                        </SelectContent>
                    </Select>
                </Row>
            </Row>
        </>
    );
}

type BorderStyleShowcaseProps = ComponentPropsWithRef<'div'> & {
    borderStyle: string;
};

const BorderStyleShowcase = ({
    borderStyle,
    className,
    ...rest
}: BorderStyleShowcaseProps) => (
    <div className={cn('p-2 w-full', className)} {...rest}>
        <div
            className="border-t-4 border-t-primary w-full"
            style={{ borderStyle }}
        />
    </div>
);
