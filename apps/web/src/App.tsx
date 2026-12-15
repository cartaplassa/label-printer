import { useState } from 'react';
import { cn } from '@label-printer/ui-kit/lib/cn';
import {
    DesktopSettingsWrapper,
    SIDEBAR_DEFAULT_WIDTH,
} from './blocks/desktop-settings-wrapper';
import { MobileSettingsWrapper } from './blocks/mobile-settings-wrapper';
import Page from './blocks/page';

function App() {
    const [isMobileSettingsOpen, setIsMobileSettingsOpen] = useState(false);
    const [isDesktopCollapsed, setIsDesktopCollapsed] = useState(false);
    const [sidebarWidth, setSidebarWidth] = useState(SIDEBAR_DEFAULT_WIDTH);

    return (
        <div
            className={cn(
                'flex h-dvh w-dvw overflow-hidden',
                'bg-stone-300 dark:bg-stone-900',
            )}
        >
            <Page
                className="flex-1 min-w-0"
                desktopSidebarCollapsed={isDesktopCollapsed}
                onToggleDesktopSidebar={() => setIsDesktopCollapsed((v) => !v)}
            />
            <DesktopSettingsWrapper
                collapsed={isDesktopCollapsed}
                width={sidebarWidth}
                onWidthChange={setSidebarWidth}
            />
            <MobileSettingsWrapper
                open={isMobileSettingsOpen}
                onOpen={() => setIsMobileSettingsOpen(true)}
                onClose={() => setIsMobileSettingsOpen(false)}
            />
        </div>
    );
}

export default App;
