// API layer: builds the request URL and fetches games. Keeps all networking
// concerns out of the UI code.
import { CONFIG } from './config.js';
import { MOCK_GAMES } from './data/fixtures.js';

// Build the request URL for the given filters. By default this hits the
// upstream API directly (CONFIG.apiUrl, with campaign + key). If CONFIG.useProxy
// is true, it routes through the Vercel serverless proxy, which injects the
// campaign + key server-side.
export function buildUrl({ sport, start, end }) {
  if (CONFIG.useProxy) {
    const params = new URLSearchParams({
      endpoint: 'games',
      sport,
      startDate: String(start),
      endDate: String(end),
    });
    return `${CONFIG.proxyBase}?${params.toString()}`;
  }

  const params = new URLSearchParams({
    campaign: CONFIG.campaign,
    key: CONFIG.apiKey,
    endpoint: 'games',
    sport,
    startDate: String(start),
    endDate: String(end),
  });
  return `${CONFIG.apiUrl}?${params.toString()}`;
}

// Fetch games for the given filters. Resolves to { results, meta }.
// Throws on network/HTTP errors so the caller can decide how to recover.
export async function fetchGames({ sport, start, end }) {
  const response = await fetch(buildUrl({ sport, start, end }));
  if (!response.ok) throw new Error(`HTTP Error: ${response.status}`);

  const data = await response.json();
  return {
    results: data.results || [],
    meta: data.meta ? data.meta.description : null,
  };
}

// Graceful fallback for POC/demo use when the API is unreachable.
export function getFallbackGames() {
  return MOCK_GAMES.slice();
}
