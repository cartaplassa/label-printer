import { NumberSetter } from '@/components/number-setter';
import { useConfigActions, usePaperSize, useSheet } from '@/store';
import { Accordion } from '@label-printer/ui-kit/accordion';
import { useTranslate } from '@/i18n/use-translate';

export function SheetGapItem() {
    const { gapX, gapY, width, height } = useSheet();
    const { unit } = usePaperSize();
    const { updateSheet } = useConfigActions();
    const t = useTranslate();

    return (
        <Accordion.ItemPreset value="sheet-gap" title={t('sizing.sheetGap')}>
            <NumberSetter
                value={gapX}
                setValue={(newGapX) => updateSheet({ gapX: newGapX })}
                max={width}
                unit={unit}
                label={t('sizing.xGap')}
            />
            <NumberSetter
                value={gapY}
                setValue={(newGapY) => updateSheet({ gapY: newGapY })}
                max={height}
                unit={unit}
                label={t('sizing.yGap')}
            />
        </Accordion.ItemPreset>
    );
}
