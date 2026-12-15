import { LabelSizeItem } from '@/components/sizing/label-sizing-item';
import { PaperControls } from '@/components/sizing/paper-controls';
import { PresetItem } from '@/components/sizing/preset-item';
import { SheetGapItem } from '@/components/sizing/sheet-gap-item';
import { SheetPaddingsItem } from '@/components/sizing/sheet-paddings-item';
import { Accordion } from '@label-printer/ui-kit/accordion';

export function SizingTab() {
    return (
        <div className="flex w-full flex-col gap-2">
            <PaperControls />
            <Accordion.Root
                className="w-full"
                defaultValue={[
                    'saved-presets',
                    'sheet-paddings',
                    'sheet-gap',
                    'label-size',
                ]}
                multiple
            >
                <PresetItem />
                <SheetPaddingsItem />
                <SheetGapItem />
                <LabelSizeItem />
            </Accordion.Root>
        </div>
    );
}
