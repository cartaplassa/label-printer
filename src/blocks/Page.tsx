import type { ClassValue } from 'clsx';
import {
    Minus,
    PanelRightClose,
    PanelRightOpen,
    Plus,
    RotateCcw,
} from 'lucide-react';
import { type ComponentPropsWithoutRef, useMemo } from 'react';
import {
    TransformComponent,
    TransformWrapper,
    useControls,
} from 'react-zoom-pan-pinch';
import { Button } from '@/components/ui/button';
import { generateBarcodeDataUrl } from '@/domain/barcode';
import { getBarcodeValues } from '@/domain/barcodeSerial';
import { formatLength, formatSides } from '@/domain/paper';
import { buildPrintCss } from '@/domain/printCss';
import { cn } from '@/lib/cn';
import {
    useBarcode,
    useGridLayout,
    useImage,
    useLabel,
    useSheet,
    useText,
} from '@/store';

interface SheetProps extends ComponentPropsWithoutRef<'div'> {}

function Sheet({ className, ...rest }: SheetProps) {
    const image = useImage();
    const text = useText();
    const barcode = useBarcode();
    const label = useLabel();
    const sheet = useSheet();
    const layout = useGridLayout();
    const { paper, cellCount, paddingOverflows } = layout;

    const repeatBarcodeImage = useMemo(
        () =>
            label.type === 'barcode' && barcode.mode === 'repeat'
                ? generateBarcodeDataUrl(barcode).url
                : '',
        [label.type, barcode],
    );

    const serialValues = useMemo(() => {
        if (label.type !== 'barcode' || barcode.mode !== 'serial') return [];
        return getBarcodeValues(barcode).values;
    }, [label.type, barcode]);

    const serialImages = useMemo(() => {
        if (label.type !== 'barcode' || barcode.mode !== 'serial') return [];
        return serialValues.map(
            (value) => generateBarcodeDataUrl({ ...barcode, data: value }).url,
        );
    }, [label.type, barcode, serialValues]);

    const pages = useMemo(() => {
        if (label.type === 'barcode' && barcode.mode === 'serial') {
            const perPage = Math.max(cellCount, 0);
            if (perPage === 0) return [[]];
            if (serialImages.length === 0) return [[]];
            const totalPages = Math.ceil(serialImages.length / perPage);
            return Array.from({ length: totalPages }, (_, pageIndex) => {
                const start = pageIndex * perPage;
                return serialImages.slice(start, start + perPage);
            });
        }
        return [Array.from({ length: cellCount }, () => '')];
    }, [label.type, barcode.mode, cellCount, serialImages]);

    return (
        <div
            id="PRINTAREA"
            className={cn('flex flex-col gap-6', className)}
            {...rest}
        >
            <style>
                {buildPrintCss({
                    image,
                    text,
                    label,
                    sheet,
                    layout,
                    barcodeImage: repeatBarcodeImage,
                })}
            </style>
            {pages.map((pageValues, pageIndex) => (
                <div
                    className="SHEET bg-white dark:bg-[#FFFAED]"
                    // biome-ignore lint/suspicious/noArrayIndexKey: pages have no stable identity
                    key={pageIndex}
                    style={{
                        width: formatLength(paper.width, paper.unit),
                        height: formatLength(paper.height, paper.unit),
                        padding: formatSides(sheet.paddings, paper.unit),
                        boxSizing: 'border-box',
                        flex: '0 0 auto',
                    }}
                >
                    <div className="GRID">
                        {pageValues.map((value, i) => (
                            // biome-ignore lint/suspicious/noArrayIndexKey: grid cells have no stable identity
                            <div className="CELL" key={i}>
                                {!paddingOverflows &&
                                    (label.type === 'image' ? (
                                        <div className="LABEL-IMAGE" />
                                    ) : label.type === 'barcode' ? (
                                        barcode.mode === 'repeat' ? (
                                            repeatBarcodeImage ? (
                                                <div className="LABEL-BARCODE" />
                                            ) : null
                                        ) : value ? (
                                            <div
                                                className="LABEL-BARCODE"
                                                style={{
                                                    backgroundImage: `url("${value}")`,
                                                }}
                                            />
                                        ) : null
                                    ) : (
                                        <p>{text.data}</p>
                                    ))}
                            </div>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}

const ControlButton = ({
    className,
    children,
    ...rest
}: ComponentPropsWithoutRef<typeof Button>) => (
    <Button
        variant="secondary"
        className={cn('border border-stone-500', className)}
        {...rest}
    >
        {children}
    </Button>
);

interface ControlsProps {
    desktopSidebarCollapsed?: boolean;
    onToggleDesktopSidebar?: () => void;
}

const Controls = ({
    desktopSidebarCollapsed,
    onToggleDesktopSidebar,
}: ControlsProps) => {
    const { zoomIn, zoomOut, resetTransform } = useControls();

    return (
        <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-start">
            <div className="flex-1" />
            <div className="pointer-events-auto flex gap-2">
                <ControlButton onClick={() => zoomIn()}>
                    <Plus />
                </ControlButton>
                <ControlButton onClick={() => zoomOut()}>
                    <Minus />
                </ControlButton>
                <ControlButton onClick={() => resetTransform()}>
                    <RotateCcw />
                </ControlButton>
            </div>
            <div className="flex flex-1 justify-end">
                {onToggleDesktopSidebar ? (
                    <ControlButton
                        onClick={onToggleDesktopSidebar}
                        className="pointer-events-auto hidden md:inline-flex"
                        aria-label={
                            desktopSidebarCollapsed
                                ? 'Show settings sidebar'
                                : 'Hide settings sidebar'
                        }
                        title={
                            desktopSidebarCollapsed
                                ? 'Show settings sidebar'
                                : 'Hide settings sidebar'
                        }
                    >
                        {desktopSidebarCollapsed ? (
                            <PanelRightOpen />
                        ) : (
                            <PanelRightClose />
                        )}
                    </ControlButton>
                ) : null}
            </div>
        </div>
    );
};

interface PageProps
    extends Omit<
        ComponentPropsWithoutRef<typeof TransformWrapper>,
        'children'
    > {
    className?: ClassValue;
    desktopSidebarCollapsed?: boolean;
    onToggleDesktopSidebar?: () => void;
}

function Page({
    className,
    desktopSidebarCollapsed,
    onToggleDesktopSidebar,
    ...rest
}: PageProps) {
    return (
        <TransformWrapper
            initialScale={0.8}
            minScale={0.2}
            initialPositionX={0}
            initialPositionY={0}
            {...rest}
        >
            <div
                className={cn(
                    'relative h-full w-full min-w-0 min-h-0',
                    className,
                )}
            >
                <Controls
                    desktopSidebarCollapsed={desktopSidebarCollapsed}
                    onToggleDesktopSidebar={onToggleDesktopSidebar}
                />
                <TransformComponent
                    wrapperClass="!w-full !h-full"
                    wrapperStyle={{
                        width: '100%',
                        height: '100%',
                    }}
                    contentStyle={{
                        width: '100%',
                        height: '100%',
                    }}
                >
                    <div className="flex h-full w-full items-center justify-center">
                        <Sheet />
                    </div>
                </TransformComponent>
            </div>
        </TransformWrapper>
    );
}

export default Page;
