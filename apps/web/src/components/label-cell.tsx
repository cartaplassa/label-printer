import { useLayoutEffect, useRef, useState } from 'react';
import { generateBarcodeDataUrl } from '@/domain/barcode';
import { FONTS, type LabelConfig } from '@/domain/config';
import type { Unit } from '@/domain/paper';
import type { QueueContent } from '@/domain/queue';
import { convertLength } from '@/lib/length';

export interface LabelCellProps {
    label: LabelConfig;
    content: QueueContent;
    unit: Unit;
    width: number;
    height: number;
    /** When true, renders only the inner content (no outer frame/padding box). */
    frameless?: boolean;
}

export function LabelCell({
    label,
    content,
    unit,
    width,
    height,
    frameless,
}: LabelCellProps) {
    if (frameless) {
        return (
            <div style={{ width: '100%', height: '100%', overflow: 'hidden' }}>
                <LabelContent label={label} content={content} />
            </div>
        );
    }

    return (
        <ScaledLabelFrame
            label={label}
            content={content}
            unit={unit}
            width={width}
            height={height}
        />
    );
}

function ScaledLabelFrame({
    label,
    content,
    unit,
    width,
    height,
}: Omit<LabelCellProps, 'frameless'>) {
    const outerRef = useRef<HTMLDivElement>(null);
    const [scale, setScale] = useState(1);

    const canonicalW = convertLength(width, unit, 'px');
    const canonicalH = convertLength(height, unit, 'px');
    const safeW = width > 0 ? width : 1;
    const safeH = height > 0 ? height : 1;

    useLayoutEffect(() => {
        const el = outerRef.current;
        if (!el) return;

        const update = () => {
            const rect = el.getBoundingClientRect();
            if (
                rect.width <= 0 ||
                rect.height <= 0 ||
                canonicalW <= 0 ||
                canonicalH <= 0
            ) {
                return;
            }
            const next = Math.min(
                rect.width / canonicalW,
                rect.height / canonicalH,
            );
            if (Number.isFinite(next) && next > 0) setScale(next);
        };

        update();

        if (typeof ResizeObserver === 'undefined') return;
        const ro = new ResizeObserver(update);
        ro.observe(el);
        return () => ro.disconnect();
    }, [canonicalW, canonicalH]);

    return (
        <div
            ref={outerRef}
            style={{
                width: '100%',
                maxWidth: '100%',
                maxHeight: '100%',
                aspectRatio: `${safeW} / ${safeH}`,
                position: 'relative',
                overflow: 'hidden',
            }}
        >
            <div
                style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: `${width}${unit}`,
                    height: `${height}${unit}`,
                    padding: `${label.paddings.top}${unit} ${label.paddings.right}${unit} ${label.paddings.bottom}${unit} ${label.paddings.left}${unit}`,
                    boxSizing: 'border-box',
                    overflow: 'hidden',
                    outlineWidth:
                        label.borderWidth > 0 ? `${label.borderWidth}pt` : '0',
                    outlineOffset:
                        label.borderWidth > 0 ? `-${label.borderWidth}pt` : '0',
                    outlineColor: label.borderColor,
                    outlineStyle: label.borderStyle,
                    transform: `scale(${scale})`,
                    transformOrigin: 'top left',
                }}
            >
                <LabelContent label={label} content={content} />
            </div>
        </div>
    );
}

function LabelContent({ content }: Pick<LabelCellProps, 'label' | 'content'>) {
    switch (content.type) {
        case 'text':
            return (
                <p
                    style={{
                        marginBlockStart: 0,
                        marginBlockEnd: 0,
                        lineHeight: content.text.lineHeight,
                        letterSpacing: `${content.text.letterSpacing}em`,
                        textAlign: content.text.align,
                        fontSize: `${content.text.size}pt`,
                        fontFamily:
                            (content.text.fontFamily &&
                                FONTS?.[content.text.fontFamily]?.fullName) ??
                            'system-ui',
                        fontWeight: content.text.fontWeight,
                        whiteSpace: content.text.wrap ? 'pre-wrap' : 'pre-wrap',
                        minWidth: content.text.wrap ? undefined : 'max-content',
                        color: content.text.color,
                    }}
                >
                    {content.text.data}
                </p>
            );

        case 'image':
            return content.image.data ? (
                <div
                    style={{
                        WebkitPrintColorAdjust: 'exact',
                        printColorAdjust: 'exact',
                        background: `no-repeat center/contain url("${content.image.data}")`,
                        width: '100%',
                        height: '100%',
                    }}
                />
            ) : null;

        case 'barcode':
            return (() => {
                const url = generateBarcodeDataUrl(content.barcode).url;
                return url ? (
                    <div
                        style={{
                            WebkitPrintColorAdjust: 'exact',
                            printColorAdjust: 'exact',
                            backgroundRepeat: 'no-repeat',
                            backgroundPosition: 'center',
                            backgroundSize: 'contain',
                            backgroundImage: `url("${url}")`,
                            width: '100%',
                            height: '100%',
                        }}
                    />
                ) : null;
            })();

        default:
            return null;
    }
}
