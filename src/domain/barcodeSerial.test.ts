import { describe, expect, it } from 'vitest';
import { getBarcodeValues, parseSerialInput } from './barcodeSerial';

describe('parseSerialInput', () => {
    it('parses JSON arrays of primitives', () => {
        expect(parseSerialInput('["A", 2, true]', 'json')).toEqual({
            values: ['A', '2', 'true'],
        });
    });

    it('rejects non-array JSON', () => {
        expect(parseSerialInput('{"a":1}', 'json').error).toContain(
            'top-level array',
        );
    });

    it('rejects object items in JSON', () => {
        expect(parseSerialInput('[{"a":1}]', 'json').error).toContain('Item 1');
    });

    it('parses YAML lists of primitives', () => {
        expect(parseSerialInput('- ABC-001\n- 2\n- true\n', 'yaml')).toEqual({
            values: ['ABC-001', '2', 'true'],
        });
    });

    it('parses single-column CSV and skips header', () => {
        expect(parseSerialInput('value\nA\nB\n', 'csv')).toEqual({
            values: ['A', 'B'],
        });
    });

    it('rejects CSV with extra columns', () => {
        expect(parseSerialInput('value,extra\nA,B\n', 'csv').error).toContain(
            'more than one column',
        );
    });

    it('parses newline-separated values without a header', () => {
        expect(parseSerialInput('A\nB\n\nC\n', 'lines')).toEqual({
            values: ['A', 'B', 'C'],
        });
    });

    it('auto-detects formats', () => {
        expect(parseSerialInput('["A"]', 'auto').values).toEqual(['A']);
        expect(parseSerialInput('- A\n', 'auto').values).toEqual(['A']);
        expect(parseSerialInput('A\nB\n', 'auto').values).toEqual(['A', 'B']);
    });
});

describe('getBarcodeValues', () => {
    it('returns repeat value as a single item', () => {
        expect(
            getBarcodeValues({
                mode: 'repeat',
                data: 'ABC',
                serialInput: '',
                serialFormat: 'auto',
            }),
        ).toEqual({ values: ['ABC'] });
    });
});
