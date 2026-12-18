import { Accordion } from '@label-printer/ui-kit/accordion';
import { Alert } from '@label-printer/ui-kit/alert';
import { Button } from '@label-printer/ui-kit/button';
import { Column } from '@label-printer/ui-kit/column';
import { Row } from '@label-printer/ui-kit/row';
import { Option } from 'effect';
import { ListChecks, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { makeTransfer, parsePresetsTransfer } from '@/lib/transfer';
import { useQueuePresetActions, useQueuePresets } from '@/store';
import { normalizeQueuePreset } from '@/store/queue-presets';
import { ImportExport } from '../import-export/import-export';
import { QueuePresetForm } from './queue-preset-form';
import { QueuePresetRow } from './queue-preset-row';

export function QueuePresetItem() {
    const presets = useQueuePresets();
    const { deletePresets, importPresets } = useQueuePresetActions();
    const [isEditMode, setIsEditMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(
        () => new Set(),
    );

    const startEdit = () => {
        setSelectedIds(new Set());
        setIsEditMode(true);
    };

    const cancelEdit = () => {
        setSelectedIds(new Set());
        setIsEditMode(false);
    };

    const toggleSelected = (id: string) => {
        setSelectedIds((current) => {
            const next = new Set(current);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const handleRemoveSelected = () => {
        deletePresets([...selectedIds]);
        cancelEdit();
    };

    const handleImport = (data: unknown) => {
        const rawPresets = parsePresetsTransfer('queue', data);
        const presets = rawPresets.flatMap((preset) => {
            const normalized = normalizeQueuePreset(preset);
            return Option.isSome(normalized) ? [normalized.value] : [];
        });

        if (presets.length === 0) {
            throw new Error('No valid queue presets found in import data');
        }

        importPresets(presets);
    };

    return (
        <Accordion.ItemPreset value="saved-queues" title="Saved queues">
            {isEditMode ? (
                <Row>
                    <Button
                        className="flex-1"
                        variant="destructive"
                        disabled={selectedIds.size === 0}
                        onClick={handleRemoveSelected}
                    >
                        <Trash2 />
                        {'Remove'}
                    </Button>
                    <Button
                        className="flex-1"
                        variant="ghost"
                        onClick={cancelEdit}
                    >
                        <X />
                        {'Cancel'}
                    </Button>
                </Row>
            ) : (
                <Row>
                    <QueuePresetForm className="flex-1" />
                    <Button variant="outline" onClick={startEdit}>
                        <ListChecks />
                        {'Edit'}
                    </Button>
                </Row>
            )}
            {presets.length === 0 ? (
                <Alert.Root variant="info">
                    <Alert.Title>{'No saved queues yet'}</Alert.Title>
                    <Alert.Description>
                        {'Name the current queue to save it here.'}
                    </Alert.Description>
                </Alert.Root>
            ) : (
                <ul className="flex flex-col gap-1">
                    {presets.map((preset) => (
                        <li key={preset.id}>
                            <QueuePresetRow
                                preset={preset}
                                isEditMode={isEditMode}
                                isSelected={selectedIds.has(preset.id)}
                                onToggleSelected={toggleSelected}
                            />
                        </li>
                    ))}
                </ul>
            )}

            {isEditMode && (
                <Column>
                    <ImportExport
                        exportDisabled={selectedIds.size === 0}
                        getData={() =>
                            makeTransfer(
                                'queue',
                                presets.filter((preset) =>
                                    selectedIds.has(preset.id),
                                ),
                            )
                        }
                        filename="label-printer-queues.json"
                        onImport={handleImport}
                    />
                </Column>
            )}
        </Accordion.ItemPreset>
    );
}
