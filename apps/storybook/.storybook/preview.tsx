import { DocsContainer } from '@storybook/addon-docs/blocks';
import type { Decorator, Preview } from '@storybook/react-vite';
import React, { useEffect } from 'react';
import { Toaster } from 'sonner';
import { themes } from 'storybook/theming';
import { useDarkMode } from '@vueless/storybook-dark-mode';
import '../src/styles.css';

// Button 1 (Storybook UI toggle) themes the sidebar, toolbar, panels, and docs.
const lightUITheme = {
    ...themes.light,
    base: 'light' as const,
    appBg: '#ffffff',
    appContentBg: '#ffffff',
    appPreviewBg: '#ffffff',
    barBg: '#ffffff',
};

const darkUITheme = {
    ...themes.dark,
    base: 'dark' as const,
    appBg: '#252525',
    appContentBg: '#252525',
    appPreviewBg: '#252525',
    barBg: '#252525',
};

// Button 2 (component/canvas theme) styles the story and its canvas only.
// Keep Tailwind's .dark class off <html> so it never overrides Storybook's docs UI.
const withThemeAndToaster: Decorator = (Story, context) => {
    const theme = (context.globals.theme as 'light' | 'dark') ?? 'light';
    const isUIDark = useDarkMode();
    const isDocs = context.viewMode === 'docs';

    useEffect(() => {
        const root = document.documentElement;
        root.style.colorScheme = isDocs ? (isUIDark ? 'dark' : 'light') : theme;
    }, [theme, isUIDark, isDocs]);

    const story =
        theme === 'dark' ? (
            <div className="dark text-foreground">
                <Story />
            </div>
        ) : (
            <div className="bg-white text-foreground">
                <Story />
            </div>
        );

    return (
        <>
            {story}
            <Toaster theme={theme} position="bottom-right" />
        </>
    );
};

const preview: Preview = {
    globalTypes: {
        theme: {
            description: 'Component/canvas color theme',
            toolbar: {
                title: 'Theme',
                icon: 'paintbrush',
                items: [
                    { value: 'light', title: 'Canvas - light', icon: 'sun' },
                    { value: 'dark', title: 'Canvas - dark', icon: 'moon' },
                ],
                dynamicTitle: true,
            },
        },
    },
    initialGlobals: {
        theme: 'light',
    },
    decorators: [withThemeAndToaster],
    parameters: {
        layout: 'centered',
        controls: { expanded: true },
        backgrounds: { disable: true },
        darkMode: {
            dark: darkUITheme,
            light: lightUITheme,
            stylePreview: true,
            classTarget: '.docs-story',
        },
        docs: {
            container: (props: React.ComponentProps<typeof DocsContainer>) => {
                const isDark = useDarkMode();
                return React.createElement(DocsContainer, {
                    ...props,
                    theme: isDark ? darkUITheme : lightUITheme,
                });
            },
        },
        viewport: {
            options: {
                mobile1: {
                    name: 'Small mobile',
                    styles: { width: '320px', height: '640px' },
                    type: 'mobile',
                },
                mobile2: {
                    name: 'Large mobile',
                    styles: { width: '414px', height: '960px' },
                    type: 'mobile',
                },
                tablet: {
                    name: 'Tablet',
                    styles: { width: '834px', height: '1180px' },
                    type: 'tablet',
                },
                desktop: {
                    name: 'Desktop',
                    styles: { width: '1280px', height: '1120px' },
                    type: 'desktop',
                },
            },
        },
    },
};

export default preview;
