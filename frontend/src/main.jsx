import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { Sentry, initSentry } from './utils/sentry';

// Initialize Sentry before rendering
initSentry();

const FallbackUI = () => (
  <div style={{ padding: '2rem', textAlign: 'center' }}>
    <h2>Something went wrong.</h2>
    <p>Our team has been notified. Please refresh the page.</p>
    <button onClick={() => window.location.reload()}>Reload</button>
  </div>
);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Sentry.ErrorBoundary fallback={<FallbackUI />} showDialog>
      <App />
    </Sentry.ErrorBoundary>
  </React.StrictMode>
);
