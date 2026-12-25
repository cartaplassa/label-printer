import { Button } from '@label-printer/ui-kit/button';
import { GitFork } from 'lucide-react';
import { useTranslate } from '@/i18n/use-translate';

const RepoLink = () => {
    const t = useTranslate();
    const label = t('app.openRepository');

    return (
        <a
            href="https://github.com/cartaplassa/label-printer"
            target="_blank"
            rel="noopener"
        >
            <Button variant="outline" aria-label={label} title={label}>
                <GitFork />
            </Button>
        </a>
    );
};

export default RepoLink;
