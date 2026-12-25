import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { cn } from '@label-printer/ui-kit/lib/cn';
import { useTranslate } from '@/i18n/use-translate';
import { SettingsContent } from './settings';

const MOBILE_HANDLE_HEIGHT = 44;
const MOBILE_PEEK_HEIGHT = 200;
const MOBILE_DRAG_THRESHOLD = 0.15;

interface MobileSettingsWrapperProps {
    open: boolean;
    onOpen: () => void;
    onClose: () => void;
}

export function MobileSettingsWrapper({
    open,
    onOpen,
    onClose,
}: MobileSettingsWrapperProps) {
    const t = useTranslate();
    const [dragTranslate, setDragTranslate] = useState<number | null>(null);
    const [panelHeight, setPanelHeight] = useState(0);
    const panelRef = useRef<HTMLDivElement>(null);
    const startRef = useRef<{
        y: number;
        translate: number;
        startedOpen: boolean;
    } | null>(null);

    const closedTranslate = () =>
        Math.max(0, panelHeight - MOBILE_HANDLE_HEIGHT);
    const currentTranslate = () => {
        if (dragTranslate !== null) return dragTranslate;
        return open ? 0 : closedTranslate();
    };

    useLayoutEffect(() => {
        const panel = panelRef.current;
        if (!panel) return;
        const updateHeight = () => setPanelHeight(panel.offsetHeight);
        updateHeight();
        const observer = new ResizeObserver(updateHeight);
        observer.observe(panel);
        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        if (!open) return;
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        window.addEventListener('keydown', onKeyDown);
        return () => {
            window.removeEventListener('keydown', onKeyDown);
            document.body.style.overflow = prevOverflow;
        };
    }, [open, onClose]);

    useEffect(() => {
        if (!open) setDragTranslate(null);
    }, [open]);

    useEffect(() => {
        return () => {
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        };
    }, []);

    const toggleOpen = () => (open ? onClose() : onOpen());

    const beginDrag = (clientY: number) => {
        startRef.current = {
            y: clientY,
            translate: currentTranslate(),
            startedOpen: open,
        };
        document.body.style.cursor = 'grabbing';
        document.body.style.userSelect = 'none';
    };

    const updateDrag = (clientY: number) => {
        const start = startRef.current;
        if (!start) return;
        const delta = clientY - start.y;
        const next = Math.min(
            closedTranslate(),
            Math.max(0, start.translate + delta),
        );
        setDragTranslate(next);
    };

    const endDrag = () => {
        const start = startRef.current;
        if (!start) return;
        const translate = dragTranslate ?? start.translate;
        const range = closedTranslate();
        startRef.current = null;
        setDragTranslate(null);
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
        if (start.startedOpen) {
            if (translate >= range * MOBILE_DRAG_THRESHOLD) onClose();
            else onOpen();
        } else {
            if (translate <= range * (1 - MOBILE_DRAG_THRESHOLD)) onOpen();
            else onClose();
        }
    };

    const onHandlePointerDown: React.PointerEventHandler<HTMLDivElement> = (
        e,
    ) => {
        if (e.button !== 0) return;
        e.preventDefault();
        beginDrag(e.clientY);
        e.currentTarget.setPointerCapture(e.pointerId);
    };

    const onHandlePointerMove: React.PointerEventHandler<HTMLDivElement> = (
        e,
    ) => {
        if (!startRef.current) return;
        updateDrag(e.clientY);
    };

    const onHandlePointerUp: React.PointerEventHandler<HTMLDivElement> = (
        e,
    ) => {
        if (!startRef.current) return;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
        }
        endDrag();
    };

    const onKeyDown: React.KeyboardEventHandler<HTMLDivElement> = (e) => {
        switch (e.key) {
            case 'ArrowUp':
                onOpen();
                return;
            case 'ArrowDown':
                onClose();
                return;
            case ' ':
                toggleOpen();
                return;
        }
    };

    const translate = currentTranslate();
    const closed = closedTranslate();
    const isVisiblyOpen = translate < closed - 1;

    // Test if UX gets better
    const backdropOpacity = 0;
    // closed > 0 ? Math.max(0, Math.min(1, 1 - translate / closed)) * 0.2 : 0;

    return (
        <div className="md:hidden">
            {isVisiblyOpen ? (
                <div
                    aria-hidden="true"
                    className="fixed inset-0 z-40 bg-black transition-opacity pointer-events-none"
                    style={{ opacity: backdropOpacity }}
                />
            ) : null}
            <div
                ref={panelRef}
                role="dialog"
                aria-modal={open}
                aria-label={t('settings.modalLabel')}
                className={cn(
                    'fixed inset-x-0 bottom-0 z-50 flex flex-col',
                    'border-t border-stone-500 bg-background',
                    dragTranslate === null &&
                        panelHeight > 0 &&
                        'transition-transform duration-200 ease-out',
                )}
                style={{
                    transform: `translateY(${translate}px)`,
                    maxHeight: `calc(100dvh - ${MOBILE_PEEK_HEIGHT}px)`,
                }}
            >
                <div
                    className={cn(
                        'flex h-11 shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing',
                        '[:hover,:focus]:bg-stone-100 dark:[:hover,:focus]:bg-stone-800',
                    )}
                    // biome-ignore lint/a11y/useSemanticElements: styled modal handle
                    role="separator"
                    aria-label={t('settings.toggleModal')}
                    tabIndex={0}
                    aria-valuenow={Number(open)}
                    aria-valuemin={0}
                    aria-valuemax={1}
                    onPointerDown={onHandlePointerDown}
                    onPointerMove={onHandlePointerMove}
                    onPointerUp={onHandlePointerUp}
                    onPointerCancel={onHandlePointerUp}
                    onKeyDown={onKeyDown}
                >
                    <div className="h-1.5 w-12 rounded-full bg-stone-300 dark:bg-stone-600" />
                </div>
                <div className="flex min-h-0 flex-1 flex-col overflow-hidden pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
                    <SettingsContent />
                </div>
            </div>
        </div>
    );
}
