import { RegistryProvider } from '@effect/atom-react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Router } from 'wouter';
import { ThemeProvider } from './components/theme-provider.tsx';
import i18n, { i18nReady } from './i18n';
import { LocaleSync } from './i18n/LocaleSync';
import { en } from './i18n/locales/en';
import { bootstrapIndexedDbStorage } from './lib/indexed-db-storage';
import './index.css';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

const rootElement = document.getElementById('root');

if (!rootElement) {
    throw new Error(
        'Failed to find the root element. Ensure <div id="root"></div> exists in index.html.',
    );
}

const root = rootElement;

function renderApp(App: typeof import('./App').default) {
    createRoot(root).render(
        <StrictMode>
            <LocaleSync />
            <ThemeProvider
                defaultTheme="dark"
                storageKey="label-printer-ui-theme"
            >
                <RegistryProvider>
                    <Router base={base}>
                        <App />
                    </Router>
                </RegistryProvider>
            </ThemeProvider>
        </StrictMode>,
    );
}

void Promise.all([bootstrapIndexedDbStorage(), i18nReady])
    .then(() => import('./App'))
    .then(({ default: App }) => renderApp(App))
    .catch((error) => {
        console.error('Storage initialization failed:', error);
        root.textContent = i18n.isInitialized
            ? i18n.t('app.storageInitError')
            : en.translation.app.storageInitError;
    });
