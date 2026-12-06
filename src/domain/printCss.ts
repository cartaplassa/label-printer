import {
    FONTS,
    type ImageConfig,
    type LabelConfig,
    type SheetConfig,
    type TextConfig,
} from './config';
import type { GridLayout } from './layout';
import { formatLength, formatSides } from './paper';

export interface PrintCssOptions {
    image: ImageConfig;
    text: TextConfig;
    label: LabelConfig;
    sheet: SheetConfig;
    layout: GridLayout;
    /** Repeat-mode barcode image (single value reused by every cell). */
    barcodeImage?: string;
    /** When false, omit per-cell visual styles (used for queue mode with mixed cells). */
    includeCellStyles?: boolean;
}

const borderWidth = (value: number): string => (value > 0 ? `${value}pt` : '0');

export function buildPrintCss({
    image,
    text,
    label,
    sheet,
    layout,
    barcodeImage,
    includeCellStyles = true,
}: PrintCssOptions): string {
    const { unit } = layout.paper;
    const width = formatLength(sheet.width, unit);
    const height = formatLength(sheet.height, unit);
    const barcodeBackground = barcodeImage
        ? `background-image: url("${barcodeImage}");`
        : '';

    const cellStyles = includeCellStyles
        ? `
            .CELL {
                width: ${width};
                height: ${height};
                max-width: ${width};
                max-height: ${height};
                padding: ${formatSides(label.paddings, unit)};
                box-sizing: border-box;
                overflow: hidden;
                outline-width: ${borderWidth(label.borderWidth)};
                outline-offset: -${borderWidth(label.borderWidth)};
                outline-color: ${label.borderColor};
                outline-style: ${label.borderStyle};
            }

            .CELL p {
                margin-block-start: 0;
                margin-block-end: 0;
                line-height: ${text.lineHeight};
                letter-spacing: ${text.letterSpacing}em;
                text-align: ${text.align};
                font-size: ${text.size}pt;
                font-family: ${(text.fontFamily && FONTS?.[text.fontFamily].fullName) ?? 'system-ui'};
                font-weight: ${text.fontWeight};
                white-space: pre-wrap;
                min-width: ${text.wrap ? 'initial' : 'max-content'};
                color: ${text.color};
            }

            .CELL .LABEL-IMAGE {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
                object-fit: contain;
                background: no-repeat center/contain url("${image.data}");
                width: 100%;
                height: 100%;
            }

            .CELL .LABEL-BARCODE {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
                background-repeat: no-repeat;
                background-position: center;
                background-size: contain;
                ${barcodeBackground}
                width: 100%;
                height: 100%;
            }`
        : `
            .CELL {
                width: ${width};
                height: ${height};
                max-width: ${width};
                max-height: ${height};
                box-sizing: border-box;
                overflow: hidden;
            }`;

    return `
            @page {
                size: ${formatLength(layout.paper.width, unit)} ${formatLength(layout.paper.height, unit)};
                margin: 0;
            }

            .SHEET {
                break-after: page;
                page-break-after: always;
            }

            .SHEET:last-child {
                break-after: auto;
                page-break-after: auto;
            }

            .GRID {
                display: grid;
                grid-template-columns: repeat(${layout.columns}, ${width});
                row-gap: ${formatLength(sheet.gapY, unit)};
                column-gap: ${formatLength(sheet.gapX, unit)};
            }
${cellStyles}
            `;
}
