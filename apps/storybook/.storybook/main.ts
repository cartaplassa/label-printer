import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { StorybookConfig } from '@storybook/react-vite';
import tailwindcss from '@tailwindcss/vite';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const uiKitSrc = path.resolve(root, '../../packages/ui-kit/src');

const config: StorybookConfig = {
    stories: ['../src/stories/**/*.stories.@(ts|tsx)'],
    addons: ['@storybook/addon-docs', '@vueless/storybook-dark-mode'],
    framework: {
        name: '@storybook/react-vite',
        options: {},
    },
    viteFinal: async (viteConfig) => {
        viteConfig.plugins ??= [];
        viteConfig.plugins.push(tailwindcss());

        const existingAliases = Array.isArray(viteConfig.resolve?.alias)
            ? viteConfig.resolve.alias
            : Object.entries(viteConfig.resolve?.alias ?? {}).map(
                  ([find, replacement]) => ({ find, replacement }),
              );

        viteConfig.resolve = {
            ...viteConfig.resolve,
            alias: [
                ...existingAliases,
                { find: /^@\/(.*)/, replacement: `${uiKitSrc}/$1` },
            ],
        };

        return viteConfig;
    },
};

export default config;
