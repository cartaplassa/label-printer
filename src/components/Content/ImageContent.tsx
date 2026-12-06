import { useConfigActions } from '@/store';
import { ImageFields } from '@/components/Fields/ImageFields';

export function ImageContent() {
    const { updateImage, resetImage } = useConfigActions();
    return (
        <ImageFields
            onChangeData={(data) => updateImage({ data })}
            onClear={resetImage}
        />
    );
}
