import { Button } from '@label-printer/ui-kit/button';
import { Input } from '@label-printer/ui-kit/input';
import { cn } from '@label-printer/ui-kit/lib/cn';
import { Save } from 'lucide-react';
import {
    type ComponentPropsWithRef,
    type SubmitEventHandler,
    useState,
} from 'react';
import { useTranslate } from '@/i18n/use-translate';
import {
    QUEUE_PRESET_NAME_MAX_LENGTH,
    useQueueItems,
    useQueuePresetActions,
} from '@/store';

type QueuePresetFormProps = Omit<ComponentPropsWithRef<'form'>, 'children'>;

export function QueuePresetForm({ className, ...rest }: QueuePresetFormProps) {
    const [name, setName] = useState('');
    const items = useQueueItems();
    const { savePreset } = useQueuePresetActions();
    const trimmedName = name.trim();
    const canSave = Boolean(trimmedName) && items.length > 0;
    const t = useTranslate();

    const handleSubmit: SubmitEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        if (!canSave) return;

        savePreset(trimmedName, items);
        setName('');
    };

    return (
        <form
            onSubmit={handleSubmit}
            className={cn('flex items-center gap-2', className)}
            {...rest}
        >
            <Input
                aria-label={t('presets.queue.name')}
                className="flex-1"
                placeholder={t('presets.queue.namePlaceholder')}
                maxLength={QUEUE_PRESET_NAME_MAX_LENGTH}
                value={name}
                onChange={(event) => setName(event.target.value)}
            />
            <Button
                type="submit"
                disabled={!canSave}
                aria-label={t('presets.queue.save')}
                title={t('presets.queue.save')}
            >
                <Save />
            </Button>
        </form>
    );
}
