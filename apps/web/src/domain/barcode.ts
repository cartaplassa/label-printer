import {
    code39,
    code128,
    datamatrix,
    drawingSVG,
    ean13,
    micropdf417,
    pdf417,
    qrcode,
    upca,
} from '@bwip-js/browser';
import type { NonEmptyArray } from 'effect/Array';
import { enTranslate } from '@/i18n/default-translate';
import type { Translate } from '@/i18n/types';
import { mapOfStructs } from '@/lib/map-of-structs';
import type { BarcodeConfig } from './config';

// biome-ignore format: keep table alignment
export const BARCODES = mapOfStructs(
    ['name',        'encoder'   ],
    // ------------------------ //
    ['code128',     code128     ],
    ['code39',      code39      ],
    ['ean13',       ean13       ],
    ['upca',        upca        ],
    ['qrcode',      qrcode      ],
    ['datamatrix',  datamatrix  ],
    ['pdf417',      pdf417      ],
    ['micropdf417', micropdf417 ]
);

export type BarcodeType = keyof typeof BARCODES;
export const BARCODE_TYPES = Object.keys(
    BARCODES,
) as NonEmptyArray<BarcodeType>;
export const isBarcodeType = (value: unknown): value is BarcodeType =>
    BARCODE_TYPES.includes(value as BarcodeType);

const toBwipColor = (value: string): string =>
    value.replace(/^#/, '').slice(0, 6).toUpperCase();

export interface BarcodeResult {
    url: string;
    error?: string;
}

export function generateBarcodeDataUrl(
    barcode: BarcodeConfig,
    t: Translate = enTranslate,
): BarcodeResult {
    if (!barcode.data.trim()) {
        return { url: '', error: t('errors.barcodeEmpty') };
    }

    try {
        const bwipConfig = {
            bcid: barcode.type,
            text: barcode.data,
            // bwip converts this from mm to inches for BWIPP, but the SVG has
            // no physical units; it only sets the viewBox aspect ratio.
            height: barcode.height,
            barcolor: toBwipColor(barcode.color),
            textcolor: toBwipColor(barcode.textColor),
            includetext: barcode.includeText,
        };
        const svg = BARCODES[barcode.type].encoder(bwipConfig, drawingSVG());

        return {
            url: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
        };
    } catch (error) {
        const message =
            typeof error === 'string'
                ? error
                : error instanceof Error
                  ? error.message
                  : t('errors.barcodeInvalid');

        return {
            url: '',
            error: message.replace(/^bwipp\.[^#]+#\d+:\s*/, ''),
        };
    }
}
