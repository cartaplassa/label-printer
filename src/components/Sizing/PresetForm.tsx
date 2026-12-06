import { Save } from 'lucide-react';
import { type SubmitEventHandler, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    PRESET_NAME_MAX_LENGTH,
    useSheet,
    usePresetActions,
} from '@/store';

export function PresetForm() {
    const [name, setName] = useState('');
    const sheet = useSheet();
    const { savePreset } = usePresetActions();
    const trimmedName = name.trim();

    const handleSubmit: SubmitEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        if (!trimmedName) return;

        savePreset(trimmedName, sheet);
        setName('');
    };

    return (
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <Input
                aria-label="Preset name"
                placeholder="Preset name"
                maxLength={PRESET_NAME_MAX_LENGTH}
                value={name}
                onChange={(event) => setName(event.target.value)}
            />
            <Button
                type="submit"
                disabled={!trimmedName}
                aria-label="Save preset"
                title="Save preset"
            >
                <Save />
            </Button>
        </form>
    );
}
