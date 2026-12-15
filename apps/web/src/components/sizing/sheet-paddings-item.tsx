import { NumberSetter } from '@/components/number-setter';
import { paddingLimit } from '@/domain/config';
import { SIDES } from '@/domain/paper';
import { capitalize } from '@/lib/capitalize';
import { useConfigActions, usePaperSize, useSheet } from '@/store';
import { Accordion } from '@label-printer/ui-kit/accordion';

export function SheetPaddingsItem() {
    const { paddings } = useSheet();
    const { width, height, unit } = usePaperSize();
    const { setSheetPadding } = useConfigActions();

    return (
        <Accordion.ItemPreset
            value="sheet-paddings"
            title="Sheet paddings"
            isGrid
        >
            {SIDES.map((side) => (
                <NumberSetter
                    isSubgrid
                    key={side}
                    value={paddings[side]}
                    setValue={(newValue) => setSheetPadding(side, newValue)}
                    max={paddingLimit(side, width, height)}
                    unit={unit}
                    label={capitalize(side)}
                />
            ))}
        </Accordion.ItemPreset>
    );
}
