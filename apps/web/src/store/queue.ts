import { useAtomSet, useAtomValue } from '@effect/atom-react';
import { Option } from 'effect';
import { Atom } from 'effect/reactivity';
import { useMemo } from 'react';
import {
    type BarcodeConfig,
    type Config,
    createDefaultConfig,
    type ImageConfig,
    type LabelConfig,
    normalizeConfig,
    type TextConfig,
} from '@/domain/config';
import {
    clampAmount,
    createQueueItem,
    type QueueItem,
    withItemType,
} from '@/domain/queue';
import { createMigratedStorage } from '@/lib/migrated-storage';

export type QueueMode = 'regular' | 'queue';

interface QueueState {
    mode: QueueMode;
    items: QueueItem[];
}

export interface QueueActions {
    setQueueMode: (mode: QueueMode) => void;
    applyQueue: (items: ReadonlyArray<QueueItem>) => void;
    addFromConfig: (config: Config, amount: number) => void;
    removeItem: (id: string) => void;
    moveItem: (id: string, overId: string) => void;
    updateItemAmount: (id: string, amount: number) => void;
    updateItemLabel: (id: string, patch: Partial<LabelConfig>) => void;
    setItemLabelPadding: (
        id: string,
        side: keyof LabelConfig['paddings'],
        value: number,
    ) => void;
    setItemType: (id: string, type: LabelConfig['type']) => void;
    updateItemText: (id: string, patch: Partial<TextConfig>) => void;
    updateItemImage: (id: string, patch: Partial<ImageConfig>) => void;
    updateItemBarcode: (id: string, patch: Partial<BarcodeConfig>) => void;
    clear: () => void;
}

export type QueueAction =
    | { _tag: 'setQueueMode'; mode: QueueMode }
    | { _tag: 'applyQueue'; items: ReadonlyArray<QueueItem> }
    | { _tag: 'addFromConfig'; config: Config; amount: number }
    | { _tag: 'removeItem'; id: string }
    | { _tag: 'moveItem'; id: string; overId: string }
    | { _tag: 'updateItemAmount'; id: string; amount: number }
    | { _tag: 'updateItemLabel'; id: string; patch: Partial<LabelConfig> }
    | {
          _tag: 'setItemLabelPadding';
          id: string;
          side: keyof LabelConfig['paddings'];
          value: number;
      }
    | { _tag: 'setItemType'; id: string; type: LabelConfig['type'] }
    | { _tag: 'updateItemText'; id: string; patch: Partial<TextConfig> }
    | { _tag: 'updateItemImage'; id: string; patch: Partial<ImageConfig> }
    | { _tag: 'updateItemBarcode'; id: string; patch: Partial<BarcodeConfig> }
    | { _tag: 'clear' };

const defaultState = (): QueueState => ({ mode: 'regular', items: [] });

const createId = (): string =>
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function regenerateQueueItemIds(items: ReadonlyArray<QueueItem>): QueueItem[] {
    return items.map((item) => ({ ...item, id: createId() }));
}

export function normalizeQueueItem(value: unknown): QueueItem | null {
    if (!isRecord(value) || typeof value.id !== 'string') return null;

    const amount = clampAmount(
        typeof value.amount === 'number' ? value.amount : 1,
    );
    const rawLabel = isRecord(value.label) ? value.label : {};
    const rawContent = isRecord(value.content) ? value.content : {};
    const type =
        rawContent.type === 'text' ||
        rawContent.type === 'image' ||
        rawContent.type === 'barcode'
            ? rawContent.type
            : rawLabel.type === 'text' ||
                rawLabel.type === 'image' ||
                rawLabel.type === 'barcode'
              ? rawLabel.type
              : 'image';

    const base = createDefaultConfig();
    const normalized = normalizeConfig({
        ...base,
        label: { ...base.label, ...rawLabel, type },
        text:
            type === 'text' && isRecord(rawContent.text)
                ? { ...base.text, ...rawContent.text }
                : base.text,
        image:
            type === 'image' && isRecord(rawContent.image)
                ? { ...base.image, ...rawContent.image }
                : base.image,
        barcode:
            type === 'barcode' && isRecord(rawContent.barcode)
                ? { ...base.barcode, ...rawContent.barcode }
                : base.barcode,
    });

    const content =
        type === 'text'
            ? ({ type: 'text', text: normalized.text } as const)
            : type === 'image'
              ? ({ type: 'image', image: normalized.image } as const)
              : ({ type: 'barcode', barcode: normalized.barcode } as const);

    return {
        id: value.id,
        amount,
        label: { ...normalized.label, type },
        content,
    };
}

const storage = createMigratedStorage<QueueState>({
    key: 'labelPrinterQueue',
    version: 1,
    defaultValue: defaultState,
    decode: (state) => {
        if (!isRecord(state)) return Option.none();
        const mode = state.mode === 'queue' ? 'queue' : 'regular';
        const items = Array.isArray(state.items)
            ? state.items
                  .map((item) => normalizeQueueItem(item))
                  .filter((item): item is QueueItem => item !== null)
            : [];
        return Option.some({ mode, items });
    },
    migrations: {},
});

function updateItem(
    items: QueueItem[],
    id: string,
    fn: (item: QueueItem) => QueueItem,
): QueueItem[] {
    return items.map((item) => (item.id === id ? fn(item) : item));
}

export function applyQueueAction(
    state: QueueState,
    action: QueueAction,
): QueueState {
    switch (action._tag) {
        case 'setQueueMode':
            return { ...state, mode: action.mode };
        case 'applyQueue':
            return {
                ...state,
                mode: 'queue',
                items: regenerateQueueItemIds(action.items),
            };
        case 'addFromConfig':
            return {
                ...state,
                items: [
                    ...state.items,
                    createQueueItem(
                        normalizeConfig(action.config),
                        action.amount,
                    ),
                ],
            };
        case 'removeItem':
            return {
                ...state,
                items: state.items.filter((item) => item.id !== action.id),
            };
        case 'moveItem': {
            if (action.id === action.overId) return state;
            const from = state.items.findIndex((item) => item.id === action.id);
            const to = state.items.findIndex(
                (item) => item.id === action.overId,
            );
            if (from < 0 || to < 0) return state;
            const items = [...state.items];
            const [moved] = items.splice(from, 1);
            items.splice(to, 0, moved);
            return { ...state, items };
        }
        case 'updateItemAmount':
            return {
                ...state,
                items: updateItem(state.items, action.id, (item) => ({
                    ...item,
                    amount: clampAmount(action.amount),
                })),
            };
        case 'updateItemLabel':
            return {
                ...state,
                items: updateItem(state.items, action.id, (item) => {
                    const next = normalizeConfig({
                        ...createDefaultConfig(),
                        label: {
                            ...item.label,
                            ...action.patch,
                            type: item.content.type,
                        },
                        text:
                            item.content.type === 'text'
                                ? item.content.text
                                : createDefaultConfig().text,
                        image:
                            item.content.type === 'image'
                                ? item.content.image
                                : createDefaultConfig().image,
                        barcode:
                            item.content.type === 'barcode'
                                ? item.content.barcode
                                : createDefaultConfig().barcode,
                    });
                    return {
                        ...item,
                        label: { ...next.label, type: item.content.type },
                    };
                }),
            };
        case 'setItemLabelPadding':
            return {
                ...state,
                items: updateItem(state.items, action.id, (item) => {
                    const next = normalizeConfig({
                        ...createDefaultConfig(),
                        label: {
                            ...item.label,
                            paddings: {
                                ...item.label.paddings,
                                [action.side]: action.value,
                            },
                            type: item.content.type,
                        },
                        text:
                            item.content.type === 'text'
                                ? item.content.text
                                : createDefaultConfig().text,
                        image:
                            item.content.type === 'image'
                                ? item.content.image
                                : createDefaultConfig().image,
                        barcode:
                            item.content.type === 'barcode'
                                ? item.content.barcode
                                : createDefaultConfig().barcode,
                    });
                    return {
                        ...item,
                        label: { ...next.label, type: item.content.type },
                    };
                }),
            };
        case 'setItemType':
            return {
                ...state,
                items: updateItem(state.items, action.id, (item) =>
                    withItemType(item, action.type),
                ),
            };
        case 'updateItemText':
            return {
                ...state,
                items: updateItem(state.items, action.id, (item) => {
                    if (item.content.type !== 'text') return item;
                    const normalized = normalizeConfig({
                        ...createDefaultConfig(),
                        label: { ...item.label, type: 'text' },
                        text: { ...item.content.text, ...action.patch },
                    });
                    return {
                        ...item,
                        label: { ...normalized.label, type: 'text' },
                        content: { type: 'text', text: normalized.text },
                    };
                }),
            };
        case 'updateItemImage':
            return {
                ...state,
                items: updateItem(state.items, action.id, (item) => {
                    if (item.content.type !== 'image') return item;
                    const normalized = normalizeConfig({
                        ...createDefaultConfig(),
                        label: { ...item.label, type: 'image' },
                        image: { ...item.content.image, ...action.patch },
                    });
                    return {
                        ...item,
                        label: { ...normalized.label, type: 'image' },
                        content: { type: 'image', image: normalized.image },
                    };
                }),
            };
        case 'updateItemBarcode':
            return {
                ...state,
                items: updateItem(state.items, action.id, (item) => {
                    if (item.content.type !== 'barcode') return item;
                    const normalized = normalizeConfig({
                        ...createDefaultConfig(),
                        label: { ...item.label, type: 'barcode' },
                        barcode: { ...item.content.barcode, ...action.patch },
                    });
                    return {
                        ...item,
                        label: { ...normalized.label, type: 'barcode' },
                        content: {
                            type: 'barcode',
                            barcode: normalized.barcode,
                        },
                    };
                }),
            };
        case 'clear':
            return { ...state, items: [] };
    }
}

const stateAtom = Atom.keepAlive(Atom.make<QueueState>(storage.load()));

export const queueAtom: Atom.Writable<QueueState, QueueAction> = Atom.writable(
    (get) => get(stateAtom),
    (ctx, action) => {
        const next = applyQueueAction(ctx.get(stateAtom), action);
        ctx.set(stateAtom, next);
        storage.save(next);
    },
);

export const useQueueMode = (): QueueMode =>
    useAtomValue(queueAtom, (s) => s.mode);
export const useQueueItems = (): QueueItem[] =>
    useAtomValue(queueAtom, (s) => s.items);

export const useQueueActions = (): QueueActions => {
    const set = useAtomSet(queueAtom);
    return useMemo(
        () => ({
            setQueueMode: (mode) => set({ _tag: 'setQueueMode', mode }),
            applyQueue: (items) => set({ _tag: 'applyQueue', items }),
            addFromConfig: (config, amount) =>
                set({ _tag: 'addFromConfig', config, amount }),
            removeItem: (id) => set({ _tag: 'removeItem', id }),
            moveItem: (id, overId) => set({ _tag: 'moveItem', id, overId }),
            updateItemAmount: (id, amount) =>
                set({ _tag: 'updateItemAmount', id, amount }),
            updateItemLabel: (id, patch) =>
                set({ _tag: 'updateItemLabel', id, patch }),
            setItemLabelPadding: (id, side, value) =>
                set({ _tag: 'setItemLabelPadding', id, side, value }),
            setItemType: (id, type) => set({ _tag: 'setItemType', id, type }),
            updateItemText: (id, patch) =>
                set({ _tag: 'updateItemText', id, patch }),
            updateItemImage: (id, patch) =>
                set({ _tag: 'updateItemImage', id, patch }),
            updateItemBarcode: (id, patch) =>
                set({ _tag: 'updateItemBarcode', id, patch }),
            clear: () => set({ _tag: 'clear' }),
        }),
        [set],
    );
};
