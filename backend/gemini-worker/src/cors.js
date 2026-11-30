export const ALLOWED_ORIGINS = new Set([
  'https://niladri21.github.io',
  'http://localhost:5173',
]);

export function getCorsHeaders(origin) {
  if (!origin || !ALLOWED_ORIGINS.has(origin)) {
    return {
      Vary: 'Origin',
    };
  }

  return {
    'Access-Control-Allow-Origin': origin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

export function isOriginAllowed(origin) {
  // Browsers send an Origin header on cross-origin requests.
  // If Origin is present, it must match our explicit allowlist.
  if (!origin) return true;
  return ALLOWED_ORIGINS.has(origin);
}
