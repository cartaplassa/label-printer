import { describe, expect, it } from 'vitest';
import { createDefaultConfig } from '@/domain/config';
import { applyConfigAction } from './index';

const config = () => createDefaultConfig();

describe('applyConfigAction', () => {
    it('Converts units when the paper format changes', () => {
        const result = applyConfigAction(config(), {
            _tag: 'setPaperFormat',
            format: 'Letter',
        });

        expect(result.sheet.format).toBe('Letter');
        expect(result.sheet.width).toBeCloseTo(1.181);
        expect(result.sheet.width).not.toBe(3);
    });

    it('Toggles landscape', () => {
        expect(
            applyConfigAction(config(), { _tag: 'toggleLandscape' }).sheet
                .landscape,
        ).toBe(true);
    });

    it('Applies label, image, text and barcode patches', () => {
        const label = applyConfigAction(config(), {
            _tag: 'updateLabel',
            patch: { type: 'text' },
        });
        expect(label.label.type).toBe('text');

        const image = applyConfigAction(config(), {
            _tag: 'updateImage',
            patch: { data: 'new-image' },
        });
        expect(image.image.data).toBe('new-image');

        const text = applyConfigAction(config(), {
            _tag: 'updateText',
            patch: { data: 'hello', size: 999 },
        });
        expect(text.text.data).toBe('hello');
        expect(text.text.size).toBe(100);

        const barcode = applyConfigAction(config(), {
            _tag: 'updateBarcode',
            patch: { height: 999 },
        });
        expect(barcode.barcode.height).toBe(100);
    });

    it('Clamps padding setters and sheet gaps', () => {
        const label = applyConfigAction(config(), {
            _tag: 'setLabelPadding',
            side: 'top',
            value: 5,
        });
        expect(label.label.paddings.top).toBeCloseTo(0.5);

        const sheet = applyConfigAction(config(), {
            _tag: 'setSheetPadding',
            side: 'bottom',
            value: 5,
        });
        expect(sheet.sheet.paddings.bottom).toBe(5);

        const gaps = applyConfigAction(config(), {
            _tag: 'updateSheet',
            patch: { gapX: 99, gapY: 99 },
        });
        expect(gaps.sheet.gapX).toBe(3);
        expect(gaps.sheet.gapY).toBe(1);
    });

    it('Applies a sheet preset', () => {
        const current = config();
        const result = applyConfigAction(current, {
            _tag: 'applyPreset',
            sheet: { ...current.sheet, format: 'Letter', gapX: 1, width: 4, height: 2 },
        });

        expect(result.sheet.format).toBe('Letter');
        expect(result.sheet.gapX).toBe(1);
        expect(result.sheet.width).toBe(4);
        expect(result.sheet.height).toBe(2);
        expect(result.label).toEqual(current.label);
    });

    it('Resets the image or the whole config', () => {
        const changed = applyConfigAction(config(), {
            _tag: 'updateImage',
            patch: { data: 'changed' },
        });

        expect(
            applyConfigAction(changed, { _tag: 'resetImage' }).image,
        ).toEqual(config().image);
        expect(applyConfigAction(changed, { _tag: 'resetConfig' })).toEqual(
            createDefaultConfig(),
        );
    });
});
