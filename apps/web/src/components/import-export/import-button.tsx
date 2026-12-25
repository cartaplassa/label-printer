import { useTranslate } from '@/i18n/use-translate';
import { Button } from '@label-printer/ui-kit/button';
import { cn } from '@label-printer/ui-kit/lib/cn';
import { Check, ClipboardPaste, Upload } from 'lucide-react';
import {
    type ChangeEvent,
    type ComponentPropsWithRef,
    useEffect,
    useRef,
    useState,
} from 'react';

export type ImportButtonProps = ComponentPropsWithRef<'div'> & {
    accept?: string;
    disabled?: boolean;
    onError?: (error: unknown) => void;
    onImport: (data: unknown) => void | Promise<void>;
};

export function ImportButton({
    accept = '.json,application/json',
    className,
    disabled,
    onError,
    onImport,
    ...rest
}: ImportButtonProps) {
    const [pasted, setPasted] = useState(false);
    const [uploaded, setUploaded] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const t = useTranslate();

    useEffect(() => {
        if (!pasted) return;
        const timeout = window.setTimeout(() => setPasted(false), 1000);
        return () => window.clearTimeout(timeout);
    }, [pasted]);

    useEffect(() => {
        if (!uploaded) return;
        const timeout = window.setTimeout(() => setUploaded(false), 1000);
        return () => window.clearTimeout(timeout);
    }, [uploaded]);

    const handlePaste = async () => {
        if (!navigator.clipboard) {
            onError?.(new Error(t('errors.clipboardUnavailable')));
            return;
        }
        try {
            const text = await navigator.clipboard.readText();
            const data: unknown = JSON.parse(text);
            await onImport(data);
            setPasted(true);
        } catch (error) {
            onError?.(error);
        }
    };

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = '';
        if (!file) return;

        try {
            const text = await file.text();
            const data: unknown = JSON.parse(text);
            await onImport(data);
            setUploaded(true);
        } catch (error) {
            onError?.(error);
        }
    };

    return (
        <div className={cn('inline-flex', className)} {...rest}>
            <input
                ref={fileInputRef}
                type="file"
                accept={accept}
                className="hidden"
                tabIndex={-1}
                aria-hidden="true"
                onChange={handleFileChange}
            />
            <Button
                type="button"
                className="rounded-r-none flex-1"
                variant="outline"
                onClick={handlePaste}
                disabled={pasted || disabled}
                aria-label={t('importExport.pasteJson')}
            >
                {pasted ? <Check /> : <ClipboardPaste />}
                <span>
                    {pasted
                        ? t('importExport.pasted')
                        : t('importExport.paste')}
                </span>
            </Button>
            <Button
                type="button"
                className="rounded-l-none border-l-0 flex-1"
                variant="outline"
                onClick={handleUploadClick}
                disabled={uploaded || disabled}
                aria-label={t('importExport.uploadJson')}
            >
                {uploaded ? <Check /> : <Upload />}
                <span>
                    {uploaded
                        ? t('importExport.uploaded')
                        : t('importExport.upload')}
                </span>
            </Button>
        </div>
    );
}
