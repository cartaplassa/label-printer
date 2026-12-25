import { Button } from '@label-printer/ui-kit/button';
import { Input } from '@label-printer/ui-kit/input';
import { cn } from '@label-printer/ui-kit/lib/cn';
import {
    Check,
    CornerDownLeft,
    Pencil,
    Square,
    SquareCheck,
    X,
} from 'lucide-react';
import {
    type ComponentPropsWithRef,
    type SubmitEventHandler,
    useEffect,
    useState,
} from 'react';
import { useTranslate } from '@/i18n/use-translate';
import {
    QUEUE_PRESET_NAME_MAX_LENGTH,
    type QueuePreset,
    useQueueActions,
    useQueuePresetActions,
} from '@/store';

interface QueuePresetRowProps {
    preset: QueuePreset;
    isEditMode: boolean;
    isSelected: boolean;
    onToggleSelected: (id: string) => void;
}

export function QueuePresetRow({
    preset,
    isEditMode,
    isSelected,
    onToggleSelected,
}: QueuePresetRowProps) {
    const [isRenaming, setIsRenaming] = useState(false);
    const [name, setName] = useState(preset.name);
    const { applyQueue } = useQueueActions();
    const { renamePreset } = useQueuePresetActions();
    const trimmedName = name.trim();
    const t = useTranslate();

    useEffect(() => {
        if (!isEditMode) setIsRenaming(false);
    }, [isEditMode]);

    const startRenaming = () => {
        setName(preset.name);
        setIsRenaming(true);
    };

    const cancelRenaming = () => {
        setName(preset.name);
        setIsRenaming(false);
    };

    const handleRename: SubmitEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        if (!trimmedName) return;

        renamePreset(preset.id, trimmedName);
        setIsRenaming(false);
    };

    if (isRenaming) {
        return (
            <form onSubmit={handleRename} className="flex items-center gap-1">
                <Input
                    aria-label={t('presets.queue.name')}
                    className="h-7 text-sm"
                    maxLength={QUEUE_PRESET_NAME_MAX_LENGTH}
                    value={name}
                    autoFocus
                    onChange={(event) => setName(event.target.value)}
                    onKeyDown={(event) => {
                        if (event.key === 'Escape') cancelRenaming();
                    }}
                />
                <Button
                    type="submit"
                    disabled={!trimmedName}
                    aria-label={t('presets.applyRename')}
                    title={t('presets.applyRename')}
                >
                    <Check />
                </Button>
                <Button
                    type="button"
                    variant="outline"
                    onClick={cancelRenaming}
                    aria-label={t('presets.cancelRename')}
                    title={t('presets.cancelRename')}
                >
                    <X />
                </Button>
            </form>
        );
    }

    if (isEditMode) {
        return (
            <div className="flex items-center gap-1">
                <PresetName preset={preset} />
                <Button
                    variant={isSelected ? 'default' : 'outline'}
                    onClick={() => onToggleSelected(preset.id)}
                    aria-pressed={isSelected}
                    aria-label={t(
                        isSelected ? 'presets.deselect' : 'presets.select',
                        { name: preset.name },
                    )}
                    title={t(isSelected ? 'common.deselect' : 'common.select')}
                >
                    {isSelected ? <SquareCheck /> : <Square />}
                </Button>
                <Button
                    variant="outline"
                    onClick={startRenaming}
                    aria-label={t('presets.rename', { name: preset.name })}
                    title={t('presets.queue.renameTitle')}
                >
                    <Pencil />
                </Button>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-2">
            <PresetName preset={preset} />
            <div className="flex shrink-0 items-center gap-1">
                <Button
                    variant="outline"
                    onClick={() => applyQueue(preset.items)}
                    aria-label={t('presets.apply', { name: preset.name })}
                    title={t('presets.queue.applyTitle')}
                >
                    <CornerDownLeft />
                </Button>
            </div>
        </div>
    );
}

const PresetName = ({
    preset,
    className,
    ...rest
}: ComponentPropsWithRef<'p'> & { preset: QueuePreset }) => (
    <p
        className={cn('min-w-0 [&&&]:mb-0 flex-1 truncate text-sm pl-2.75')}
        {...rest}
    >
        {preset.name}
        <span className="ml-1 text-xs text-muted-foreground">
            ({preset.items.length})
        </span>
    </p>
);
