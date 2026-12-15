import { Option } from 'effect';
import { describe, expect, it } from 'vitest';
import { convertLength, roundLength } from './length';

describe('convertLength', () => {
    it('Converts centimeters and inches', () => {
        expect(convertLength(1, 'in', 'cm')).toBe(2.54);
        expect(convertLength(2.54, 'cm', 'in')).toBe(1);
        expect(convertLength(7, 'cm', 'cm')).toBe(7);
        expect(convertLength(7, 'in', 'in')).toBe(7);
    });

    it('Converts millimeters, points and pixels', () => {
        expect(convertLength(10, 'mm', 'cm')).toBe(1);
        expect(convertLength(1, 'cm', 'mm')).toBe(10);
        expect(convertLength(72, 'pt', 'in')).toBe(1);
        expect(convertLength(96, 'px', 'in')).toBe(1);
    });

    it('Converts any length to CSS pixels', () => {
        expect(convertLength(1, 'in', 'px')).toBe(96);
        expect(convertLength(2.54, 'cm', 'px')).toBe(96);
        expect(convertLength(25.4, 'mm', 'px')).toBe(96);
        expect(convertLength(72, 'pt', 'px')).toBe(96);
        expect(convertLength(96, 'px', 'px')).toBe(96);
        expect(convertLength(0, 'cm', 'px')).toBe(0);
    });
});

describe('roundLength', () => {
    it('Rounds to three decimals', () => {
        expect(roundLength(1.23456)).toEqual(Option.some(1.235));
        expect(roundLength(1.2344)).toEqual(Option.some(1.234));
    });

    it('Rounds the exact value, not float noise', () => {
        expect(roundLength(1.0045)).toEqual(Option.some(1.005));
    });

    it('Returns none for NaN and Infinity', () => {
        expect(roundLength(Number.NaN)).toEqual(Option.none());
        expect(roundLength(Number.POSITIVE_INFINITY)).toEqual(Option.none());
        expect(roundLength(Number.NEGATIVE_INFINITY)).toEqual(Option.none());
    });
});
