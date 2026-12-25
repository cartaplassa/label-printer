import {
    CircleCheckBig as SuccessIcon,
    Info as InfoIcon,
    type LucideIcon,
    OctagonX as ErrorIcon,
    TriangleAlert as WarningIcon,
    SquareDashedPlus as PlaceholderIcon,
    X as CloseIcon,
} from 'lucide-react';
import {
    type ComponentPropsWithRef,
    type ReactNode,
    type TransitionEvent,
    useLayoutEffect,
    useRef,
    useState,
} from 'react';
import {
    Alert,
    AlertAction,
    AlertDescription,
    AlertTitle,
} from '#/components/ui/alert';
import { cn } from '#/lib/cn';

type TitleProps = ComponentPropsWithRef<typeof AlertTitle>;
type DescriptionProps = ComponentPropsWithRef<typeof AlertDescription>;
type ActionProps = ComponentPropsWithRef<typeof AlertAction>;

type CloseButtonProps = Omit<ComponentPropsWithRef<'button'>, 'children'>;
const CloseButton = ({ className, ...rest }: CloseButtonProps) => (
    <AlertAction>
        <button
            className={cn('cursor-pointer text-card-foreground', className)}
            {...rest}
        >
            <CloseIcon size={16} />
        </button>
    </AlertAction>
);

const ROOT_VARIANTS = ['info', 'warning', 'error', 'success'];
type RootVariant = (typeof ROOT_VARIANTS)[number];
const VARIANT_ICONS: Record<RootVariant, LucideIcon> = {
    placeholder: PlaceholderIcon,
    info: InfoIcon,
    warning: WarningIcon,
    error: ErrorIcon,
    success: SuccessIcon,
} as const;
const VARIANT_STYLES: Record<RootVariant, string> = {
    placeholder: '',
    info: 'text-sky-900 border-sky-200 bg-sky-50 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-50',
    warning:
        'text-amber-900 border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-50',
    success:
        'text-lime-900 border-lime-200 bg-lime-50 dark:border-lime-900 dark:bg-lime-950 dark:text-lime-50',
    error: 'text-red-900 border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950 dark:text-red-50',
};
type RootProps = Omit<ComponentPropsWithRef<typeof Alert>, 'variant'> & {
    variant?: RootVariant;
};

function Root({
    className,
    children,
    variant = 'default',
    ...rest
}: RootProps) {
    const Icon = variant ? VARIANT_ICONS[variant] : null;
    return (
        <Alert
            className={cn('', variant && VARIANT_STYLES[variant], className)}
            {...rest}
            variant="default"
        >
            {Icon && <Icon />}
            {children}
        </Alert>
    );
}

type CollapseProps = ComponentPropsWithRef<'div'> & {
    open: boolean;
    children: ReactNode;
};

function Collapse({
    open,
    children,
    className,
    style,
    ...rest
}: CollapseProps) {
    const contentRef = useRef<HTMLDivElement>(null);
    const [mounted, setMounted] = useState(open);
    const [height, setHeight] = useState<number | undefined>(undefined);

    useLayoutEffect(() => {
        if (open) setMounted(true);
    }, [open]);

    useLayoutEffect(() => {
        if (!mounted) return;
        const el = contentRef.current;
        if (!el) return;

        if (open) {
            setHeight(el.scrollHeight);
            const frame = requestAnimationFrame(() => setHeight(undefined));
            return () => cancelAnimationFrame(frame);
        }

        setHeight(el.scrollHeight);
        const frame = requestAnimationFrame(() => setHeight(0));
        return () => cancelAnimationFrame(frame);
    }, [mounted, open]);

    const handleTransitionEnd = (event: TransitionEvent<HTMLDivElement>) => {
        if (
            event.target !== event.currentTarget ||
            event.propertyName !== 'height'
        )
            return;
        if (!open) setMounted(false);
    };

    if (!mounted) return null;

    return (
        <div
            aria-hidden={!open}
            className={cn(
                'overflow-hidden transition-[height] duration-200 ease-out',
                className,
            )}
            onTransitionEnd={handleTransitionEnd}
            style={{
                height: height === undefined ? 'auto' : `${height}px`,
                ...style,
            }}
            {...rest}
        >
            <div ref={contentRef}>{children}</div>
        </div>
    );
}

export {
    Collapse,
    type ActionProps,
    AlertAction as Action,
    AlertDescription as Description,
    AlertTitle as Title,
    CloseButton,
    type CloseButtonProps,
    type DescriptionProps,
    Root,
    type RootProps,
    type TitleProps,
};
