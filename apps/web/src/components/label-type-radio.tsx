import { type ComponentPropsWithRef, useId } from 'react';
import { Field } from '@label-printer/ui-kit/field';
import { Radio } from '@label-printer/ui-kit/radio';

import type { LabelType } from '@/domain/config';
import { labelTypeKey } from '@/i18n/keys';
import { useTranslate } from '@/i18n/use-translate';

export type LabelTypeRadioProps = ComponentPropsWithRef<typeof Field.Root> & {
    labelType: LabelType;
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
    const t = useTranslate();

    return (
        <Field.Root orientation="horizontal" {...rest}>
            <Radio.Item id={id} value={labelType} />
            <Field.Content>
                <label htmlFor={id}>{t(labelTypeKey(labelType))}</label>
            </Field.Content>
        </Field.Root>
    );
}
