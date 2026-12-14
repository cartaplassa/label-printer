import { NumberSetter } from '@/components/number-setter';
import { paddingLimit } from '@/domain/config';
import { SIDES, type Side } from '@/domain/paper';
import { capitalize } from '@/lib/capitalize';

interface LabelPaddingsFieldsProps {
    paddings: { top: number; right: number; bottom: number; left: number };
    width: number;
    height: number;
    unit: string;
    onChangeSide: (side: Side, value: number) => void;
}

export function LabelPaddingsFields({
    paddings,
    width,
    height,
    unit,
    onChangeSide,
}: LabelPaddingsFieldsProps) {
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
                    label={capitalize(side)}
                />
            ))}
        </>
    );
}
