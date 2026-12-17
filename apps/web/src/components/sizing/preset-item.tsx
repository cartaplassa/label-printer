import { Accordion } from '@label-printer/ui-kit/accordion';
import { Alert } from '@label-printer/ui-kit/alert';
import { Button } from '@label-printer/ui-kit/button';
import { Column } from '@label-printer/ui-kit/column';
import { Row } from '@label-printer/ui-kit/row';
import { Option, Schema } from 'effect';
import { ListChecks, Trash2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PresetsSchema, usePresetActions, usePresets } from '@/store';
import { ImportExport } from '../import-export/import-export';
import { PresetForm } from './preset-form';
import { PresetRow } from './preset-row';

export function PresetItem() {
    const presets = usePresets();
    const { deletePresets, importPresets } = usePresetActions();
    const [isEditMode, setIsEditMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(
        () => new Set(),
    );
    const [exportErrorOpen, setExportErrorOpen] = useState(false);
    const [importErrorOpen, setImportErrorOpen] = useState(false);
    const exportErrorTimeout = useRef<number | undefined>(undefined);
    const importErrorTimeout = useRef<number | undefined>(undefined);

    useEffect(() => () => window.clearTimeout(exportErrorTimeout.current), []);
    useEffect(() => () => window.clearTimeout(importErrorTimeout.current), []);

    const showExportError = () => {
        window.clearTimeout(exportErrorTimeout.current);
        setExportErrorOpen(true);
        exportErrorTimeout.current = window.setTimeout(
            () => setExportErrorOpen(false),
            3000,
        );
    };

    const dismissExportError = () => {
        window.clearTimeout(exportErrorTimeout.current);
        setExportErrorOpen(false);
    };

    const showImportError = () => {
        window.clearTimeout(importErrorTimeout.current);
        setImportErrorOpen(true);
        importErrorTimeout.current = window.setTimeout(
            () => setImportErrorOpen(false),
            3000,
        );
    };

    const dismissImportError = () => {
        window.clearTimeout(importErrorTimeout.current);
        setImportErrorOpen(false);
    };

    const startEdit = () => {
        setSelectedIds(new Set());
        setIsEditMode(true);
    };

    const cancelEdit = () => {
        setSelectedIds(new Set());
        dismissExportError();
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
        const parsed = Schema.decodeUnknownOption(PresetsSchema)(data);
        if (Option.isNone(parsed) || parsed.value.length === 0) {
            throw new Error('No valid presets found in import data');
        }
        importPresets([...parsed.value]);
    };

    return (
        <Accordion.ItemPreset value="saved-presets" title="Saved presets">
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
                    <PresetForm className="flex-1" />
                    <Button variant="outline" onClick={startEdit}>
                        <ListChecks />
                        {'Edit'}
                    </Button>
                </Row>
            )}
            {presets.length === 0 ? (
                <Alert.Root variant="info">
                    <Alert.Title>{'No saved presets yet'}</Alert.Title>
                    <Alert.Description>
                        {'Name the current sheet sizing to save it here.'}
                    </Alert.Description>
                </Alert.Root>
            ) : (
                <ul className="flex flex-col gap-1">
                    {presets.map((preset) => (
                        <li key={preset.id}>
                            <PresetRow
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
                            presets.filter((preset) =>
                                selectedIds.has(preset.id),
                            )
                        }
                        filename="presets.json"
                        onExportError={(error) => {
                            console.error('Export failed:', error);
                            showExportError();
                        }}
                        onImport={handleImport}
                        onImportError={(error) => {
                            console.error('Import failed:', error);
                            showImportError();
                        }}
                    />
                    <Alert.Collapse open={exportErrorOpen}>
                        <Alert.Root variant="error">
                            <Alert.Title>Export failed</Alert.Title>
                            <Alert.Description>
                                Could not export presets. Check the console for
                                details.
                            </Alert.Description>
                            <Alert.CloseButton onClick={dismissExportError} />
                        </Alert.Root>
                    </Alert.Collapse>
                    <Alert.Collapse open={importErrorOpen}>
                        <Alert.Root variant="error">
                            <Alert.Title>Import failed</Alert.Title>
                            <Alert.Description>
                                Could not import presets. Check the console for
                                details.
                            </Alert.Description>
                            <Alert.CloseButton onClick={dismissImportError} />
                        </Alert.Root>
                    </Alert.Collapse>
                </Column>
            )}
        </Accordion.ItemPreset>
    );
}
