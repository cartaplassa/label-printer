import { cn } from '@label-printer/ui-kit/lib/cn';
import { useTranslate } from '@/i18n/use-translate';
import { useEffect, useRef } from 'react';
import { SettingsContent } from './settings';

const SIDEBAR_MIN_WIDTH = 320;
const SIDEBAR_MAX_WIDTH = 720;
export const SIDEBAR_DEFAULT_WIDTH = 420;
const SIDEBAR_KEYBOARD_RESIZE_STEP = 10;

interface DesktopSettingsWrapperProps {
    collapsed: boolean;
    width: number;
    onWidthChange: (width: number) => void;
}

export function DesktopSettingsWrapper({
    collapsed,
    width: rawWidth,
    onWidthChange,
}: DesktopSettingsWrapperProps) {
    const t = useTranslate();
    const dragRef = useRef<{
        startX: number;
        startWidth: number;
        pointerId: number;
    } | null>(null);

    useEffect(() => {
        return () => {
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        };
    }, []);

    if (collapsed) {
        return null;
    }

    const clampWidth = (next: number) => {
        const maxByViewport =
            typeof window !== 'undefined'
                ? Math.max(SIDEBAR_MIN_WIDTH, window.innerWidth - 320)
                : SIDEBAR_MAX_WIDTH;
        const max = Math.min(SIDEBAR_MAX_WIDTH, maxByViewport);
        return Math.min(max, Math.max(SIDEBAR_MIN_WIDTH, next));
    };

    const width = clampWidth(rawWidth);

    const onPointerDown: React.PointerEventHandler<HTMLHRElement> = (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        dragRef.current = {
            startX: e.clientX,
            startWidth: width,
            pointerId: e.pointerId,
        };
        e.currentTarget.setPointerCapture(e.pointerId);
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
    };

    const onPointerMove: React.PointerEventHandler<HTMLHRElement> = (e) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== e.pointerId) return;
        const delta = drag.startX - e.clientX;
        onWidthChange(clampWidth(drag.startWidth + delta));
    };

    const stopDrag: React.PointerEventHandler<HTMLHRElement> = (e) => {
        const drag = dragRef.current;
        if (!drag || drag.pointerId !== e.pointerId) return;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId);
        }
        dragRef.current = null;
        document.body.style.cursor = '';
        document.body.style.userSelect = '';
    };

    const onKeyDown: React.KeyboardEventHandler<HTMLHRElement> = (e) => {
        switch (e.key) {
            case 'ArrowUp':
            case 'ArrowLeft':
                onWidthChange(clampWidth(width + SIDEBAR_KEYBOARD_RESIZE_STEP));
                return;
            case 'ArrowDown':
            case 'ArrowRight':
                onWidthChange(clampWidth(width - SIDEBAR_KEYBOARD_RESIZE_STEP));
                return;
        }
    };

    return (
        <aside
            className="relative hidden h-full shrink-0 border-l border-stone-500 bg-background md:flex"
            style={{ width }}
            aria-label={t('settings.sidebarLabel')}
        >
            <hr
                tabIndex={0}
                aria-orientation="vertical"
                aria-label={t('settings.resize')}
                aria-valuenow={width}
                aria-valuemin={SIDEBAR_MIN_WIDTH}
                aria-valuemax={SIDEBAR_MAX_WIDTH}
                className={cn(
                    'absolute inset-y-0 left-0 z-20 m-0 h-full w-2 -translate-x-1/2 cursor-col-resize touch-none border-0 bg-transparent ',
                    'before:mx-auto before:block before:h-full before:w-px before:bg-transparent',
                    '[:hover,:focus]:before:ring',
                    '[:hover,:focus]:before:bg-stone-400 [:hover,:focus]:before:ring-stone-400',
                    'dark:[:hover,:focus]:before:bg-stone-500 dark:[:hover,:focus]:before:ring-stone-500',
                    'focus:outline-0',
                )}
                onPointerDown={onPointerDown}
                onPointerMove={onPointerMove}
                onPointerUp={stopDrag}
                onPointerCancel={stopDrag}
                onKeyDown={onKeyDown}
            />
            <div className="flex h-full w-full min-w-0 flex-col">
                <SettingsContent />
            </div>
        </aside>
    );
}
