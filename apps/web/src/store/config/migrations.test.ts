import { Option } from 'effect';
import { describe, expect, it } from 'vitest';
import { createDefaultConfig } from '@/domain/config';
import { decodeConfig } from './migrations';

const unwrap = <A>(option: Option.Option<A>): A => {
    if (Option.isNone(option)) throw new Error('Expected Some');
    return option.value;
};

describe('decodeConfig', () => {
    it('Normalizes valid current state', () => {
        expect(unwrap(decodeConfig(createDefaultConfig()))).toEqual(
            createDefaultConfig(),
        );
    });

    it('Returns None for invalid current state', () => {
        expect(Option.isNone(decodeConfig(null))).toBe(true);
    });
});
