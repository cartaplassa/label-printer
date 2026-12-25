import { enTranslate } from '@/i18n/default-translate';
import type { Translate } from '@/i18n/types';
import { getBarcodeValues } from './barcode-serial';
import type {
    BarcodeConfig,
    Config,
    ImageConfig,
    LabelConfig,
    TextConfig,
} from './config';
import {
    createDefaultBarcodeConfig,
    createDefaultImageConfig,
    createDefaultTextConfig,
} from './config';

export type QueueContent =
    | { type: 'text'; text: TextConfig }
    | { type: 'image'; image: ImageConfig }
    | { type: 'barcode'; barcode: BarcodeConfig };

export interface QueueItem {
    id: string;
    amount: number;
    label: LabelConfig;
    content: QueueContent;
}

export interface QueueCell {
    key: string;
    label: LabelConfig;
    content: QueueContent;
}

const createId = (): string =>
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

export const clampAmount = (value: number): number => {
    if (!Number.isFinite(value)) return 1;
    return Math.max(1, Math.floor(value));
};

export function contentForType(type: LabelConfig['type']): QueueContent {
    switch (type) {
        case 'text':
            return { type: 'text', text: createDefaultTextConfig() };
        case 'image':
            return { type: 'image', image: createDefaultImageConfig() };
        case 'barcode':
            return { type: 'barcode', barcode: createDefaultBarcodeConfig() };
    }
}

export function contentFromConfig(config: Config): QueueContent {
    switch (config.label.type) {
        case 'text':
            return { type: 'text', text: config.text };
        case 'image':
            return { type: 'image', image: config.image };
        case 'barcode':
            return { type: 'barcode', barcode: config.barcode };
    }
}

export function createQueueItem(config: Config, amount: number): QueueItem {
    return {
        id: createId(),
        amount: clampAmount(amount),
        label: config.label,
        content: contentFromConfig(config),
    };
}

export function withItemType(
    item: QueueItem,
    type: LabelConfig['type'],
): QueueItem {
    return {
        ...item,
        label: { ...item.label, type },
        content:
            item.content.type === type ? item.content : contentForType(type),
    };
}

export function getBarcodeSerialValues(barcode: BarcodeConfig): string[] {
    return getBarcodeValues(barcode).values;
}

export function expandQueueItem(item: QueueItem): QueueContent[] {
    const amount = clampAmount(item.amount);
    if (
        item.content.type === 'barcode' &&
        item.content.barcode.mode === 'serial'
    ) {
        const values = getBarcodeSerialValues(item.content.barcode);
        const expanded: QueueContent[] = [];
        for (const value of values) {
            for (let i = 0; i < amount; i++) {
                expanded.push({
                    type: 'barcode',
                    barcode: {
                        ...item.content.barcode,
                        mode: 'repeat',
                        data: value,
                    },
                });
            }
        }
        return expanded;
    }

    return Array.from({ length: amount }, () => item.content);
}

export function expandQueueItems(items: ReadonlyArray<QueueItem>): QueueCell[] {
    const cells: QueueCell[] = [];
    items.forEach((item, itemIndex) => {
        const expanded = expandQueueItem(item);
        expanded.forEach((content, index) => {
            cells.push({
                key: `${item.id}-${itemIndex}-${index}`,
                label: item.label,
                content,
            });
        });
    });
    return cells;
}

export function countQueueCells(items: ReadonlyArray<QueueItem>): number {
    let total = 0;

    for (const item of items) {
        const amount = clampAmount(item.amount);

        if (
            item.content.type === 'barcode' &&
            item.content.barcode.mode === 'serial'
        ) {
            total +=
                getBarcodeSerialValues(item.content.barcode).length * amount;
        } else {
            total += amount;
        }
    }

    return total;
}

export function getQueueItemPreviewContent(
    item: QueueItem,
    t: Translate = enTranslate,
): {
    content: QueueContent;
    hint?: string;
} {
    if (
        item.content.type === 'barcode' &&
        item.content.barcode.mode === 'serial'
    ) {
        const values = getBarcodeSerialValues(item.content.barcode);
        const amount = clampAmount(item.amount);
        const total = values.length * amount;
        const hint =
            values.length > 0
                ? t('queue.preview.serial', {
                      amount,
                      count: total,
                      total,
                      values: values.length,
                  })
                : t('queue.preview.serialEmpty');
        return {
            content: {
                type: 'barcode',
                barcode: {
                    ...item.content.barcode,
                    mode: 'repeat',
                    data: values[0] ?? '',
                },
            },
            hint,
        };
    }

    const amount = clampAmount(item.amount);
    return {
        content: item.content,
        hint:
            amount >= 1
                ? t('queue.preview.labels', { count: amount })
                : undefined,
    };
}
