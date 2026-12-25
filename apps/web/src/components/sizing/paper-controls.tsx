import { RotateCcwSquare, RotateCwSquare } from 'lucide-react';
import { Button } from '@label-printer/ui-kit/button';
import { Select } from '@label-printer/ui-kit/select';
import {
    isPaperFormat,
    PAPER_FORMAT_KEYS,
    PAPER_FORMATS,
} from '@/domain/paper';
import { unitKey } from '@/i18n/keys';
import { useTranslate } from '@/i18n/use-translate';
import { useConfigActions, useSheet } from '@/store';

export function PaperControls() {
    const { format, landscape } = useSheet();
    const { setPaperFormat, toggleLandscape } = useConfigActions();
    const t = useTranslate();
    const orientationLabel = landscape
        ? t('sizing.switchToPortrait')
        : t('sizing.switchToLandscape');

    return (
        <div className="flex items-center gap-2 px-2">
            <Select.Root
                value={format}
                onValueChange={(next: string | null) => {
                    if (isPaperFormat(next)) setPaperFormat(next);
                }}
            >
                <Select.Trigger className="w-full grow">
                    <Select.Value />
                </Select.Trigger>
                <Select.Content>
                    <Select.Group>
                        {PAPER_FORMAT_KEYS.map((formatKey) => {
                            const { width, height, unit } =
                                PAPER_FORMATS[formatKey];

                            return (
                                <Select.Item key={formatKey} value={formatKey}>
                                    {formatKey} · {width} × {height}{' '}
                                    {t(unitKey(unit))}
                                </Select.Item>
                            );
                        })}
                    </Select.Group>
                </Select.Content>
            </Select.Root>
            <Button
                onClick={toggleLandscape}
                variant={landscape ? 'default' : 'outline'}
                aria-label={orientationLabel}
                title={orientationLabel}
            >
                {landscape ? <RotateCwSquare /> : <RotateCcwSquare />}
            </Button>
        </div>
    );
}
