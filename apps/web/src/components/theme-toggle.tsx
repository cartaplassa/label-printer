import { Moon, Sun } from 'lucide-react';
import type { ComponentPropsWithoutRef } from 'react';
import { Button } from '@label-printer/ui-kit/button';
import { cn } from '@label-printer/ui-kit/lib/cn';
import { useTranslate } from '@/i18n/use-translate';
import { useTheme } from './theme-provider';

interface ThemeToggleProps extends ComponentPropsWithoutRef<typeof Button> {}

function ThemeToggle({ className, ...rest }: ThemeToggleProps) {
    const { theme, setTheme } = useTheme();
    const t = useTranslate();
    const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');
    const label =
        theme === 'light'
            ? t('settings.switchToDarkTheme')
            : t('settings.switchToLightTheme');
    return (
        <Button
            variant="outline"
            className={cn(className)}
            onClick={toggleTheme}
            aria-label={label}
            title={label}
            {...rest}
        >
            {theme === 'light' ? <Moon /> : <Sun />}
        </Button>
    );
}

export default ThemeToggle;
