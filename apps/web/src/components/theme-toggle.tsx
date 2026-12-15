import { Moon, Sun } from 'lucide-react';
import type { ComponentPropsWithoutRef } from 'react';
import { Button } from '@label-printer/ui-kit/button';
import { cn } from '@label-printer/ui-kit/lib/cn';
import { useTheme } from './theme-provider';

interface ThemeToggleProps extends ComponentPropsWithoutRef<typeof Button> {}

function ThemeToggle({ className, ...rest }: ThemeToggleProps) {
    const { theme, setTheme } = useTheme();
    const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');
    return (
        <Button
            variant="outline"
            className={cn(className)}
            onClick={toggleTheme}
            {...rest}
        >
            {theme === 'light' ? <Moon /> : <Sun />}
        </Button>
    );
}

export default ThemeToggle;
