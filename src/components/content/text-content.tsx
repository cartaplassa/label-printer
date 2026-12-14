import { TextFields } from '@/components/fields/text-fields';
import { useConfigActions, useText } from '@/store';

export function TextContent() {
    const text = useText();
    const { updateText } = useConfigActions();
    return <TextFields value={text} onChange={updateText} />;
}
