import { useConfigActions, useText } from '@/store';
import { TextFields } from '@/components/Fields/TextFields';

export function TextContent() {
    const text = useText();
    const { updateText } = useConfigActions();
    return <TextFields value={text} onChange={updateText} />;
}
