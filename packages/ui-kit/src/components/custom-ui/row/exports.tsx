import type { ComponentPropsWithRef } from 'react';
import { cn } from '#/lib/cn';

export type RowProps = ComponentPropsWithRef<'div'>;

export const Row = ({ className, children, ...rest }: RowProps) => (
    <div className={cn('flex items-center gap-2', className)} {...rest}>
        {children}
    </div>
);
