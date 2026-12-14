import { ImageFields } from '@/components/fields/image-fields';
import { useConfigActions } from '@/store';

export function ImageContent() {
    const { updateImage, resetImage } = useConfigActions();
    return (
        <ImageFields
            onChangeData={(data) => updateImage({ data })}
            onClear={resetImage}
        />
    );
}
