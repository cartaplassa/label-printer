import { BarcodeContent } from '@/components/Content/BarcodeContent';
import { BorderContent } from '@/components/Content/BorderContent';
import { Column } from '@/components/Content/Column';
import { ImageContent } from '@/components/Content/ImageContent';
import { LabelPaddingsContent } from '@/components/Content/LabelPaddingsContent';
import { TextContent } from '@/components/Content/TextContent';
import { CustomAccordionItem } from '@/components/Sizing/CustomAccordionItem';
import { Accordion } from '@/components/ui/accordion';
import { Field, FieldContent } from '@/components/ui/field';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { isLabelType, LABEL_TYPES } from '@/domain/config';
import { capitalize } from '@/lib/capitalize';
import { useConfigActions, useLabel } from '@/store';

export function ContentTab() {
    const label = useLabel();
    const { updateLabel } = useConfigActions();

    return (
        <Column className="text-balance">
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
