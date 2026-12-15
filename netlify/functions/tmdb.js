const TMDB_BASE_URL = 'https://api.themoviedb.org/3/';

// Hanya endpoint yang dipakai aplikasi (termasuk configuration) yang diizinkan
const ALLOWED_PATH_REGEX =
  /^\/(trending|discover|search|genre|movie|tv|person|collection|configuration)(\/[a-zA-Z0-9_-]+)*$/;

// Parameter sensitif yang wajib diblokir dari kiriman klien
const BLOCKED_QUERY_KEYS = new Set([
  'endpoint',
  'api_key',
  'session_id',
  'guest_session_id',
  'request_token',
]);

// Pastikan nama parameter hanya karakter valid TMDB (mendukung filter seperti vote_average.gte)
const VALID_PARAM_KEY_REGEX = /^[a-zA-Z0-9_.]+$/;

const json = (statusCode, data) => ({
  statusCode,
  headers: {
    'Content-Type': 'application/json; charset=utf-8',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
  },
  body: JSON.stringify(data),
});

function normalizeAndValidatePath(rawPath) {
  if (!rawPath || typeof rawPath !== 'string') return null;

  let decoded = rawPath;
  try {
    // Decode maksimal 2 kali untuk mencegah double-encoding bypass (%252f)
    for (let i = 0; i < 2; i++) {
      const next = decodeURIComponent(decoded);
      if (next === decoded) break;
      decoded = next;
    }
  } catch {
    return null;
  }

  // Tolak null byte, backslash, dot-segment, atau injeksi protokol
  if (
    decoded.includes('\0') ||
    decoded.includes('\\') ||
    decoded.includes('..') ||
    decoded.includes('://')
  ) {
    return null;
  }

  const cleanPath = ('/' + decoded).replace(/\/+/g, '/').replace(/\/$/, '');

  if (!ALLOWED_PATH_REGEX.test(cleanPath)) {
    return null;
  }

  return cleanPath;
}

export const handler = async (event) => {
  if (event.httpMethod !== 'GET' && event.httpMethod !== 'HEAD') {
    return json(405, { error: 'Method not allowed' });
  }

  const apiKey = process.env.TMDB_API_KEY;
  const readToken = process.env.TMDB_READ_ACCESS_TOKEN;

  // Fail-fast jika kredensial server belum dikonfigurasi
  if (!apiKey && !readToken) {
    console.error('TMDB_API_KEY maupun TMDB_READ_ACCESS_TOKEN belum diatur di server');
    return json(500, { error: 'Konfigurasi server TMDB belum lengkap' });
  }

  const rawEndpoint =
    event.queryStringParameters?.endpoint ||
    event.path.replace(/^\/(?:api\/tmdb|\.netlify\/functions\/tmdb)/, '');

  const normalizedPath = normalizeAndValidatePath(rawEndpoint);
  if (!normalizedPath) {
    return json(400, { error: 'Endpoint TMDB tidak valid atau tidak diizinkan' });
  }

  const targetUrl = new URL(normalizedPath.slice(1), TMDB_BASE_URL);

  // Kunci origin dan base path agar tidak bisa dibelokkan
  if (
    targetUrl.origin !== 'https://api.themoviedb.org' ||
    !targetUrl.pathname.startsWith('/3/')
  ) {
    return json(400, { error: 'Target upstream tidak valid' });
  }

  // Salin query parameter aman (mendukung semua filter TMDB, memblokir key/session klien)
  const incomingParams = new URLSearchParams(event.rawQuery || '');
  for (const [key, value] of incomingParams.entries()) {
    if (!BLOCKED_QUERY_KEYS.has(key) && VALID_PARAM_KEY_REGEX.test(key)) {
      targetUrl.searchParams.append(key, value);
    }
  }

  if (!readToken && apiKey) {
    targetUrl.searchParams.set('api_key', apiKey);
  }

  try {
    const res = await fetch(targetUrl.toString(), {
      method: event.httpMethod,
      headers: {
        Accept: 'application/json',
        ...(readToken ? { Authorization: `Bearer ${readToken}` } : {}),
      },
    });

    const body = await res.text();

    return {
      statusCode: res.status,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'X-Content-Type-Options': 'nosniff',
        // Cache di CDN Netlify HANYA jika respons sukses (mencegah cache error 429/500)
        ...(res.ok
          ? {
              'Cache-Control': 'public, max-age=300',
              'Netlify-CDN-Cache-Control':
                'public, max-age=300, stale-while-revalidate=3600, durable',
            }
          : {
              'Cache-Control': 'no-store',
            }),
      },
      body,
    };
  } catch (err) {
    console.error('Proxy TMDB gagal:', err);
    return json(502, { error: 'Gagal menghubungi TMDB' });
  }
};