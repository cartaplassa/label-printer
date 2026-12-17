import { Button } from '@label-printer/ui-kit/button';
import { Input } from '@label-printer/ui-kit/input';
import { cn } from '@label-printer/ui-kit/lib/cn';
import { Save } from 'lucide-react';
import {
    type ComponentPropsWithRef,
    type SubmitEventHandler,
    useState,
} from 'react';
import { PRESET_NAME_MAX_LENGTH, usePresetActions, useSheet } from '@/store';

type PresetFormProps = Omit<ComponentPropsWithRef<'form'>, 'children'>;

export function PresetForm({ className, ...rest }: PresetFormProps) {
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
        <form
            onSubmit={handleSubmit}
            className={cn('flex items-center gap-2', className)}
            {...rest}
        >
            <Input
                aria-label="Preset name"
                className="flex-1"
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
