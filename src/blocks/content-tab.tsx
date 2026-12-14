import { useId, useState } from 'react';
import { Column } from '@/components/column';
import { BarcodeContent } from '@/components/content/barcode-content';
import { BorderContent } from '@/components/content/border-content';
import { ImageContent } from '@/components/content/image-content';
import { LabelPaddingsContent } from '@/components/content/label-paddings-content';
import { TextContent } from '@/components/content/text-content';
import { LabelCell } from '@/components/label-cell';
import { LabelTypeRadio } from '@/components/label-type-radio';
import { Row } from '@/components/row';
import { CustomAccordionItem } from '@/components/sizing/custom-accordion-item';
import { Accordion } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { RadioGroup } from '@/components/ui/radio-group';
import { isLabelType, LABEL_TYPES } from '@/domain/config';
import { clampAmount, getQueueItemPreviewContent } from '@/domain/queue';
import {
    useBarcode,
    useConfigActions,
    useImage,
    useLabel,
    usePaperSize,
    useQueueActions,
    useQueueMode,
    useSheet,
    useText,
} from '@/store';

export function ContentTab() {
    const queueAmountInputId = useId();
    const label = useLabel();
    const sheet = useSheet();
    const image = useImage();
    const text = useText();
    const barcode = useBarcode();
    const { unit } = usePaperSize();
    const { updateLabel } = useConfigActions();
    const mode = useQueueMode();
    const { addFromConfig } = useQueueActions();
    const [amount, setAmount] = useState(1);

    const preview = getQueueItemPreviewContent({
        id: '',
        amount,
        label,
        content: { type: label.type, text, image, barcode },
    });

    return (
        <Column className="text-balance">
            {mode === 'queue' && (
                <div className="flex items-center gap-4 px-2">
                    <div className="bg-white dark:bg-[#FFFAED] shrink-0 overflow-hidden border w-40 max-w-full">
                        <LabelCell
                            label={label}
                            content={preview.content}
                            width={sheet.width}
                            height={sheet.height}
                            unit={unit}
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Row className="flex-wrap">
                            <label
                                htmlFor={queueAmountInputId}
                                className="text-sm"
                            >
                                Amount
                            </label>
                            <Input
                                id={queueAmountInputId}
                                type="number"
                                min={1}
                                step={1}
                                value={amount}
                                onChange={(e) =>
                                    setAmount(
                                        clampAmount(Number(e.target.value)),
                                    )
                                }
                                className="w-28"
                            />
                            <Button
                                className="cursor-pointer w-28"
                                onClick={() => {
                                    addFromConfig(
                                        { label, sheet, image, text, barcode },
                                        amount,
                                    );
                                    setAmount(1);
                                }}
                            >
                                Add to queue
                            </Button>
                        </Row>
                        <p className="text-xs text-muted-foreground pt-1">
                            {preview.hint}
                        </p>
                    </div>
                </div>
            )}

            <Accordion
                className="w-full"
                defaultValue={['cell', 'options']}
                multiple
            >
                <CustomAccordionItem value="cell" title="Cell" isGrid>
                    <Column className="col-span-3">
                        <BorderContent />
                    </Column>
                    <LabelPaddingsContent />
                    <RadioGroup
                        onValueChange={(value) => {
                            if (isLabelType(value))
                                updateLabel({ type: value });
                        }}
                        value={label.type}
                        className="flex items-center gap-2 col-span-3 p-2"
                    >
                        {LABEL_TYPES.map((labelType) => (
                            <LabelTypeRadio
                                key={labelType}
                                labelType={labelType}
                                className="flex-1"
                            />
                        ))}
                    </RadioGroup>
                </CustomAccordionItem>
                <CustomAccordionItem value="options" title="Options">
                    <Column className="px-1">
                        {(() => {
                            switch (label.type) {
                                case 'image':
                                    return <ImageContent />;
                                case 'barcode':
                                    return <BarcodeContent />;
                                case 'text':
                                    return <TextContent />;
                                default:
                                    return <p>{'Wrong content type chosen'}</p>;
                            }
                        })()}
                    </Column>
                </CustomAccordionItem>
            </Accordion>
        </Column>
    );
}
