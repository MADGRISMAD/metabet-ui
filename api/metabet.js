// Vercel serverless function that proxies requests to the upstream MetaBet API.
//
// Why a proxy?
//  - Keeps the upstream API key / campaign on the server (out of the browser).
//  - Avoids CORS issues when the static UI calls the API from the browser.
//
// The frontend calls /api/metabet?endpoint=games&sport=...&startDate=...&endDate=...
// (see config.js -> apiBase). This handler forwards those params upstream and
// returns the JSON response unchanged, so all existing result/filter logic works.
export default async function handler(req, res) {
  const {
    endpoint = 'games',
    sport = '',
    startDate = '',
    endDate = '',
  } = req.query || {};

  // Configure these as Environment Variables in the Vercel project settings.
  // Defaults match the original POC values so it works out of the box.
  const key = process.env.METABET_API_KEY || 'bef6874dc182a785c4996c270fd33e3f';
  const campaign = process.env.METABET_CAMPAIGN || 'mcdonalds-best-burger-02-2024';

  const params = new URLSearchParams({
    campaign,
    key,
    endpoint,
    sport,
    startDate: String(startDate),
    endDate: String(endDate),
  });
  const upstreamUrl = `https://ad-tools.kargo.com/apip/metabet?${params.toString()}`;

  try {
    const upstream = await fetch(upstreamUrl);
    const body = await upstream.text();

    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    // Light CDN caching to reduce upstream load for repeated lookups.
    res.setHeader('Cache-Control', 's-maxage=30, stale-while-revalidate=60');
    res.status(upstream.status).send(body);
  } catch (err) {
    res.status(502).json({
      error: 'Failed to reach upstream MetaBet API',
      detail: String((err && err.message) || err),
    });
  }
}
