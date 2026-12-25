import { Input } from '@label-printer/ui-kit/input';
import { cn } from '@label-printer/ui-kit/lib/cn';
import { Slider } from '@label-printer/ui-kit/slider';
import type { ComponentPropsWithoutRef } from 'react';
import { type UnitCode, unitKey } from '@/i18n/keys';
import { useTranslate } from '@/i18n/use-translate';

interface NumberSetterProps extends ComponentPropsWithoutRef<'div'> {
    value: number;
    setValue: (newValue: number) => void;
    min?: number;
    max: number;
    label: string;
    step?: number;
    disabled?: boolean;
    unit?: UnitCode;
}

export function NumberSetter({
    className,
    value,
    setValue,
    min = 0,
    max,
    label,
    step = 0.01,
    disabled,
    unit,
    ...rest
}: NumberSetterProps) {
    const t = useTranslate();

    return (
        <div className={cn('flex gap-3 items-center', className)} {...rest}>
            <div className="flex flex-col grow">
                <span className="whitespace-nowrap">
                    {label}
                    {unit ? (
                        <span className="text-muted-foreground">
                            {' '}
                            ({t(unitKey(unit))})
                        </span>
                    ) : null}
                </span>
                <Slider
                    disabled={disabled}
                    value={value}
                    onValueChange={(newValue) =>
                        setValue(
                            Array.isArray(newValue) ? newValue[0] : newValue,
                        )
                    }
                    min={min}
                    max={max}
                    step={step}
                    className="grow w-full h-1.5"
                    orientation="horizontal"
                />
            </div>
            <Input
                className="min-w-24 max-w-24"
                disabled={disabled}
                type="number"
                step={step}
                value={value}
                onChange={(event) => {
                    setValue(Number(event.target.value));
                }}
            />
        </div>
    );
}
