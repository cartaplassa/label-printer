import { describe, expect, it } from 'vitest';
import { createDefaultConfig } from './config';
import {
    createQueueItem,
    expandQueueItem,
    getQueueItemPreviewContent,
} from './queue';

describe('queue', () => {
    it('expands normal items by amount', () => {
        const config = createDefaultConfig();
        const item = createQueueItem(config, 3);
        expect(expandQueueItem(item)).toHaveLength(3);
    });

    it('expands serial barcodes as AABBCCDD (per value multiplied)', () => {
        const config = createDefaultConfig();
        config.label.type = 'barcode';
        config.barcode.mode = 'serial';
        config.barcode.serialFormat = 'lines';
        config.barcode.serialInput = 'A\nB\nC\nD';
        const item = createQueueItem(config, 2);
        const expanded = expandQueueItem(item);
        expect(
            expanded.map((c) => c.type === 'barcode' && c.barcode.data),
        ).toEqual(['A', 'A', 'B', 'B', 'C', 'C', 'D', 'D']);
    });

    it('preview uses first serial value and hint', () => {
        const config = createDefaultConfig();
        config.label.type = 'barcode';
        config.barcode.mode = 'serial';
        config.barcode.serialFormat = 'lines';
        config.barcode.serialInput = 'A\nB';
        const item = createQueueItem(config, 2);
        const preview = getQueueItemPreviewContent(item);
        expect(preview.content.type).toBe('barcode');
        if (preview.content.type === 'barcode') {
            expect(preview.content.barcode.data).toBe('A');
            expect(preview.content.barcode.mode).toBe('repeat');
        }
        expect(preview.hint).toContain('2 values');
        expect(preview.hint).toContain('4 labels');
    });
});
