import { Select } from '@label-printer/ui-kit/select';
import i18n from '@/i18n';
import { useTranslate } from '@/i18n/use-translate';

const LANGUAGES = [
    { code: 'en', flag: '🇺🇸', name: 'English' },
    { code: 'ru', flag: '🇷🇺', name: 'Русский' },
] as const;

export function LanguageToggle() {
    const t = useTranslate();
    const current = i18n.resolvedLanguage ?? 'en';
    const label = t('common.language');

    return (
        <Select.Root
            value={current}
            onValueChange={(code) => {
                if (code === 'en' || code === 'ru') {
                    void i18n.changeLanguage(code);
                }
            }}
        >
            <Select.Trigger aria-label={label} title={label} className="px-2">
                <Select.Value>
                    {(code: string | null) =>
                        LANGUAGES.find((language) => language.code === code)
                            ?.flag ?? '🇺🇸'
                    }
                </Select.Value>
            </Select.Trigger>
            <Select.Content>
                {LANGUAGES.map(({ code, flag, name }) => (
                    <Select.Item key={code} value={code}>
                        <span aria-hidden="true">{flag}</span> {name}
                    </Select.Item>
                ))}
            </Select.Content>
        </Select.Root>
    );
}
