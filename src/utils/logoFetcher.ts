import { findKnownBrand, isValidSafeLogoUrl } from '../data/brands';

export type LogoProviderId = 'google-favicon' | 'duckduckgo' | 'direct-favicon';

export interface BrandLogoCandidate {
  id: LogoProviderId;
  providerName: string;
  url: string;
  status: 'loaded' | 'failed';
  width: number;
  height: number;
}

export interface FetchBrandLogosResult {
  domain: string;
  candidates: BrandLogoCandidate[];
  bestCandidate: BrandLogoCandidate | null;
  fromCache?: boolean;
}

interface CachedLogoRecord {
  result: FetchBrandLogosResult;
  expiresAt: number;
}

const CACHE_STORAGE_KEY = 'pehchaan_logo_cache_v2';
const SUCCESS_TTL_MS = 24 * 60 * 60 * 1000;
const FAILURE_TTL_MS = 60 * 60 * 1000;

const memoryCache = new Map<string, CachedLogoRecord>();
const inFlightRequests = new Map<string, Promise<FetchBrandLogosResult>>();

export function normalizeDomainInput(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^.*@/, '')
    .replace(/^https?:\/\//, '')
    .replace(/^www\./, '')
    .split('/')[0]
    .split('?')[0];
}

export function buildLogoCandidateUrls(domain: string): {
  id: LogoProviderId;
  providerName: string;
  url: string;
}[] {
  const encoded = encodeURIComponent(domain);
  return [
    {
      id: 'google-favicon',
      providerName: 'Google HD Favicon',
      url: `https://www.google.com/s2/favicons?domain=${encoded}&sz=128`,
    },
    {
      id: 'duckduckgo',
      providerName: 'DuckDuckGo Icon',
      url: `https://icons.duckduckgo.com/ip3/${encoded}.ico`,
    },
  ];
}

function loadPersistentCache(): Record<string, CachedLogoRecord> {
  try {
    const raw = localStorage.getItem(CACHE_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

function persistCacheEntry(domain: string, entry: CachedLogoRecord): void {
  try {
    const all = loadPersistentCache();
    all[domain] = entry;
    // Keep cache compact (max 150 domains)
    const keys = Object.keys(all);
    if (keys.length > 150) {
      keys
        .sort((a, b) => (all[a]?.expiresAt || 0) - (all[b]?.expiresAt || 0))
        .slice(0, keys.length - 150)
        .forEach((k) => delete all[k]);
    }
    localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(all));
  } catch {
    // Ignore storage quota errors
  }
}

export function getCachedDomainLogo(domain: string): FetchBrandLogosResult | null {
  const normalized = normalizeDomainInput(domain);
  if (!normalized) return null;

  const mem = memoryCache.get(normalized);
  if (mem && mem.expiresAt > Date.now()) {
    return { ...mem.result, fromCache: true };
  }

  const persistent = loadPersistentCache();
  const stored = persistent[normalized];
  if (stored && stored.expiresAt > Date.now()) {
    memoryCache.set(normalized, stored);
    return { ...stored.result, fromCache: true };
  }

  return null;
}

export function clearLogoCache(): void {
  memoryCache.clear();
  try {
    localStorage.removeItem(CACHE_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

function probeImageUrl(
  id: LogoProviderId,
  providerName: string,
  url: string,
  timeoutMs = 3500
): Promise<BrandLogoCandidate> {
  if (!isValidSafeLogoUrl(url)) {
    return Promise.resolve({
      id,
      providerName,
      url,
      status: 'failed',
      width: 0,
      height: 0,
    });
  }

  return new Promise((resolve) => {
    let settled = false;
    const img = new Image();
    img.referrerPolicy = 'no-referrer';

    const finish = (status: 'loaded' | 'failed', width = 0, height = 0) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({ id, providerName, url, status, width, height });
    };

    const timer = window.setTimeout(() => {
      finish('failed');
    }, timeoutMs);

    img.onload = () => {
      const w = img.naturalWidth || 0;
      const h = img.naturalHeight || 0;
      // Google S2 returns a 16x16 generic globe when a domain has no real favicon
      if (id === 'google-favicon' && w <= 16 && h <= 16) {
        finish('failed', w, h);
        return;
      }
      if (w < 16 || h < 16) {
        finish('failed', w, h);
        return;
      }
      finish('loaded', w, h);
    };

    img.onerror = () => {
      finish('failed');
    };

    img.src = url;
  });
}

export async function fetchBrandLogosForDomain(
  rawDomain: string,
  forceRefresh = false
): Promise<FetchBrandLogosResult> {
  const domain = normalizeDomainInput(rawDomain);
  if (!domain || !domain.includes('.')) {
    return { domain, candidates: [], bestCandidate: null };
  }

  // Prefer built-in verified institutional registry without remote probing
  const builtIn = findKnownBrand(`noreply@${domain}`);
  if (builtIn && !forceRefresh) {
    // Still probe favicon only when user explicitly invokes Custom Rule Builder fetcher
  }

  if (!forceRefresh) {
    const cached = getCachedDomainLogo(domain);
    if (cached) return cached;

    const existingFlight = inFlightRequests.get(domain);
    if (existingFlight) return existingFlight;
  }

  const promise = (async (): Promise<FetchBrandLogosResult> => {
    const sources = buildLogoCandidateUrls(domain);
    const candidates = await Promise.all(
      sources.map((src) => probeImageUrl(src.id, src.providerName, src.url))
    );

    const loaded = candidates.filter((c) => c.status === 'loaded');
    const bestCandidate =
      loaded.find((c) => c.id === 'google-favicon') ||
      loaded.find((c) => c.id === 'duckduckgo') ||
      loaded[0] ||
      null;

    const result: FetchBrandLogosResult = {
      domain,
      candidates,
      bestCandidate,
      fromCache: false,
    };

    const ttl = bestCandidate ? SUCCESS_TTL_MS : FAILURE_TTL_MS;
    const record: CachedLogoRecord = {
      result,
      expiresAt: Date.now() + ttl,
    };
    memoryCache.set(domain, record);
    persistCacheEntry(domain, record);
    return result;
  })();

  inFlightRequests.set(domain, promise);
  try {
    return await promise;
  } finally {
    inFlightRequests.delete(domain);
  }
}

export async function readUploadedLogoFile(
  file: File
): Promise<{ dataUrl?: string; error?: string }> {
  const allowedTypes = new Set([
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/webp',
    'image/svg+xml',
  ]);
  if (!allowedTypes.has(file.type.toLowerCase())) {
    return {
      error: 'Upload a PNG, JPG, WebP, or SVG image.',
    };
  }
  if (file.size > 512 * 1024) {
    return {
      error: 'Uploaded logo must be smaller than 512 KB.',
    };
  }

  if (file.type.toLowerCase() === 'image/svg+xml') {
    const text = await file.text();
    const lowered = text.toLowerCase();
    if (
      lowered.includes('<script') ||
      lowered.includes('javascript:') ||
      /\son[a-z]+\s*=/.test(lowered) ||
      lowered.includes('<foreignobject')
    ) {
      return {
        error: 'SVG contains disallowed script or event attributes.',
      };
    }
    const encoded = btoa(unescape(encodeURIComponent(text)));
    return { dataUrl: `data:image/svg+xml;base64,${encoded}` };
  }

  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve({ error: 'Unable to read uploaded file.' });
    reader.onload = () => {
      const rawUrl = typeof reader.result === 'string' ? reader.result : '';
      const img = new Image();
      img.onerror = () => resolve({ error: 'Invalid image dimensions.' });
      img.onload = () => {
        const maxDim = 96;
        const w = img.naturalWidth || maxDim;
        const h = img.naturalHeight || maxDim;
        const scale = Math.min(1, maxDim / Math.max(w, h));
        const targetW = Math.max(16, Math.round(w * scale));
        const targetH = Math.max(16, Math.round(h * scale));

        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ error: 'Image encoder unavailable.' });
          return;
        }
        ctx.clearRect(0, 0, targetW, targetH);
        ctx.drawImage(img, 0, 0, targetW, targetH);
        const compressed = canvas.toDataURL('image/png');
        resolve({ dataUrl: compressed });
      };
      img.src = rawUrl;
    };
    reader.readAsDataURL(file);
  });
}
