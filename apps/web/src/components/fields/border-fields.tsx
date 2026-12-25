import { type ComponentPropsWithRef, type ComponentProps, useId } from 'react';
import { ColorPicker } from '@label-printer/ui-kit/color-picker';
import { NumberSetter } from '@/components/number-setter';
import { Row } from '@label-printer/ui-kit/row';
import { Select } from '@label-printer/ui-kit/select';
import {
    BORDER_STYLES,
    BORDER_WIDTH_MAX,
    type BorderStyle,
    type LabelConfig,
} from '@/domain/config';
import { cn } from '@label-printer/ui-kit/lib/cn';
import { useTranslate } from '@/i18n/use-translate';

export interface BorderFieldsProps {
    label: LabelConfig;
    onChange: (patch: Partial<LabelConfig>) => void;
}

export function BorderFields({ label, onChange }: BorderFieldsProps) {
    const borderColorPickerId = useId();
    const borderStyleSelectId = useId();
    const t = useTranslate();
    return (
        <>
            <NumberSetter
                label={t('fields.border')}
                unit="pt"
                value={label.borderWidth}
                setValue={(borderWidth) => onChange({ borderWidth })}
                max={BORDER_WIDTH_MAX}
                step={0.01}
            />
            <Row className="flex-wrap justify-between">
                <Row>
                    <label htmlFor={borderColorPickerId}>
                        {t('fields.color')}
                    </label>
                    <ColorPicker.Preset
                        id={borderColorPickerId}
                        withAlpha
                        sampleColorLabel={t('fields.sampleColor')}
                        colorInputLabel={t('fields.colorAlpha')}
                        triggerLabel={t('fields.selectColor', {
                            color: label.borderColor,
                        })}
                        value={label.borderColor}
                        onValueChange={(borderColor: string) =>
                            onChange({ borderColor })
                        }
                    />
                </Row>
                <Row className="grow max-w-50">
                    <label htmlFor={borderStyleSelectId}>
                        {t('fields.style')}
                    </label>
                    <Select.Root
                        value={label.borderStyle}
                        onValueChange={(borderStyle: string | null) =>
                            onChange({
                                borderStyle: borderStyle as BorderStyle,
                            })
                        }
                    >
                        <Select.Trigger
                            id={borderStyleSelectId}
                            className="w-full grow min-w-20"
                        >
                            <Select.Value
                                render={(props, state) => (
                                    <BorderStyleShowcase
                                        borderStyle={String(state.value)}
                                        {...(props as unknown as ComponentProps<'div'>)}
                                    />
                                )}
                            />
                        </Select.Trigger>
                        <Select.Content>
                            <Select.Group>
                                {BORDER_STYLES.map((borderStyle) => (
                                    <Select.Item
                                        key={borderStyle}
                                        value={borderStyle}
                                    >
                                        <BorderStyleShowcase
                                            borderStyle={borderStyle}
                                        />
                                    </Select.Item>
                                ))}
                            </Select.Group>
                        </Select.Content>
                    </Select.Root>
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
