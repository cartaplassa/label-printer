import { Schema } from 'effect';
import type { NonEmptyArray } from 'effect/Array';
import exampleImage from '@/assets/exampleImage';
import {
    type ConfigOf,
    type FieldTable,
    mapOfFields,
} from '@/lib/map-of-fields';
import { mapOfStructs } from '@/lib/map-of-structs';
import { withFallback } from '@/lib/schema';
import { BARCODE_TYPES, type BarcodeType } from '../barcode';
import { PAPER_FORMAT_KEYS, type PaperFormat, type Sides } from '../paper';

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
export const FONT_FAMILIES = Object.keys(FONTS) as NonEmptyArray<FontFamily>;

export const LABEL_TYPES = ['text', 'image', 'barcode'] as const;
export type LabelType = (typeof LABEL_TYPES)[number];

export const TEXT_ALIGN_OPTIONS = ['left', 'center', 'right'] as const;
export type TextAlign = (typeof TEXT_ALIGN_OPTIONS)[number];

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

export const BARCODE_MODES = ['repeat', 'serial'] as const;
export type BarcodeMode = (typeof BARCODE_MODES)[number];
export const isBarcodeMode = (value: unknown): value is BarcodeMode =>
    BARCODE_MODES.includes(value as BarcodeMode);

// biome-ignore format: keep table alignment
export const BARCODE_SERIAL_INPUT = mapOfStructs(
    ['key',   'label', 'extensions',            'placeholder'                       ],
    // ---------------------------------------------------------------------------- //
    ['auto',  'Auto',  [] as readonly string[], ''                                  ],
    ['json',  'JSON',  ['.json'],               '["ABC-001", "ABC-002", "ABC-003"]' ],
    ['csv',   'CSV',   ['.csv'],                'value\nABC-001\nABC-002\nABC-003'  ],
    ['yaml',  'YAML',  ['.yaml', '.yml'],       '- ABC-001\n- ABC-002\n- ABC-003'   ],
    ['lines', 'Lines', ['.txt'],                'ABC-001\nABC-002\nABC-003'         ],
);
export type BarcodeSerialFormat = keyof typeof BARCODE_SERIAL_INPUT;
export const BARCODE_SERIAL_FORMATS = Object.keys(
    BARCODE_SERIAL_INPUT,
) as NonEmptyArray<BarcodeSerialFormat>;

export const TEXT_SIZE_MAX = 100;
export const BORDER_WIDTH_MAX = 10;
export const BARCODE_HEIGHT_MAX = 100;
export const DEFAULT_IMAGE = exampleImage;
export const DEFAULT_PADDING = 0.1;

export const structOf = <T extends FieldTable>(fields: T) =>
    Schema.Struct(
        Object.fromEntries(
            Object.entries(fields).map(([key, field]) => [
                key,
                field.validator,
            ]),
        ) as { [K in keyof T]: T[K]['validator'] },
    ) as unknown as Schema.Codec<ConfigOf<T>, ConfigOf<T>, never, unknown>;

export const defaultsOf = <T extends FieldTable>(fields: T): ConfigOf<T> =>
    Object.fromEntries(
        Object.entries(fields).map(([key, field]) => [key, field.default]),
    ) as ConfigOf<T>;

const rawStructOf = <T extends FieldTable>(fields: T) =>
    Schema.Struct(
        Object.fromEntries(
            Object.entries(fields).map(([key, field]) => [
                key,
                withFallback(field.validator, field.default),
            ]),
        ) as unknown as { [K in keyof T]: T[K]['validator'] },
    ) as unknown as Schema.Codec<ConfigOf<T>, unknown, never, unknown>;

export function rawOf<T extends FieldTable>(fields: T) {
    return withFallback(rawStructOf(fields), defaultsOf(fields));
}

// biome-ignore format: keep table alignment
export const IMAGE_FIELDS = mapOfFields(
    ['prop', 'validator',   'default'    ],
    ['data', Schema.String, DEFAULT_IMAGE],
);

// biome-ignore format: keep table alignment
export const TEXT_FIELDS = mapOfFields(
    ['prop',          'validator',                         'default'     ],
    // ----------------------------------------------------------------- //
    ['data',          Schema.String,                       ''            ],
    ['fontFamily',    Schema.Literals(FONT_FAMILIES),      FONT_FALLBACK ],
    ['fontWeight',    Schema.Finite,                       400           ],
    ['lineHeight',    Schema.Finite,                       1.5           ],
    ['letterSpacing', Schema.Finite,                       0             ],
    ['align',         Schema.Literals(TEXT_ALIGN_OPTIONS), 'center'      ],
    ['wrap',          Schema.Boolean,                      false         ],
    ['size',          Schema.Finite,                       16            ],
    ['color',         Schema.String,                       '#000000ff'   ],
);

// biome-ignore format: keep table alignment
export const BARCODE_FIELDS = mapOfFields(
    ['prop',         'validator',                             'default'   ],
    // ------------------------------------------------------------------ //
    ['type',         Schema.Literals(BARCODE_TYPES),          'code128'   ],
    ['mode',         Schema.Literals(BARCODE_MODES),          'repeat'    ],
    ['data',         Schema.String,                           ''          ],
    ['serialInput',  Schema.String,                           ''          ],
    ['serialFormat', Schema.Literals(BARCODE_SERIAL_FORMATS), 'auto'      ],
    ['height',       Schema.Finite,                           10          ],
    ['color',        Schema.String,                           '#000000'   ],
    ['textColor',    Schema.String,                           '#000000'   ],
    ['includeText',  Schema.Boolean,                          false       ],
);

// biome-ignore format: keep table alignment
export const PADDINGS_FIELDS = mapOfFields(
    ['prop',   'validator',   'default'       ],
    // -------------------------------------- //
    ['top',    Schema.Finite, DEFAULT_PADDING ],
    ['right',  Schema.Finite, DEFAULT_PADDING ],
    ['bottom', Schema.Finite, DEFAULT_PADDING ],
    ['left',   Schema.Finite, DEFAULT_PADDING ],
);

export const PaddingsShape = structOf(PADDINGS_FIELDS);
const PaddingsSchema = rawOf(PADDINGS_FIELDS);
const defaultPaddings = defaultsOf(PADDINGS_FIELDS);

// biome-ignore format: keep table alignment
export const LABEL_FIELDS = mapOfFields(
    ['prop',        'validator',                    'default'       ],
    // ------------------------------------------------------------ //
    ['type',        Schema.Literals(LABEL_TYPES),   'image'         ],
    ['borderColor', Schema.String,                  '#000000ff'     ],
    ['borderStyle', Schema.Literals(BORDER_STYLES), 'solid'         ],
    ['borderWidth', Schema.Finite,                  1               ],
    ['paddings',    PaddingsSchema,                 defaultPaddings ],
);

// biome-ignore format: keep table alignment
export const SHEET_FIELDS = mapOfFields(
    ['prop',      'validator',                        'default'       ],
    // -------------------------------------------------------------- //
    ['format',    Schema.Literals(PAPER_FORMAT_KEYS), 'A4'            ],
    ['landscape', Schema.Boolean,                     false           ],
    ['paddings',  PaddingsSchema,                     defaultPaddings ],
    ['gapX',      Schema.Finite,                      0               ],
    ['gapY',      Schema.Finite,                      0               ],
    ['width',     Schema.Finite,                      3               ],
    ['height',    Schema.Finite,                      1               ],
);

export const SheetShape = structOf(SHEET_FIELDS);

export type ImageConfig = ConfigOf<typeof IMAGE_FIELDS>;
export type TextConfig = ConfigOf<typeof TEXT_FIELDS>;
export type BarcodeConfig = ConfigOf<typeof BARCODE_FIELDS>;
export type LabelConfig = ConfigOf<typeof LABEL_FIELDS>;
export type SheetConfig = ConfigOf<typeof SHEET_FIELDS>;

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

export const isLabelType = (value: unknown): value is LabelType =>
    LABEL_TYPES.includes(value as LabelType);

export const createDefaultImageConfig = (): ImageConfig =>
    defaultsOf(IMAGE_FIELDS);

export const createDefaultTextConfig = (): TextConfig =>
    defaultsOf(TEXT_FIELDS);

export const createDefaultBarcodeConfig = (): BarcodeConfig =>
    defaultsOf(BARCODE_FIELDS);

export const createDefaultLabelConfig = (): LabelConfig =>
    defaultsOf(LABEL_FIELDS);

export const createDefaultSheetConfig = (): SheetConfig =>
    defaultsOf(SHEET_FIELDS);

export function createDefaultConfig(): Config {
    return {
        image: createDefaultImageConfig(),
        text: createDefaultTextConfig(),
        barcode: createDefaultBarcodeConfig(),
        label: createDefaultLabelConfig(),
        sheet: createDefaultSheetConfig(),
    };
}

// Keep these names available for consumers of the old model module.
export type { BarcodeType, PaperFormat, Sides };
