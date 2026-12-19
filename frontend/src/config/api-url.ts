/**
 * Deployment-specific settings are supplied by Vite environment variables.
 * No environment endpoint or credential is embedded in application code.
 */
export function readApiBaseUrl(value: string | undefined): string {
  const raw = value?.trim();
  if (!raw) {
    throw new Error('VITE_API_URL is required. See frontend/.env.example.');
  }

  let parsed: URL;
  try {
    parsed = new URL(raw);
  } catch {
    throw new Error('VITE_API_URL must be an absolute HTTP(S) URL.');
  }

  if (!['http:', 'https:'].includes(parsed.protocol) || parsed.username || parsed.password) {
    throw new Error('VITE_API_URL must be an HTTP(S) URL without credentials.');
  }
  if (parsed.search || parsed.hash || !/\/api\/?$/.test(parsed.pathname)) {
    throw new Error('VITE_API_URL must end with /api and contain no query or fragment.');
  }
  return parsed.href.replace(/\/$/, '');
}
