import { Option, Schema } from 'effect';
import { type Config, normalizeConfig } from '@/domain/config';

const recordSchema = Schema.Record(Schema.String, Schema.Unknown);

const ConfigSchema = Schema.Struct({
    image: recordSchema,
    text: recordSchema,
    barcode: recordSchema,
    label: recordSchema,
    sheet: recordSchema,
});

export const decodeConfig = (state: unknown): Option.Option<Config> =>
    Option.map(
        Schema.decodeUnknownOption(ConfigSchema)(state),
        normalizeConfig,
    );
