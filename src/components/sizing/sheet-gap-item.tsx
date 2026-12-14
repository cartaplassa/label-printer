import { NumberSetter } from '@/components/number-setter';
import { useConfigActions, usePaperSize, useSheet } from '@/store';
import { CustomAccordionItem } from './custom-accordion-item';

export function SheetGapItem() {
    const { gapX, gapY, width, height } = useSheet();
    const { unit } = usePaperSize();
    const { updateSheet } = useConfigActions();

    return (
        <CustomAccordionItem isGrid value="sheet-gap" title="Sheet gap">
            <NumberSetter
                isSubgrid
                value={gapX}
                setValue={(newGapX) => updateSheet({ gapX: newGapX })}
                max={width}
                unit={unit}
                label="X gap"
            />
            <NumberSetter
                isSubgrid
                value={gapY}
                setValue={(newGapY) => updateSheet({ gapY: newGapY })}
                max={height}
                unit={unit}
                label="Y gap"
            />
        </CustomAccordionItem>
    );
}
