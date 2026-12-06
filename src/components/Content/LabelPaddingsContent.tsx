import { NumberSetter } from '@/components/NumberSetter';
import { paddingLimit } from '@/domain/config';
import { SIDES } from '@/domain/paper';
import { capitalize } from '@/lib/capitalize';
import { useConfigActions, useLabel, usePaperSize, useSheet } from '@/store';

export function LabelPaddingsContent() {
    const label = useLabel();
    const sheet = useSheet();
    const { unit } = usePaperSize();
    const { setLabelPadding } = useConfigActions();

    return (
        <>
            {SIDES.map((side) => (
                <NumberSetter
                    isSubgrid
                    key={side}
                    value={label.paddings[side]}
                    setValue={(newValue) => setLabelPadding(side, newValue)}
                    max={paddingLimit(side, sheet.width, sheet.height)}
                    unit={unit}
                    label={capitalize(side)}
                />
            ))}
        </>
    );
}
