import { Accordion } from '@label-printer/ui-kit/accordion';
import { Button } from '@label-printer/ui-kit/button';
import { Column } from '@label-printer/ui-kit/column';
import { Input } from '@label-printer/ui-kit/input';
import { Radio } from '@label-printer/ui-kit/radio';
import { Row } from '@label-printer/ui-kit/row';
import { useId, useState } from 'react';
import { BarcodeContent } from '@/components/content/barcode-content';
import { BorderContent } from '@/components/content/border-content';
import { ImageContent } from '@/components/content/image-content';
import { LabelPaddingsContent } from '@/components/content/label-paddings-content';
import { TextContent } from '@/components/content/text-content';
import { LabelPresetItem } from '@/components/label/label-preset-item';
import { LabelCell } from '@/components/label-cell';
import { LabelTypeRadio } from '@/components/label-type-radio';
import { isLabelType, LABEL_TYPES } from '@/domain/config';
import { useTranslate } from '@/i18n/use-translate';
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
    const t = useTranslate();

    const preview = getQueueItemPreviewContent(
        {
            id: '',
            amount,
            label,
            content: { type: label.type, text, image, barcode },
        },
        t,
    );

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
                                {t('content.amount')}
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
                                className="w-28"
                                onClick={() => {
                                    addFromConfig(
                                        { label, sheet, image, text, barcode },
                                        amount,
                                    );
                                    setAmount(1);
                                }}
                            >
                                {t('content.addToQueue')}
                            </Button>
                        </Row>
                        <p className="text-xs text-muted-foreground pt-1">
                            {preview.hint}
                        </p>
                    </div>
                </div>
            )}

            <Accordion.Root
                className="w-full"
                defaultValue={['cell', 'options']}
                multiple
            >
                <LabelPresetItem />
                <Accordion.ItemPreset
                    value="cell"
                    title={t('content.cell')}
                    isGrid
                >
                    <Column className="col-span-3">
                        <BorderContent />
                    </Column>
                    <LabelPaddingsContent />
                    <Radio.Group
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
                    </Radio.Group>
                </Accordion.ItemPreset>
                <Accordion.ItemPreset
                    value="options"
                    title={t('content.options')}
                >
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
                                    return (
                                        <p>{t('content.wrongContentType')}</p>
                                    );
                            }
                        })()}
                    </Column>
                </Accordion.ItemPreset>
            </Accordion.Root>
        </Column>
    );
}
