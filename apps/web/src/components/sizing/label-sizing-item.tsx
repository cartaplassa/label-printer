import { NumberSetter } from '@/components/number-setter';
import { useConfigActions, usePaperSize, useSheet } from '@/store';
import { Accordion } from '@label-printer/ui-kit/accordion';
import { useTranslate } from '@/i18n/use-translate';

export function LabelSizeItem() {
    const { width, height } = useSheet();
    const { width: paperWidth, height: paperHeight, unit } = usePaperSize();
    const { updateSheet } = useConfigActions();
    const t = useTranslate();

    return (
        <Accordion.ItemPreset
            value="label-size"
            title={t('sizing.labelSize')}
            isGrid
        >
            <NumberSetter
                isSubgrid
                value={width}
                setValue={(width) => updateSheet({ width })}
                max={paperWidth}
                unit={unit}
                label={t('sizing.width')}
            />
            <NumberSetter
                isSubgrid
                value={height}
                setValue={(height) => updateSheet({ height })}
                max={paperHeight}
                unit={unit}
                label={t('sizing.height')}
            />
        </Accordion.ItemPreset>
    );
}
