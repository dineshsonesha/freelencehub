// Example API error capture using fetch
import { captureError } from './sentry';

export async function fetchWithSentry(url, options) {
  try {
    const res = await fetch(url, options);
    if (!res.ok) {
      const error = new Error(`API error: ${res.status}`);
      captureError(error, { extra: { url, status: res.status } });
      throw error;
    }
    return res.json();
  } catch (err) {
    captureError(err, { extra: { url } });
    throw err;
  }
}
