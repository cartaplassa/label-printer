import { Option, Predicate } from 'effect';
import { convertLength, roundLength } from '@/lib/length';
import { type Side, type Sides, sideToDimension, type Unit } from '../paper';
import type { Config } from './fields';

export * from './fields';

export const clamp = (value: number, min: number, max: number): number =>
    Math.min(Math.max(value, min), max);

export const paddingLimit = (
    side: Side,
    width: number,
    height: number,
): number => (sideToDimension[side] === 'width' ? width : height) / 2;

export function clampPaddings(
    paddings: Sides<number>,
    width: number,
    height: number,
): Sides<number> {
    return {
        top: clamp(paddings.top, 0, paddingLimit('top', width, height)),
        right: clamp(paddings.right, 0, paddingLimit('right', width, height)),
        bottom: clamp(
            paddings.bottom,
            0,
            paddingLimit('bottom', width, height),
        ),
        left: clamp(paddings.left, 0, paddingLimit('left', width, height)),
    };
}

const mapPaddings = (
    paddings: Sides<number>,
    fn: (value: number) => number,
): Sides<number> => ({
    top: fn(paddings.top),
    right: fn(paddings.right),
    bottom: fn(paddings.bottom),
    left: fn(paddings.left),
});

export function fitFontPaddings(val: number, range: [number, number]) {
    if (val < range[0]) return range[0];
    if (val > range[1]) return range[1];
    return val;
}

export function convertConfigUnits(
    config: Config,
    from: Unit,
    to: Unit,
): Config {
    if (from === to) return config;

    // None (NaN/±Infinity) passes through; normalizeConfig's Schema.Finite
    // field validators replace non-finite values with field defaults.
    const convert = (value: number) =>
        Option.getOrElse(
            roundLength(convertLength(value, from, to)),
            () => value,
        );

    return {
        ...config,
        label: {
            ...config.label,
            paddings: mapPaddings(config.label.paddings, convert),
        },
        sheet: {
            ...config.sheet,
            paddings: mapPaddings(config.sheet.paddings, convert),
            gapX: convert(config.sheet.gapX),
            gapY: convert(config.sheet.gapY),
            width: convert(config.sheet.width),
            height: convert(config.sheet.height),
        },
    };
}

export const isConfig = (value: unknown): value is Config =>
    Predicate.isObject(value) &&
    [value.image, value.text, value.barcode, value.label, value.sheet].every(
        Predicate.isObject,
    );
