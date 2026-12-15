import type { Radio as RadioPrimitive } from '@base-ui/react/radio';
import type { RadioGroup as RadioGroupPrimitive } from '@base-ui/react/radio-group';
import {
    RadioGroup as BaseRadioGroup,
    RadioGroupItem as BaseRadioGroupItem,
} from '#/components/ui/radio-group';

export function Group<Value>(props: RadioGroupPrimitive.Props<Value>) {
    // Preserve generic inference in the custom-ui layer (do not touch shadcn component).
    return <BaseRadioGroup {...(props as RadioGroupPrimitive.Props)} />;
}

export function Item(props: RadioPrimitive.Root.Props) {
    return <BaseRadioGroupItem {...props} />;
}

export { Group as RadioGroup, Item as RadioGroupItem };
