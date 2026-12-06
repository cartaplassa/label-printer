import { useState } from 'react';
import { BarcodeContent } from '@/components/Content/BarcodeContent';
import { BorderContent } from '@/components/Content/BorderContent';
import { Column } from '@/components/Column';
import { ImageContent } from '@/components/Content/ImageContent';
import { LabelPaddingsContent } from '@/components/Content/LabelPaddingsContent';
import { TextContent } from '@/components/Content/TextContent';
import { LabelCell } from '@/components/LabelCell';
import { CustomAccordionItem } from '@/components/Sizing/CustomAccordionItem';
import { Accordion } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Field, FieldContent } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { isLabelType, LABEL_TYPES } from '@/domain/config';
import { clampAmount, getQueueItemPreviewContent } from '@/domain/queue';
import { capitalize } from '@/lib/capitalize';
import {
    useConfigActions,
    useImage,
    useLabel,
    useBarcode,
    usePaperSize,
    useQueueActions,
    useQueueMode,
    useSheet,
    useText,
} from '@/store';
import { Row } from '@/components/Row';

export function ContentTab() {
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
                <div className="flex items-center gap-6 px-2">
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
                                htmlFor="add-to-queue-amount"
                                className="text-sm"
                            >
                                Amount
                            </label>
                            <Input
                                id="add-to-queue-amount"
                                type="number"
                                min={1}
                                step={1}
                                value={amount}
                                onChange={(e) =>
                                    setAmount(
                                        clampAmount(Number(e.target.value)),
                                    )
                                }
                                className="w-24"
                            />
                            <Button
                                className="cursor-pointer"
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
                            <Field
                                className="flex-1"
                                orientation="horizontal"
                                key={labelType}
                            >
                                <RadioGroupItem
                                    id={`label-type-${labelType}`}
                                    value={labelType}
                                />
                                <FieldContent>
                                    <label htmlFor={`label-type-${labelType}`}>
                                        {capitalize(labelType)}
                                    </label>
                                </FieldContent>
                            </Field>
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
