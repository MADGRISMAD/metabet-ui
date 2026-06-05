// Lightweight, vendor-agnostic analytics base for the MetaBet UI.
//
// Every meaningful interaction calls trackEvent(name, props). Today the events
// are forwarded to Vercel Web Analytics (when deployed) and buffered in
// window.METABET_ANALYTICS so they can be inspected or flushed to another
// backend (GA4, Segment, Amplitude, an internal endpoint, etc.) later without
// touching the feature code.
import { CONFIG } from './config.js';

export function trackEvent(name, props) {
  const properties = props || {};
  const record = Object.assign({ event: name, ts: Date.now() }, properties);

  // Vercel Web Analytics custom events (no-op locally, active once deployed).
  try {
    if (typeof window.va === 'function') {
      window.va('event', Object.assign({ name }, properties));
    }
  } catch (e) {
    /* analytics must never break the UI */
  }

  // In-memory buffer: a ready-made hook for a future analytics pipeline.
  window.METABET_ANALYTICS = window.METABET_ANALYTICS || [];
  window.METABET_ANALYTICS.push(record);

  if (CONFIG.debugAnalytics) {
    console.debug('[analytics]', record);
  }
}

export default trackEvent;
