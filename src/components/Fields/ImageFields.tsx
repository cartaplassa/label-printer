import FilePickerTrigger from '@/components/FilePickerTrigger';

export interface ImageFieldsProps {
    onChangeData: (data: string) => void;
    onClear: () => void;
    idPrefix?: string;
}

export function ImageFields({
    onChangeData,
    onClear,
    idPrefix = 'image',
}: ImageFieldsProps) {
    return (
        <FilePickerTrigger
            id={`${idPrefix}-file`}
            onChangeData={onChangeData}
            onClear={onClear}
        />
    );
}
