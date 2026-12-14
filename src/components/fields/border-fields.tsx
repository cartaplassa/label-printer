import { type ComponentPropsWithRef, useId } from 'react';
import { ColorPickerPreset } from '@/components/color-picker-preset';
import { NumberSetter } from '@/components/number-setter';
import { Row } from '@/components/row';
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

export interface BorderFieldsProps {
    label: LabelConfig;
    onChange: (patch: Partial<LabelConfig>) => void;
}

export function BorderFields({ label, onChange }: BorderFieldsProps) {
    const borderColorPickerId = useId();
    const borderStyleSelectId = useId();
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
                    <label htmlFor={borderColorPickerId}>Color</label>
                    <ColorPickerPreset
                        id={borderColorPickerId}
                        withAlpha
                        value={label.borderColor}
                        onValueChange={(borderColor: string) =>
                            onChange({ borderColor })
                        }
                    />
                </Row>
                <Row className="grow max-w-50">
                    <label htmlFor={borderStyleSelectId}>Style</label>
                    <Select
                        value={label.borderStyle}
                        onValueChange={(borderStyle) =>
                            onChange({
                                borderStyle: borderStyle as BorderStyle,
                            })
                        }
                    >
                        <SelectTrigger
                            id={borderStyleSelectId}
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
