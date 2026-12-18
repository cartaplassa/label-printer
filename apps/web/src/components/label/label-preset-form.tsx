import { Button } from '@label-printer/ui-kit/button';
import { Input } from '@label-printer/ui-kit/input';
import { cn } from '@label-printer/ui-kit/lib/cn';
import { Save } from 'lucide-react';
import {
    type ComponentPropsWithRef,
    type SubmitEventHandler,
    useState,
} from 'react';
import {
    LABEL_PRESET_NAME_MAX_LENGTH,
    useBarcode,
    useImage,
    useLabel,
    useLabelPresetActions,
    useText,
} from '@/store';

type LabelPresetFormProps = Omit<ComponentPropsWithRef<'form'>, 'children'>;

export function LabelPresetForm({ className, ...rest }: LabelPresetFormProps) {
    const [name, setName] = useState('');
    const label = useLabel();
    const image = useImage();
    const text = useText();
    const barcode = useBarcode();
    const { savePreset } = useLabelPresetActions();
    const trimmedName = name.trim();

    const handleSubmit: SubmitEventHandler<HTMLFormElement> = (event) => {
        event.preventDefault();
        if (!trimmedName) return;

        savePreset(trimmedName, { label, image, text, barcode });
        setName('');
    };

    return (
        <form
            onSubmit={handleSubmit}
            className={cn('flex items-center gap-2', className)}
            {...rest}
        >
            <Input
                aria-label="Label preset name"
                className="flex-1"
                placeholder="Label name"
                maxLength={LABEL_PRESET_NAME_MAX_LENGTH}
                value={name}
                onChange={(event) => setName(event.target.value)}
            />
            <Button
                type="submit"
                disabled={!trimmedName}
                aria-label="Save label preset"
                title="Save label preset"
            >
                <Save />
            </Button>
        </form>
    );
}
