import FilePickerTrigger from '@/components/FilePickerTrigger';
import { useId } from 'react';

export interface ImageFieldsProps {
    onChangeData: (data: string) => void;
    onClear: () => void;
}

export function ImageFields({ onChangeData, onClear }: ImageFieldsProps) {
    const filePickerId = useId();
    return (
        <FilePickerTrigger
            id={filePickerId}
            onChangeData={onChangeData}
            onClear={onClear}
        />
    );
}
