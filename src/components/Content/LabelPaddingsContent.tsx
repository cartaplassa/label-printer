import { useConfigActions, useLabel, usePaperSize, useSheet } from '@/store';
import { LabelPaddingsFields } from '@/components/Fields/LabelPaddingsFields';

export function LabelPaddingsContent() {
    const label = useLabel();
    const sheet = useSheet();
    const { unit } = usePaperSize();
    const { setLabelPadding } = useConfigActions();

    return (
        <LabelPaddingsFields
            paddings={label.paddings}
            width={sheet.width}
            height={sheet.height}
            unit={unit}
            onChangeSide={setLabelPadding}
        />
    );
}
