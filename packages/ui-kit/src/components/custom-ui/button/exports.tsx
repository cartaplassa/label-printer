import type { ComponentProps } from 'react';
import { Button as ShadButton } from '#/components/ui/button';
import { cn } from '#/lib/cn';

export type ButtonProps = ComponentProps<typeof ShadButton>;
export const Button = ({ className, children, ...rest }: ButtonProps) => (
    <ShadButton className={cn('cursor-pointer', className)} {...rest}>
        {children}
    </ShadButton>
);
