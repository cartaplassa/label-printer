import { cn } from '@label-printer/ui-kit/lib/cn';
import { Row } from '@label-printer/ui-kit/row';
import { type ComponentPropsWithRef, useId } from 'react';
import { ExportButton, type ExportButtonProps } from './export-button';
import { ImportButton, type ImportButtonProps } from './import-button';

export type ImportExportProps = ComponentPropsWithRef<'div'> & {
    accept?: string;
    getData: ExportButtonProps['getData'];
    filename?: string;
    importDisabled?: boolean;
    exportDisabled?: boolean;
    onImport: ImportButtonProps['onImport'];
    onImportError?: ImportButtonProps['onError'];
    onExportError?: ExportButtonProps['onError'];
};

export function ImportExport({
    accept = '.json,application/json',
    className,
    getData,
    filename = 'export.json',
    importDisabled,
    exportDisabled,
    onImport,
    onImportError = (error) => console.error('Import failed:', error),
    onExportError = (error) => console.error('Export failed:', error),
    ...rest
}: ImportExportProps) {
    const importLabelId = useId();
    const exportLabelId = useId();

    return (
        <div
            className={cn('flex flex-row flex-wrap gap-4 pl-4', className)}
            {...rest}
        >
            <Row className="flex-1 gap-4">
                <span id={importLabelId}>{'Import'}</span>
                <ImportButton
                    aria-labelledby={importLabelId}
                    className="flex-1"
                    accept={accept}
                    disabled={importDisabled}
                    role="group"
                    onImport={onImport}
                    onError={onImportError}
                />
            </Row>
            <Row className="flex-1 gap-4">
                <span id={exportLabelId}>{'Export'}</span>
                <ExportButton
                    aria-labelledby={exportLabelId}
                    className="flex-1"
                    role="group"
                    disabled={exportDisabled}
                    getData={getData}
                    filename={filename}
                    onError={onExportError}
                />
            </Row>
        </div>
    );
}
