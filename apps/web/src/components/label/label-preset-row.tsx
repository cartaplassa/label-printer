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
    LABEL_PRESET_NAME_MAX_LENGTH,
    type LabelPreset,
    useConfigActions,
    useLabelPresetActions,
} from '@/store';

interface LabelPresetRowProps {
    preset: LabelPreset;
    isEditMode: boolean;
    isSelected: boolean;
    onToggleSelected: (id: string) => void;
}

export function LabelPresetRow({
    preset,
    isEditMode,
    isSelected,
    onToggleSelected,
}: LabelPresetRowProps) {
    const [isRenaming, setIsRenaming] = useState(false);
    const [name, setName] = useState(preset.name);
    const { applyLabelPreset } = useConfigActions();
    const { renamePreset } = useLabelPresetActions();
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
                    aria-label={t('presets.label.name')}
                    className="h-7 text-sm"
                    maxLength={LABEL_PRESET_NAME_MAX_LENGTH}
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
                <PresetName>{preset.name}</PresetName>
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
                    title={t('presets.label.renameTitle')}
                >
                    <Pencil />
                </Button>
            </div>
        );
    }

    return (
        <div className="flex items-center gap-2">
            <PresetName>{preset.name}</PresetName>
            <div className="flex shrink-0 items-center gap-1">
                <Button
                    variant="outline"
                    onClick={() =>
                        applyLabelPreset({
                            label: preset.label,
                            image: preset.image,
                            text: preset.text,
                            barcode: preset.barcode,
                        })
                    }
                    aria-label={t('presets.apply', { name: preset.name })}
                    title={t('presets.label.applyTitle')}
                >
                    <CornerDownLeft />
                </Button>
            </div>
        </div>
    );
}

const PresetName = ({
    className,
    children,
    ...rest
}: ComponentPropsWithRef<'p'>) => (
    <p
        className={cn('min-w-0 [&&&]:mb-0 flex-1 truncate text-sm pl-2.75')}
        {...rest}
    >
        {children}
    </p>
);
