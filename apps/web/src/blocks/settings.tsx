import type { ReactNode } from 'react';
import { Link, Redirect, Route, Switch, useLocation } from 'wouter';
import { LanguageToggle } from '@/components/language-toggle';
import { Logo } from '@/components/logo';
import PrintButton from '@/components/print-button';
import ReloadFrame from '@/components/reload-frame';
import RepoLink from '@/components/repo-link';
import ThemeToggle from '@/components/theme-toggle';
import { cn } from '@label-printer/ui-kit/lib/cn';
import { useTranslate } from '@/i18n/use-translate';
import { ContentTab } from './content-tab';
import { QueueTab } from './queue-tab';
import { SizingTab } from './sizing-tab';

const tabs = [
    { href: '/content', label: 'content' },
    { href: '/sizing', label: 'sizing' },
    { href: '/queue', label: 'queue' },
] as const;

function SettingsTabs() {
    const [location] = useLocation();
    const t = useTranslate();

    return (
        <nav
            className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1"
            aria-label={t('settings.navLabel')}
        >
            {tabs.map((tab) => {
                const active = location === tab.href;
                return (
                    <Link
                        key={tab.href}
                        href={tab.href}
                        className={cn(
                            'rounded-md px-3 py-1.5 text-center text-sm font-medium transition-colors',
                            active
                                ? 'bg-background text-foreground shadow-sm'
                                : 'text-muted-foreground hover:text-foreground',
                        )}
                        aria-current={active ? 'page' : undefined}
                    >
                        {t(`settings.tabs.${tab.label}`)}
                    </Link>
                );
            })}
        </nav>
    );
}

export function SettingsContent({
    headerAction,
}: {
    headerAction?: ReactNode;
}) {
    const t = useTranslate();

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-2">
            <div className="flex flex-col gap-2 p-2">
                <div className="flex items-center gap-2">
                    <Logo className="size-6 shrink-0" />
                    <h1 className="leading-3 font-semibold">{t('app.name')}</h1>
                    <div className="grow" />
                    <PrintButton />
                    <LanguageToggle />
                    <ThemeToggle />
                    <RepoLink />
                    {headerAction}
                </div>
                <ReloadFrame />
                <SettingsTabs />
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto">
                <Switch>
                    <Route
                        path="/"
                        component={() => <Redirect to="/content" />}
                    />
                    <Route path="/content" component={ContentTab} />
                    <Route path="/sizing" component={SizingTab} />
                    <Route path="/queue" component={QueueTab} />
                    <Route component={() => <Redirect to="/content" />} />
                </Switch>
            </div>
        </div>
    );
}
