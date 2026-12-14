import type { Schema } from 'effect';
import { type MapOfStructs, mapOfRows, type Row } from './map-of-structs';

export type Validator = Schema.Codec<unknown, unknown, never, unknown>;

export type FieldRow = readonly [string, Validator, unknown];

export type FieldTable = Record<
    string,
    { readonly validator: Validator; readonly default: unknown }
>;

/** The decoded config shape implied by a field table. */
export type ConfigOf<T extends FieldTable> = {
    [K in keyof T]: Schema.Schema.Type<T[K]['validator']>;
};

type DefaultMatches<R extends Row> = R extends readonly [
    string,
    infer S extends Validator,
    infer D,
]
    ? D extends Schema.Schema.Type<S>
        ? true
        : false
    : false;

type FieldRowsValid<Rows extends readonly Row[]> = Rows extends readonly [
    infer Head extends Row,
    ...infer Tail extends readonly Row[],
]
    ? DefaultMatches<Head> extends true
        ? FieldRowsValid<Tail>
        : false
    : true;

/**
 * Validates one row of a field table in place. Useful when you want the error
 * to point at the specific row rather than the whole table.
 */
export const field = <const R extends FieldRow>(
    row: R & (DefaultMatches<R> extends true ? unknown : never),
): R => row;

/**
 * Builds a field table where the first cell is the property name, the second
 * is a validator, and the third is a default checked against the validator's
 * decoded type.
 */
export function mapOfFields<
    const H extends readonly ['prop', 'validator', 'default'],
    const Rows extends readonly FieldRow[],
>(
    headers: H,
    ...rows: Rows & (FieldRowsValid<Rows> extends true ? unknown : never)
): MapOfStructs<H, Rows> {
    return mapOfRows(headers, rows as Rows) as MapOfStructs<H, Rows>;
}
