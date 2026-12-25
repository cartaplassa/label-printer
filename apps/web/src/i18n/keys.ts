import type { BarcodeType } from '@/domain/barcode';
import type {
    BarcodeMode,
    BarcodeSerialFormat,
    LabelType,
} from '@/domain/config';
import type { Side } from '@/domain/paper';
import type { en } from './locales/en';

export type UnitCode = keyof (typeof en)['translation']['units'];
export type UnitKey = `units.${UnitCode}`;
export type BarcodeTypeKey = `barcode.types.${BarcodeType}`;
export type SerialFormatField = 'label' | 'placeholder';
export type SerialFormatKey =
    `barcode.serialFormats.${BarcodeSerialFormat}.${SerialFormatField}`;
export type LabelTypeKey = `fields.labelTypes.${LabelType}`;
export type BarcodeModeKey = `fields.barcodeModes.${BarcodeMode}`;
export type SideKey = `fields.sides.${Side}`;

export const barcodeTypeKey = (type: BarcodeType): BarcodeTypeKey =>
    `barcode.types.${type}`;

export const serialFormatKey = <F extends SerialFormatField>(
    format: BarcodeSerialFormat,
    field: F,
): `barcode.serialFormats.${BarcodeSerialFormat}.${F}` =>
    `barcode.serialFormats.${format}.${field}`;

export const labelTypeKey = (type: LabelType): LabelTypeKey =>
    `fields.labelTypes.${type}`;

export const barcodeModeKey = (mode: BarcodeMode): BarcodeModeKey =>
    `fields.barcodeModes.${mode}`;

export const sideKey = (side: Side): SideKey => `fields.sides.${side}`;

export const unitKey = (unit: UnitCode): UnitKey => `units.${unit}`;
