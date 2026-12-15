import type { ClassValue } from 'clsx';
import {
    type ComponentProps,
    type Ref,
    useId,
    useLayoutEffect,
    useRef,
    useState,
} from 'react';
import { Textarea } from '#/components/ui/textarea';
import { cn } from '#/lib/cn';

function mergeRefs<T>(...refs: Array<Ref<T> | undefined>) {
    return (node: T | null) => {
        for (const ref of refs) {
            if (!ref) continue;
            if (typeof ref === 'function') ref(node);
            else ref.current = node;
        }
    };
}

export function useAutosizeTextarea(
    ref: { current: HTMLTextAreaElement | null },
    value: ComponentProps<'textarea'>['value'],
    maxHeight?: number,
) {
    // biome-ignore lint/correctness/useExhaustiveDependencies: re-measure when content value changes; ref identity is stable and ref.current is read intentionally.
    useLayoutEffect(() => {
        const el = ref.current;
        if (!el) return;

        el.style.height = 'auto';
        const border = el.offsetHeight - el.clientHeight;
        const nextHeight = el.scrollHeight + border;

        if (maxHeight !== undefined && nextHeight > maxHeight) {
            el.style.height = `${maxHeight}px`;
            el.style.overflowY = 'auto';
        } else {
            el.style.height = `${nextHeight}px`;
            el.style.overflowY = 'hidden';
        }
    }, [value, maxHeight]);
}

export type ExpandableTextareaProps = Omit<
    ComponentProps<'textarea'>,
    'children'
> & {
    containerClassName?: ClassValue;
    label?: string;
    maxHeight?: number;
};

export function ExpandableTextarea({
    className,
    containerClassName,
    value,
    defaultValue,
    label,
    placeholder,
    maxHeight,
    ref,
    onChange,
    id: passedId,
    rows = 1,
    ...props
}: ExpandableTextareaProps) {
    const generatedId = useId();
    const id = passedId ?? generatedId;
    const innerRef = useRef<HTMLTextAreaElement>(null);
    const [localValue, setLocalValue] = useState(
        typeof defaultValue === 'string' || typeof defaultValue === 'number'
            ? String(defaultValue)
            : Array.isArray(defaultValue)
              ? defaultValue.join('\n')
              : '',
    );

    const currentValue = value ?? localValue;
    useAutosizeTextarea(innerRef, currentValue, maxHeight);

    return (
        <div
            className={cn(
                'my-1.75 flex min-h-9 min-w-0 max-w-full flex-1 flex-col justify-center',
                containerClassName,
            )}
        >
            <Textarea
                className={cn(
                    'resize-none wrap-break-word leading-tight',
                    label && 'pt-4 not-focus:placeholder:opacity-0',
                    label && !placeholder && '[&]:placeholder:opacity-0',
                    className,
                )}
                id={id}
                onChange={(e) => {
                    onChange?.(e);
                    if (value === undefined) {
                        setLocalValue(e.target.value);
                    }
                }}
                placeholder={placeholder || label}
                ref={mergeRefs(ref, innerRef)}
                rows={rows}
                {...(value !== undefined ? { value } : { defaultValue })}
                {...props}
            />
        </div>
    );
}
