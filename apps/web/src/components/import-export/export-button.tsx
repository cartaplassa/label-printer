import { useTranslate } from '@/i18n/use-translate';
import { Button } from '@label-printer/ui-kit/button';
import { cn } from '@label-printer/ui-kit/lib/cn';
import { Check, Copy, Download } from 'lucide-react';
import { type ComponentPropsWithRef, useEffect, useState } from 'react';

export type ExportButtonProps = ComponentPropsWithRef<'div'> & {
    disabled?: boolean;
    getData: () => unknown;
    filename?: string;
    onError?: (error: unknown) => void;
};

export function ExportButton({
    className,
    getData,
    disabled,
    filename = 'export.json',
    onError,
    ...rest
}: ExportButtonProps) {
    const [copied, setCopied] = useState(false);
    const [downloaded, setDownloaded] = useState(false);
    const t = useTranslate();

    useEffect(() => {
        if (!copied) return;
        const timeout = window.setTimeout(() => setCopied(false), 1000);
        return () => window.clearTimeout(timeout);
    }, [copied]);

    useEffect(() => {
        if (!downloaded) return;
        const timeout = window.setTimeout(() => setDownloaded(false), 1000);
        return () => window.clearTimeout(timeout);
    }, [downloaded]);

    const handleCopy = async () => {
        if (!navigator.clipboard) {
            onError?.(new Error(t('errors.clipboardUnavailable')));
            return;
        }
        try {
            const data = getData();
            await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
            setCopied(true);
        } catch (error) {
            onError?.(error);
        }
    };

    const handleDownload = () => {
        try {
            const data = getData();
            const json = JSON.stringify(data, null, 2);
            const blob = new Blob([json], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const anchor = document.createElement('a');
            anchor.href = url;
            anchor.download = filename;
            document.body.appendChild(anchor);
            anchor.click();
            anchor.remove();
            URL.revokeObjectURL(url);
            setDownloaded(true);
        } catch (error) {
            onError?.(error);
        }
    };

    return (
        <div className={cn('inline-flex', className)} {...rest}>
            <Button
                type="button"
                className="rounded-r-none flex-1"
                variant="outline"
                onClick={handleCopy}
                disabled={copied || disabled}
                aria-label={t('importExport.copyJson')}
            >
                {copied ? <Check /> : <Copy />}
                <span>
                    {copied ? t('importExport.copied') : t('importExport.copy')}
                </span>
            </Button>
            <Button
                type="button"
                className="rounded-l-none border-l-0 flex-1"
                variant="outline"
                onClick={handleDownload}
                disabled={downloaded || disabled}
                aria-label={t('importExport.downloadJson')}
            >
                {downloaded ? <Check /> : <Download />}
                <span>
                    {downloaded
                        ? t('importExport.downloaded')
                        : t('importExport.download')}
                </span>
            </Button>
        </div>
    );
}
