import { useAtomSet, useAtomValue } from '@effect/atom-react';
import { Option, Predicate, Schema } from 'effect';
import { Atom } from 'effect/reactivity';
import { useMemo } from 'react';
import {
    type SheetConfig,
    PresetSchema as SheetPresetSchema,
} from '@/domain/config';
import { createMigratedStorage } from '@/lib/migrated-storage';
import { withFallback } from '@/lib/schema';

export interface Preset {
    id: string;
    name: string;
    sheet: SheetConfig;
}

export interface PresetActions {
    savePreset: (name: string, sheet: SheetConfig) => void;
    renamePreset: (id: string, name: string) => void;
    deletePreset: (id: string) => void;
    deletePresets: (ids: string[]) => void;
    importPresets: (presets: Preset[]) => void;
}

export type PresetAction =
    | {
          readonly _tag: 'savePreset';
          readonly name: string;
          readonly sheet: SheetConfig;
      }
    | {
          readonly _tag: 'renamePreset';
          readonly id: string;
          readonly name: string;
      }
    | { readonly _tag: 'deletePreset'; readonly id: string }
    | { readonly _tag: 'deletePresets'; readonly ids: string[] }
    | { readonly _tag: 'importPresets'; readonly presets: Preset[] };

const PRESETS_VERSION = 2;
const PRESETS_STORAGE_KEY = 'labelPrinterSizingPresets';
export const PRESET_NAME_MAX_LENGTH = 60;

const normalizeName = (name: string): string =>
    name.trim().slice(0, PRESET_NAME_MAX_LENGTH);

const createId = (): string =>
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const PresetSchema = Schema.Struct({
    id: Schema.NonEmptyString,
    name: Schema.String.check(
        Schema.isMinLength(1),
        Schema.isMaxLength(PRESET_NAME_MAX_LENGTH),
    ),
    sheet: SheetPresetSchema,
});

const LegacyPresetSchema = Schema.Struct({
    id: Schema.NonEmptyString,
    name: Schema.String,
    sizing: Schema.Unknown,
});

const normalizePreset = (value: unknown): Option.Option<Preset> => {
    const parsed = Schema.decodeUnknownOption(PresetSchema)(value);
    if (Option.isSome(parsed)) {
        return Option.some({
            id: parsed.value.id,
            name: normalizeName(parsed.value.name),
            sheet: parsed.value.sheet as SheetConfig,
        });
    }

    const legacy = Schema.decodeUnknownOption(LegacyPresetSchema)(value);
    if (Option.isNone(legacy)) return Option.none();

    const sheet = Schema.decodeUnknownOption(SheetPresetSchema)(
        legacy.value.sizing,
    );
    if (Option.isNone(sheet)) return Option.none();

    const name = normalizeName(legacy.value.name);
    if (!name) return Option.none();

    return Option.some({
        id: legacy.value.id,
        name,
        sheet: sheet.value as SheetConfig,
    });
};

export const PresetsSchema = Schema.Array(PresetSchema);

const PersistedPresetsSchema = withFallback(
    Schema.Struct({
        presets: withFallback(Schema.Array(Schema.Unknown), []),
    }),
    { presets: [] },
);

interface PersistedPresets {
    readonly presets: ReadonlyArray<Preset>;
}

const presetsStorage = createMigratedStorage<PersistedPresets>({
    key: PRESETS_STORAGE_KEY,
    version: PRESETS_VERSION,
    defaultValue: () => ({ presets: [] }),
    decode: (state) => {
        const parsed = Schema.decodeUnknownOption(PersistedPresetsSchema)(
            state,
        );
        if (Option.isNone(parsed)) return Option.none();
        const presets = parsed.value.presets.flatMap((preset) => {
            const normalized = normalizePreset(preset);
            return Option.isSome(normalized) ? [normalized.value] : [];
        });
        return Option.some({ presets });
    },
    migrations: {
        2: (state) => {
            if (!Predicate.isObject(state)) return Option.none();
            return Option.some(state);
        },
    },
});

const loadPresets = (): ReadonlyArray<Preset> => presetsStorage.load().presets;
const persist = (presets: ReadonlyArray<Preset>): void =>
    presetsStorage.save({ presets });

export const applyPresetAction = (
    presets: ReadonlyArray<Preset>,
    action: PresetAction,
): ReadonlyArray<Preset> => {
    switch (action._tag) {
        case 'savePreset': {
            const name = normalizeName(action.name);
            const sheet = Schema.decodeUnknownOption(SheetPresetSchema)(
                action.sheet,
            );
            if (!name || Option.isNone(sheet)) return presets;

            return [
                ...presets,
                { id: createId(), name, sheet: sheet.value as SheetConfig },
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
            const importedById = new Map<string, Preset>();
            for (const preset of action.presets) {
                const parsed = normalizePreset({
                    ...preset,
                    name: normalizeName(preset.name),
                });
                if (Option.isSome(parsed)) {
                    importedById.set(parsed.value.id, parsed.value);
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
    Atom.make<ReadonlyArray<Preset>>(loadPresets()),
);

export const presetsAtom: Atom.Writable<
    ReadonlyArray<Preset>,
    PresetAction
> = Atom.writable(
    (get) => get(stateAtom),
    (ctx, action) => {
        const presets = applyPresetAction(ctx.get(stateAtom), action);
        ctx.set(stateAtom, presets);
        persist(presets);
    },
);

export const usePresets = (): ReadonlyArray<Preset> =>
    useAtomValue(presetsAtom);

export const usePresetActions = (): PresetActions => {
    const setPresets = useAtomSet(presetsAtom);

    return useMemo(
        () => ({
            savePreset: (name, sheet) =>
                setPresets({ _tag: 'savePreset', name, sheet }),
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
