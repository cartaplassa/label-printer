import type { ChangeEvent } from 'react';
import { Input } from '@label-printer/ui-kit/input';
import { useConfigActions } from '@/store';

type FilePickerTriggerProps = {
    disabled?: boolean;
    id?: string;
    onChangeData?: (data: string) => void;
    onClear?: () => void;
};

export default function FilePickerTrigger({
    disabled,
    id = 'picture',
    onChangeData,
    onClear,
}: FilePickerTriggerProps) {
    const { updateImage, resetImage } = useConfigActions();

    const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];

        if (!file) {
            if (onClear) onClear();
            else resetImage();
            return;
        }

        const reader = new FileReader();
        reader.onload = (loadEvent) => {
            const result = loadEvent.target?.result;
            if (typeof result === 'string') {
                if (onChangeData) onChangeData(result);
                else updateImage({ data: result });
            }
        };
        reader.readAsDataURL(file);
    };

    return (
        <Input
            disabled={disabled}
            id={id}
            type="file"
            onChange={handleImageChange}
        />
    );
}
