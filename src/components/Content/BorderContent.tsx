import { useConfigActions, useLabel } from '@/store';
import { BorderFields } from '@/components/Fields/BorderFields';

export function BorderContent() {
    const label = useLabel();
    const { updateLabel } = useConfigActions();
    return <BorderFields label={label} onChange={updateLabel} />;
}
