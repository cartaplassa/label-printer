import { Accordion } from '@label-printer/ui-kit/accordion';
import { Alert } from '@label-printer/ui-kit/alert';
import { Button } from '@label-printer/ui-kit/button';
import { Column } from '@label-printer/ui-kit/column';
import { Row } from '@label-printer/ui-kit/row';
import { Option, Schema } from 'effect';
import { ListChecks, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslate } from '@/i18n/use-translate';
import { makeTransfer, parsePresetsTransfer } from '@/lib/transfer';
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
    const t = useTranslate();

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
        const rawPresets = parsePresetsTransfer('sheet', data);
        const parsed = Schema.decodeUnknownOption(PresetsSchema)(rawPresets);
        if (Option.isNone(parsed) || parsed.value.length === 0) {
            throw new Error(t('errors.noSheetPresets'));
        }
        importPresets([...parsed.value]);
    };

    return (
        <Accordion.ItemPreset
            value="saved-presets"
            title={t('sizing.savedPresets')}
        >
            {isEditMode ? (
                <Row>
                    <Button
                        className="flex-1"
                        variant="destructive"
                        disabled={selectedIds.size === 0}
                        onClick={handleRemoveSelected}
                    >
                        <Trash2 />
                        {t('common.remove')}
                    </Button>
                    <Button
                        className="flex-1"
                        variant="ghost"
                        onClick={cancelEdit}
                    >
                        <X />
                        {t('common.cancel')}
                    </Button>
                </Row>
            ) : (
                <Row>
                    <PresetForm className="flex-1" />
                    <Button variant="outline" onClick={startEdit}>
                        <ListChecks />
                        {t('common.edit')}
                    </Button>
                </Row>
            )}
            {presets.length === 0 ? (
                <Alert.Root variant="placeholder">
                    <Alert.Title>{t('presets.sheet.emptyTitle')}</Alert.Title>
                    <Alert.Description>
                        {t('presets.sheet.emptyDescription')}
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
                            makeTransfer(
                                'sheet',
                                presets.filter((preset) =>
                                    selectedIds.has(preset.id),
                                ),
                            )
                        }
                        filename="label-printer-sheet-presets.json"
                        onImport={handleImport}
                    />
                </Column>
            )}
        </Accordion.ItemPreset>
    );
}
