import {
  ALL_CATEGORIES,
  CUSTOM_RULE_ICONS,
  KNOWN_BRANDS,
  PERSONAL_WEBMAIL_DOMAINS,
} from '../data/brands';
import { ExtensionConfig } from '../types/extension';

export interface GeneratedExtensionFile {
  path: string;
  language: 'json' | 'javascript' | 'css' | 'html' | 'text';
  description: string;
  content: string;
}

export function generateExtensionFiles(
  config: ExtensionConfig
): GeneratedExtensionFile[] {
  const serializedRules = config.customRules
    .filter((r) => Boolean(r.domain && r.domain.trim()))
    .map((rule) => ({
      id: rule.id,
      ...(rule.senderEmail
        ? { senderEmail: rule.senderEmail.trim().toLowerCase() }
        : {}),
      domain: rule.domain.trim().toLowerCase(),
      label: rule.label || rule.domain.trim().toLowerCase(),
      ...(rule.monogramText
        ? { monogramText: rule.monogramText.trim().toUpperCase() }
        : {}),
      color: rule.color || '#2563EB',
      logoMode: rule.logoMode || 'monogram',
      ...(rule.iconKey ? { iconKey: rule.iconKey } : {}),
      ...(rule.customImageUrl ? { customImageUrl: rule.customImageUrl } : {}),
      ...(rule.uploadedLogoDataUrl
        ? { uploadedLogoDataUrl: rule.uploadedLogoDataUrl }
        : {}),
      ...(rule.sourceType ? { sourceType: rule.sourceType } : {}),
      ...(rule.gmailLabel ? { gmailLabel: rule.gmailLabel } : {}),
      priority:
        typeof rule.priority === 'number'
          ? rule.priority
          : rule.isPreset
          ? 10
          : 50,
      enabled: rule.enabled !== false,
      isPreset: Boolean(rule.isPreset),
    }));

  const serializedLabelRules = config.labelRules.map((lr) => ({
    id: lr.id,
    labelName: lr.labelName,
    description: lr.description,
    color: lr.color,
    applyTint: lr.applyTint !== false,
    showBadge: lr.showBadge !== false,
    ...(lr.targetSource ? { targetSource: lr.targetSource } : {}),
    enabled: lr.enabled !== false,
  }));

  const defaultPrefsObj = {
    enabled: config.enabled,
    shape: config.shape,
    size: config.size,
    showVerifiedBadge: config.showVerifiedBadge,
    showSubtleBorder: config.showSubtleBorder,
    hoverZoom: config.hoverZoom,
    personalEmailMode: config.personalEmailMode,
    categoryTheming: config.categoryTheming,
    showLogoRing: config.showLogoRing,
    showRowTint: config.showRowTint,
    showCategoryBadge: config.showCategoryBadge,
    enabledCategories:
      config.enabledCategories.length > 0
        ? config.enabledCategories
        : ALL_CATEGORIES,
    categoryColors: config.categoryColors,
  };

  const defaultRulesPayload = {
    customRules: serializedRules,
    labelRules: serializedLabelRules,
  };

  const manifestJson = JSON.stringify(
    {
      manifest_version: 3,
      name: 'Pehchaan — Gmail Sender Logos & Label Recognition',
      version: '1.3.0',
      author: 'Aayush Sharma',
      homepage_url: 'https://aayush-ki-pehchan.vercel.app/',
      description:
        'Displays verified sender brand logos, 8 email category themes, custom domain rules, and existing Gmail labels inside Gmail.',
      permissions: ['storage'],
      host_permissions: [
        'https://mail.google.com/*',
        'https://www.google.com/*',
        'https://icons.duckduckgo.com/*',
      ],
      background: {
        service_worker: 'background.js',
      },
      content_scripts: [
        {
          matches: ['https://mail.google.com/*'],
          js: ['content.js'],
          css: ['content.css'],
          run_at: 'document_idle',
        },
      ],
      action: {
        default_popup: 'popup.html',
        default_title: 'Pehchaan Settings',
        default_icon: {
          '16': 'icons/icon16.png',
          '48': 'icons/icon48.png',
          '128': 'icons/icon128.png',
        },
      },
      icons: {
        '16': 'icons/icon16.png',
        '48': 'icons/icon48.png',
        '128': 'icons/icon128.png',
      },
    },
    null,
    2
  );

  const backgroundJs = `// Pehchaan Service Worker (Manifest V3)
const DEFAULT_PREFS = ${JSON.stringify(defaultPrefsObj, null, 2)};
const DEFAULT_RULES = ${JSON.stringify(defaultRulesPayload, null, 2)};
const ALL_CATEGORY_KEYS = ['exams', 'banking', 'learning', 'website', 'transactional', 'social', 'promotional', 'personal'];

function syncPresetRules(existingCustom) {
  const list = Array.isArray(existingCustom) ? existingCustom : [];
  const synced = list.map((r) => {
    if (r && r.isPreset && (!r.logoMode || r.logoMode === 'preset')) {
      const canonical = DEFAULT_RULES.customRules.find(
        (p) =>
          (p.id && r.id && p.id === r.id) ||
          (!(r.senderEmail || '') && !(p.senderEmail || '') && (r.domain || '').toLowerCase() === (p.domain || '').toLowerCase())
      );
      if (canonical) {
        return { ...canonical, enabled: r.enabled !== false };
      }
    }
    return r;
  });
  return [
    ...synced,
    ...DEFAULT_RULES.customRules.filter((preset) =>
      !synced.some(
        (r) =>
          (r.senderEmail || '') === (preset.senderEmail || '') &&
          (r.domain || '').toLowerCase() === (preset.domain || '').toLowerCase()
      )
    )
  ];
}

chrome.runtime.onInstalled.addListener(async () => {
  try {
    const syncData = await chrome.storage.sync.get(['pehchaanPrefs', 'pehchaanSettings']);
    const prevPrefs = syncData.pehchaanPrefs || syncData.pehchaanSettings || {};
    const mergedPrefs = {
      ...DEFAULT_PREFS,
      ...prevPrefs,
      categoryColors: {
        ...DEFAULT_PREFS.categoryColors,
        ...(prevPrefs.categoryColors || {})
      },
      enabledCategories: Array.isArray(prevPrefs.enabledCategories) && prevPrefs.enabledCategories.length > 0
        ? Array.from(new Set([...prevPrefs.enabledCategories, ...ALL_CATEGORY_KEYS]))
        : DEFAULT_PREFS.enabledCategories
    };
    await chrome.storage.sync.set({ pehchaanPrefs: mergedPrefs });

    const localData = await chrome.storage.local.get('pehchaanRules');
    const prevRules = localData.pehchaanRules || {};
    const mergedCustom = syncPresetRules(prevRules.customRules);

    const existingLabels = Array.isArray(prevRules.labelRules) ? prevRules.labelRules : [];
    const mergedLabels = [
      ...existingLabels,
      ...DEFAULT_RULES.labelRules.filter((dl) =>
        !existingLabels.some(
          (el) => (el.labelName || '').trim().toLowerCase() === dl.labelName.trim().toLowerCase()
        )
      )
    ];

    await chrome.storage.local.set({
      pehchaanRules: {
        customRules: mergedCustom,
        labelRules: mergedLabels
      }
    });
  } catch (err) {
    // Fallback gracefully without surfacing blocking errors
  }
});
`;

  const contentCss = `/* Pehchaan Gmail Sender Logos, Category Themes & Label Recognition */
.mb-logo-wrap {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  position: relative;
  flex-shrink: 0;
  margin-right: 10px;
  vertical-align: middle;
  transition: transform 160ms cubic-bezier(0.16, 1, 0.3, 1);
  user-select: none;
  box-sizing: border-box;
}

.mb-logo-wrap[data-hover="true"]:hover {
  transform: scale(1.1);
}

.mb-logo-wrap[data-themed="true"] {
  padding: 2px;
}

.mb-logo-box {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background-color: #ffffff;
  color: #0f172a;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  font-weight: 700;
  line-height: 1;
  box-sizing: border-box;
}

.mb-logo-box[data-border="true"] {
  border: 1px solid rgba(15, 23, 42, 0.12);
}

.mb-shape-circle { border-radius: 9999px; }
.mb-shape-rounded { border-radius: 6px; }
.mb-shape-square { border-radius: 2px; }
.mb-outer-circle { border-radius: 9999px; }
.mb-outer-rounded { border-radius: 8px; }
.mb-outer-square { border-radius: 3px; }

.mb-logo-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
  padding: 1.5px;
  background-color: #ffffff;
  box-sizing: border-box;
}

.mb-logo-monogram {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  letter-spacing: -0.02em;
}

.mb-verified-dot {
  position: absolute;
  right: -2px;
  bottom: -2px;
  width: 10px;
  height: 10px;
  border-radius: 9999px;
  background: #2563eb;
  border: 1.5px solid #ffffff;
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
}

.mb-label-wrap {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  margin-left: 6px;
  vertical-align: middle;
  flex-shrink: 0;
}

.mb-label-chip {
  display: inline-flex;
  align-items: center;
  padding: 1px 6px;
  border-radius: 4px;
  font-size: 10.5px;
  font-weight: 600;
  line-height: 1.35;
  white-space: nowrap;
}

.mb-category-badge {
  font-size: 11px;
  font-weight: 600;
  margin-left: 6px;
  opacity: 0.9;
  white-space: nowrap;
}

/* Preserve Gmail sender ellipsis */
.yW.mb-sender-cell {
  display: inline-flex !important;
  align-items: center !important;
  max-width: 100%;
}

/* Gmail Dark Theme Compatibility */
body[data-theme="dark"] .mb-logo-box[data-border="true"],
.bAp .mb-logo-box[data-border="true"] {
  border-color: rgba(255, 255, 255, 0.16);
}
`;

  const contentJs = `// Pehchaan Content Script for Gmail (Manifest V3)
(() => {
  const DEFAULT_PREFS = ${JSON.stringify(defaultPrefsObj, null, 2)};
  const DEFAULT_RULES = ${JSON.stringify(defaultRulesPayload, null, 2)};
  const PERSONAL_DOMAINS = new Set(${JSON.stringify([...PERSONAL_WEBMAIL_DOMAINS])});

  const MONOGRAM_COLORS = [
    '#1E293B', '#1D4ED8', '#0F766E', '#7C2D12',
    '#4338CA', '#047857', '#B45309', '#BE123C'
  ];

  const CATEGORY_LABELS = {
    exams: 'Exams & Govt',
    banking: 'Banking',
    learning: 'Learning',
    website: 'Website',
    transactional: 'Transactional',
    social: 'Social & Dev',
    promotional: 'Promotional',
    personal: 'Personal'
  };

  const SYSTEM_NON_LABELS = new Set([
    'inbox', 'starred', 'important', 'snoozed', 'sent', 'drafts',
    'all mail', 'spam', 'trash', 'chats', 'scheduled', 'attachment',
    'not starred', 'mark as read', 'mark as unread', 'delete', 'archive'
  ]);

  const BUILTIN_BRANDS = ${JSON.stringify(Object.values(KNOWN_BRANDS))};

  const RULE_ICONS = ${JSON.stringify(
    Object.fromEntries(
      Object.entries(CUSTOM_RULE_ICONS).map(([k, v]) => [k, v.paths])
    )
  )};

  let currentPrefs = { ...DEFAULT_PREFS };
  let currentRules = { ...DEFAULT_RULES };

  const LOGO_CACHE_KEY = 'pehchaanLogoCache';
  const MAX_LOGO_CACHE_ENTRIES = 250;
  const SUCCESS_TTL_MS = 24 * 60 * 60 * 1000;
  const FAILURE_TTL_MS = 60 * 60 * 1000;
  const memoryLogoCache = new Map();
  const inFlightLogoProbes = new Map();
  let persistentLogoCache = {};
  let rulesRevision = 1;

  let debounceTimer = null;
  let routeTimers = [];
  let rafId = null;
  let observer = null;
  let isMutating = false;
  const ownAttrChanges = new WeakMap();

  const ALL_CATEGORY_KEYS = ['exams', 'banking', 'learning', 'website', 'transactional', 'social', 'promotional', 'personal'];
  const RECRUITMENT_EXAM_INTENT_RE = /(admit card|hall ticket|call letter|exam registration|exam city|city intimation|intimation slip|preliminary exam|recruitment|crpd@|roll no|\\botr\\b|one time registration|\\bcbt\\b|answer key|score\\s*card|\\bdsssb\\b|\\brssb\\b|\\brsmssb\\b|\\bdigialm\\b|\\bctet\\b|\\bupsc\\b|\\bssc\\b|\\bibps\\b|\\brrb\\b|\\bntpc\\b|\\bisro\\b|\\bbarc\\b|(?:otp|one[- ]time password|verification code).{0,60}\\b(?:exam|exams|examination|registration|otr|candidate|exam portal|application portal|recruitment portal|dsssb|rssb|rsmssb|ssc|rrb|ibps|isro|barc|gate|digialm)\\b|\\b(?:exam|exams|examination|registration|otr|candidate|exam portal|application portal|recruitment portal|dsssb|rssb|rsmssb|ssc|rrb|ibps|isro|barc|gate|digialm)\\b.{0,60}(?:otp|one[- ]time password|verification code))/i;
  const EXAM_RELAY_HOST_RE = /(?:^|\\.)(?:digialm\\.com|cdac\\.in|nta\\.ac\\.in|nic\\.in|gov\\.in|samarth\\.edu\\.in|swayam2\\.ac\\.in|iirs\\.gov\\.in)$/i;
  const EXAM_RELAY_BRAND_TOKENS = [
    { domainKey: 'dsssb.delhi.gov.in', pattern: /\\bdsssb\\b/i },
    { domainKey: 'rrbcdg.gov.in', pattern: /\\brrb(?:\\s*(?:ntpc|je|alp|group|cen|apply))?\\b/i },
    { domainKey: 'ssc.gov.in', pattern: /\\bssc\\b|\\bstaff selection commission\\b/i },
    { domainKey: 'ibps.in', pattern: /\\bibps\\b/i },
    { domainKey: 'rssb.rajasthan.gov.in', pattern: /\\b(?:rssb|rsmssb)\\b/i },
    { domainKey: 'isro.gov.in', pattern: /\\b(?:isro|iirs)\\b/i },
    { domainKey: 'barc.gov.in', pattern: /\\bbarc\\b/i },
    { domainKey: 'aai.aero', pattern: /\\baai\\b|\\bairports authority of india\\b/i },
    { domainKey: 'coalindia.in', pattern: /\\bcoal india\\b/i },
    { domainKey: 'iocl.com', pattern: /\\b(?:indianoil|iocl)\\b/i },
    { domainKey: 'mha.gov.in', pattern: /\\bintelligence bureau\\b/i },
    { domainKey: 'sebi.gov.in', pattern: /\\bsebi\\b/i },
    { domainKey: 'gate.iisc.ac.in', pattern: /\\b(?:gate|goaps)\\b/i },
    { domainKey: 'nptel.ac.in', pattern: /\\b(?:nptel|swayam)\\b/i }
  ];
  const GENERIC_GMAIL_AVATAR_RE = /(default-user|profile_mask|silhouette|anonymous|cleardot\\.gif|transparent\\.gif|spacer|gstatic\\.com\\/ui\\/v1\\/icons|gstatic\\.com\\/images\\/branding\\/product\\/|ui-avatars\\.com|\\/(?:star|important|attach|chevron|arrow|ic_)[a-z0-9_-]*\\.(?:png|svg|gif))/i;
  const NON_AVATAR_ALT_RE = /\\b(star|starred|important|attachment|collapse|expand|reply|forward|more options|snoozed)\\b/i;

  function syncPresetRulesList(rawRules) {
    const list = Array.isArray(rawRules) ? rawRules : [];
    const synced = list.map((r) => {
      if (r && r.isPreset && (!r.logoMode || r.logoMode === 'preset')) {
        const canonical = DEFAULT_RULES.customRules.find(
          (p) =>
            (p.id && r.id && p.id === r.id) ||
            (!(r.senderEmail || '') && !(p.senderEmail || '') && (r.domain || '').toLowerCase() === (p.domain || '').toLowerCase())
        );
        if (canonical) {
          return { ...canonical, enabled: r.enabled !== false };
        }
      }
      return r;
    });
    return [
      ...synced,
      ...DEFAULT_RULES.customRules.filter((preset) =>
        !synced.some(
          (r) =>
            (r.senderEmail || '') === (preset.senderEmail || '') &&
            (r.domain || '').toLowerCase() === (preset.domain || '').toLowerCase()
        )
      )
    ];
  }

  function extractFullHost(email) {
    if (!email) return '';
    const cleaned = String(email).trim().toLowerCase();
    const atIndex = cleaned.lastIndexOf('@');
    const rawHost = atIndex === -1 ? cleaned : cleaned.slice(atIndex + 1);
    return rawHost.replace(/^https?:\\/\\//, '').replace(/[>\\s]/g, '').split('/')[0].split('?')[0];
  }

  function extractRootDomain(email) {
    const host = extractFullHost(email);
    if (!host) return '';
    const parts = host.split('.').filter(Boolean);
    if (parts.length <= 2) return host;
    const lastTwo = parts.slice(-2).join('.');
    const multiTlds = new Set([
      'co.uk', 'com.au', 'co.in', 'bank.in', 'co.jp',
      'org.uk', 'gov.in', 'ac.in', 'nic.in', 'net.in', 'org.in', 'edu.in'
    ]);
    if (multiTlds.has(lastTwo) && parts.length >= 3) {
      return parts.slice(-3).join('.');
    }
    return lastTwo;
  }

  function isValidSafeLogoUrl(url) {
    if (!url || typeof url !== 'string') return false;
    const trimmed = url.trim();
    if (/^https:\\/\\//i.test(trimmed)) {
      try {
        const parsed = new URL(trimmed);
        return parsed.protocol === 'https:' && Boolean(parsed.hostname);
      } catch (e) {
        return false;
      }
    }
    if (/^data:image\\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
      return trimmed.length <= 180000;
    }
    if (/^data:image\\/svg\\+xml/i.test(trimmed)) {
      if (trimmed.length > 80000) return false;
      const commaIdx = trimmed.indexOf(',');
      if (commaIdx === -1) return false;
      const header = trimmed.slice(0, commaIdx).toLowerCase();
      const payload = trimmed.slice(commaIdx + 1);
      let decoded = '';
      try {
        decoded = header.includes(';base64') ? atob(payload) : decodeURIComponent(payload);
      } catch (e) {
        return false;
      }
      const low = decoded.toLowerCase();
      return !low.includes('<script') && !low.includes('javascript:') && !low.includes('<foreignobject') && !/\\bon[a-z]+\\s*=/.test(low);
    }
    return false;
  }

  function isGenuineGmailLogoUrl(url) {
    if (!isValidSafeLogoUrl(url)) return false;
    const trimmed = String(url).trim();
    if (GENERIC_GMAIL_AVATAR_RE.test(trimmed)) return false;
    if (/^data:image\\/svg\\+xml/i.test(trimmed)) {
      const commaIdx = trimmed.indexOf(',');
      if (commaIdx !== -1) {
        const header = trimmed.slice(0, commaIdx).toLowerCase();
        const payload = trimmed.slice(commaIdx + 1);
        let decoded = '';
        try {
          decoded = header.includes(';base64') ? atob(payload) : decodeURIComponent(payload);
        } catch (e) {
          decoded = '';
        }
        const stripped = decoded.toLowerCase();
        if (stripped.length < 320 && /<text[\\s>]/i.test(stripped) && !/lineargradient|<image/i.test(stripped)) {
          return false;
        }
      }
    }
    return true;
  }

  function extractCssBgUrl(el) {
    if (!el || !el.style) return '';
    let bg = el.style.backgroundImage || '';
    if (!bg || bg === 'none') {
      try {
        bg = window.getComputedStyle(el).backgroundImage || '';
      } catch (e) {
        bg = '';
      }
    }
    if (!bg || bg === 'none') return '';
    const match = bg.match(/url\\(\\s*["']?([^"')]+)["']?\\s*\\)/i);
    return match && match[1] ? match[1].trim() : '';
  }

  function isElementVisiblyRendered(el) {
    if (!el || !el.isConnected) return false;
    try {
      const style = window.getComputedStyle(el);
      if (style.display === 'none' || style.visibility === 'hidden' || parseFloat(style.opacity || '1') === 0) {
        return false;
      }
      const rect = el.getBoundingClientRect();
      return rect.width >= 16 && rect.height >= 16;
    } catch (e) {
      return false;
    }
  }

  function detectExistingGmailLogo(containerEl) {
    if (!containerEl || !containerEl.querySelectorAll) return null;

    const imgCandidates = containerEl.querySelectorAll(
      'img.ajn, img.aZp, img.aYm, img.aYn, .gE img, [data-hovercard-id] img, .yW img, td.yX img, .aZk img, .aZp img'
    );
    for (let i = 0; i < imgCandidates.length; i++) {
      const img = imgCandidates[i];
      if (!img || img.classList.contains('mb-logo-img') || img.closest('.mb-logo-wrap')) continue;
      if (img.closest('.T-KT, [aria-label*="Star" i], [data-tooltip*="Star" i]')) continue;
      const alt = (img.getAttribute('alt') || img.getAttribute('aria-label') || '').trim();
      if (NON_AVATAR_ALT_RE.test(alt)) continue;

      const src = img.currentSrc || img.getAttribute('src') || '';
      if (!isGenuineGmailLogoUrl(src)) continue;
      if (img.complete && ((img.naturalWidth || 0) < 16 || (img.naturalHeight || 0) < 16)) continue;

      const rect = img.getBoundingClientRect ? img.getBoundingClientRect() : null;
      if (rect && rect.width > 0 && (rect.width > 80 || rect.height > 80)) continue;

      return {
        element: img,
        url: src,
        isRenderedVisible: isElementVisiblyRendered(img)
      };
    }

    const bgCandidates = containerEl.querySelectorAll(
      '.ajn, .aZk, .aZp, [data-hovercard-id][style*="background-image"]'
    );
    for (let i = 0; i < bgCandidates.length; i++) {
      const node = bgCandidates[i];
      if (!node || node.closest('.mb-logo-wrap')) continue;
      const bgUrl = extractCssBgUrl(node);
      if (!isGenuineGmailLogoUrl(bgUrl)) continue;
      return {
        element: node,
        url: bgUrl,
        isRenderedVisible: isElementVisiblyRendered(node)
      };
    }

    return null;
  }

  function normalizeLabelText(raw) {
    return String(raw || '')
      .replace(/^Search for all messages with label\\s+/i, '')
      .replace(/\\s+/g, ' ')
      .trim();
  }

  function isLikelyUserLabel(text) {
    const clean = normalizeLabelText(text);
    if (!clean || clean.length > 64) return false;
    if (SYSTEM_NON_LABELS.has(clean.toLowerCase())) return false;
    return true;
  }

  function getActiveHashLabel() {
    try {
      const hash = window.location.hash || '';
      const labelMatch = hash.match(/^#label\\/([^/?]+)/i);
      if (labelMatch && labelMatch[1]) {
        return decodeURIComponent(labelMatch[1].replace(/\\+/g, ' ')).trim();
      }
      const searchMatch = hash.match(/label(?:%3A|:)([^/&?]+)/i);
      if (searchMatch && searchMatch[1]) {
        return decodeURIComponent(searchMatch[1].replace(/\\+/g, ' ')).replace(/^["']|["']$/g, '').trim();
      }
    } catch (e) {
      // Ignore malformed hash
    }
    return '';
  }

  function collectUniqueLabels(candidates) {
    const map = new Map();
    candidates.forEach((raw) => {
      const clean = normalizeLabelText(raw);
      if (!isLikelyUserLabel(clean)) return;
      const key = clean.toLowerCase();
      if (!map.has(key)) map.set(key, clean);
    });
    return Array.from(map.values());
  }

  function extractRowLabels(row) {
    const raw = [];
    const activeHashLabel = getActiveHashLabel();
    if (activeHashLabel) raw.push(activeHashLabel);

    const nodes = row.querySelectorAll('.yi .at[title], .yi .av, .ar .at[title], .ar .av, [aria-label*="messages with label"], [data-tooltip*="messages with label"]');
    nodes.forEach((node) => {
      const title = node.getAttribute('title') || '';
      const tooltip = node.getAttribute('data-tooltip') || '';
      const aria = node.getAttribute('aria-label') || '';
      const text = node.childElementCount === 0 ? (node.textContent || '') : '';
      if (title) raw.push(title);
      else if (tooltip) raw.push(tooltip);
      else if (aria) raw.push(aria);
      if (text && !title && !tooltip) raw.push(text);
    });
    return collectUniqueLabels(raw);
  }

  function extractThreadLabels() {
    const raw = [];
    const activeHashLabel = getActiveHashLabel();
    if (activeHashLabel) raw.push(activeHashLabel);

    const header = document.querySelector('[role="main"] .ha') || document.querySelector('[role="main"]');
    if (!header) return collectUniqueLabels(raw);

    const nodes = header.querySelectorAll('.hN[title], .hN .hO, .at[title], .av, [aria-label*="messages with label"]');
    nodes.forEach((node) => {
      const title = node.getAttribute('title') || '';
      const aria = node.getAttribute('aria-label') || '';
      const text = node.childElementCount === 0 ? (node.textContent || '') : '';
      if (title) raw.push(title);
      else if (aria) raw.push(aria);
      if (text && !title) raw.push(text);
    });
    return collectUniqueLabels(raw);
  }

  function normalizeLabelForCompare(raw) {
    return normalizeLabelText(raw)
      .toLowerCase()
      .replace(/\\bexams?\\s+registrations?\\b/g, 'exam registration');
  }

  function doesLabelMatchRuleName(domLabel, ruleLabelName) {
    const cleanDom = normalizeLabelText(domLabel).toLowerCase();
    const cleanRule = normalizeLabelText(ruleLabelName).toLowerCase();
    if (!cleanDom || !cleanRule) return false;
    if (cleanDom === cleanRule) return true;
    if (normalizeLabelForCompare(domLabel) === normalizeLabelForCompare(ruleLabelName)) {
      return true;
    }
    const stripped = cleanDom.replace(/(\\.\\.\\.|…)+$/, '').trim();
    if (
      stripped.length >= 4 &&
      cleanDom !== stripped &&
      (cleanRule.startsWith(stripped) ||
        normalizeLabelForCompare(ruleLabelName).startsWith(stripped.replace(/\\bexams?\\b/g, 'exam')))
    ) {
      return true;
    }
    return false;
  }

  function findMatchingLabelRules(rowLabels) {
    const rules = (currentRules.labelRules || []).filter((r) => r.enabled !== false);
    if (!rules.length || !rowLabels.length) return [];
    const matched = [];
    const seen = new Set();
    rules.forEach((rule) => {
      if (seen.has(rule.id || rule.labelName)) return;
      if (rowLabels.some((lbl) => doesLabelMatchRuleName(lbl, rule.labelName))) {
        seen.add(rule.id || rule.labelName);
        matched.push(rule);
      }
    });
    return matched;
  }

  // Strictly match sender domains, official subdomains, and verified exam relay aliases (no personal webmail false positives)
  function findKnownBrand(emailAddress, senderName, subjectText) {
    const domain = extractRootDomain(emailAddress);
    const fullHost = extractFullHost(emailAddress);
    if (!domain || !fullHost || PERSONAL_DOMAINS.has(domain)) return null;

    const exact = BUILTIN_BRANDS.find((b) =>
      b.domain === domain ||
      b.domain === fullHost ||
      (Array.isArray(b.domains) && b.domains.some((d) => fullHost === d || fullHost.endsWith('.' + d) || domain === d))
    );
    if (exact) return exact;

    const cleanedEmail = String(emailAddress || '').trim().toLowerCase();
    const patternMatch = BUILTIN_BRANDS.find((b) =>
      (Array.isArray(b.domainPatterns) && b.domainPatterns.some((pattern) => {
        try {
          return new RegExp(pattern, 'i').test(fullHost);
        } catch (e) {
          return false;
        }
      })) ||
      (Array.isArray(b.senderPatterns) && b.senderPatterns.some((pattern) => {
        try {
          return new RegExp(pattern, 'i').test(cleanedEmail);
        } catch (e) {
          return false;
        }
      }))
    );
    if (patternMatch) return patternMatch;

    if (EXAM_RELAY_HOST_RE.test(fullHost) && (senderName || subjectText)) {
      const relayText = cleanedEmail + ' ' + (senderName || '') + ' ' + (subjectText || '');
      for (let i = 0; i < EXAM_RELAY_BRAND_TOKENS.length; i++) {
        const entry = EXAM_RELAY_BRAND_TOKENS[i];
        if (entry.pattern.test(relayText)) {
          const found = BUILTIN_BRANDS.find((b) => b.domain === entry.domainKey);
          if (found) return found;
        }
      }
    }

    return null;
  }

  // Precedence: exact senderEmail > exact fullHost > root domain > subdomain/alias; user rule beats preset; higher priority wins
  function findCustomRule(emailAddress, senderName, subjectText) {
    const rules = currentRules.customRules || [];
    if (!rules.length || !emailAddress) return null;

    const cleanedEmail = String(emailAddress).trim().toLowerCase();
    const domain = extractRootDomain(emailAddress);
    const fullHost = extractFullHost(emailAddress);
    const known = findKnownBrand(emailAddress, senderName, subjectText);

    let bestRule = null;
    let bestScore = -1;

    for (let i = 0; i < rules.length; i++) {
      const rule = rules[i];
      if (!rule || rule.enabled === false) continue;

      const ruleEmail = (rule.senderEmail || '').trim().toLowerCase();
      const ruleDomain = (rule.domain || '').trim().toLowerCase().replace(/^www\\./, '');
      const priority = typeof rule.priority === 'number' ? rule.priority : (rule.isPreset ? 10 : 50);
      const userBoost = rule.isPreset ? 0 : 1000;

      let tier = 0;
      if (ruleEmail && ruleEmail === cleanedEmail) {
        tier = 4;
      } else if (!ruleEmail && ruleDomain) {
        if (fullHost === ruleDomain) tier = 3;
        else if (domain === ruleDomain) tier = 2;
        else if (fullHost.endsWith('.' + ruleDomain)) tier = 1.5;
        else if (known && known.domain.toLowerCase() === ruleDomain) tier = 1;
      }

      if (tier > 0) {
        const score = tier * 100000 + userBoost + priority;
        if (score > bestScore) {
          bestScore = score;
          bestRule = rule;
        }
      }
    }
    return bestRule;
  }

  function classifyCategory(emailAddress, senderName, subjectText, customRule, matchedLabels) {
    if (customRule && !customRule.isPreset && customRule.sourceType) return customRule.sourceType;
    const domain = extractRootDomain(emailAddress);
    if (PERSONAL_DOMAINS.has(domain)) return 'personal';

    const text = ((emailAddress || '') + ' ' + (senderName || '') + ' ' + (subjectText || '')).toLowerCase();
    const known = findKnownBrand(emailAddress, senderName, subjectText);
    if (
      ((customRule && customRule.sourceType === 'banking') || (known && known.defaultSource === 'banking')) &&
      RECRUITMENT_EXAM_INTENT_RE.test(text)
    ) {
      return 'exams';
    }
    if (customRule && customRule.sourceType) return customRule.sourceType;
    if (known && known.defaultSource) return known.defaultSource;

    if (RECRUITMENT_EXAM_INTENT_RE.test(text) || /\\bexam portal\\b/.test(text)) return 'exams';
    if (/(upi|neft|rtgs|imps|e-statement|bank account|debited|credited|ifsc|netbanking|savings account|credit card statement|passbook)/.test(text)) return 'banking';
    if (/(nptel|swayam|gate|goaps|coursework|lecture|assignment|syllabus|certificate|coursera|edx|quiz)/.test(text)) return 'learning';
    if (/(vercel|netlify|cloudflare|namecheap|deployment|portfolio|aayush-ki-pehchan|domain renewal|dns|ssl certificate|build succeeded)/.test(text)) return 'website';
    if (/(mentioned|comment|pull request|pr #|assigned|unread messages|replied|shared|invited|github|linkedin|gitlab|figma|linear)/.test(text)) return 'social';
    if (/(payout|billing|invoice|receipt|order|delivered|payment|security|verify|2fa|otp|one[- ]time password|verification code|security code|passcode|account)/.test(text)) return 'transactional';

    if (matchedLabels && matchedLabels.length > 0 && matchedLabels[0].targetSource) {
      return matchedLabels[0].targetSource;
    }
    return 'promotional';
  }

  function hexToRgba(hex, alpha) {
    const clean = (hex || '#2563EB').replace('#', '');
    const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
    const num = parseInt(full, 16);
    if (Number.isNaN(num)) return 'rgba(37, 99, 235, ' + alpha + ')';
    const r = (num >> 16) & 255;
    const g = (num >> 8) & 255;
    const b = num & 255;
    return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha + ')';
  }

  function hashColor(str) {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = str.charCodeAt(i) + ((hash << 5) - hash);
    }
    return MONOGRAM_COLORS[Math.abs(hash) % MONOGRAM_COLORS.length];
  }

  function getInitials(name, domain) {
    const clean = (name || '').trim();
    if (clean) {
      const words = clean.split(/\\s+/).filter(Boolean);
      if (words.length >= 2) return (words[0][0] + words[1][0]).toUpperCase();
      return clean.slice(0, 2).toUpperCase();
    }
    return (domain || '?').slice(0, 2).toUpperCase();
  }

  function buildMonogramNode(initials, bgColor, size) {
    const div = document.createElement('div');
    div.className = 'mb-logo-monogram';
    div.style.backgroundColor = bgColor;
    div.style.color = '#FFFFFF';
    div.style.fontSize = Math.max(8, Math.round(size * (initials.length > 2 ? 0.34 : 0.42))) + 'px';
    div.textContent = initials;
    return div;
  }

  function buildIconSvgNode(paths, bgColor, size) {
    const wrap = document.createElement('div');
    wrap.className = 'mb-logo-monogram';
    wrap.style.backgroundColor = bgColor;
    const iconPx = Math.round(size * 0.56);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', String(iconPx));
    svg.setAttribute('height', String(iconPx));
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', '#FFFFFF');
    svg.setAttribute('stroke-width', '2.1');
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    svg.setAttribute('aria-hidden', 'true');
    paths.forEach((d) => {
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', d);
      svg.appendChild(p);
    });
    wrap.appendChild(svg);
    return wrap;
  }

  function buildVerifiedDotSvg() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', '6');
    svg.setAttribute('height', '6');
    svg.setAttribute('viewBox', '0 0 12 12');
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', '#FFFFFF');
    svg.setAttribute('stroke-width', '3');
    svg.setAttribute('aria-hidden', 'true');
    const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    poly.setAttribute('points', '2.5 6.5 5 9 9.5 3.5');
    svg.appendChild(poly);
    return svg;
  }

  function buildKnownBrandNode(brand, size) {
    const wrap = document.createElement('div');
    wrap.className = 'mb-logo-monogram';
    wrap.style.position = 'relative';
    wrap.style.backgroundColor = brand.bgColor;
    wrap.style.color = brand.fgColor;

    if (Array.isArray(brand.svgElements) && brand.svgElements.length > 0) {
      const iconPx = Math.round(size * 0.8);
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', String(iconPx));
      svg.setAttribute('height', String(iconPx));
      svg.setAttribute('viewBox', brand.viewBox || '0 0 24 24');
      svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
      svg.setAttribute('aria-hidden', 'true');
      brand.svgElements.forEach((el) => {
        const node = document.createElementNS('http://www.w3.org/2000/svg', el.tag);
        Object.entries(el.attrs || {}).forEach(([k, v]) => {
          const attrName = k.replace(/[A-Z]/g, (m) => '-' + m.toLowerCase());
          node.setAttribute(attrName, String(v));
        });
        svg.appendChild(node);
      });
      wrap.appendChild(svg);
      return wrap;
    }

    const iconPx = Math.round(size * 0.56);
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', String(iconPx));
    svg.setAttribute('height', String(iconPx));
    svg.setAttribute('viewBox', brand.viewBox || '0 0 24 24');
    svg.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    svg.setAttribute('aria-hidden', 'true');

    if (Array.isArray(brand.svgPaths) && brand.svgPaths.length > 0) {
      svg.setAttribute('fill', 'none');
      svg.setAttribute('stroke', brand.fgColor);
      svg.setAttribute('stroke-width', '1.9');
      svg.setAttribute('stroke-linecap', 'round');
      svg.setAttribute('stroke-linejoin', 'round');
      brand.svgPaths.forEach((d) => {
        const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        p.setAttribute('d', d);
        svg.appendChild(p);
      });
    } else {
      svg.setAttribute('fill', brand.fgColor);
      const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      p.setAttribute('d', brand.svgPath || '');
      svg.appendChild(p);
    }
    wrap.appendChild(svg);
    return wrap;
  }

  function probeSingleFavicon(url, rejectSmall) {
    return new Promise((resolve) => {
      if (!isValidSafeLogoUrl(url)) {
        resolve(null);
        return;
      }
      let settled = false;
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      const finish = (ok) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve(ok ? url : null);
      };
      const timer = setTimeout(() => finish(false), 3500);
      img.onload = () => {
        const w = img.naturalWidth || 0;
        const h = img.naturalHeight || 0;
        if (w < 16 || h < 16 || (rejectSmall && w <= 16 && h <= 16)) {
          finish(false);
          return;
        }
        finish(true);
      };
      img.onerror = () => finish(false);
      img.src = url;
    });
  }

  function prunePersistentLogoCache() {
    const now = Date.now();
    const validEntries = Object.entries(persistentLogoCache).filter(
      ([, v]) => v && typeof v === 'object' && v.expiresAt > now
    );
    if (validEntries.length > MAX_LOGO_CACHE_ENTRIES) {
      validEntries.sort((a, b) => a[1].expiresAt - b[1].expiresAt);
      validEntries.splice(0, validEntries.length - MAX_LOGO_CACHE_ENTRIES);
    }
    persistentLogoCache = Object.fromEntries(validEntries);
  }

  function resolveFaviconCached(domain) {
    const now = Date.now();
    const mem = memoryLogoCache.get(domain);
    if (mem && mem.expiresAt > now) {
      return Promise.resolve(mem.url);
    }
    const stored = persistentLogoCache[domain];
    if (stored && stored.expiresAt > now) {
      memoryLogoCache.set(domain, stored);
      return Promise.resolve(stored.url);
    }
    if (inFlightLogoProbes.has(domain)) {
      return inFlightLogoProbes.get(domain);
    }

    const promise = (async () => {
      const encoded = encodeURIComponent(domain);
      let url = await probeSingleFavicon('https://www.google.com/s2/favicons?domain=' + encoded + '&sz=128', true);
      if (!url) {
        url = await probeSingleFavicon('https://icons.duckduckgo.com/ip3/' + encoded + '.ico', false);
      }
      const entry = {
        url: url || null,
        expiresAt: Date.now() + (url ? SUCCESS_TTL_MS : FAILURE_TTL_MS)
      };
      memoryLogoCache.set(domain, entry);
      persistentLogoCache[domain] = entry;
      prunePersistentLogoCache();
      try {
        chrome.storage.local.set({ [LOGO_CACHE_KEY]: persistentLogoCache });
      } catch (e) {
        // Ignore storage write limits
      }
      return entry.url;
    })();

    inFlightLogoProbes.set(domain, promise);
    promise.finally(() => inFlightLogoProbes.delete(domain));
    return promise;
  }

  function renderPriority2To5(box, domain, senderName, customRule, knownBrand, isPersonal, initials, fallbackColor, size) {
    if (customRule && customRule.logoMode === 'upload' && isValidSafeLogoUrl(customRule.uploadedLogoDataUrl)) {
      const img = document.createElement('img');
      img.className = 'mb-logo-img';
      img.alt = customRule.label || senderName || domain;
      img.src = customRule.uploadedLogoDataUrl;
      img.onerror = () => {
        box.textContent = '';
        box.appendChild(buildMonogramNode(initials, fallbackColor, size));
      };
      box.appendChild(img);
    } else if (customRule && (customRule.logoMode === 'url' || (!customRule.logoMode && customRule.customImageUrl)) && isValidSafeLogoUrl(customRule.customImageUrl)) {
      const img = document.createElement('img');
      img.className = 'mb-logo-img';
      img.alt = customRule.label || senderName || domain;
      img.referrerPolicy = 'no-referrer';
      img.src = customRule.customImageUrl;
      img.onerror = () => {
        box.textContent = '';
        box.appendChild(buildMonogramNode(initials, fallbackColor, size));
      };
      box.appendChild(img);
    } else if (customRule && customRule.logoMode === 'icon' && customRule.iconKey && RULE_ICONS[customRule.iconKey]) {
      box.appendChild(buildIconSvgNode(RULE_ICONS[customRule.iconKey], fallbackColor, size));
    } else if (customRule && !(customRule.logoMode === 'preset' && knownBrand)) {
      box.appendChild(buildMonogramNode(initials, fallbackColor, size));
    } else if (knownBrand) {
      box.appendChild(buildKnownBrandNode(knownBrand, size));
    } else if (isPersonal) {
      box.appendChild(buildMonogramNode(initials, fallbackColor, size));
    } else {
      // Priority 4 -> 5: Show monogram immediately while cached favicon validates asynchronously (zero broken-image flashes)
      box.appendChild(buildMonogramNode(initials, fallbackColor, size));
      resolveFaviconCached(domain).then((validUrl) => {
        if (!validUrl || !box.isConnected) return;
        const img = document.createElement('img');
        img.className = 'mb-logo-img';
        img.alt = senderName || domain;
        img.referrerPolicy = 'no-referrer';
        img.src = validUrl;
        isMutating = true;
        box.textContent = '';
        box.appendChild(img);
        isMutating = false;
      });
    }
  }

  function createLogoElement(emailAddress, senderName, sourceType, matchedLabels, existingGmailLogoUrl, subjectText) {
    const domain = extractRootDomain(emailAddress);
    if (!domain) return null;

    const customRule = findCustomRule(emailAddress, senderName, subjectText);
    const knownBrand = findKnownBrand(emailAddress, senderName, subjectText);
    const isPersonal = PERSONAL_DOMAINS.has(domain);
    const hasPriority1Logo = isGenuineGmailLogoUrl(existingGmailLogoUrl);

    if (isPersonal && !customRule && !hasPriority1Logo && currentPrefs.personalEmailMode === 'hide') {
      return null;
    }

    const size = Number(currentPrefs.size) || 24;
    const shape = currentPrefs.shape || 'rounded';
    const enabledCats = Array.isArray(currentPrefs.enabledCategories) ? currentPrefs.enabledCategories : [];
    const catAllowed = enabledCats.length === 0 || enabledCats.includes(sourceType);
    const showRing = Boolean(currentPrefs.categoryTheming && currentPrefs.showLogoRing && catAllowed);
    const categoryColor = (currentPrefs.categoryColors && currentPrefs.categoryColors[sourceType]) || '#2563EB';
    const labelStr = matchedLabels.length ? ' · Labels: ' + matchedLabels.map((l) => l.labelName).join(', ') : '';

    const wrap = document.createElement('span');
    wrap.className = 'mb-logo-wrap mb-outer-' + shape;
    wrap.setAttribute('data-hover', String(Boolean(currentPrefs.hoverZoom)));
    wrap.setAttribute('data-themed', String(showRing));
    wrap.setAttribute('data-mb-domain', domain);
    wrap.title = (customRule ? customRule.label : (knownBrand ? knownBrand.name : domain)) + ' · ' + (CATEGORY_LABELS[sourceType] || 'Mail') + labelStr;

    if (showRing) {
      const outerSize = size + 4;
      wrap.style.width = outerSize + 'px';
      wrap.style.height = outerSize + 'px';
      wrap.style.backgroundColor = hexToRgba(categoryColor, 0.14);
      wrap.style.boxShadow = 'inset 0 0 0 1.5px ' + categoryColor;
    }

    const box = document.createElement('span');
    box.className = 'mb-logo-box mb-shape-' + shape;
    box.setAttribute('data-border', String(!showRing && Boolean(currentPrefs.showSubtleBorder)));
    box.style.width = size + 'px';
    box.style.height = size + 'px';

    const initials = (customRule && customRule.monogramText) || getInitials((customRule && customRule.label) || senderName, domain);
    const fallbackColor = (customRule && customRule.color) || (showRing && isPersonal ? categoryColor : hashColor(domain));

    if (hasPriority1Logo) {
      // Priority 1: Reuse Gmail-provided sender/organization logo before Custom/Preset/Favicon/Monogram
      const img = document.createElement('img');
      img.className = 'mb-logo-img';
      img.alt = senderName || domain;
      img.referrerPolicy = 'no-referrer';
      img.src = existingGmailLogoUrl;
      img.onerror = () => {
        isMutating = true;
        box.textContent = '';
        renderPriority2To5(box, domain, senderName, customRule, knownBrand, isPersonal, initials, fallbackColor, size);
        isMutating = false;
      };
      box.appendChild(img);
    } else {
      renderPriority2To5(box, domain, senderName, customRule, knownBrand, isPersonal, initials, fallbackColor, size);
    }

    wrap.appendChild(box);

    if (currentPrefs.showVerifiedBadge && (hasPriority1Logo || Boolean(knownBrand && knownBrand.verified) || Boolean(customRule))) {
      const badge = document.createElement('span');
      badge.className = 'mb-verified-dot';
      if (showRing) badge.style.backgroundColor = categoryColor;
      badge.appendChild(buildVerifiedDotSvg());
      wrap.appendChild(badge);
    }

    return wrap;
  }

  function markOwnAttr(node) {
    if (node) ownAttrChanges.set(node, Date.now());
  }

  function processRow(row) {
    if (!row || !row.isConnected) return;
    if (!currentPrefs.enabled) {
      row.querySelectorAll('.mb-logo-wrap, .mb-label-wrap, .mb-category-badge').forEach((el) => el.remove());
      row.removeAttribute('data-mb-native-logo');
      row.removeAttribute('data-mb-sig');
      if (row.style.backgroundColor) {
        markOwnAttr(row);
        row.style.backgroundColor = '';
      }
      return;
    }

    // Do not freeze signatures on hidden rows while viewing a thread; wait until Gmail displays the inbox again
    if (row.offsetParent === null) return;

    const senderCell = row.querySelector('.yW') || row.querySelector('td.yX');
    if (!senderCell) return;

    const emailNode = senderCell.querySelector('[email]') || row.querySelector('[email]');
    if (!emailNode) return;

    const emailAddress = emailNode.getAttribute('email');
    const senderName = emailNode.getAttribute('name') || emailNode.textContent || '';
    const subjectNode = row.querySelector('.bog') || row.querySelector('.y6');
    const subjectText = subjectNode ? subjectNode.textContent : '';

    // Priority 1 check FIRST: preserve any genuine sender/BIMI logo Gmail already displays
    const nativeLogo = detectExistingGmailLogo(row);
    const nativeRendered = Boolean(nativeLogo && nativeLogo.isRenderedVisible);
    const nativeUrl = nativeLogo ? nativeLogo.url : '';

    const customRule = findCustomRule(emailAddress, senderName, subjectText);
    const isPersonal = PERSONAL_DOMAINS.has(extractRootDomain(emailAddress));
    const rowLabels = extractRowLabels(row);
    const matchedLabels = findMatchingLabelRules(rowLabels);
    const sourceType = classifyCategory(emailAddress, senderName, subjectText, customRule, matchedLabels);

    const enabledCats = Array.isArray(currentPrefs.enabledCategories) ? currentPrefs.enabledCategories : [];
    const catAllowed = enabledCats.length === 0 || enabledCats.includes(sourceType);
    const themed = Boolean(currentPrefs.categoryTheming && catAllowed);
    const categoryColor = (currentPrefs.categoryColors && currentPrefs.categoryColors[sourceType]) || '#2563EB';

    const sig = [
      rulesRevision,
      emailAddress,
      sourceType,
      nativeRendered ? 'native-preserved' : nativeUrl,
      matchedLabels.map((l) => l.labelName + ':' + l.color + ':' + l.showBadge).join(','),
      themed,
      currentPrefs.showLogoRing,
      currentPrefs.showRowTint,
      currentPrefs.showCategoryBadge,
      categoryColor,
      currentPrefs.shape,
      currentPrefs.size,
      currentPrefs.showVerifiedBadge,
      currentPrefs.showSubtleBorder,
      currentPrefs.hoverZoom,
      currentPrefs.personalEmailMode
    ].join('|');

    const hasLogoDom = Boolean(senderCell.querySelector('.mb-logo-wrap'));
    const hasPreservedNativeDom = row.getAttribute('data-mb-native-logo') === 'preserved' && nativeRendered;
    const needsLogo = !nativeRendered && !(isPersonal && !customRule && !nativeUrl && currentPrefs.personalEmailMode === 'hide');
    const needsCategoryBadge = Boolean(subjectNode && themed && currentPrefs.showCategoryBadge);
    const hasCategoryBadgeDom = Boolean(subjectNode && subjectNode.querySelector('.mb-category-badge'));
    const visibleLabelBadges = matchedLabels.filter((lr) => lr.showBadge !== false);
    const hasLabelBadgesDom = visibleLabelBadges.length === 0 || Boolean(subjectNode && subjectNode.querySelector('.mb-label-wrap'));

    const logoOk = nativeRendered ? (hasPreservedNativeDom && !hasLogoDom) : (!needsLogo || hasLogoDom);
    const badgesOk = (!needsCategoryBadge || hasCategoryBadgeDom) && hasLabelBadgesDom;

    // Only skip if signature matches AND our rendered logo + badges are still intact in the DOM
    if (row.getAttribute('data-mb-sig') === sig && logoOk && badgesOk) return;

    isMutating = true;
    try {
      row.querySelectorAll('.mb-logo-wrap, .mb-label-wrap, .mb-category-badge').forEach((el) => el.remove());

      const nextBg = themed && currentPrefs.showRowTint
        ? hexToRgba(categoryColor, row.classList.contains('zE') ? 0.055 : 0.02)
        : '';
      if (row.style.backgroundColor !== nextBg) {
        markOwnAttr(row);
        row.style.backgroundColor = nextBg;
      }

      if (subjectNode) {
        if (visibleLabelBadges.length > 0) {
          const labelWrap = document.createElement('span');
          labelWrap.className = 'mb-label-wrap';
          visibleLabelBadges.forEach((lr) => {
            const chip = document.createElement('span');
            chip.className = 'mb-label-chip';
            chip.style.color = lr.color;
            chip.style.backgroundColor = hexToRgba(lr.color, 0.12);
            chip.textContent = lr.labelName;
            labelWrap.appendChild(chip);
          });
          subjectNode.appendChild(labelWrap);
        }

        if (themed && currentPrefs.showCategoryBadge) {
          const badge = document.createElement('span');
          badge.className = 'mb-category-badge';
          badge.style.color = categoryColor;
          badge.textContent = '· ' + (CATEGORY_LABELS[sourceType] || 'Mail');
          subjectNode.appendChild(badge);
        }
      }

      if (nativeRendered) {
        row.setAttribute('data-mb-native-logo', 'preserved');
        row.setAttribute('data-mb-sig', sig);
        return;
      }

      row.removeAttribute('data-mb-native-logo');
      const logoEl = createLogoElement(emailAddress, senderName, sourceType, matchedLabels, nativeUrl, subjectText);
      row.setAttribute('data-mb-sig', sig);
      if (!logoEl) return;
      logoEl.setAttribute('data-mb-sig', sig);

      if (!senderCell.classList.contains('mb-sender-cell')) {
        markOwnAttr(senderCell);
        senderCell.classList.add('mb-sender-cell');
      }
      senderCell.insertBefore(logoEl, senderCell.firstChild);
    } finally {
      isMutating = false;
    }
  }

  function processThreadSenders() {
    if (!currentPrefs.enabled) {
      document.querySelectorAll('[role="main"] .mb-logo-wrap').forEach((el) => el.remove());
      document.querySelectorAll('[role="main"] [data-mb-native-logo]').forEach((el) => el.removeAttribute('data-mb-native-logo'));
      return;
    }
    const threadLabels = extractThreadLabels();
    const matchedLabels = findMatchingLabelRules(threadLabels);
    const subjectEl = document.querySelector('[role="main"] h2.hP');
    const subjectText = subjectEl ? subjectEl.textContent : '';

    const senderNodes = document.querySelectorAll('[role="main"] span.gD[email], [role="main"] .kv [email], [role="main"] .kQ [email]');
    senderNodes.forEach((senderSpan) => {
      if (!senderSpan.isConnected || senderSpan.offsetParent === null) return;
      const emailAddress = senderSpan.getAttribute('email');
      const senderName = senderSpan.getAttribute('name') || senderSpan.textContent || '';
      const messageCard = senderSpan.closest('.adn, .gs, .h7, .kv') || senderSpan.parentElement;
      const nativeLogo = detectExistingGmailLogo(messageCard);
      const nativeRendered = Boolean(nativeLogo && nativeLogo.isRenderedVisible);
      const nativeUrl = nativeLogo ? nativeLogo.url : '';

      const customRule = findCustomRule(emailAddress, senderName, subjectText);
      const isPersonal = PERSONAL_DOMAINS.has(extractRootDomain(emailAddress));
      const sourceType = classifyCategory(emailAddress, senderName, subjectText, customRule, matchedLabels);
      const enabledCats = Array.isArray(currentPrefs.enabledCategories) ? currentPrefs.enabledCategories : [];
      const catAllowed = enabledCats.length === 0 || enabledCats.includes(sourceType);
      const themed = Boolean(currentPrefs.categoryTheming && catAllowed);
      const categoryColor = (currentPrefs.categoryColors && currentPrefs.categoryColors[sourceType]) || '#2563EB';

      const sig = [
        'thread',
        rulesRevision,
        emailAddress,
        sourceType,
        nativeRendered ? 'native-preserved' : nativeUrl,
        themed,
        currentPrefs.showLogoRing,
        categoryColor,
        currentPrefs.shape,
        currentPrefs.size,
        currentPrefs.showVerifiedBadge,
        currentPrefs.showSubtleBorder,
        currentPrefs.hoverZoom,
        currentPrefs.personalEmailMode
      ].join('|');

      const parent = senderSpan.parentElement;
      if (!parent) return;
      const existing = parent.querySelector('.mb-logo-wrap');
      const threadLogoOk = nativeRendered
        ? (parent.getAttribute('data-mb-native-logo') === 'preserved' && !existing)
        : (Boolean(existing) || (isPersonal && !customRule && !nativeUrl && currentPrefs.personalEmailMode === 'hide'));

      if (parent.getAttribute('data-mb-thread-sig') === sig && threadLogoOk) return;

      isMutating = true;
      try {
        if (nativeRendered) {
          if (existing) existing.remove();
          parent.setAttribute('data-mb-native-logo', 'preserved');
          parent.setAttribute('data-mb-thread-sig', sig);
          return;
        }

        parent.removeAttribute('data-mb-native-logo');
        if (existing) existing.remove();
        const logoEl = createLogoElement(emailAddress, senderName, sourceType, matchedLabels, nativeUrl, subjectText);
        parent.setAttribute('data-mb-thread-sig', sig);
        if (!logoEl) return;
        logoEl.setAttribute('data-mb-sig', sig);
        parent.insertBefore(logoEl, senderSpan);
      } finally {
        isMutating = false;
      }
    });
  }

  function scanInbox() {
    rafId = null;
    const rows = document.querySelectorAll('tr.zA');
    rows.forEach(processRow);
    processThreadSenders();
  }

  function scheduleScan() {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      debounceTimer = null;
      if (rafId) return;
      rafId = requestAnimationFrame(scanInbox);
    }, 60);
  }

  function scheduleRouteRecoveryScans() {
    routeTimers.forEach((t) => clearTimeout(t));
    routeTimers = [];
    scheduleScan();
    [160, 450, 950].forEach((delay) => {
      const id = setTimeout(() => {
        if (!rafId) rafId = requestAnimationFrame(scanInbox);
      }, delay);
      routeTimers.push(id);
    });
  }

  function isOwnMutation(mutations) {
    if (isMutating) return true;
    const now = Date.now();
    return mutations.every((m) => {
      const target = m.target;
      if (target && target.nodeType === 1 && target.closest && target.closest('.mb-logo-wrap, .mb-label-wrap, .mb-category-badge')) {
        return true;
      }
      if (m.type === 'attributes') {
        if (m.attributeName && m.attributeName.startsWith('data-mb-')) {
          return true;
        }
        if (target && ownAttrChanges.has(target) && (now - ownAttrChanges.get(target)) < 100) {
          return true;
        }
      }
      if (m.type === 'childList') {
        const touched = [...Array.from(m.addedNodes || []), ...Array.from(m.removedNodes || [])];
        if (
          touched.length > 0 &&
          touched.every(
            (n) =>
              n &&
              n.nodeType === 1 &&
              ((n.matches && n.matches('.mb-logo-wrap, .mb-label-wrap, .mb-category-badge')) ||
                (n.closest && n.closest('.mb-logo-wrap, .mb-label-wrap, .mb-category-badge')))
          )
        ) {
          return true;
        }
      }
      return false;
    });
  }

  async function init() {
    try {
      const syncData = await chrome.storage.sync.get(['pehchaanPrefs', 'pehchaanSettings']);
      const prefs = syncData.pehchaanPrefs || syncData.pehchaanSettings;
      if (prefs) {
        currentPrefs = {
          ...DEFAULT_PREFS,
          ...prefs,
          enabledCategories: Array.isArray(prefs.enabledCategories) && prefs.enabledCategories.length > 0
            ? Array.from(new Set([...prefs.enabledCategories, ...ALL_CATEGORY_KEYS]))
            : DEFAULT_PREFS.enabledCategories
        };
      }

      const localData = await chrome.storage.local.get(['pehchaanRules', LOGO_CACHE_KEY]);
      if (localData.pehchaanRules) {
        currentRules = {
          ...DEFAULT_RULES,
          ...localData.pehchaanRules,
          customRules: syncPresetRulesList(localData.pehchaanRules.customRules)
        };
      }
      if (localData[LOGO_CACHE_KEY] && typeof localData[LOGO_CACHE_KEY] === 'object') {
        persistentLogoCache = localData[LOGO_CACHE_KEY];
        prunePersistentLogoCache();
      }
    } catch (e) {
      // Fallback safely to embedded defaults
    }

    scheduleRouteRecoveryScans();
    window.addEventListener('hashchange', scheduleRouteRecoveryScans);
    window.addEventListener('popstate', scheduleRouteRecoveryScans);
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) scheduleRouteRecoveryScans();
    });

    observer = new MutationObserver((mutations) => {
      if (isOwnMutation(mutations)) return;
      scheduleScan();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'class', 'hidden', 'aria-hidden']
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'sync' && (changes.pehchaanPrefs || changes.pehchaanSettings)) {
        const nextPrefs = (changes.pehchaanPrefs && changes.pehchaanPrefs.newValue) || (changes.pehchaanSettings && changes.pehchaanSettings.newValue);
        currentPrefs = { ...DEFAULT_PREFS, ...(nextPrefs || {}) };
        document.querySelectorAll('[data-mb-sig], [data-mb-thread-sig]').forEach((el) => {
          el.removeAttribute('data-mb-sig');
          el.removeAttribute('data-mb-thread-sig');
        });
        document.querySelectorAll('.mb-logo-wrap, .mb-label-wrap, .mb-category-badge').forEach((el) => el.remove());
        scheduleRouteRecoveryScans();
      }
      if (area === 'local' && changes.pehchaanRules) {
        rulesRevision += 1;
        const nextRules = changes.pehchaanRules.newValue || {};
        currentRules = {
          ...DEFAULT_RULES,
          ...nextRules,
          customRules: syncPresetRulesList(nextRules.customRules)
        };
        document.querySelectorAll('[data-mb-sig], [data-mb-thread-sig]').forEach((el) => {
          el.removeAttribute('data-mb-sig');
          el.removeAttribute('data-mb-thread-sig');
        });
        document.querySelectorAll('.mb-logo-wrap, .mb-label-wrap, .mb-category-badge').forEach((el) => el.remove());
        scheduleRouteRecoveryScans();
      }
    });

    window.addEventListener('pagehide', () => {
      if (observer) observer.disconnect();
      if (debounceTimer) clearTimeout(debounceTimer);
      routeTimers.forEach((t) => clearTimeout(t));
      routeTimers = [];
      if (rafId) cancelAnimationFrame(rafId);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
`;

  const popupHtml = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Pehchaan Settings</title>
    <link rel="stylesheet" href="popup.css" />
  </head>
  <body>
    <div class="popup-root">
      <header class="popup-header">
        <div>
          <h1>Pehchaan</h1>
          <p>Gmail sender logos &amp; labels</p>
        </div>
        <label class="switch">
          <input type="checkbox" id="toggle-enabled" />
          <span class="slider"></span>
        </label>
      </header>

      <section class="control-group">
        <label class="field-label">Logo shape</label>
        <div class="segmented" id="shape-group">
          <button type="button" data-shape="circle">Circle</button>
          <button type="button" data-shape="rounded">Rounded</button>
          <button type="button" data-shape="square">Square</button>
        </div>
      </section>

      <section class="control-group">
        <label class="field-label">Icon size</label>
        <div class="segmented" id="size-group">
          <button type="button" data-size="20">20px</button>
          <button type="button" data-size="24">24px</button>
          <button type="button" data-size="28">28px</button>
        </div>
      </section>

      <section class="toggles">
        <label class="check-row">
          <span>Category themes (8 groups)</span>
          <input type="checkbox" id="toggle-theming" />
        </label>
        <label class="check-row">
          <span>Category logo rings</span>
          <input type="checkbox" id="toggle-ring" />
        </label>
        <label class="check-row">
          <span>Inbox row tinting</span>
          <input type="checkbox" id="toggle-tint" />
        </label>
        <label class="check-row">
          <span>Category badge tags</span>
          <input type="checkbox" id="toggle-badge" />
        </label>
        <label class="check-row">
          <span>Verified domain indicator</span>
          <input type="checkbox" id="toggle-verified" />
        </label>
        <label class="check-row">
          <span>Subtle container border</span>
          <input type="checkbox" id="toggle-border" />
        </label>
        <label class="check-row">
          <span>Hover zoom animation</span>
          <input type="checkbox" id="toggle-hover" />
        </label>
        <label class="check-row">
          <span>Monogram for personal email</span>
          <input type="checkbox" id="toggle-personal" />
        </label>
      </section>

      <section class="backup-box">
        <div class="backup-head">
          <span class="field-label">Rules &amp; labels backup</span>
          <span class="backup-meta" id="backup-count">0 custom · 0 labels</span>
        </div>
        <div class="backup-actions">
          <button type="button" id="btn-export-json" class="backup-btn">Export JSON</button>
          <button type="button" id="btn-import-json" class="backup-btn backup-btn-primary">Import JSON</button>
        </div>
        <input type="file" id="input-import-json" accept=".json,application/json" hidden />
      </section>

      <footer class="popup-footer">
        <span id="status-msg">Synced · v1.3.0</span>
        <a href="https://aayush-ki-pehchan.vercel.app/" target="_blank" rel="noopener noreferrer" class="dev-link">By Aayush Sharma</a>
      </footer>
    </div>
    <script src="popup.js"></script>
  </body>
</html>
`;

  const popupCss = `* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  width: 310px;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  background: #ffffff;
  color: #0f172a;
}

.popup-root {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

.popup-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 12px;
  border-bottom: 1px solid #e2e8f0;
}

.popup-header h1 {
  font-size: 15px;
  font-weight: 700;
  color: #0f172a;
}

.popup-header p {
  font-size: 12px;
  color: #64748b;
  margin-top: 2px;
}

.field-label {
  display: block;
  font-size: 12px;
  font-weight: 600;
  color: #334155;
  margin-bottom: 6px;
}

.segmented {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 4px;
  background: #f1f5f9;
  padding: 3px;
  border-radius: 8px;
}

.segmented button {
  border: none;
  background: transparent;
  padding: 6px 8px;
  font-size: 12px;
  font-weight: 500;
  color: #475569;
  border-radius: 6px;
  cursor: pointer;
  transition: all 140ms ease;
}

.segmented button.active {
  background: #ffffff;
  color: #0f172a;
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.08);
}

.toggles {
  display: flex;
  flex-direction: column;
  gap: 9px;
  padding-top: 2px;
}

.check-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 12.5px;
  color: #1e293b;
  cursor: pointer;
}

.check-row input {
  width: 15px;
  height: 15px;
  accent-color: #2563eb;
}

.switch {
  position: relative;
  display: inline-block;
  width: 38px;
  height: 22px;
}

.switch input {
  opacity: 0;
  width: 0;
  height: 0;
}

.slider {
  position: absolute;
  inset: 0;
  background-color: #cbd5e1;
  border-radius: 999px;
  transition: 180ms;
  cursor: pointer;
}

.slider:before {
  content: "";
  position: absolute;
  height: 16px;
  width: 16px;
  left: 3px;
  bottom: 3px;
  background-color: #ffffff;
  border-radius: 50%;
  transition: 180ms;
}

input:checked + .slider { background-color: #2563eb; }
input:checked + .slider:before { transform: translateX(16px); }

.backup-box {
  padding-top: 10px;
  border-top: 1px solid #e2e8f0;
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.backup-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.backup-head .field-label {
  margin-bottom: 0;
}

.backup-meta {
  font-size: 10.5px;
  color: #64748b;
  font-variant-numeric: tabular-nums;
}

.backup-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 6px;
}

.backup-btn {
  border: 1px solid #cbd5e1;
  background: #ffffff;
  color: #1e293b;
  border-radius: 6px;
  padding: 6px 8px;
  font-size: 11.5px;
  font-weight: 600;
  cursor: pointer;
  transition: all 140ms ease;
}

.backup-btn:hover {
  background: #f8fafc;
  border-color: #94a3b8;
}

.backup-btn-primary {
  background: #0f172a;
  border-color: #0f172a;
  color: #ffffff;
}

.backup-btn-primary:hover {
  background: #1e293b;
  border-color: #1e293b;
}

.popup-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 10px;
  border-top: 1px solid #e2e8f0;
  font-size: 11px;
  color: #64748b;
  gap: 8px;
}

.status-error {
  color: #b91c1c;
}

.dev-link {
  color: #475569;
  font-weight: 500;
  text-decoration: none;
  flex-shrink: 0;
}

.dev-link:hover { color: #2563eb; }
`;

  const popupJs = `const DEFAULT_PREFS = ${JSON.stringify(defaultPrefsObj, null, 2)};
const DEFAULT_RULES = ${JSON.stringify(defaultRulesPayload, null, 2)};
const VALID_CATEGORIES = ${JSON.stringify(ALL_CATEGORIES)};
const VALID_LOGO_MODES = ['preset', 'monogram', 'icon', 'url', 'upload'];
const VALID_ICON_KEYS = ${JSON.stringify(Object.keys(CUSTOM_RULE_ICONS))};
const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const DOMAIN_RE = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i;
const EMAIL_RE = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/;

function normalizeDomain(raw) {
  let s = String(raw || '').trim().toLowerCase();
  if (s.includes('@')) s = s.split('@').pop() || '';
  s = s.replace(/^https?:\\/\\//, '').replace(/^www\\./, '').split('/')[0].split(':')[0];
  return s;
}

function isSafeBackupLogoUrl(url) {
  if (typeof url !== 'string') return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/^https:\\/\\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' && Boolean(parsed.hostname);
    } catch {
      return false;
    }
  }
  if (/^data:image\\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed.length <= 180000;
  }
  if (/^data:image\\/svg\\+xml/i.test(trimmed)) {
    if (trimmed.length > 80000) return false;
    const commaIdx = trimmed.indexOf(',');
    if (commaIdx === -1) return false;
    const header = trimmed.slice(0, commaIdx).toLowerCase();
    const payload = trimmed.slice(commaIdx + 1);
    let decoded = '';
    try {
      decoded = header.includes(';base64') ? atob(payload) : decodeURIComponent(payload);
    } catch {
      return false;
    }
    const lower = decoded.toLowerCase();
    return (
      !lower.includes('<script') &&
      !lower.includes('javascript:') &&
      !lower.includes('<foreignobject') &&
      !/\\bon[a-z]+\\s*=/.test(lower)
    );
  }
  return false;
}

function sanitizeHex(val, fallback = '#2563EB') {
  return typeof val === 'string' && HEX_COLOR_RE.test(val.trim()) ? val.trim() : fallback;
}

function ruleIdentityKey(rule) {
  const tier = rule.isPreset ? 'preset' : 'user';
  return tier + '::' + ((rule.senderEmail || '').trim().toLowerCase()) + '::' + ((rule.domain || '').trim().toLowerCase());
}

document.addEventListener('DOMContentLoaded', async () => {
  const [storedSync, storedLocal] = await Promise.all([
    chrome.storage.sync.get(['pehchaanPrefs', 'pehchaanSettings']),
    chrome.storage.local.get(['pehchaanRules']),
  ]);

  let prefs = { ...DEFAULT_PREFS, ...(storedSync.pehchaanPrefs || storedSync.pehchaanSettings || {}) };
  let rulesState = {
    customRules: Array.isArray(storedLocal.pehchaanRules?.customRules)
      ? storedLocal.pehchaanRules.customRules
      : DEFAULT_RULES.customRules,
    labelRules: Array.isArray(storedLocal.pehchaanRules?.labelRules)
      ? storedLocal.pehchaanRules.labelRules
      : DEFAULT_RULES.labelRules,
  };

  const elEnabled = document.getElementById('toggle-enabled');
  const elTheming = document.getElementById('toggle-theming');
  const elRing = document.getElementById('toggle-ring');
  const elTint = document.getElementById('toggle-tint');
  const elBadge = document.getElementById('toggle-badge');
  const elVerified = document.getElementById('toggle-verified');
  const elBorder = document.getElementById('toggle-border');
  const elHover = document.getElementById('toggle-hover');
  const elPersonal = document.getElementById('toggle-personal');
  const statusMsg = document.getElementById('status-msg');
  const backupCount = document.getElementById('backup-count');
  const btnExportJson = document.getElementById('btn-export-json');
  const btnImportJson = document.getElementById('btn-import-json');
  const inputImportJson = document.getElementById('input-import-json');

  const shapeButtons = document.querySelectorAll('#shape-group button');
  const sizeButtons = document.querySelectorAll('#size-group button');

  function setStatus(text, isError = false) {
    statusMsg.textContent = text;
    statusMsg.classList.toggle('status-error', isError);
  }

  function syncUI() {
    elEnabled.checked = Boolean(prefs.enabled);
    elTheming.checked = Boolean(prefs.categoryTheming);
    elRing.checked = Boolean(prefs.showLogoRing);
    elTint.checked = Boolean(prefs.showRowTint);
    elBadge.checked = Boolean(prefs.showCategoryBadge);
    elVerified.checked = Boolean(prefs.showVerifiedBadge);
    elBorder.checked = Boolean(prefs.showSubtleBorder);
    elHover.checked = Boolean(prefs.hoverZoom);
    elPersonal.checked = prefs.personalEmailMode !== 'hide';

    shapeButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.shape === prefs.shape);
    });
    sizeButtons.forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.size) === Number(prefs.size));
    });

    const userRuleCount = (rulesState.customRules || []).filter(
      (r) => !r.isPreset || r.enabled === false || (r.logoMode && r.logoMode !== 'preset')
    ).length;
    const labelCount = (rulesState.labelRules || []).length;
    if (backupCount) {
      backupCount.textContent = userRuleCount + ' custom · ' + labelCount + ' labels';
    }
  }

  async function save(partial) {
    prefs = { ...prefs, ...partial };
    syncUI();
    await chrome.storage.sync.set({ pehchaanPrefs: prefs });
    setStatus('Saved · Updated open Gmail tabs');
  }

  elEnabled.addEventListener('change', () => save({ enabled: elEnabled.checked }));
  elTheming.addEventListener('change', () => save({ categoryTheming: elTheming.checked }));
  elRing.addEventListener('change', () => save({ showLogoRing: elRing.checked }));
  elTint.addEventListener('change', () => save({ showRowTint: elTint.checked }));
  elBadge.addEventListener('change', () => save({ showCategoryBadge: elBadge.checked }));
  elVerified.addEventListener('change', () => save({ showVerifiedBadge: elVerified.checked }));
  elBorder.addEventListener('change', () => save({ showSubtleBorder: elBorder.checked }));
  elHover.addEventListener('change', () => save({ hoverZoom: elHover.checked }));
  elPersonal.addEventListener('change', () =>
    save({ personalEmailMode: elPersonal.checked ? 'monogram' : 'hide' })
  );

  shapeButtons.forEach((btn) => {
    btn.addEventListener('click', () => save({ shape: btn.dataset.shape }));
  });

  sizeButtons.forEach((btn) => {
    btn.addEventListener('click', () => save({ size: Number(btn.dataset.size) }));
  });

  btnExportJson.addEventListener('click', async () => {
    try {
      const latest = await chrome.storage.local.get(['pehchaanRules']);
      const currentRules = Array.isArray(latest.pehchaanRules?.customRules)
        ? latest.pehchaanRules.customRules
        : rulesState.customRules;
      const currentLabels = Array.isArray(latest.pehchaanRules?.labelRules)
        ? latest.pehchaanRules.labelRules
        : rulesState.labelRules;

      const userOrModifiedRules = currentRules.filter(
        (r) => !r.isPreset || r.enabled === false || (r.logoMode && r.logoMode !== 'preset')
      );

      const payload = {
        app: 'pehchaan',
        format: 'pehchaan-rules-backup',
        schemaVersion: 1,
        extensionVersion: '1.3.0',
        exportedAt: new Date().toISOString(),
        includePresets: false,
        customRules: userOrModifiedRules,
        labelRules: currentLabels,
        categoryColors: prefs.categoryColors || DEFAULT_PREFS.categoryColors,
        enabledCategories: prefs.enabledCategories || DEFAULT_PREFS.enabledCategories,
      };

      const json = JSON.stringify(payload, null, 2);
      const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'pehchaan-backup-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setStatus('Exported ' + userOrModifiedRules.length + ' rules · ' + currentLabels.length + ' labels');
    } catch {
      setStatus('Export failed', true);
    }
  });

  btnImportJson.addEventListener('click', () => inputImportJson.click());

  inputImportJson.addEventListener('change', async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = '';
    if (!file) return;

    try {
      const raw = await file.text();
      if (!raw || raw.length > 2000000) {
        setStatus('File empty or exceeds 2 MB', true);
        return;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        setStatus('Invalid backup JSON', true);
        return;
      }
      if (parsed.format && parsed.format !== 'pehchaan-rules-backup') {
        setStatus('Unrecognized backup format', true);
        return;
      }
      if (parsed.schemaVersion !== undefined && (!Number.isInteger(parsed.schemaVersion) || parsed.schemaVersion !== 1)) {
        setStatus('Unsupported backup schema v' + parsed.schemaVersion, true);
        return;
      }
      if (!Array.isArray(parsed.customRules) && !Array.isArray(parsed.labelRules)) {
        setStatus('Missing rules or labels array', true);
        return;
      }

      const rawRules = Array.isArray(parsed.customRules) ? parsed.customRules.slice(0, 500) : [];
      const rawLabels = Array.isArray(parsed.labelRules) ? parsed.labelRules.slice(0, 200) : [];

      const validRules = [];
      const seenRuleKeys = new Set();
      for (let i = 0; i < rawRules.length; i++) {
        const item = rawRules[i];
        if (!item || typeof item !== 'object') {
          setStatus('Invalid rule entry at #' + (i + 1), true);
          return;
        }
        let senderEmail;
        if (typeof item.senderEmail === 'string' && item.senderEmail.trim()) {
          const ce = item.senderEmail.trim().toLowerCase();
          if (!EMAIL_RE.test(ce)) {
            setStatus('Invalid sender email in rule #' + (i + 1), true);
            return;
          }
          senderEmail = ce;
        }
        const domain = normalizeDomain(item.domain || senderEmail || '');
        if (!domain || !DOMAIN_RE.test(domain)) {
          setStatus('Invalid domain in rule #' + (i + 1), true);
          return;
        }
        if (item.customImageUrl && !isSafeBackupLogoUrl(item.customImageUrl)) {
          setStatus('Unsafe logo URL for ' + domain, true);
          return;
        }
        if (item.uploadedLogoDataUrl && !isSafeBackupLogoUrl(item.uploadedLogoDataUrl)) {
          setStatus('Unsafe uploaded logo for ' + domain, true);
          return;
        }
        const rawId = typeof item.id === 'string' && item.id.trim() ? item.id.trim().slice(0, 80) : 'rule-import-' + i;
        let sourceType = VALID_CATEGORIES.includes(item.sourceType) ? item.sourceType : undefined;
        if (rawId === 'preset-gate' && sourceType === 'exams') {
          sourceType = 'learning';
        }
        const logoMode = VALID_LOGO_MODES.includes(item.logoMode) ? item.logoMode : 'monogram';
        const normalized = {
          id: rawId,
          ...(senderEmail ? { senderEmail } : {}),
          domain,
          label: typeof item.label === 'string' && item.label.trim() ? item.label.trim().slice(0, 80) : domain.split('.')[0],
          ...(typeof item.monogramText === 'string' && item.monogramText.trim()
            ? { monogramText: item.monogramText.trim().toUpperCase().slice(0, 4) }
            : {}),
          color: sanitizeHex(item.color),
          logoMode,
          ...(logoMode === 'icon' && VALID_ICON_KEYS.includes(item.iconKey) ? { iconKey: item.iconKey } : {}),
          ...(item.customImageUrl ? { customImageUrl: item.customImageUrl.trim() } : {}),
          ...(item.uploadedLogoDataUrl ? { uploadedLogoDataUrl: item.uploadedLogoDataUrl.trim() } : {}),
          ...(sourceType ? { sourceType } : {}),
          ...(typeof item.gmailLabel === 'string' && item.gmailLabel.trim()
            ? { gmailLabel: item.gmailLabel.trim().slice(0, 80) }
            : {}),
          priority: typeof item.priority === 'number' && Number.isFinite(item.priority)
            ? Math.max(1, Math.min(100, Math.round(item.priority)))
            : item.isPreset === true ? 10 : 50,
          enabled: item.enabled !== false,
          isPreset: item.isPreset === true,
        };
        const rKey = ruleIdentityKey(normalized);
        if (seenRuleKeys.has(rKey)) continue;
        seenRuleKeys.add(rKey);
        validRules.push(normalized);
      }

      const validLabels = [];
      const seenLabelNames = new Set();
      for (let i = 0; i < rawLabels.length; i++) {
        const item = rawLabels[i];
        if (!item || typeof item !== 'object' || typeof item.labelName !== 'string' || !item.labelName.trim()) {
          setStatus('Invalid label entry at #' + (i + 1), true);
          return;
        }
        const labelName = item.labelName.trim().slice(0, 80);
        const norm = labelName.toLowerCase();
        if (seenLabelNames.has(norm)) continue;
        seenLabelNames.add(norm);
        validLabels.push({
          id: typeof item.id === 'string' && item.id.trim() ? item.id.trim().slice(0, 80) : 'lbl-import-' + i,
          labelName,
          description: typeof item.description === 'string' && item.description.trim()
            ? item.description.trim().slice(0, 160)
            : 'Existing Gmail label "' + labelName + '"',
          color: sanitizeHex(item.color),
          applyTint: item.applyTint !== false,
          showBadge: item.showBadge !== false,
          ...(VALID_CATEGORIES.includes(item.targetSource) ? { targetSource: item.targetSource } : {}),
          enabled: item.enabled !== false,
        });
      }

      const existingRuleMap = new Map((rulesState.customRules || []).map((r) => [ruleIdentityKey(r), r]));
      const alignedImportedRules = validRules.map((imp) => {
        const prev = existingRuleMap.get(ruleIdentityKey(imp));
        return prev ? { ...imp, id: prev.id } : imp;
      });
      const importedKeys = new Set(alignedImportedRules.map(ruleIdentityKey));
      const preservedExisting = (rulesState.customRules || []).filter(
        (existing) => !importedKeys.has(ruleIdentityKey(existing))
      );
      const mergedCustom = [
        ...alignedImportedRules.filter((r) => !r.isPreset),
        ...preservedExisting.filter((r) => !r.isPreset),
        ...alignedImportedRules.filter((r) => r.isPreset),
        ...preservedExisting.filter((r) => r.isPreset),
      ];

      let mergedLabels = rulesState.labelRules || [];
      if (validLabels.length > 0) {
        const existingLabelMap = new Map(mergedLabels.map((l) => [(l.labelName || '').trim().toLowerCase(), l]));
        const alignedImportedLabels = validLabels.map((imp) => {
          const prev = existingLabelMap.get(imp.labelName.trim().toLowerCase());
          return prev ? { ...imp, id: prev.id } : imp;
        });
        const importedNames = new Set(alignedImportedLabels.map((l) => l.labelName.trim().toLowerCase()));
        mergedLabels = [
          ...mergedLabels.filter((l) => !importedNames.has((l.labelName || '').trim().toLowerCase())),
          ...alignedImportedLabels,
        ];
      }

      rulesState = { customRules: mergedCustom, labelRules: mergedLabels };
      await chrome.storage.local.set({ pehchaanRules: rulesState });

      if (parsed.categoryColors && typeof parsed.categoryColors === 'object') {
        const nextColors = { ...DEFAULT_PREFS.categoryColors, ...(prefs.categoryColors || {}) };
        VALID_CATEGORIES.forEach((cat) => {
          if (typeof parsed.categoryColors[cat] === 'string' && HEX_COLOR_RE.test(parsed.categoryColors[cat].trim())) {
            nextColors[cat] = parsed.categoryColors[cat].trim();
          }
        });
        prefs = { ...prefs, categoryColors: nextColors };
      }
      if (Array.isArray(parsed.enabledCategories)) {
        const nextCats = parsed.enabledCategories.filter((c) => VALID_CATEGORIES.includes(c));
        if (nextCats.length > 0) {
          prefs = { ...prefs, enabledCategories: Array.from(new Set(nextCats)) };
        }
      }
      await chrome.storage.sync.set({ pehchaanPrefs: prefs });

      syncUI();
      setStatus('Imported ' + validRules.length + ' rules · ' + validLabels.length + ' labels');
    } catch {
      setStatus('Invalid JSON backup file', true);
    }
  });

  syncUI();
});
`;

  const readmeTxt = `Pehchaan (v1.3.0) — Gmail Sender Logos & Label Recognition Extension
=====================================================================

How to install in Google Chrome, Brave, Arc, or Edge:
1. Unzip this folder anywhere permanent (for example, Documents/pehchaan-extension).
2. Open Chrome and navigate to: chrome://extensions
3. Turn ON "Developer mode" in the top-right corner.
4. Click "Load unpacked" and select the extracted folder.
5. Open or reload https://mail.google.com — sender logos, 8 category themes, and existing Gmail labels render immediately.

5-Tier Logo Priority:
1. Existing Gmail Sender / BIMI Logo (preserved untouched if already displayed by Gmail)
2. User Custom Rule Logo (uploaded image, HTTPS URL, icon, or custom monogram)
3. Built-in 17-Organization Institutional Preset (domain/subdomain verified)
4. Cached Domain Favicon (verified >= 16px dimensions, bounded local cache)
5. Deterministic Monogram Fallback (zero broken-image icons)

Key Capabilities:
- 17 Built-in Indian Institutional Presets: IBPS, SBI, Federal Bank, Bank of Baroda, SSC, DSSSB, RSSB, RRB JE, ISRO, BARC, AAI, Coal India, IndianOil, Intelligence Bureau, SEBI, GATE, NPTEL.
- Independent Gmail Label Recognition: Reads Aayush ki Mehnat, Nptel, Exam Registrations, and custom labels simultaneously without replacing sender logos.
- 8 Categories: Exams & Government, Banking, Learning & Education, Website & Projects, Transactional, Social & Development, Promotional, Personal.
- JSON Rules & Labels Backup: Export and import your user-defined rules, Gmail label settings, and category palette directly from the Studio or the extension popup.

Developer: Aayush Sharma — https://aayush-ki-pehchan.vercel.app/
`;

  const privacyTxt = `Pehchaan Privacy & Security Policy (v1.3.0)
==========================================

1. Local-Only Processing
Pehchaan classifies categories, evaluates rules, and identifies Gmail labels strictly inside your browser. Email bodies, subjects, and personal addresses are NEVER transmitted to external servers.

2. Minimal Permissions Explained
- storage: Saves visual settings in chrome.storage.sync and custom rules / local uploaded icons / bounded domain favicon cache in chrome.storage.local.
- https://mail.google.com/*: Allows Pehchaan to preserve native Gmail sender logos and inject missing brand logos and label badges inside Gmail rows and message headers.
- https://www.google.com/* & https://icons.duckduckgo.com/*: Domain-only favicon fallback when no Gmail logo, custom rule, or offline built-in preset exists. Only the domain name (e.g. stripe.com) is queried; no user emails or subjects are ever sent.

3. Strict URL & SVG Sanitization
All external and uploaded logo URLs are validated (https:// or safe image Data URIs without executable scripts) before rendering, and zero unsafe innerHTML injection is used.

Developer: Aayush Sharma — https://aayush-ki-pehchan.vercel.app/
`;

  return [
    {
      path: 'manifest.json',
      language: 'json',
      description: 'Manifest V3 configuration (v1.3.0) targeting mail.google.com',
      content: manifestJson,
    },
    {
      path: 'content.js',
      language: 'javascript',
      description:
        'Debounced Gmail DOM observer, 17-org domain registry, cached favicon engine, 8-category classifier, and independent multi-label detector',
      content: contentJs,
    },
    {
      path: 'content.css',
      language: 'css',
      description:
        'Sender logo layout, category rings, label badges, verified indicator, and dark-mode styles',
      content: contentCss,
    },
    {
      path: 'popup.html',
      language: 'html',
      description: 'Toolbar popup markup for live appearance, theme toggles, and JSON backup controls',
      content: popupHtml,
    },
    {
      path: 'popup.css',
      language: 'css',
      description: 'Popup stylesheet',
      content: popupCss,
    },
    {
      path: 'popup.js',
      language: 'javascript',
      description: 'Synchronizes preferences via chrome.storage.sync and manages JSON rule/label backup & restore in chrome.storage.local',
      content: popupJs,
    },
    {
      path: 'background.js',
      language: 'javascript',
      description:
        'Service worker safely initializing and migrating prefs and rules on install/update',
      content: backgroundJs,
    },
    {
      path: 'README.txt',
      language: 'text',
      description: 'Unpacked Chrome installation instructions',
      content: readmeTxt,
    },
    {
      path: 'PRIVACY.txt',
      language: 'text',
      description: 'Permissions transparency and local-only privacy statement',
      content: privacyTxt,
    },
  ];
}
