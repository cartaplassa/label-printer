import type { QueueItem } from '@/domain/queue';

// Rough fixed overhead for ids, label/config fields, and JSON structure.
const ITEM_OVERHEAD_BYTES = 512;

export function estimateQueueSizeBytes(
    items: ReadonlyArray<QueueItem>,
): number {
    let total = 2; // "[]"

    for (const item of items) {
        total += ITEM_OVERHEAD_BYTES;

        switch (item.content.type) {
            case 'image':
                total += item.content.image.data.length;
                break;
            case 'text':
                total += item.content.text.data.length;
                break;
            case 'barcode':
                total += item.content.barcode.data.length;
                total += item.content.barcode.serialInput.length;
                break;
        }
    }

    return total;
}
