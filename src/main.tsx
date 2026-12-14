import { RegistryProvider } from '@effect/atom-react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Router } from 'wouter';
import { ThemeProvider } from './components/theme-provider.tsx';
import './index.css';
import App from './App.tsx';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');

const rootElement = document.getElementById('root');

if (!rootElement) {
    throw new Error(
        'Failed to find the root element. Ensure <div id="root"></div> exists in index.html.',
    );
}

createRoot(rootElement).render(
    <StrictMode>
        <ThemeProvider defaultTheme="dark" storageKey="label-printer-ui-theme">
            <RegistryProvider>
                <Router base={base}>
                    <App />
                </Router>
            </RegistryProvider>
        </ThemeProvider>
    </StrictMode>,
);
