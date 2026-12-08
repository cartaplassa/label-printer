import { Option, pipe } from 'effect';
import * as LengthExact from 'effect-units/LengthExact';
import * as Rational from 'effect-units/Rational';
import { mapOfStructs } from './mapOfStructs';
import { Number as EffectNumber } from 'effect';

// biome-ignore format: keep table alignment
const LENGTH_UNITS = mapOfStructs(
    ['unit', 'make',                  'extract'                  ],
    // --------------------------------------------------------- //
    ['mm',   LengthExact.millimeters, LengthExact.inMillimeters  ],
    ['cm',   LengthExact.centimeters, LengthExact.inCentimeters  ],
    ['in',   LengthExact.inches,      LengthExact.inInches       ],
    ['pt',   LengthExact.points,      LengthExact.inPoints       ],
    ['px',   LengthExact.cssPixels,   LengthExact.inCssPixels    ],
);

export type LengthUnit = keyof typeof LENGTH_UNITS;

export function convertLength(
    value: number,
    from: LengthUnit,
    to: LengthUnit,
): number {
    if (from === to) return value;

    const make = LENGTH_UNITS[from].make;
    const extract = LENGTH_UNITS[to].extract;
    const length = make(Rational.fromNumberUnsafe(value));

    return Rational.toNumberUnsafe(extract(length));
}

// Reasonable three-point precision rounding, enough for CSS
export const roundLength = (value: number): Option.Option<number> =>
    pipe(
        value,
        Option.liftPredicate(Number.isFinite),
        Option.map(EffectNumber.round(3)),
    );
