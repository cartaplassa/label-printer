import type { ReactNode } from 'react';
import {
    toast as sonnerToast,
    type ExternalToast as ToastOptions,
} from 'sonner';
import { Alert } from '#/components/custom-ui/alert';
import { cn } from '#/lib/cn';
import { ALERT_VARIANTS } from '../alert/variants';

type AlertVariant = Exclude<Alert.RootProps['variant'], undefined>;

type ToastFunction = (
    children: ReactNode,
    options?: ToastOptions,
) => string | number;

const createToast =
    (variant: AlertVariant): ToastFunction =>
    (children, options) =>
        sonnerToast.custom(
            (id) => (
                <Toast id={id} variant={variant}>
                    {children}
                </Toast>
            ),
            options,
        );

export const toast = ALERT_VARIANTS.reduce(
    (acc, val) => {
        acc[val] = createToast(val);
        return acc;
    },
    {} as Record<AlertVariant, ToastFunction>,
);

type ToastProps = Omit<Alert.PresetProps, 'id'> & {
    id?: number | string;
};
function Toast(props: ToastProps) {
    const { id, onClose, className, children, ...rest } = props;

    return (
        <Alert.Preset
            className={cn('w-fit', className)}
            id={String(id)}
            onClose={() => {
                sonnerToast.dismiss(id);
                onClose?.();
            }}
            {...rest}
        >
            {children}
        </Alert.Preset>
    );
}
