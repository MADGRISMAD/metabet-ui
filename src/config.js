// Runtime configuration for the MetaBet UI.
// Imported as an ES module by the rest of the app (no build step required).
export const CONFIG = {
  // Upstream MetaBet API (called directly from the browser).
  apiUrl: 'https://ad-tools.kargo.com/apip/metabet',
  campaign: 'mcdonalds-best-burger-02-2024',
  apiKey: 'bef6874dc182a785c4996c270fd33e3f',

  // Route requests through the Vercel serverless proxy (api/metabet.js) when
  // deployed (no CORS, key stays server-side). Calls upstream directly during
  // local development.
  useProxy: location.hostname !== 'localhost' && location.hostname !== '127.0.0.1',
  proxyBase: '/api/metabet',

  // Set to true to log analytics events to the console while developing.
  debugAnalytics: false,
};

export default CONFIG;
