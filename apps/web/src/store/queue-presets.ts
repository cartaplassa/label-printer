import { useAtomSet, useAtomValue } from '@effect/atom-react';
import { Option } from 'effect';
import { Atom } from 'effect/reactivity';
import { useMemo } from 'react';
import type { QueueItem } from '@/domain/queue';
import { createMigratedStorage } from '@/lib/migrated-storage';
import { normalizeQueueItem } from './queue';

export interface QueuePreset {
    id: string;
    name: string;
    items: QueueItem[];
}

export interface QueuePresetActions {
    savePreset: (name: string, items: ReadonlyArray<QueueItem>) => void;
    renamePreset: (id: string, name: string) => void;
    deletePreset: (id: string) => void;
    deletePresets: (ids: string[]) => void;
    importPresets: (presets: ReadonlyArray<unknown>) => void;
}

export type QueuePresetAction =
    | {
          readonly _tag: 'savePreset';
          readonly name: string;
          readonly items: ReadonlyArray<QueueItem>;
      }
    | {
          readonly _tag: 'renamePreset';
          readonly id: string;
          readonly name: string;
      }
    | { readonly _tag: 'deletePreset'; readonly id: string }
    | { readonly _tag: 'deletePresets'; readonly ids: string[] }
    | {
          readonly _tag: 'importPresets';
          readonly presets: ReadonlyArray<unknown>;
      };

export const QUEUE_PRESET_NAME_MAX_LENGTH = 60;
const STORAGE_KEY = 'labelPrinterQueuePresets';
const STORAGE_VERSION = 1;

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

const normalizeName = (name: string): string =>
    name.trim().slice(0, QUEUE_PRESET_NAME_MAX_LENGTH);

const createId = (): string =>
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const regenerateItemIds = (items: ReadonlyArray<QueueItem>): QueueItem[] =>
    items.map((item) => ({ ...item, id: createId() }));

export function normalizeQueuePreset(
    value: unknown,
): Option.Option<QueuePreset> {
    if (!isRecord(value)) return Option.none();
    if (typeof value.id !== 'string' || typeof value.name !== 'string') {
        return Option.none();
    }
    if (!Array.isArray(value.items)) return Option.none();

    const name = normalizeName(value.name);
    if (!name) return Option.none();

    const items = value.items
        .map((item) => normalizeQueueItem(item))
        .filter((item): item is QueueItem => item !== null);

    return Option.some({
        id: value.id,
        name,
        items: regenerateItemIds(items),
    });
}

const storage = createMigratedStorage<ReadonlyArray<QueuePreset>>({
    key: STORAGE_KEY,
    version: STORAGE_VERSION,
    defaultValue: () => [],
    decode: (state) => {
        if (!Array.isArray(state)) return Option.none();
        const presets = state.flatMap((preset) => {
            const normalized = normalizeQueuePreset(preset);
            return Option.isSome(normalized) ? [normalized.value] : [];
        });
        return Option.some(presets);
    },
    migrations: {},
});

const loadPresets = (): ReadonlyArray<QueuePreset> => storage.load();
const persist = (presets: ReadonlyArray<QueuePreset>): void =>
    storage.save(presets);

export const applyQueuePresetAction = (
    presets: ReadonlyArray<QueuePreset>,
    action: QueuePresetAction,
): ReadonlyArray<QueuePreset> => {
    switch (action._tag) {
        case 'savePreset': {
            const name = normalizeName(action.name);
            if (!name || action.items.length === 0) return presets;

            const items = action.items
                .map((item) => normalizeQueueItem(item))
                .filter((item): item is QueueItem => item !== null);
            if (items.length === 0) return presets;

            return [
                ...presets,
                {
                    id: createId(),
                    name,
                    items: regenerateItemIds(items),
                },
            ];
        }
        case 'renamePreset': {
            const name = normalizeName(action.name);
            if (!name) return presets;

            return presets.map((preset) =>
                preset.id === action.id ? { ...preset, name } : preset,
            );
        }
        case 'deletePreset':
            return presets.filter((preset) => preset.id !== action.id);
        case 'deletePresets': {
            const idSet = new Set(action.ids);
            return presets.filter((preset) => !idSet.has(preset.id));
        }
        case 'importPresets': {
            const importedById = new Map<string, QueuePreset>();
            for (const preset of action.presets) {
                const normalized = normalizeQueuePreset(preset);
                if (Option.isSome(normalized)) {
                    importedById.set(normalized.value.id, normalized.value);
                }
            }

            const existingIds = new Set(presets.map((preset) => preset.id));
            return [
                ...presets.map(
                    (preset) => importedById.get(preset.id) ?? preset,
                ),
                ...[...importedById.values()].filter(
                    (preset) => !existingIds.has(preset.id),
                ),
            ];
        }
    }
};

const stateAtom = Atom.keepAlive(
    Atom.make<ReadonlyArray<QueuePreset>>(loadPresets()),
);

export const queuePresetsAtom: Atom.Writable<
    ReadonlyArray<QueuePreset>,
    QueuePresetAction
> = Atom.writable(
    (get) => get(stateAtom),
    (ctx, action) => {
        const presets = applyQueuePresetAction(ctx.get(stateAtom), action);
        ctx.set(stateAtom, presets);
        persist(presets);
    },
);

export const useQueuePresets = (): ReadonlyArray<QueuePreset> =>
    useAtomValue(queuePresetsAtom);

export const useQueuePresetActions = (): QueuePresetActions => {
    const setPresets = useAtomSet(queuePresetsAtom);

    return useMemo(
        () => ({
            savePreset: (name, items) =>
                setPresets({ _tag: 'savePreset', name, items }),
            renamePreset: (id, name) =>
                setPresets({ _tag: 'renamePreset', id, name }),
            deletePreset: (id) => setPresets({ _tag: 'deletePreset', id }),
            deletePresets: (ids) => setPresets({ _tag: 'deletePresets', ids }),
            importPresets: (presets) =>
                setPresets({ _tag: 'importPresets', presets }),
        }),
        [setPresets],
    );
};
