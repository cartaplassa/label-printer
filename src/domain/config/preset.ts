import { Predicate, Schema, SchemaGetter } from 'effect';
import { withFallback } from '@/lib/schema';
import {
    type Config,
    createDefaultSheetConfig,
    type SheetConfig,
} from './model';
import { normalizeConfig } from './schema';
import { SheetShape } from './shapes';

export function getPreset(config: Pick<Config, 'sheet'>): SheetConfig {
    return config.sheet;
}

export function applyPreset(
    config: Config,
    sheet: SheetConfig,
): Config {
    return normalizeConfig({
        ...config,
        sheet,
    });
}

const RawPresetSchema = Schema.Unknown.pipe(
    Schema.decodeTo(
        withFallback(Schema.Record(Schema.String, Schema.Unknown), {}),
        {
            decode: SchemaGetter.transform((input: unknown) => {
                // Accept current shape (SheetConfig) or legacy { sheet: SheetConfig }.
                if (!Predicate.isObject(input)) return {};
                if (Predicate.isObject(input.sheet)) return input.sheet;
                return input;
            }),
            encode: SchemaGetter.transform((raw) => raw),
        },
    ),
);

function normalizePresetRaw(raw: unknown): SheetConfig {
    const source = Predicate.isObject(raw) ? raw : {};
    return getPreset(
        normalizeConfig({
            sheet: { ...createDefaultSheetConfig(), ...source },
        }),
    );
}

export const PresetSchema = RawPresetSchema.pipe(
    Schema.decodeTo(SheetShape, {
        decode: SchemaGetter.transform(normalizePresetRaw),
        encode: SchemaGetter.transform((sheet) => sheet),
    }),
);

export type Preset = SheetConfig;
