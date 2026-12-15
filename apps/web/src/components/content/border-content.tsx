import { BorderFields } from '@/components/fields/border-fields';
import { useConfigActions, useLabel } from '@/store';

export function BorderContent() {
    const label = useLabel();
    const { updateLabel } = useConfigActions();
    return <BorderFields label={label} onChange={updateLabel} />;
}
