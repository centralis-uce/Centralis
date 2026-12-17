/**
 * Normalizes the API base URL. The client adds the "/api/..." paths itself, so a
 * trailing "/api" or "/api/v1" (used in some templates) and trailing slashes are removed.
 */
export const normalizeApiUrl = (raw: string | undefined): string =>
  (raw ?? '')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/api(\/v\d+)?$/, '')
    .replace(/\/+$/, '');

const trimSlashes = (raw: string | undefined): string => (raw ?? '').trim().replace(/\/+$/, '');

/**
 * Runtime configuration, resolved at build time from VITE_* variables.
 * An empty apiUrl means "same origin as the page".
 */
export const env = {
  appEnv: import.meta.env.VITE_APP_ENV ?? 'development',
  apiUrl: normalizeApiUrl(import.meta.env.VITE_API_URL),
  wsUrl: trimSlashes(import.meta.env.VITE_WS_URL),
  allowedDomain: import.meta.env.VITE_ALLOWED_DOMAIN ?? 'uce.edu.ec'
} as const;
