import { NumberSetter } from '@/components/number-setter';
import { useConfigActions, usePaperSize, useSheet } from '@/store';
import { Accordion } from '@label-printer/ui-kit/accordion';

export function LabelSizeItem() {
    const { width, height } = useSheet();
    const { width: paperWidth, height: paperHeight, unit } = usePaperSize();
    const { updateSheet } = useConfigActions();

    return (
        <Accordion.ItemPreset value="label-size" title="Label size" isGrid>
            <NumberSetter
                isSubgrid
                value={width}
                setValue={(width) => updateSheet({ width })}
                max={paperWidth}
                unit={unit}
                label="Width"
            />
            <NumberSetter
                isSubgrid
                value={height}
                setValue={(height) => updateSheet({ height })}
                max={paperHeight}
                unit={unit}
                label="Height"
            />
        </Accordion.ItemPreset>
    );
}
