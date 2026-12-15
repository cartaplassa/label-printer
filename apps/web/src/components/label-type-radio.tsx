import { type ComponentPropsWithRef, useId } from 'react';
import { Field } from '@label-printer/ui-kit/field';
import { Radio } from '@label-printer/ui-kit/radio';

import { capitalize } from '@/lib/capitalize';

export type LabelTypeRadioProps = ComponentPropsWithRef<typeof Field.Root> & {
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
        <Field.Root orientation="horizontal" {...rest}>
            <Radio.Item id={id} value={labelType} />
            <Field.Content>
                <label htmlFor={id}>{capitalize(labelType)}</label>
            </Field.Content>
        </Field.Root>
    );
}
