import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

export function LocaleSync() {
    const { i18n, t } = useTranslation();
    const locale = i18n.resolvedLanguage ?? 'en';

    useEffect(() => {
        document.documentElement.lang = locale;
        document.title = t('app.title');
    }, [locale, t]);

    return null;
}
