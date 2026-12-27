import {
    OctagonX as ErrorIcon,
    Info as InfoIcon,
    type LucideIcon,
    SquareDashedPlus as PlaceholderIcon,
    CircleCheckBig as SuccessIcon,
    TriangleAlert as WarningIcon,
} from 'lucide-react';

export const ALERT_VARIANTS = [
    'default',
    'info',
    'warning',
    'error',
    'success',
    'placeholder',
] as const;

export type AlertVariant = (typeof ALERT_VARIANTS)[number];

export const ALERT_VARIANT_ICONS: Record<AlertVariant, LucideIcon | null> = {
    default: null,
    placeholder: PlaceholderIcon,
    info: InfoIcon,
    warning: WarningIcon,
    error: ErrorIcon,
    success: SuccessIcon,
} as const satisfies Record<AlertVariant, LucideIcon | null>;

export const ALERT_VARIANT_STYLES: Record<AlertVariant, string> = {
    default: '',
    placeholder: '',
    info: 'text-sky-900 border-sky-200 bg-sky-50 dark:border-sky-900 dark:bg-sky-950 dark:text-sky-50',
    warning:
        'text-amber-900 border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-50',
    success:
        'text-lime-900 border-lime-200 bg-lime-50 dark:border-lime-900 dark:bg-lime-950 dark:text-lime-50',
    error: 'text-red-900 border-red-200 bg-red-50 dark:border-red-900 dark:bg-red-950 dark:text-red-50',
} as const satisfies Record<AlertVariant, string>;
