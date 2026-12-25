import { Accordion } from '@label-printer/ui-kit/accordion';
import { Alert } from '@label-printer/ui-kit/alert';
import { Button } from '@label-printer/ui-kit/button';
import { Column } from '@label-printer/ui-kit/column';
import { Row } from '@label-printer/ui-kit/row';
import { Option } from 'effect';
import { ListChecks, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { useTranslate } from '@/i18n/use-translate';
import { makeTransfer, parsePresetsTransfer } from '@/lib/transfer';
import { useLabelPresetActions, useLabelPresets } from '@/store';
import { normalizeLabelPreset } from '@/store/label-presets';
import { ImportExport } from '../import-export/import-export';
import { LabelPresetForm } from './label-preset-form';
import { LabelPresetRow } from './label-preset-row';

export function LabelPresetItem() {
    const presets = useLabelPresets();
    const { deletePresets, importPresets } = useLabelPresetActions();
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
        const rawPresets = parsePresetsTransfer('label', data);
        const presets = rawPresets.flatMap((preset) => {
            const normalized = normalizeLabelPreset(preset);
            return Option.isSome(normalized) ? [normalized.value] : [];
        });

        if (presets.length === 0) {
            throw new Error(t('errors.noLabelPresets'));
        }

        importPresets(presets);
    };

    return (
        <Accordion.ItemPreset
            value="saved-labels"
            title={t('presets.label.saved')}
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
                    <LabelPresetForm className="flex-1" />
                    <Button variant="outline" onClick={startEdit}>
                        <ListChecks />
                        {t('common.edit')}
                    </Button>
                </Row>
            )}
            {presets.length === 0 ? (
                <Alert.Root variant="placeholder">
                    <Alert.Title>{t('presets.label.emptyTitle')}</Alert.Title>
                    <Alert.Description>
                        {t('presets.label.emptyDescription')}
                    </Alert.Description>
                </Alert.Root>
            ) : (
                <ul className="flex flex-col gap-1">
                    {presets.map((preset) => (
                        <li key={preset.id}>
                            <LabelPresetRow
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
                                'label',
                                presets.filter((preset) =>
                                    selectedIds.has(preset.id),
                                ),
                            )
                        }
                        filename="label-printer-labels.json"
                        onImport={handleImport}
                    />
                </Column>
            )}
        </Accordion.ItemPreset>
    );
}
