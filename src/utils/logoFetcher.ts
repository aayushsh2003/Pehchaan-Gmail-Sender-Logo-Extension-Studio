export type LogoProviderId = 'clearbit' | 'google-favicon' | 'duckduckgo';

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
}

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
      id: 'clearbit',
      providerName: 'Clearbit Logo',
      url: `https://logo.clearbit.com/${encoded}?size=128`,
    },
    {
      id: 'google-favicon',
      providerName: 'Google Favicon',
      url: `https://www.google.com/s2/favicons?domain=${encoded}&sz=128`,
    },
    {
      id: 'duckduckgo',
      providerName: 'DuckDuckGo Icon',
      url: `https://icons.duckduckgo.com/ip3/${encoded}.ico`,
    },
  ];
}

function probeImageUrl(
  id: LogoProviderId,
  providerName: string,
  url: string,
  timeoutMs = 4500
): Promise<BrandLogoCandidate> {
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
      // Google S2 returns a 16x16 generic globe when a domain has no favicon
      if (id === 'google-favicon' && w <= 16 && h <= 16) {
        finish('failed', w, h);
        return;
      }
      if (w === 0 || h === 0) {
        finish('failed', 0, 0);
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
  rawDomain: string
): Promise<FetchBrandLogosResult> {
  const domain = normalizeDomainInput(rawDomain);
  if (!domain || !domain.includes('.')) {
    return { domain, candidates: [], bestCandidate: null };
  }

  const sources = buildLogoCandidateUrls(domain);
  const candidates = await Promise.all(
    sources.map((src) => probeImageUrl(src.id, src.providerName, src.url))
  );

  const loaded = candidates.filter((c) => c.status === 'loaded');
  // Prefer Clearbit, then Google HD Favicon, then DuckDuckGo
  const bestCandidate =
    loaded.find((c) => c.id === 'clearbit') ||
    loaded.find((c) => c.id === 'google-favicon') ||
    loaded[0] ||
    null;

  return { domain, candidates, bestCandidate };
}
