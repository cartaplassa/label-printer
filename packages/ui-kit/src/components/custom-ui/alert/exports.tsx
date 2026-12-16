import {
    CircleCheckBig,
    Info,
    type LucideIcon,
    OctagonX,
    TriangleAlert,
    X,
} from 'lucide-react';
import type { ComponentPropsWithRef, MouseEventHandler } from 'react';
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
            <X size={16} />
        </button>
    </AlertAction>
);

const ROOT_VARIANTS = ['info', 'warning', 'error', 'success'];
type RootVariant = (typeof ROOT_VARIANTS)[number];
const VARIANT_ICONS: Record<RootVariant, LucideIcon> = {
    info: Info,
    warning: TriangleAlert,
    error: OctagonX,
    success: CircleCheckBig,
} as const;
const VARIANT_STYLES: Record<RootVariant, string> = {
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

function Root({ className, children, variant, ...rest }: RootProps) {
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

export {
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
