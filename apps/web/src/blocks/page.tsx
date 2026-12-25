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
import { LabelCell } from '@/components/label-cell';
import { Button } from '@label-printer/ui-kit/button';
import { generateBarcodeDataUrl } from '@/domain/barcode';
import { getBarcodeValues } from '@/domain/barcode-serial';
import { formatLength, formatSides } from '@/domain/paper';
import { buildPrintCss } from '@/domain/print-css';
import { expandQueueItems, type QueueCell } from '@/domain/queue';
import { cn, type ClassValue } from '@label-printer/ui-kit/lib/cn';
import { useTranslate } from '@/i18n/use-translate';
import {
    useBarcode,
    useGridLayout,
    useImage,
    useLabel,
    useQueueItems,
    useQueueMode,
    useSheet,
    useText,
} from '@/store';

interface SheetProps extends ComponentPropsWithoutRef<'div'> {}

function chunk<T>(items: T[], size: number): T[][] {
    if (size <= 0) return [items];
    if (items.length === 0) return [[]];
    const pages: T[][] = [];
    for (let i = 0; i < items.length; i += size)
        pages.push(items.slice(i, i + size));
    return pages;
}

function Sheet({ className, ...rest }: SheetProps) {
    const image = useImage();
    const text = useText();
    const barcode = useBarcode();
    const label = useLabel();
    const sheet = useSheet();
    const layout = useGridLayout();
    const mode = useQueueMode();
    const queueItems = useQueueItems();
    const { paper, cellCount } = layout;

    const repeatBarcodeImage = useMemo(
        () =>
            label.type === 'barcode' && barcode.mode === 'repeat'
                ? generateBarcodeDataUrl(barcode).url
                : '',
        [label.type, barcode],
    );

    const serialImages = useMemo(() => {
        if (label.type !== 'barcode' || barcode.mode !== 'serial') return [];
        return getBarcodeValues(barcode).values.map(
            (value) => generateBarcodeDataUrl({ ...barcode, data: value }).url,
        );
    }, [label.type, barcode]);

    const regularPages = useMemo(() => {
        if (label.type === 'barcode' && barcode.mode === 'serial') {
            const perPage = Math.max(cellCount, 0);
            if (perPage === 0) return [[] as string[]];
            if (serialImages.length === 0) return [[] as string[]];
            return chunk(serialImages, perPage);
        }
        return [Array.from({ length: cellCount }, () => '')];
    }, [label.type, barcode.mode, cellCount, serialImages]);

    const queueCells = useMemo(
        () => expandQueueItems(queueItems),
        [queueItems],
    );
    const queuePages = useMemo(() => {
        const perPage = Math.max(cellCount, 0);
        if (perPage === 0) return [[] as QueueCell[]];
        if (queueCells.length === 0) return [[] as QueueCell[]];
        return chunk(queueCells, perPage);
    }, [queueCells, cellCount]);

    const pages = mode === 'queue' ? queuePages : regularPages;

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
                    barcodeImage: mode === 'queue' ? '' : repeatBarcodeImage,
                    includeCellStyles: mode !== 'queue',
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
                        {mode === 'queue'
                            ? (pageValues as QueueCell[]).map((cell) => {
                                  const paddingOverflows =
                                      sheet.width <=
                                          cell.label.paddings.left +
                                              cell.label.paddings.right ||
                                      sheet.height <=
                                          cell.label.paddings.top +
                                              cell.label.paddings.bottom;
                                  return (
                                      <div
                                          className="CELL"
                                          key={cell.key}
                                          style={{
                                              padding: formatSides(
                                                  cell.label.paddings,
                                                  paper.unit,
                                              ),
                                              outlineWidth:
                                                  cell.label.borderWidth > 0
                                                      ? `${cell.label.borderWidth}pt`
                                                      : '0',
                                              outlineOffset:
                                                  cell.label.borderWidth > 0
                                                      ? `-${cell.label.borderWidth}pt`
                                                      : '0',
                                              outlineColor:
                                                  cell.label.borderColor,
                                              outlineStyle:
                                                  cell.label.borderStyle,
                                          }}
                                      >
                                          {!paddingOverflows ? (
                                              <LabelCell
                                                  label={cell.label}
                                                  content={cell.content}
                                                  unit={paper.unit}
                                                  width={sheet.width}
                                                  height={sheet.height}
                                                  frameless
                                              />
                                          ) : null}
                                      </div>
                                  );
                              })
                            : (pageValues as string[]).map((value, i) => (
                                  // biome-ignore lint/suspicious/noArrayIndexKey: grid cells have no stable identity
                                  <div className="CELL" key={i}>
                                      {!(
                                          sheet.width <=
                                              label.paddings.left +
                                                  label.paddings.right ||
                                          sheet.height <=
                                              label.paddings.top +
                                                  label.paddings.bottom
                                      ) &&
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
    const t = useTranslate();

    return (
        <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-start">
            <div className="flex-1" />
            <div className="pointer-events-auto flex gap-2">
                <ControlButton
                    onClick={() => zoomIn()}
                    aria-label={t('controls.zoomIn')}
                    title={t('controls.zoomIn')}
                >
                    <Plus />
                </ControlButton>
                <ControlButton
                    onClick={() => zoomOut()}
                    aria-label={t('controls.zoomOut')}
                    title={t('controls.zoomOut')}
                >
                    <Minus />
                </ControlButton>
                <ControlButton
                    onClick={() => resetTransform()}
                    aria-label={t('controls.resetZoom')}
                    title={t('controls.resetZoom')}
                >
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
                                ? t('settings.showSidebar')
                                : t('settings.hideSidebar')
                        }
                        title={
                            desktopSidebarCollapsed
                                ? t('settings.showSidebar')
                                : t('settings.hideSidebar')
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
            centerOnInit
            limitToBounds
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
                >
                    <div className="p-6">
                        <Sheet />
                    </div>
                </TransformComponent>
            </div>
        </TransformWrapper>
    );
}

export default Page;
