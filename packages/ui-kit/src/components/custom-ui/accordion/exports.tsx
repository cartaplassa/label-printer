import type { Accordion as BaseAccordion } from '@base-ui/react/accordion';
import type { ReactNode } from 'react';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from '#/components/ui/accordion';
import { cn } from '#/lib/cn';

type RootProps = BaseAccordion.Root.Props;
type ItemProps = BaseAccordion.Item.Props;
type TriggerProps = BaseAccordion.Trigger.Props;
type ContentProps = BaseAccordion.Panel.Props;

interface ItemPresetProps extends Omit<ItemProps, 'title'> {
    isGrid?: boolean;
    title: ReactNode;
    children: ReactNode;
}

export function ItemPreset({
    className,
    title,
    children,
    isGrid,
    ...props
}: ItemPresetProps) {
    return (
        <AccordionItem className={cn(className)} {...props}>
            <AccordionTrigger className="px-2 cursor-pointer">
                <b>{title}</b>
            </AccordionTrigger>
            <AccordionContent
                className={cn(
                    'gap-4 text-balance overflow-visible p-2',
                    isGrid
                        ? 'grid grid-cols-[min-content_1fr_min-content]'
                        : 'flex flex-col',
                )}
            >
                {children}
            </AccordionContent>
        </AccordionItem>
    );
}

export type {
    ContentProps,
    ItemProps,
    ItemPresetProps,
    RootProps,
    TriggerProps,
};
export {
    Accordion as Root,
    AccordionContent as Content,
    AccordionItem as Item,
    AccordionTrigger as Trigger,
};
