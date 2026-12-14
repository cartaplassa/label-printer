import { type ComponentPropsWithRef, useId } from 'react';
import { Field, FieldContent } from '@/components/ui/field';
import { RadioGroupItem } from '@/components/ui/radio-group';
import { capitalize } from '@/lib/capitalize';

export type LabelTypeRadioProps = ComponentPropsWithRef<typeof Field> & {
    labelType: string;
};

// Good model, but doesn't work when settings
// are duplicated for mobile/desktop
// id={`${item.id}-type-${labelType}`}
export function LabelTypeRadio({
    id: extId,
    labelType,
    ...rest
}: LabelTypeRadioProps) {
    const intId = useId();
    const id = extId ?? intId;

    return (
        <Field orientation="horizontal" {...rest}>
            <RadioGroupItem id={id} value={labelType} />
            <FieldContent>
                <label htmlFor={id}>{capitalize(labelType)}</label>
            </FieldContent>
        </Field>
    );
}
