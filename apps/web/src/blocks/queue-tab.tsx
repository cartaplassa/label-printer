import { Accordion } from '@label-printer/ui-kit/accordion';
import { Alert } from '@label-printer/ui-kit/alert';
import { Button } from '@label-printer/ui-kit/button';
import { Input } from '@label-printer/ui-kit/input';
import { cn } from '@label-printer/ui-kit/lib/cn';
import { Radio } from '@label-printer/ui-kit/radio';
import {
    ChevronsDownUp,
    ChevronsUpDown,
    GripVertical,
    Trash2,
} from 'lucide-react';
import {
    type ComponentPropsWithRef,
    type MouseEventHandler,
    useId,
    useMemo,
    useRef,
    useState,
} from 'react';
import { BarcodeFields } from '@/components/fields/barcode-fields';
import { BorderFields } from '@/components/fields/border-fields';
import { ImageFields } from '@/components/fields/image-fields';
import { LabelPaddingsFields } from '@/components/fields/label-paddings-fields';
import { TextFields } from '@/components/fields/text-fields';
import { LabelCell, type LabelCellProps } from '@/components/label-cell';
import { LabelTypeRadio } from '@/components/label-type-radio';
import { QueuePresetItem } from '@/components/queue/queue-preset-item';
import { countQueueCells, getQueueItemPreviewContent } from '@/domain/queue';
import { useOnceAlert } from '@/hooks/use-once-alert';
import { estimateQueueSizeBytes } from '@/lib/estimate-size';
import {
    usePaperSize,
    useQueueActions,
    useQueueItems,
    useQueueMode,
    useSheet,
} from '@/store';

const QUEUE_SIZE_WARNING_BYTES = 1024 ** 2;
const QUEUE_CELL_WARNING_COUNT = 1000;

export function QueueTab() {
    const mode = useQueueMode();
    const items = useQueueItems();
    const itemsSizeBytes = useMemo(
        () => estimateQueueSizeBytes(items),
        [items],
    );
    const itemCellCount = useMemo(() => countQueueCells(items), [items]);
    const isQueueLarge =
        itemsSizeBytes > QUEUE_SIZE_WARNING_BYTES ||
        itemCellCount > QUEUE_CELL_WARNING_COUNT;
    const { setQueueMode, clear, moveItem } = useQueueActions();
    const queueIntroAlert = useOnceAlert('queue-intro');
    const compactQueueAlert = useOnceAlert('queue-compact');
    const [dragId, setDragId] = useState<string | null>(null);
    const [dragIndex, setDragIndex] = useState<number | null>(null);
    const setDrag: (id: string | null, index: number | null) => void = (
        id,
        index,
    ) => {
        setDragId(id);
        setDragIndex(index);
    };
    const [overId, setOverId] = useState<string | null>(null);
    const [_overIndex, setOverIndex] = useState<number | null>(null);
    const setOver: (id: string | null, index: number | null) => void = (
        id,
        index,
    ) => {
        setOverId(id);
        setOverIndex(index);
    };

    return (
        <div className="flex h-full min-h-0 flex-col gap-3">
            {queueIntroAlert.visible && (
                <div className="px-2">
                    <AlertQueueIntro onClose={queueIntroAlert.onClose} />
                </div>
            )}

            <div className="flex items-center gap-2 px-2">
                <Button
                    variant={mode === 'regular' ? 'default' : 'outline'}
                    onClick={() => setQueueMode('regular')}
                >
                    {'Regular'}
                </Button>
                <Button
                    variant={mode === 'queue' ? 'default' : 'outline'}
                    onClick={() => setQueueMode('queue')}
                >
                    {'Queue'}
                </Button>
                {items.length > 0 ? (
                    <Button
                        variant="destructive"
                        className="ml-auto"
                        onClick={clear}
                    >
                        {'Clear'}
                    </Button>
                ) : null}
            </div>

            <Accordion.Root
                className="flex min-h-0 w-full flex-1 flex-col"
                defaultValue={['saved-queues', 'queue']}
                multiple
            >
                <QueuePresetItem />
                <Accordion.ItemPreset value="queue" title="Queue">
                    {mode === 'queue' &&
                    compactQueueAlert.visible &&
                    isQueueLarge ? (
                        <div className="flex flex-col gap-2">
                            <AlertKeepQueueCompact
                                onClose={compactQueueAlert.onClose}
                            />
                        </div>
                    ) : null}

                    {mode !== 'queue' ? (
                        <Alert.Root variant="info">
                            <Alert.Title>{'Regular mode selected'}</Alert.Title>
                            <Alert.Description>
                                {'Switch to queue mode to build a print list'}
                            </Alert.Description>
                        </Alert.Root>
                    ) : items.length === 0 ? (
                        <Alert.Root variant="info">
                            <Alert.Title>{'Queue is empty'}</Alert.Title>
                            <Alert.Description>
                                {'Add a label from Content tab'}
                            </Alert.Description>
                        </Alert.Root>
                    ) : (
                        <div className="min-h-0 flex-1 overflow-y-auto">
                            <div className="flex flex-col px-2">
                                {items.map((item, index) => (
                                    <QueueItemCard
                                        key={item.id}
                                        index={index}
                                        dragId={dragId}
                                        dragIndex={dragIndex}
                                        setDrag={setDrag}
                                        overId={overId}
                                        setOver={setOver}
                                        onMove={moveItem}
                                    />
                                ))}
                            </div>
                        </div>
                    )}
                </Accordion.ItemPreset>
            </Accordion.Root>
        </div>
    );
}

function QueueItemCard({
    index,
    dragId,
    dragIndex,
    setDrag,
    overId,
    setOver,
    onMove,
}: {
    index: number;
    dragId: string | null;
    dragIndex: number | null;
    setDrag: (id: string | null, index: number | null) => void;
    overId: string | null;
    setOver: (id: string | null, index: number | null) => void;
    onMove: (id: string, overId: string) => void;
}) {
    const inputId = useId();

    const item = useQueueItems()[index];
    const sheet = useSheet();
    const { unit } = usePaperSize();
    const actions = useQueueActions();
    const [editing, setEditing] = useState(false);
    const cardRef = useRef<HTMLDivElement>(null);
    if (!item) return null;

    const preview = getQueueItemPreviewContent(item);
    const isDragging = dragId === item.id;
    const isOver = overId === item.id && dragId !== null && dragId !== item.id;

    return (
        <div className="relative flex flex-col gap-2">
            <DropMarker
                active={isOver && dragIndex !== null && dragIndex > index}
            />
            <div
                // biome-ignore lint/a11y/useSemanticElements: contains button handle
                role="button"
                tabIndex={0}
                ref={cardRef}
                className={`rounded-md border bg-card text-sm p-3 flex flex-col gap-3 transition-opacity ${
                    isDragging ? 'opacity-40' : ''
                } ${isOver ? 'ring-2 ring-primary/30' : ''}`}
                onDragOver={(e) => {
                    if (!dragId) return;
                    e.preventDefault();
                    e.dataTransfer.dropEffect = 'move';
                    if (overId !== item.id) setOver(item.id, index);
                }}
                onDragLeave={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                        if (overId === item.id) setOver(null, null);
                    }
                }}
                onDrop={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (dragId && dragId !== item.id) onMove(dragId, item.id);
                    setDrag(null, null);
                    setOver(null, null);
                }}
            >
                <div className="flex items-center gap-2">
                    <Button
                        variant="ghost"
                        type="button"
                        className="cursor-grab text-muted-foreground hover:text-foreground active:cursor-grabbing touch-none"
                        draggable
                        onDragStart={(e) => {
                            setDrag(item.id, index);
                            e.dataTransfer.effectAllowed = 'move';
                            e.dataTransfer.setData('text/plain', item.id);
                            const card = cardRef.current;
                            if (card) {
                                const rect = card.getBoundingClientRect();
                                e.dataTransfer.setDragImage(
                                    card,
                                    Math.min(e.clientX - rect.left, rect.width),
                                    Math.min(e.clientY - rect.top, rect.height),
                                );
                            }
                        }}
                        onDragEnd={() => {
                            setDrag(null, null);
                            setOver(null, null);
                        }}
                        aria-label="Drag to reorder"
                        title="Drag to reorder"
                    >
                        <GripVertical />
                    </Button>
                    <span className="text-xs text-muted-foreground">
                        #{index + 1}
                    </span>
                    <span className="text-xs rounded bg-muted px-2 py-0.5">
                        {item.label.type}
                    </span>

                    <div className="grow" />

                    <Button
                        variant="secondary"
                        size="icon"
                        onClick={() => setEditing((v) => !v)}
                        aria-label={editing ? 'Hide settings' : 'Edit settings'}
                        title={editing ? 'Hide settings' : 'Edit settings'}
                    >
                        {editing ? <ChevronsDownUp /> : <ChevronsUpDown />}
                    </Button>

                    <Button
                        variant="destructive"
                        size="icon"
                        onClick={() => actions.removeItem(item.id)}
                        aria-label="Remove"
                    >
                        <Trash2 />
                    </Button>
                </div>

                <div className="flex gap-3 items-start">
                    <LabelPreview
                        label={item.label}
                        content={preview.content}
                        width={sheet.width}
                        height={sheet.height}
                        unit={unit}
                    />
                    <div>
                        <div className="flex-wrap flex items-center gap-2">
                            <label htmlFor={inputId}>Amount</label>
                            <Input
                                className="w-18 h-8"
                                type="number"
                                id={inputId}
                                min={1}
                                step={1}
                                value={item.amount}
                                onChange={(e) =>
                                    actions.updateItemAmount(
                                        item.id,
                                        Number(e.target.value),
                                    )
                                }
                            />
                        </div>
                        <div className="text-xs text-muted-foreground pt-1">
                            {preview.hint}
                        </div>
                    </div>
                </div>

                {editing ? (
                    <div className="flex flex-col gap-2">
                        <BorderFields
                            label={item.label}
                            onChange={(patch) =>
                                actions.updateItemLabel(item.id, patch)
                            }
                        />
                        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
                            <LabelPaddingsFields
                                paddings={item.label.paddings}
                                width={sheet.width}
                                height={sheet.height}
                                unit={unit}
                                onChangeSide={(side, value) =>
                                    actions.setItemLabelPadding(
                                        item.id,
                                        side,
                                        value,
                                    )
                                }
                            />
                        </div>
                        <Radio.Group
                            onValueChange={(value) => {
                                if (
                                    value === 'text' ||
                                    value === 'image' ||
                                    value === 'barcode'
                                )
                                    actions.setItemType(item.id, value);
                            }}
                            value={item.label.type}
                            className="flex items-center gap-2 p-1"
                        >
                            {(['text', 'image', 'barcode'] as const).map(
                                (labelType) => (
                                    <LabelTypeRadio
                                        key={labelType}
                                        labelType={labelType}
                                        className="flex-1"
                                    />
                                ),
                            )}
                        </Radio.Group>

                        {item.content.type === 'text' ? (
                            <TextFields
                                value={item.content.text}
                                onChange={(patch) =>
                                    actions.updateItemText(item.id, patch)
                                }
                            />
                        ) : item.content.type === 'image' ? (
                            <ImageFields
                                onChangeData={(data) =>
                                    actions.updateItemImage(item.id, { data })
                                }
                                onClear={() =>
                                    actions.updateItemImage(item.id, {
                                        data: '',
                                    })
                                }
                            />
                        ) : (
                            <BarcodeFields
                                value={item.content.barcode}
                                onChange={(patch) =>
                                    actions.updateItemBarcode(item.id, patch)
                                }
                            />
                        )}
                    </div>
                ) : null}
            </div>
            <DropMarker
                active={isOver && dragIndex !== null && dragIndex < index}
            />
        </div>
    );
}

type DropMarkerProps = Omit<ComponentPropsWithRef<'div'>, 'children'> & {
    active?: boolean;
};

const DropMarker = ({ className, active, ...rest }: DropMarkerProps) => (
    <div
        className={cn(
            'mx-1 rounded-full',
            active && 'ring-2 bg-black dark:bg-white',
            className,
        )}
        aria-hidden="true"
        {...rest}
    />
);

function LabelPreview({ label, content, width, height, unit }: LabelCellProps) {
    return (
        <div className="bg-white dark:bg-[#FFFAED] shrink-0 overflow-hidden border w-40 max-w-full">
            <LabelCell
                label={label}
                content={content}
                width={width}
                height={height}
                unit={unit}
            />
        </div>
    );
}

const AlertQueueIntro = ({
    className,
    onClose,
    ...rest
}: Alert.RootProps & { onClose?: MouseEventHandler<HTMLButtonElement> }) => (
    <Alert.Root variant="info" className={className} {...rest}>
        <Alert.Title>{'This is queue control tab'}</Alert.Title>
        <Alert.Description>
            {
                'Content mode will fill one sheet with same labels. Queue mode will allow precise control over type and quantity of each kind of label.'
            }
        </Alert.Description>
        <Alert.CloseButton onClick={onClose} />
    </Alert.Root>
);

const AlertKeepQueueCompact = ({
    className,
    onClose,
    ...rest
}: Alert.RootProps & { onClose?: MouseEventHandler<HTMLButtonElement> }) => (
    <Alert.Root variant="warning" className={className} {...rest}>
        <Alert.Title>{'Try to keep the queue compact'}</Alert.Title>
        <Alert.Description>
            {
                'Inlining too many individual barcodes and images will slow down the app. Breaking up queue into smaller chunks is preferrable.'
            }
        </Alert.Description>
        <Alert.CloseButton onClick={onClose} />
    </Alert.Root>
);
