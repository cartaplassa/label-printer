import { NumberSetter } from '@/components/number-setter';
import { paddingLimit } from '@/domain/config';
import { SIDES } from '@/domain/paper';
import { sideKey } from '@/i18n/keys';
import { useTranslate } from '@/i18n/use-translate';
import { useConfigActions, usePaperSize, useSheet } from '@/store';
import { Accordion } from '@label-printer/ui-kit/accordion';

export function SheetPaddingsItem() {
    const { paddings } = useSheet();
    const { width, height, unit } = usePaperSize();
    const { setSheetPadding } = useConfigActions();
    const t = useTranslate();

    return (
        <Accordion.ItemPreset
            value="sheet-paddings"
            title={t('sizing.sheetPaddings')}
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
                    label={t(sideKey(side))}
                />
            ))}
        </Accordion.ItemPreset>
    );
}
