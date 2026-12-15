const MAX_CACHE_ENTRIES = 120;
const DEFAULT_TTL_MS = 5 * 60 * 1000; // 5 menit
const DEFAULT_TIMEOUT_MS = 10_000; // 10 detik

const memoryCache = new Map();
const inFlightRequests = new Map();

function getCachedData(key) {
  const entry = memoryCache.get(key);
  if (!entry) return null;

  if (Date.now() > entry.expiresAt) {
    memoryCache.delete(key);
    return null;
  }

  // Refresh urutan LRU: pindahkan entri yang baru diakses ke posisi paling akhir
  memoryCache.delete(key);
  memoryCache.set(key, entry);
  return entry.data;
}

function setCachedData(key, data, ttlMs = DEFAULT_TTL_MS) {
  if (memoryCache.has(key)) {
    memoryCache.delete(key);
  } else if (memoryCache.size >= MAX_CACHE_ENTRIES) {
    // Hapus entri paling lama tidak dipakai (FIFO/LRU head pada Map)
    const oldestKey = memoryCache.keys().next().value;
    if (oldestKey !== undefined) {
      memoryCache.delete(oldestKey);
    }
  }

  memoryCache.set(key, {
    data,
    expiresAt: Date.now() + ttlMs,
  });
}

export function clearTmdbMemoryCache() {
  memoryCache.clear();
  inFlightRequests.clear();
}

export async function fetchWithStability(
  url,
  { ttlMs = DEFAULT_TTL_MS, timeoutMs = DEFAULT_TIMEOUT_MS, signal: externalSignal } = {}
) {
  // 1. Cek Bounded LRU Cache terlebih dahulu
  const cached = getCachedData(url);
  if (cached !== null) {
    return cached;
  }

  // 2. Deduplikasi request identik yang sedang berjalan (jika tidak terikat signal khusus)
  if (!externalSignal && inFlightRequests.has(url)) {
    return inFlightRequests.get(url);
  }

  const executeFetch = async () => {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => {
      controller.abort(new DOMException('Waktu permintaan TMDB habis (timeout)', 'TimeoutError'));
    }, timeoutMs);

    const onExternalAbort = () => {
      clearTimeout(timeoutId);
      controller.abort(externalSignal.reason);
    };

    if (externalSignal) {
      if (externalSignal.aborted) {
        clearTimeout(timeoutId);
        controller.abort(externalSignal.reason);
      } else {
        externalSignal.addEventListener('abort', onExternalAbort, { once: true });
      }
    }

    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) {
        throw new Error(`TMDB HTTP Error: ${response.status}`);
      }

      const data = await response.json();
      setCachedData(url, data, ttlMs);
      return data;
    } finally {
      clearTimeout(timeoutId);
      if (externalSignal) {
        externalSignal.removeEventListener('abort', onExternalAbort);
      }
      inFlightRequests.delete(url);
    }
  };

  const requestPromise = executeFetch();
  if (!externalSignal) {
    inFlightRequests.set(url, requestPromise);
  }

  return requestPromise;
}