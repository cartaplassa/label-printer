import { Alert } from '@label-printer/ui-kit/alert';
import { Column } from '@label-printer/ui-kit/column';
import { cn } from '@label-printer/ui-kit/lib/cn';
import { Row } from '@label-printer/ui-kit/row';
import { useTranslate } from '@/i18n/use-translate';
import {
    type ComponentPropsWithRef,
    useEffect,
    useId,
    useRef,
    useState,
} from 'react';
import { ExportButton, type ExportButtonProps } from './export-button';
import { ImportButton, type ImportButtonProps } from './import-button';

export type ImportExportProps = ComponentPropsWithRef<'div'> & {
    accept?: string;
    getData: ExportButtonProps['getData'];
    filename?: string;
    importDisabled?: boolean;
    exportDisabled?: boolean;
    onImport: ImportButtonProps['onImport'];
};

function useTimedError() {
    const [open, setOpen] = useState(false);
    const timeout = useRef<number | undefined>(undefined);

    useEffect(() => () => window.clearTimeout(timeout.current), []);

    const show = () => {
        window.clearTimeout(timeout.current);
        setOpen(true);
        timeout.current = window.setTimeout(() => setOpen(false), 3000);
    };

    const dismiss = () => {
        window.clearTimeout(timeout.current);
        setOpen(false);
    };

    return { dismiss, open, show };
}

export function ImportExport({
    accept = '.json,application/json',
    className,
    getData,
    filename = 'export.json',
    importDisabled,
    exportDisabled,
    onImport,
    ...rest
}: ImportExportProps) {
    const importLabelId = useId();
    const exportLabelId = useId();
    const importError = useTimedError();
    const exportError = useTimedError();
    const t = useTranslate();

    return (
        <div className={cn('flex flex-col gap-2', className)} {...rest}>
            <div className="flex flex-row flex-wrap gap-4 pl-4">
                <Row className="flex-1 gap-4">
                    <span id={importLabelId}>{t('importExport.import')}</span>
                    <ImportButton
                        aria-labelledby={importLabelId}
                        className="flex-1"
                        accept={accept}
                        disabled={importDisabled}
                        role="group"
                        onImport={onImport}
                        onError={(error) => {
                            console.error('Import failed:', error);
                            importError.show();
                        }}
                    />
                </Row>
                <Row className="flex-1 gap-4">
                    <span id={exportLabelId}>{t('importExport.export')}</span>
                    <ExportButton
                        aria-labelledby={exportLabelId}
                        className="flex-1"
                        role="group"
                        disabled={exportDisabled}
                        getData={getData}
                        filename={filename}
                        onError={(error) => {
                            console.error('Export failed:', error);
                            exportError.show();
                        }}
                    />
                </Row>
            </div>
            <Column>
                <Alert.Collapse open={importError.open}>
                    <Alert.Root variant="error">
                        <Alert.Title>
                            {t('importExport.importFailedTitle')}
                        </Alert.Title>
                        <Alert.Description>
                            {t('importExport.importFailedDescription')}
                        </Alert.Description>
                        <Alert.CloseButton
                            onClick={importError.dismiss}
                            aria-label={t('common.close')}
                        />
                    </Alert.Root>
                </Alert.Collapse>
                <Alert.Collapse open={exportError.open}>
                    <Alert.Root variant="error">
                        <Alert.Title>
                            {t('importExport.exportFailedTitle')}
                        </Alert.Title>
                        <Alert.Description>
                            {t('importExport.exportFailedDescription')}
                        </Alert.Description>
                        <Alert.CloseButton
                            onClick={exportError.dismiss}
                            aria-label={t('common.close')}
                        />
                    </Alert.Root>
                </Alert.Collapse>
            </Column>
        </div>
    );
}
