// @sentry/react v8+ — BrowserTracing is built-in, do NOT import from @sentry/tracing
import * as Sentry from '@sentry/react';

const dsn = import.meta.env.VITE_SENTRY_DSN;

export function initSentry() {
  if (!dsn) return;
  Sentry.init({
    dsn,
    integrations: [Sentry.browserTracingIntegration()],
    tracesSampleRate: import.meta.env.DEV ? 1.0 : 0.5,
    environment: import.meta.env.MODE,
  });
}

/**
 * Capture an error manually and send to Sentry.
 * @param {Error} error
 * @param {object} [context] - Optional: { extra: {}, tags: {} }
 */
export function captureError(error, context) {
  if (!dsn) return;
  Sentry.captureException(error, context);
}

export { Sentry };
