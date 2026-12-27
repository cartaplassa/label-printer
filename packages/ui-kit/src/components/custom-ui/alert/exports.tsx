import { X as CloseIcon } from 'lucide-react';
import {
    type ComponentPropsWithRef,
    type ReactNode,
    type TransitionEvent,
    useLayoutEffect,
    useRef,
    useState,
} from 'react';
import {
    AlertAction as Action,
    Alert,
    AlertDescription as Description,
    AlertTitle as Title,
} from '#/components/ui/alert';
import { cn } from '#/lib/cn';
import {
    ALERT_VARIANT_ICONS,
    ALERT_VARIANT_STYLES,
    type AlertVariant,
} from './variants';

type TitleProps = ComponentPropsWithRef<typeof Title>;
type DescriptionProps = ComponentPropsWithRef<typeof Description>;
type ActionProps = ComponentPropsWithRef<typeof Action>;

type CloseButtonProps = Omit<ComponentPropsWithRef<'button'>, 'children'>;
const CloseButton = ({ className, ...rest }: CloseButtonProps) => (
    <Action>
        <button
            className={cn('cursor-pointer text-card-foreground', className)}
            {...rest}
        >
            <CloseIcon size={16} />
        </button>
    </Action>
);

type RootProps = Omit<ComponentPropsWithRef<typeof Alert>, 'variant'> & {
    variant?: AlertVariant;
};

function Root({ className, children, variant, ...rest }: RootProps) {
    const Icon = variant ? ALERT_VARIANT_ICONS[variant] : null;
    return (
        <Alert
            className={cn(
                '',
                variant && ALERT_VARIANT_STYLES[variant],
                className,
            )}
            {...rest}
            variant="default"
        >
            {Icon && <Icon />}
            {children}
        </Alert>
    );
}

type PresetProps = Omit<RootProps, 'children'> & {
    title?: string;
    children?: ReactNode;
    onClose?: () => void;
};

function Preset({ title, children, onClose, ...rest }: PresetProps) {
    return (
        <Root {...rest}>
            {title && <Title>{title}</Title>}
            <Description>{children}</Description>
            {onClose && <CloseButton onClick={onClose} />}
        </Root>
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
    Action,
    type ActionProps,
    CloseButton,
    type CloseButtonProps,
    Collapse,
    Description,
    type DescriptionProps,
    Preset,
    type PresetProps,
    Root,
    type RootProps,
    Title,
    type TitleProps,
};
