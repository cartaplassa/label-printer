import { cn } from 'cn';
import {
    ChevronsDownUp,
    ChevronsUpDown,
    GripVertical,
    Trash2,
} from 'lucide-react';
import { type ComponentPropsWithRef, useId, useRef, useState } from 'react';
import { BarcodeFields } from '@/components/Fields/BarcodeFields';
import { BorderFields } from '@/components/Fields/BorderFields';
import { ImageFields } from '@/components/Fields/ImageFields';
import { LabelPaddingsFields } from '@/components/Fields/LabelPaddingsFields';
import { TextFields } from '@/components/Fields/TextFields';
import { LabelCell, type LabelCellProps } from '@/components/LabelCell';
import { Button } from '@/components/ui/button';
import { Field, FieldContent } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { getQueueItemPreviewContent } from '@/domain/queue';
import { capitalize } from '@/lib/capitalize';
import {
    usePaperSize,
    useQueueActions,
    useQueueItems,
    useQueueMode,
    useSheet,
} from '@/store';

export function QueueTab() {
    const mode = useQueueMode();
    const items = useQueueItems();
    const { setQueueMode, clear, moveItem } = useQueueActions();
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
            <div className="flex items-center gap-2 px-2">
                <Button
                    className="cursor-pointer"
                    variant={mode === 'regular' ? 'default' : 'outline'}
                    onClick={() => setQueueMode('regular')}
                >
                    Regular
                </Button>
                <Button
                    className="cursor-pointer"
                    variant={mode === 'queue' ? 'default' : 'outline'}
                    onClick={() => setQueueMode('queue')}
                >
                    Queue
                </Button>
                {items.length > 0 ? (
                    <Button
                        variant="destructive"
                        className="ml-auto cursor-pointer"
                        onClick={clear}
                    >
                        Clear
                    </Button>
                ) : null}
            </div>

            {mode !== 'queue' ? (
                <CenteredTextBox>
                    <p>Regular mode selected</p>
                    <p className="text-xs">
                        Switch to queue mode to build a print list
                    </p>
                </CenteredTextBox>
            ) : items.length === 0 ? (
                <CenteredTextBox>
                    <p>Queue is empty</p>
                    <p className="text-xs">Add a label from Content tab</p>
                </CenteredTextBox>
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
                /* TODO: find some more elegant way to handle that */
                /* biome-ignore lint/a11y/useSemanticElements: contains button handle */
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
                        className="cursor-pointer"
                        variant="secondary"
                        size="icon"
                        onClick={() => setEditing((v) => !v)}
                        aria-label={editing ? 'Hide settings' : 'Edit settings'}
                        title={editing ? 'Hide settings' : 'Edit settings'}
                    >
                        {editing ? <ChevronsDownUp /> : <ChevronsUpDown />}
                    </Button>

                    <Button
                        className="cursor-pointer"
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
                            idPrefix={item.id}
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
                        <RadioGroup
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
                                    <Field
                                        className="flex-1"
                                        orientation="horizontal"
                                        key={labelType}
                                    >
                                        <RadioGroupItem
                                            id={`${item.id}-type-${labelType}`}
                                            value={labelType}
                                        />
                                        <FieldContent>
                                            <label
                                                htmlFor={`${item.id}-type-${labelType}`}
                                            >
                                                {capitalize(labelType)}
                                            </label>
                                        </FieldContent>
                                    </Field>
                                ),
                            )}
                        </RadioGroup>

                        {item.content.type === 'text' ? (
                            <TextFields
                                idPrefix={item.id}
                                value={item.content.text}
                                onChange={(patch) =>
                                    actions.updateItemText(item.id, patch)
                                }
                            />
                        ) : item.content.type === 'image' ? (
                            <ImageFields
                                idPrefix={item.id}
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
                                idPrefix={item.id}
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

const CenteredTextBox = ({
    className,
    children,
    ...rest
}: ComponentPropsWithRef<'div'>) => (
    <div
        className={cn(
            'flex p-2 h-full text-center flex-col items-center justify-center text-muted-foreground',
            className,
        )}
        {...rest}
    >
        {children}
    </div>
);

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
