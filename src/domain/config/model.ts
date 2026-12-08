import { Option, Predicate } from 'effect';
import exampleImage from '@/assets/exampleImage';
import { convertLength, roundLength } from '@/lib/length';
import { mapOfStructs } from '@/lib/mapOfStructs';
import type { BarcodeType } from '../barcode';
import {
    type PaperFormat,
    type Side,
    type Sides,
    sideToDimension,
    type Unit,
} from '../paper';

export const LABEL_TYPES = ['text', 'image', 'barcode'] as const;
export type LabelType = (typeof LABEL_TYPES)[number];

export const TEXT_ALIGN_OPTIONS = ['left', 'center', 'right'] as const;
export type TextAlign = (typeof TEXT_ALIGN_OPTIONS)[number];

export const FONT_FALLBACK = '<system-ui>';

// biome-ignore format: keep table alignment
export const FONTS = mapOfStructs(
    ['name',             'fullName',                             'minWeight', 'maxWeight'],
    // --------------------------------------------------------------------------------- //
    ['Inter',            "'Inter Variable', sans-serif",         100,         900        ],
    ['JetBrains Mono',   "'JetBrains Mono Variable', monospace", 100,         800        ],
    ['Playfair Display', "'Playfair Display Variable', serif",   400,         900        ],
    ['Oxanium',          "'Oxanium Variable', serif",            200,         800        ],
    [FONT_FALLBACK,      'system-ui',                            100,         900        ],
);

export type FontFamily = keyof typeof FONTS;
export const FONT_FAMILIES = Object.keys(FONTS) as FontFamily[];

export const BORDER_STYLES = [
    'solid',
    'dotted',
    'dashed',
    'double',
    'groove',
    'ridge',
    'inset',
    'outset',
] as const;
export type BorderStyle = (typeof BORDER_STYLES)[number];

export interface ImageConfig {
    data: string; // data URL
}

export interface TextConfig {
    data: string;
    fontFamily: FontFamily;
    fontWeight: number;
    lineHeight: number;
    letterSpacing: number;
    align: TextAlign;
    wrap: boolean;
    size: number; // pt
    color: string;
}

export const BARCODE_MODES = ['repeat', 'serial'] as const;
export type BarcodeMode = (typeof BARCODE_MODES)[number];

export const BARCODE_SERIAL_FORMATS = [
    'auto',
    'json',
    'csv',
    'yaml',
    'lines',
] as const;
export type BarcodeSerialFormat = (typeof BARCODE_SERIAL_FORMATS)[number];

export interface BarcodeConfig {
    type: BarcodeType;
    mode: BarcodeMode;
    data: string;
    serialInput: string;
    serialFormat: BarcodeSerialFormat;
    // Opaque input that shapes the generated SVG's aspect ratio; the label
    // cell determines the printed size.
    height: number;
    color: string;
    textColor: string;
    includeText: boolean;
}

export interface LabelConfig {
    type: LabelType;
    borderColor: string;
    borderStyle: BorderStyle;
    borderWidth: number; // pt
    paddings: Sides<number>;
}

export interface SheetConfig {
    format: PaperFormat;
    landscape: boolean;
    paddings: Sides<number>;
    gapX: number;
    gapY: number;
    width: number; // label/cell width, uom
    height: number; // label/cell height, uom
}

export interface Config {
    image: ImageConfig;
    text: TextConfig;
    barcode: BarcodeConfig;
    label: LabelConfig;
    sheet: SheetConfig;
}

type PartialNullable<T> = {
    [P in keyof T]?: T[P] | null | undefined;
};
export type ImagePatch = PartialNullable<ImageConfig>;
export type TextPatch = PartialNullable<TextConfig>;
export type BarcodePatch = PartialNullable<BarcodeConfig>;
export type LabelPatch = PartialNullable<Omit<LabelConfig, 'paddings'>>;
export type SheetPatch = PartialNullable<
    Omit<SheetConfig, 'paddings' | 'format' | 'landscape'>
>;

export const TEXT_SIZE_MAX = 100;
export const BORDER_WIDTH_MAX = 10;
export const DEFAULT_IMAGE = exampleImage;

export const DEFAULT_FORMAT: PaperFormat = 'A4';
export const DEFAULT_LABEL_WIDTH = 3;
export const DEFAULT_LABEL_HEIGHT = 1;
export const DEFAULT_PADDING = 0.1;
export const DEFAULT_TEXT_SIZE = 16;
export const DEFAULT_BORDER_WIDTH = 1;
export const DEFAULT_FONT_FAMILY = FONT_FALLBACK;
export const DEFAULT_FONT_WEIGHT = 400;
export const DEFAULT_LINE_HEIGHT = 1.5;
export const DEFAULT_LETTER_SPACING = 0;
export const DEFAULT_TEXT = '';
export const DEFAULT_TEXT_ALIGN = 'center';
export const DEFAULT_TEXT_WRAP = false;
export const DEFAULT_TEXT_COLOR = '#000000ff';
export const DEFAULT_BORDER_STYLE: BorderStyle = 'solid';
export const DEFAULT_BORDER_COLOR = '#000000ff';
export const DEFAULT_LABEL_TYPE: LabelType = 'image';

export const DEFAULT_BARCODE_TYPE: BarcodeType = 'code128';
export const DEFAULT_BARCODE_MODE: BarcodeMode = 'repeat';
export const DEFAULT_BARCODE_DATA = '';
export const DEFAULT_BARCODE_SERIAL_INPUT = '';
export const DEFAULT_BARCODE_SERIAL_FORMAT: BarcodeSerialFormat = 'auto';
export const DEFAULT_BARCODE_HEIGHT = 10;
export const DEFAULT_BARCODE_COLOR = '#000000';
export const DEFAULT_BARCODE_TEXT_COLOR = '#000000';
export const DEFAULT_BARCODE_INCLUDE_TEXT = false;
export const BARCODE_HEIGHT_MAX = 100;

export const isLabelType = (value: unknown): value is LabelType =>
    LABEL_TYPES.includes(value as LabelType);

export const createDefaultImageConfig = (): ImageConfig => ({
    data: DEFAULT_IMAGE,
});

export const createDefaultTextConfig = (): TextConfig => ({
    data: DEFAULT_TEXT,
    fontFamily: DEFAULT_FONT_FAMILY,
    fontWeight: DEFAULT_FONT_WEIGHT,
    lineHeight: DEFAULT_LINE_HEIGHT,
    letterSpacing: DEFAULT_LETTER_SPACING,
    align: DEFAULT_TEXT_ALIGN,
    wrap: DEFAULT_TEXT_WRAP,
    size: DEFAULT_TEXT_SIZE,
    color: DEFAULT_TEXT_COLOR,
});

export const createDefaultBarcodeConfig = (): BarcodeConfig => ({
    type: DEFAULT_BARCODE_TYPE,
    mode: DEFAULT_BARCODE_MODE,
    data: DEFAULT_BARCODE_DATA,
    serialInput: DEFAULT_BARCODE_SERIAL_INPUT,
    serialFormat: DEFAULT_BARCODE_SERIAL_FORMAT,
    height: DEFAULT_BARCODE_HEIGHT,
    color: DEFAULT_BARCODE_COLOR,
    textColor: DEFAULT_BARCODE_TEXT_COLOR,
    includeText: DEFAULT_BARCODE_INCLUDE_TEXT,
});

const createPaddings = (): Sides<number> => ({
    top: DEFAULT_PADDING,
    right: DEFAULT_PADDING,
    bottom: DEFAULT_PADDING,
    left: DEFAULT_PADDING,
});

export const createDefaultLabelConfig = (): LabelConfig => ({
    type: DEFAULT_LABEL_TYPE,
    borderColor: DEFAULT_BORDER_COLOR,
    borderStyle: DEFAULT_BORDER_STYLE,
    borderWidth: DEFAULT_BORDER_WIDTH,
    paddings: createPaddings(),
});

export const createDefaultSheetConfig = (): SheetConfig => ({
    format: DEFAULT_FORMAT,
    landscape: false,
    paddings: createPaddings(),
    gapX: 0,
    gapY: 0,
    width: DEFAULT_LABEL_WIDTH,
    height: DEFAULT_LABEL_HEIGHT,
});

export function createDefaultConfig(): Config {
    return {
        image: createDefaultImageConfig(),
        text: createDefaultTextConfig(),
        barcode: createDefaultBarcodeConfig(),
        label: createDefaultLabelConfig(),
        sheet: createDefaultSheetConfig(),
    };
}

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

    // None (NaN/±Infinity) passes through; normalizeConfig's finiteNumber
    // schema replaces non-finite values with field defaults.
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
