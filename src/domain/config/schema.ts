import { Predicate, Schema, SchemaGetter } from 'effect';
import { getPaperSize } from '../paper';
import {
    BARCODE_FIELDS,
    BARCODE_HEIGHT_MAX,
    BORDER_WIDTH_MAX,
    type Config,
    FONTS,
    IMAGE_FIELDS,
    LABEL_FIELDS,
    rawOf,
    SHEET_FIELDS,
    structOf,
    TEXT_FIELDS,
    TEXT_SIZE_MAX,
} from './fields';
import { clamp, clampPaddings, fitFontPaddings } from './model';

const sectionsFromUnknown = (input: unknown) => {
    const source = Predicate.isObject(input) ? input : {};
    const section = (key: string) =>
        Predicate.isObject(source[key]) ? source[key] : {};

    return {
        image: section('image'),
        text: section('text'),
        barcode: section('barcode'),
        label: section('label'),
        sheet: section('sheet'),
    };
};

const RawImageSchema = rawOf(IMAGE_FIELDS);
const RawTextSchema = rawOf(TEXT_FIELDS);
const RawBarcodeSchema = rawOf(BARCODE_FIELDS);
const RawLabelSchema = rawOf(LABEL_FIELDS);
const RawSheetSchema = rawOf(SHEET_FIELDS);

const RawConfigSchema = Schema.Unknown.pipe(
    Schema.decodeTo(
        Schema.Struct({
            image: RawImageSchema,
            text: RawTextSchema,
            barcode: RawBarcodeSchema,
            label: RawLabelSchema,
            sheet: RawSheetSchema,
        }),
        {
            decode: SchemaGetter.transform(sectionsFromUnknown),
            encode: SchemaGetter.transform((raw) => raw),
        },
    ),
);

type RawConfig = (typeof RawConfigSchema)['Type'];

const ConfigShape = Schema.Struct({
    image: structOf(IMAGE_FIELDS),
    text: structOf(TEXT_FIELDS),
    barcode: structOf(BARCODE_FIELDS),
    label: structOf(LABEL_FIELDS),
    sheet: structOf(SHEET_FIELDS),
});

function normalizeRaw(raw: RawConfig): Config {
    const paper = getPaperSize(raw.sheet.format, raw.sheet.landscape);

    const sheetPaddings = clampPaddings(
        raw.sheet.paddings,
        paper.width,
        paper.height,
    );
    const width = clamp(raw.sheet.width, 0, paper.width);
    const height = clamp(raw.sheet.height, 0, paper.height);
    const labelPaddings = clampPaddings(raw.label.paddings, width, height);
    const fontWeight = fitFontPaddings(raw.text.fontWeight, [
        FONTS[raw.text.fontFamily].minWeight,
        FONTS[raw.text.fontFamily].maxWeight,
    ]);

    return {
        image: raw.image,
        text: {
            ...raw.text,
            fontWeight,
            size: clamp(raw.text.size, 0, TEXT_SIZE_MAX),
            // TODO: color hex validation
        },
        barcode: {
            ...raw.barcode,
            height: clamp(raw.barcode.height, 1, BARCODE_HEIGHT_MAX),
        },
        label: {
            type: raw.label.type,
            borderColor: raw.label.borderColor,
            borderStyle: raw.label.borderStyle,
            borderWidth: clamp(raw.label.borderWidth, 0, BORDER_WIDTH_MAX),
            paddings: labelPaddings,
        },
        sheet: {
            format: raw.sheet.format,
            landscape: raw.sheet.landscape,
            paddings: sheetPaddings,
            gapX: clamp(raw.sheet.gapX, 0, width),
            gapY: clamp(raw.sheet.gapY, 0, height),
            width,
            height,
        },
    };
}

export const ConfigSchema = RawConfigSchema.pipe(
    Schema.decodeTo(ConfigShape, {
        decode: SchemaGetter.transform(normalizeRaw),
        encode: SchemaGetter.transform((config) => config),
    }),
);

export function normalizeConfig(config: unknown): Config {
    return Schema.decodeUnknownSync(ConfigSchema)(config);
}
