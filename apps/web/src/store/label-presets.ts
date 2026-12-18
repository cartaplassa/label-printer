import { useAtomSet, useAtomValue } from '@effect/atom-react';
import { Option } from 'effect';
import { Atom } from 'effect/reactivity';
import { useMemo } from 'react';
import {
    type BarcodeConfig,
    createDefaultConfig,
    type ImageConfig,
    type LabelConfig,
    normalizeConfig,
    type TextConfig,
} from '@/domain/config';
import { createMigratedStorage } from '@/lib/migrated-storage';

export interface LabelPresetContent {
    label: LabelConfig;
    image: ImageConfig;
    text: TextConfig;
    barcode: BarcodeConfig;
}

export interface LabelPreset extends LabelPresetContent {
    id: string;
    name: string;
}

export interface LabelPresetActions {
    savePreset: (name: string, content: LabelPresetContent) => void;
    renamePreset: (id: string, name: string) => void;
    deletePreset: (id: string) => void;
    deletePresets: (ids: string[]) => void;
    importPresets: (presets: ReadonlyArray<unknown>) => void;
}

export type LabelPresetAction =
    | {
          readonly _tag: 'savePreset';
          readonly name: string;
          readonly content: LabelPresetContent;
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

export const LABEL_PRESET_NAME_MAX_LENGTH = 60;
const STORAGE_KEY = 'labelPrinterLabelPresets';
const STORAGE_VERSION = 1;

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

const normalizeName = (name: string): string =>
    name.trim().slice(0, LABEL_PRESET_NAME_MAX_LENGTH);

const createId = (): string =>
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export function normalizeLabelPreset(
    value: unknown,
): Option.Option<LabelPreset> {
    if (!isRecord(value)) return Option.none();
    if (typeof value.id !== 'string' || typeof value.name !== 'string') {
        return Option.none();
    }

    const name = normalizeName(value.name);
    if (!name) return Option.none();

    try {
        const config = normalizeConfig({
            ...createDefaultConfig(),
            label: isRecord(value.label) ? value.label : {},
            image: isRecord(value.image) ? value.image : {},
            text: isRecord(value.text) ? value.text : {},
            barcode: isRecord(value.barcode) ? value.barcode : {},
        });

        return Option.some({
            id: value.id,
            name,
            label: config.label,
            image: config.image,
            text: config.text,
            barcode: config.barcode,
        });
    } catch {
        return Option.none();
    }
}

const storage = createMigratedStorage<ReadonlyArray<LabelPreset>>({
    key: STORAGE_KEY,
    version: STORAGE_VERSION,
    defaultValue: () => [],
    decode: (state) => {
        if (!Array.isArray(state)) return Option.none();
        const presets = state.flatMap((preset) => {
            const normalized = normalizeLabelPreset(preset);
            return Option.isSome(normalized) ? [normalized.value] : [];
        });
        return Option.some(presets);
    },
    migrations: {},
});

const loadPresets = (): ReadonlyArray<LabelPreset> => storage.load();
const persist = (presets: ReadonlyArray<LabelPreset>): void =>
    storage.save(presets);

export const applyLabelPresetAction = (
    presets: ReadonlyArray<LabelPreset>,
    action: LabelPresetAction,
): ReadonlyArray<LabelPreset> => {
    switch (action._tag) {
        case 'savePreset': {
            const name = normalizeName(action.name);
            if (!name) return presets;

            const content = normalizeLabelPreset({
                id: createId(),
                name,
                ...action.content,
            });
            if (Option.isNone(content)) return presets;

            return [...presets, content.value];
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
            const importedById = new Map<string, LabelPreset>();
            for (const preset of action.presets) {
                const normalized = normalizeLabelPreset(preset);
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
    Atom.make<ReadonlyArray<LabelPreset>>(loadPresets()),
);

export const labelPresetsAtom: Atom.Writable<
    ReadonlyArray<LabelPreset>,
    LabelPresetAction
> = Atom.writable(
    (get) => get(stateAtom),
    (ctx, action) => {
        const presets = applyLabelPresetAction(ctx.get(stateAtom), action);
        ctx.set(stateAtom, presets);
        persist(presets);
    },
);

export const useLabelPresets = (): ReadonlyArray<LabelPreset> =>
    useAtomValue(labelPresetsAtom);

export const useLabelPresetActions = (): LabelPresetActions => {
    const setPresets = useAtomSet(labelPresetsAtom);

    return useMemo(
        () => ({
            savePreset: (name, content) =>
                setPresets({ _tag: 'savePreset', name, content }),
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
