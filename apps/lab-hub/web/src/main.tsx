import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { WALKTHROUGH } from '../../src/modules/walkthrough/index.ts';
import { ErrorBoundary } from './ErrorBoundary';
import { readHubState } from './hub-state';
import { Walkthrough } from './Walkthrough';
import './index.css';

const container = document.getElementById('root');
if (!container) throw new Error('lab-hub: the page has no #root element.');

// The Worker put a plain-HTML version of the same content inside #root; this replaces it.
createRoot(container, {
  onUncaughtError: (error, info) =>
    console.error('[lab-hub] uncaught error', error, info.componentStack),
}).render(
  <StrictMode>
    <ErrorBoundary>
      <Walkthrough data={WALKTHROUGH} state={readHubState()} />
    </ErrorBoundary>
  </StrictMode>
);
