import { useRegisterSW } from 'virtual:pwa-register/react';
import { useTranslate } from '@/i18n/use-translate';
import { Button } from '@label-printer/ui-kit/button';
import { ArrowBigDownDash, X } from 'lucide-react';

export default function ReloadFrame() {
    const {
        needRefresh: [needRefresh, setNeedRefresh],
        updateServiceWorker,
    } = useRegisterSW();
    const t = useTranslate();

    const close = () => {
        setNeedRefresh(false);
    };

    return needRefresh ? (
        <div className="flex flex-col items-center gap-2">
            <span className={''}>{t('update.available')}</span>
            <div className="flex gap-2">
                <Button onClick={() => updateServiceWorker(true)}>
                    <ArrowBigDownDash />
                    {t('common.reload')}
                </Button>
                <Button variant="secondary" onClick={close}>
                    <X />
                    {t('common.close')}
                </Button>
            </div>
        </div>
    ) : null;
}
