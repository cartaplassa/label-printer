import type { ComponentPropsWithRef } from 'react';
import { cn } from '#/lib/cn';

export type ColumnProps = ComponentPropsWithRef<'div'>;

export const Column = ({ className, children, ...rest }: ColumnProps) => (
    <div className={cn('flex flex-col gap-4', className)} {...rest}>
        {children}
    </div>
);
