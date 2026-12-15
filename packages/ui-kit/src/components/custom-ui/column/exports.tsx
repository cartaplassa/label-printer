import type { ComponentPropsWithRef } from 'react';
import { cn } from '#/lib/cn';

export const Column = ({
    className,
    children,
    ...rest
}: ComponentPropsWithRef<'div'>) => (
    <div className={cn('flex flex-col gap-4', className)} {...rest}>
        {children}
    </div>
);
