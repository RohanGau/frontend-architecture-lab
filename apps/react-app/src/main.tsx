import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import { ErrorBoundary } from './components/app/ErrorBoundary';
import './index.css';

const container = document.getElementById('root');
if (!container) throw new Error('react-app: index.html has no #root element.');

createRoot(container, {
  // Errors the boundary catches are logged by it; these are the ones it cannot see.
  onUncaughtError: (error, info) =>
    console.error('[react-app] uncaught error', error, info.componentStack),
}).render(
  <StrictMode>
    <ErrorBoundary>
      <App />
    </ErrorBoundary>
  </StrictMode>
);
