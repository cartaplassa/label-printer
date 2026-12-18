import { RegistryProvider } from '@effect/atom-react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Router } from 'wouter';
import { ThemeProvider } from './components/theme-provider.tsx';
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

void bootstrapIndexedDbStorage()
    .then(() => import('./App'))
    .then(({ default: App }) => renderApp(App))
    .catch((error) => {
        console.error('Storage initialization failed:', error);
        root.textContent =
            'Could not initialize local storage. Reload the page to try again.';
    });
