import type { Select as SelectPrimitive } from '@base-ui/react/select';
import {
    Select as BaseSelect,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectScrollDownButton,
    SelectScrollUpButton,
    SelectSeparator,
    SelectTrigger,
    SelectValue,
} from '#/components/ui/select';

export function Root<Value, Multiple extends boolean | undefined = false>(
    props: SelectPrimitive.Root.Props<Value, Multiple>,
) {
    return (
        <BaseSelect
            {...(props as SelectPrimitive.Root.Props<Value, Multiple>)}
        />
    );
}

export {
    SelectContent as Content,
    SelectGroup as Group,
    SelectItem as Item,
    SelectLabel as Label,
    SelectScrollDownButton as ScrollDownButton,
    SelectScrollUpButton as ScrollUpButton,
    SelectSeparator as Separator,
    SelectTrigger as Trigger,
    SelectValue as Value,
};
