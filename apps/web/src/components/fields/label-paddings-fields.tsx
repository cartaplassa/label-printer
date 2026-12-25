import { NumberSetter } from '@/components/number-setter';
import { paddingLimit } from '@/domain/config';
import { SIDES, type Side, type Unit } from '@/domain/paper';
import { sideKey } from '@/i18n/keys';
import { useTranslate } from '@/i18n/use-translate';

interface LabelPaddingsFieldsProps {
    paddings: { top: number; right: number; bottom: number; left: number };
    width: number;
    height: number;
    unit: Unit;
    onChangeSide: (side: Side, value: number) => void;
}

export function LabelPaddingsFields({
    paddings,
    width,
    height,
    unit,
    onChangeSide,
}: LabelPaddingsFieldsProps) {
    const t = useTranslate();

    return (
        <>
            {SIDES.map((side) => (
                <NumberSetter
                    isSubgrid
                    key={side}
                    value={paddings[side]}
                    setValue={(newValue) => onChangeSide(side, newValue)}
                    max={paddingLimit(side, width, height)}
                    unit={unit}
                    label={t(sideKey(side))}
                />
            ))}
        </>
    );
}
