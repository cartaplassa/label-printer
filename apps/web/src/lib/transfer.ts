import { Option, Schema } from 'effect';

const TRANSFER_KINDS = ['label', 'queue', 'sheet'] as const;
export type TransferKind = (typeof TRANSFER_KINDS)[number];

const TransferSchema = Schema.Struct({
    kind: Schema.String,
    version: Schema.Literal(1),
    presets: Schema.Array(Schema.Unknown),
});

export function makeTransfer(
    kind: TransferKind,
    presets: ReadonlyArray<unknown>,
) {
    return {
        kind,
        version: 1 as const,
        presets: [...presets],
    };
}

export function parsePresetsTransfer(
    kind: TransferKind,
    data: unknown,
): unknown[] {
    const parsed = Schema.decodeUnknownOption(TransferSchema)(data);
    if (Option.isNone(parsed) || parsed.value.kind !== kind) {
        throw new Error(`Invalid ${kind} import data`);
    }

    return [...parsed.value.presets];
}
