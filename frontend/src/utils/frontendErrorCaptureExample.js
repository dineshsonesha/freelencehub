// Example manual frontend error capture
import { captureError } from './sentry';

export function testFrontendError() {
  try {
    throw new Error('Frontend Sentry Test');
  } catch (err) {
    captureError(err);
  }
}
