import { CUSTOM_RULE_ICONS, KNOWN_BRANDS } from '../data/brands';
import { ExtensionConfig } from '../types/extension';

export interface GeneratedExtensionFile {
  path: string;
  language: 'json' | 'javascript' | 'css' | 'html' | 'text';
  description: string;
  content: string;
}

export function generateExtensionFiles(config: ExtensionConfig): GeneratedExtensionFile[] {
  const customRulesMap = config.customRules.reduce<
    Record<
      string,
      {
        label: string;
        color: string;
        logoMode?: string;
        iconKey?: string;
        customImageUrl?: string;
        sourceType?: string;
      }
    >
  >((acc, rule) => {
    const normalized = rule.domain.trim().toLowerCase();
    if (normalized) {
      acc[normalized] = {
        label: rule.label || normalized,
        color: rule.color || '#2563EB',
        ...(rule.logoMode ? { logoMode: rule.logoMode } : {}),
        ...(rule.iconKey ? { iconKey: rule.iconKey } : {}),
        ...(rule.customImageUrl ? { customImageUrl: rule.customImageUrl } : {}),
        ...(rule.sourceType ? { sourceType: rule.sourceType } : {}),
      };
    }
    return acc;
  }, {});

  const manifestJson = JSON.stringify(
    {
      manifest_version: 3,
      name: 'Pehchaan — Gmail Sender Logos & Source Themes',
      version: '1.2.0',
      author: 'Aayush Sharma',
      homepage_url: 'https://aayush-ki-pehchan.vercel.app/',
      description:
        'Displays crisp sender brand logos, classifies incoming mail by Gmail labels and source type (Exams, Banks, Social, Promo), and applies color themes inside Gmail.',
      permissions: ['storage'],
      host_permissions: [
        'https://mail.google.com/*',
        'https://logo.clearbit.com/*',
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

  const defaultConfigObj = {
    enabled: config.enabled,
    shape: config.shape,
    size: config.size,
    showVerifiedBadge: config.showVerifiedBadge,
    showSubtleBorder: config.showSubtleBorder,
    hoverZoom: config.hoverZoom,
    personalEmailMode: config.personalEmailMode,
    categoryTheming: config.categoryTheming,
    categoryColors: config.categoryColors,
    customRules: customRulesMap,
    labelRules: config.labelRules.map((lr) => ({
      labelName: lr.labelName,
      color: lr.color,
      targetSource: lr.targetSource,
    })),
  };

  const backgroundJs = `// Pehchaan Service Worker
const DEFAULT_SETTINGS = ${JSON.stringify(defaultConfigObj, null, 2)};

chrome.runtime.onInstalled.addListener(async () => {
  const existing = await chrome.storage.sync.get('pehchaanSettings');
  if (!existing.pehchaanSettings) {
    await chrome.storage.sync.set({ pehchaanSettings: DEFAULT_SETTINGS });
  }
});
`;

  const contentCss = `/* Pehchaan Gmail Sender Logo & Source Theme Styles */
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
  transform: scale(1.12);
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

.mb-shape-circle {
  border-radius: 9999px;
}

.mb-shape-rounded {
  border-radius: 6px;
}

.mb-shape-square {
  border-radius: 2px;
}

.mb-outer-circle {
  border-radius: 9999px;
}

.mb-outer-rounded {
  border-radius: 8px;
}

.mb-outer-square {
  border-radius: 3px;
}

.mb-logo-img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
  padding: 2px;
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

.mb-verified-dot svg {
  width: 6px;
  height: 6px;
  stroke: #ffffff;
  stroke-width: 3;
  fill: none;
}

.mb-source-tag {
  font-size: 11px;
  font-weight: 600;
  margin-left: 6px;
  opacity: 0.88;
  white-space: nowrap;
}

/* Gmail Dark Theme Compatibility */
body[data-theme="dark"] .mb-logo-box[data-border="true"],
.bAp .mb-logo-box[data-border="true"] {
  border-color: rgba(255, 255, 255, 0.16);
}
`;

  const contentJs = `// Pehchaan Content Script for Gmail
(() => {
  const DEFAULT_SETTINGS = ${JSON.stringify(defaultConfigObj, null, 2)};

  const PERSONAL_DOMAINS = new Set([
    'gmail.com', 'googlemail.com', 'outlook.com', 'hotmail.com',
    'live.com', 'yahoo.com', 'icloud.com', 'me.com', 'proton.me',
    'protonmail.com', 'aol.com', 'fastmail.com'
  ]);

  const MONOGRAM_COLORS = [
    '#1E293B', '#1D4ED8', '#0F766E', '#7C2D12',
    '#4338CA', '#047857', '#B45309', '#BE123C'
  ];

  const VERIFIED_DOMAINS = new Set([
    'github.com', 'stripe.com', 'linear.app', 'figma.com', 'notion.so',
    'vercel.com', 'slack.com', 'amazon.com', 'spotify.com', 'netflix.com',
    'paypal.com', 'shopify.com', 'dropbox.com', 'discord.com', 'apple.com',
    'openai.com', 'google.com', 'microsoft.com', 'airbnb.com', 'uber.com'
  ]);

  const SOURCE_LABELS = {
    exams: 'Exams & Govt',
    transactional: 'Transactional',
    social: 'Social & Learning',
    promotional: 'Promotional',
    personal: 'Personal'
  };

  const BUILTIN_BRANDS = ${JSON.stringify(Object.values(KNOWN_BRANDS))};

  const RULE_ICONS = ${JSON.stringify(
    Object.fromEntries(
      Object.entries(CUSTOM_RULE_ICONS).map(([k, v]) => [k, v.paths])
    )
  )};

  let currentSettings = { ...DEFAULT_SETTINGS };
  let rafScheduled = false;

  function extractRootDomain(email) {
    if (!email) return '';
    const cleaned = email.trim().toLowerCase();
    const atIndex = cleaned.lastIndexOf('@');
    if (atIndex === -1) return '';
    const host = cleaned.slice(atIndex + 1).replace(/[>\\s]/g, '');
    const parts = host.split('.').filter(Boolean);
    if (parts.length <= 2) return host;
    const lastTwo = parts.slice(-2).join('.');
    const multiTlds = new Set(['co.uk', 'com.au', 'co.in', 'co.jp', 'org.uk', 'gov.in', 'ac.in', 'nic.in']);
    if (multiTlds.has(lastTwo) && parts.length >= 3) {
      return parts.slice(-3).join('.');
    }
    return lastTwo;
  }

  function getActiveHashLabel() {
    try {
      const hash = window.location.hash || '';
      const labelMatch = hash.match(/^#label\/([^/]+)/i);
      if (labelMatch && labelMatch[1]) {
        return decodeURIComponent(labelMatch[1].replace(/\+/g, ' ')).trim();
      }
      const searchMatch = hash.match(/label(?:%3A|:)([^/&]+)/i);
      if (searchMatch && searchMatch[1]) {
        return decodeURIComponent(searchMatch[1].replace(/\+/g, ' ')).replace(/^["']|["']$/g, '').trim();
      }
    } catch (e) {
      // Ignore malformed hash
    }
    return '';
  }

  function extractRowLabels(row) {
    const found = [];
    const activeHashLabel = getActiveHashLabel();
    if (activeHashLabel) found.push(activeHashLabel);

    const nodes = row.querySelectorAll('.at[title], .av, .ar, .yi [title], .yi span, .yi div, [data-tooltip], [aria-label]');
    nodes.forEach((node) => {
      const title = node.getAttribute('title') || '';
      const tooltip = node.getAttribute('data-tooltip') || '';
      const aria = node.getAttribute('aria-label') || '';
      const text = node.childElementCount === 0 ? (node.textContent || '') : '';
      if (title.trim()) found.push(title.trim());
      if (tooltip.trim()) found.push(tooltip.trim());
      if (aria.trim()) found.push(aria.trim());
      if (text.trim()) found.push(text.trim());
    });
    return found;
  }

  function extractThreadLabels() {
    const found = [];
    const activeHashLabel = getActiveHashLabel();
    if (activeHashLabel) found.push(activeHashLabel);

    const header = document.querySelector('[role="main"] .ha') || document.querySelector('[role="main"]');
    if (!header) return found;

    const nodes = header.querySelectorAll('.hN[title], .at[title], .av, .ar, [data-tooltip]');
    nodes.forEach((node) => {
      const title = node.getAttribute('title') || '';
      const tooltip = node.getAttribute('data-tooltip') || '';
      const text = node.childElementCount === 0 ? (node.textContent || '') : '';
      if (title.trim()) found.push(title.trim());
      if (tooltip.trim()) found.push(tooltip.trim());
      if (text.trim()) found.push(text.trim());
    });
    return found;
  }

  function findMatchingLabelRule(rowLabels) {
    const rules = Array.isArray(currentSettings.labelRules) ? currentSettings.labelRules : [];
    if (!rules.length || !rowLabels.length) return null;
    const lowered = rowLabels.map((l) => l.replace(/\s+/g, ' ').toLowerCase());
    return rules.find((rule) => {
      const target = (rule.labelName || '').replace(/\s+/g, ' ').trim().toLowerCase();
      return target && lowered.some((l) => l === target || l.includes(target));
    }) || null;
  }

  function findKnownBrand(emailAddress, senderName, subjectText) {
    const domain = extractRootDomain(emailAddress);
    const cleaned = (emailAddress || '').trim().toLowerCase();
    const atIdx = cleaned.lastIndexOf('@');
    const fullHost = atIdx !== -1 ? cleaned.slice(atIdx + 1).replace(/[>\\s]/g, '') : domain;

    const exact = BUILTIN_BRANDS.find((b) =>
      b.domain === domain ||
      (Array.isArray(b.domains) && b.domains.some((d) => fullHost === d || fullHost.endsWith('.' + d) || domain === d))
    );
    if (exact) return exact;

    const searchText = ((senderName || '') + ' ' + (emailAddress || '') + ' ' + (subjectText || '')).toLowerCase();
    return BUILTIN_BRANDS.find((b) =>
      Array.isArray(b.keywords) && b.keywords.some((kw) => searchText.includes(kw))
    ) || null;
  }

  function findCustomRule(emailAddress, senderName, subjectText) {
    const rules = currentSettings.customRules || {};
    const domain = extractRootDomain(emailAddress);
    if (rules[domain]) return rules[domain];

    const cleaned = (emailAddress || '').trim().toLowerCase();
    const atIdx = cleaned.lastIndexOf('@');
    const fullHost = atIdx !== -1 ? cleaned.slice(atIdx + 1).replace(/[>\\s]/g, '') : domain;
    const subKey = Object.keys(rules).find(
      (k) => fullHost === k || fullHost.endsWith('.' + k)
    );
    if (subKey) return rules[subKey];

    const known = findKnownBrand(emailAddress, senderName, subjectText);
    if (known && rules[known.domain]) return rules[known.domain];
    return null;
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

  function classifySource(emailAddress, senderName, subjectText, customRule, labelRule) {
    if (labelRule && labelRule.targetSource) return labelRule.targetSource;
    if (customRule && customRule.sourceType) return customRule.sourceType;
    const domain = extractRootDomain(emailAddress);
    if (PERSONAL_DOMAINS.has(domain)) return 'personal';

    const known = findKnownBrand(emailAddress, senderName, subjectText);
    if (known && known.defaultSource) return known.defaultSource;

    const text = ((emailAddress || '') + ' ' + (senderName || '') + ' ' + (subjectText || '')).toLowerCase();
    if (/(exam|admit card|hall ticket|registration|application|ibps|ssc|dsssb|rssb|rrb|isro|barc|aai|coal india|indianoil|intelligence bureau|sebi|gate)/.test(text)) {
      return 'exams';
    }
    if (/(payout|billing|invoice|receipt|order|delivered|payment|security|verify|2fa|deploy|auto-confirm|account|statement)/.test(text)) {
      return 'transactional';
    }
    if (/(mentioned|comment|pull request|pr #|assigned|unread messages|replied|shared|invited|nptel|course|assignment)/.test(text)) {
      return 'social';
    }
    if (/(digest|newsletter|weekly|sale|offer|promo|discount|premium|subscription|launch)/.test(text)) {
      return 'promotional';
    }
    return 'promotional';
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
    div.style.fontSize = Math.max(9, Math.round(size * 0.42)) + 'px';
    div.textContent = initials;
    return div;
  }

  function buildKnownBrandNode(brand, size) {
    const wrap = document.createElement('div');
    wrap.className = 'mb-logo-monogram';
    wrap.style.position = 'relative';
    wrap.style.backgroundColor = brand.bgColor;
    wrap.style.color = brand.fgColor;

    if (Array.isArray(brand.svgElements) && brand.svgElements.length > 0) {
      const iconPx = Math.round(size * 0.78);
      const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', String(iconPx));
      svg.setAttribute('height', String(iconPx));
      svg.setAttribute('viewBox', brand.viewBox || '0 0 24 24');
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

    if (brand.badgeText) {
      if (brand.badgeAccentColor) {
        const topBar = document.createElement('span');
        topBar.style.position = 'absolute';
        topBar.style.top = '0';
        topBar.style.left = '0';
        topBar.style.right = '0';
        topBar.style.height = '2.5px';
        topBar.style.backgroundColor = brand.badgeAccentColor;
        wrap.appendChild(topBar);

        const bottomBar = document.createElement('span');
        bottomBar.style.position = 'absolute';
        bottomBar.style.bottom = '0';
        bottomBar.style.left = '0';
        bottomBar.style.right = '0';
        bottomBar.style.height = '2px';
        bottomBar.style.backgroundColor = brand.fgColor;
        wrap.appendChild(bottomBar);
      }

      const labelSpan = document.createElement('span');
      const len = brand.badgeText.length;
      labelSpan.style.fontWeight = '800';
      labelSpan.style.letterSpacing = '-0.04em';
      labelSpan.style.lineHeight = '1';
      labelSpan.style.fontSize = (len >= 4 ? Math.max(6, Math.round(size * 0.27)) : Math.max(7, Math.round(size * 0.34))) + 'px';
      labelSpan.textContent = brand.badgeText;
      wrap.appendChild(labelSpan);
      return wrap;
    }

    const iconPx = Math.round(size * 0.56);
    const vb = brand.viewBox || '0 0 24 24';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('width', String(iconPx));
    svg.setAttribute('height', String(iconPx));
    svg.setAttribute('viewBox', vb);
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

  function createLogoElement(emailAddress, senderName, subjectText, sourceType, labelRule) {
    const domain = extractRootDomain(emailAddress);
    if (!domain) return null;

    const isPersonal = PERSONAL_DOMAINS.has(domain);
    if (isPersonal && currentSettings.personalEmailMode === 'hide') {
      return null;
    }

    const size = Number(currentSettings.size) || 24;
    const shape = currentSettings.shape || 'rounded';
    const shapeClass = 'mb-shape-' + shape;
    const outerClass = 'mb-outer-' + shape;
    const customRule = findCustomRule(emailAddress, senderName, subjectText);
    const knownBrand = findKnownBrand(emailAddress, senderName, subjectText);
    const themed = Boolean(currentSettings.categoryTheming);
    const categoryColor = (labelRule && labelRule.color) || (currentSettings.categoryColors && currentSettings.categoryColors[sourceType]) || '#2563EB';
    const tagTitle = (labelRule && labelRule.labelName) || SOURCE_LABELS[sourceType] || 'Mail';

    const wrap = document.createElement('span');
    wrap.className = 'mb-logo-wrap ' + outerClass;
    wrap.setAttribute('data-hover', String(Boolean(currentSettings.hoverZoom)));
    wrap.setAttribute('data-themed', String(themed));
    wrap.setAttribute('data-mb-domain', domain);
    wrap.title = (customRule ? customRule.label : (knownBrand ? knownBrand.name : domain)) + ' · ' + tagTitle;

    if (themed) {
      const outerSize = size + 4;
      wrap.style.width = outerSize + 'px';
      wrap.style.height = outerSize + 'px';
      wrap.style.backgroundColor = hexToRgba(categoryColor, 0.14);
      wrap.style.boxShadow = 'inset 0 0 0 1.5px ' + categoryColor;
    }

    const box = document.createElement('span');
    box.className = 'mb-logo-box ' + shapeClass;
    box.setAttribute('data-border', String(!themed && Boolean(currentSettings.showSubtleBorder)));
    box.style.width = size + 'px';
    box.style.height = size + 'px';

    const initials = getInitials(customRule?.label || senderName, domain);
    const fallbackColor = customRule?.color || (themed && isPersonal ? categoryColor : hashColor(domain));

    if (customRule && (customRule.logoMode === 'url' || (!customRule.logoMode && customRule.customImageUrl)) && customRule.customImageUrl) {
      const img = document.createElement('img');
      img.className = 'mb-logo-img';
      img.alt = customRule.label || senderName || domain;
      img.referrerPolicy = 'no-referrer';
      img.src = customRule.customImageUrl;
      img.onerror = () => {
        box.innerHTML = '';
        box.appendChild(buildMonogramNode(initials, fallbackColor, size));
      };
      box.appendChild(img);
    } else if (customRule && customRule.logoMode === 'icon' && customRule.iconKey && RULE_ICONS[customRule.iconKey]) {
      const iconWrap = document.createElement('div');
      iconWrap.className = 'mb-logo-monogram';
      iconWrap.style.backgroundColor = fallbackColor;
      const iconPx = Math.round(size * 0.56);
      const pathTags = RULE_ICONS[customRule.iconKey].map((d) => '<path d="' + d + '"></path>').join('');
      iconWrap.innerHTML = '<svg width="' + iconPx + '" height="' + iconPx + '" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">' + pathTags + '</svg>';
      box.appendChild(iconWrap);
    } else if (customRule && !(customRule.logoMode === 'preset' && knownBrand)) {
      box.appendChild(buildMonogramNode(initials, fallbackColor, size));
    } else if (knownBrand) {
      box.appendChild(buildKnownBrandNode(knownBrand, size));
    } else if (isPersonal) {
      box.appendChild(buildMonogramNode(initials, fallbackColor, size));
    } else {
      const img = document.createElement('img');
      img.className = 'mb-logo-img';
      img.alt = senderName || domain;
      img.loading = 'lazy';
      img.referrerPolicy = 'no-referrer';
      let stage = 'clearbit';
      const fallbackToFavicon = () => {
        if (stage === 'clearbit') {
          stage = 'favicon';
          img.src = 'https://www.google.com/s2/favicons?domain=' + encodeURIComponent(domain) + '&sz=128';
        } else {
          box.innerHTML = '';
          box.appendChild(buildMonogramNode(initials, fallbackColor, size));
        }
      };
      img.onerror = fallbackToFavicon;
      img.onload = () => {
        if (stage === 'favicon' && img.naturalWidth <= 16 && img.naturalHeight <= 16) {
          box.innerHTML = '';
          box.appendChild(buildMonogramNode(initials, fallbackColor, size));
        }
      };
      img.src = 'https://logo.clearbit.com/' + encodeURIComponent(domain) + '?size=128';
      box.appendChild(img);
    }

    wrap.appendChild(box);

    if (currentSettings.showVerifiedBadge && (VERIFIED_DOMAINS.has(domain) || Boolean(knownBrand?.verified) || Boolean(customRule))) {
      const badge = document.createElement('span');
      badge.className = 'mb-verified-dot';
      if (themed) badge.style.backgroundColor = categoryColor;
      badge.innerHTML = '<svg viewBox="0 0 12 12"><polyline points="2.5 6.5 5 9 9.5 3.5"></polyline></svg>';
      wrap.appendChild(badge);
    }

    return wrap;
  }

  function processRow(row) {
    if (!currentSettings.enabled) {
      const existing = row.querySelector('.mb-logo-wrap');
      if (existing) existing.remove();
      const existingTag = row.querySelector('.mb-source-tag');
      if (existingTag) existingTag.remove();
      row.style.backgroundColor = '';
      return;
    }

    const senderCell = row.querySelector('.yW') || row.querySelector('td.yX');
    if (!senderCell) return;

    const emailNode = senderCell.querySelector('[email]') || row.querySelector('[email]');
    if (!emailNode) return;

    const emailAddress = emailNode.getAttribute('email');
    const senderName = emailNode.getAttribute('name') || emailNode.textContent || '';
    const subjectNode = row.querySelector('.bog') || row.querySelector('.y6');
    const subjectText = subjectNode ? subjectNode.textContent : '';

    const customRule = findCustomRule(emailAddress, senderName, subjectText);
    const rowLabels = extractRowLabels(row);
    const labelRule = findMatchingLabelRule(rowLabels);
    const sourceType = classifySource(emailAddress, senderName, subjectText, customRule, labelRule);
    const categoryColor = (labelRule && labelRule.color) || (currentSettings.categoryColors && currentSettings.categoryColors[sourceType]) || '#2563EB';
    const themed = Boolean(currentSettings.categoryTheming);

    const sig = [
      emailAddress,
      sourceType,
      labelRule ? labelRule.labelName : '',
      categoryColor,
      themed,
      currentSettings.shape,
      currentSettings.size,
      currentSettings.showVerifiedBadge,
      currentSettings.showSubtleBorder,
      currentSettings.hoverZoom,
      currentSettings.personalEmailMode
    ].join('|');

    const existing = senderCell.querySelector('.mb-logo-wrap');
    if (existing && existing.getAttribute('data-mb-sig') === sig) return;
    if (existing) existing.remove();

    const existingTag = row.querySelector('.mb-source-tag');
    if (existingTag) existingTag.remove();

    if (themed) {
      const isUnread = row.classList.contains('zE');
      row.style.backgroundColor = hexToRgba(categoryColor, isUnread ? 0.06 : 0.025);
      if (subjectNode) {
        const tag = document.createElement('span');
        tag.className = 'mb-source-tag';
        tag.style.color = categoryColor;
        tag.textContent = '· ' + (labelRule ? labelRule.labelName : SOURCE_LABELS[sourceType]);
        subjectNode.appendChild(tag);
      }
    } else {
      row.style.backgroundColor = '';
    }

    const logoEl = createLogoElement(emailAddress, senderName, subjectText, sourceType, labelRule);
    if (!logoEl) return;
    logoEl.setAttribute('data-mb-sig', sig);

    senderCell.style.display = 'inline-flex';
    senderCell.style.alignItems = 'center';
    senderCell.insertBefore(logoEl, senderCell.firstChild);
  }

  function processThreadSenders() {
    if (!currentSettings.enabled) return;
    const threadLabels = extractThreadLabels();
    const labelRule = findMatchingLabelRule(threadLabels);
    const subjectEl = document.querySelector('[role="main"] h2.hP');
    const subjectText = subjectEl ? subjectEl.textContent : '';

    document.querySelectorAll('[role="main"] span.gD[email]').forEach((senderSpan) => {
      const emailAddress = senderSpan.getAttribute('email');
      const senderName = senderSpan.getAttribute('name') || senderSpan.textContent || '';
      const customRule = findCustomRule(emailAddress, senderName, subjectText);
      const sourceType = classifySource(emailAddress, senderName, subjectText, customRule, labelRule);
      const categoryColor = (labelRule && labelRule.color) || (currentSettings.categoryColors && currentSettings.categoryColors[sourceType]) || '#2563EB';
      const sig = 'thread|' + emailAddress + '|' + sourceType + '|' + (labelRule ? labelRule.labelName : '') + '|' + categoryColor;

      const parent = senderSpan.parentElement;
      if (!parent) return;
      const existing = parent.querySelector('.mb-logo-wrap');
      if (existing && existing.getAttribute('data-mb-sig') === sig) return;
      if (existing) existing.remove();

      const logoEl = createLogoElement(emailAddress, senderName, subjectText, sourceType, labelRule);
      if (!logoEl) return;
      logoEl.setAttribute('data-mb-sig', sig);
      parent.insertBefore(logoEl, senderSpan);
    });
  }

  function scanInbox() {
    rafScheduled = false;
    const rows = document.querySelectorAll('tr.zA');
    rows.forEach(processRow);
    processThreadSenders();
  }

  function scheduleScan() {
    if (rafScheduled) return;
    rafScheduled = true;
    requestAnimationFrame(scanInbox);
  }

  async function init() {
    try {
      const stored = await chrome.storage.sync.get('pehchaanSettings');
      if (stored && stored.pehchaanSettings) {
        currentSettings = { ...DEFAULT_SETTINGS, ...stored.pehchaanSettings };
      }
    } catch (e) {
      // Fallback to default settings
    }

    scheduleScan();
    window.addEventListener('hashchange', scheduleScan);

    const observer = new MutationObserver(() => {
      scheduleScan();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === 'sync' && changes.pehchaanSettings) {
        currentSettings = { ...DEFAULT_SETTINGS, ...changes.pehchaanSettings.newValue };
        document.querySelectorAll('.mb-logo-wrap, .mb-source-tag').forEach((el) => el.remove());
        scheduleScan();
      }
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
          <p>Gmail sender logo settings</p>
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
          <span>Source category color themes</span>
          <input type="checkbox" id="toggle-theming" />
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
          <span>Show monogram for personal email</span>
          <input type="checkbox" id="toggle-personal" />
        </label>
      </section>

      <footer class="popup-footer">
        <span id="status-msg">Synced to Gmail tabs</span>
        <a href="https://aayush-ki-pehchan.vercel.app/" target="_blank" rel="noopener noreferrer" class="dev-link">By Aayush</a>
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
  gap: 16px;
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
  gap: 10px;
  padding-top: 4px;
}

.check-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 13px;
  color: #1e293b;
  cursor: pointer;
}

.check-row input {
  width: 16px;
  height: 16px;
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

input:checked + .slider {
  background-color: #2563eb;
}

input:checked + .slider:before {
  transform: translateX(16px);
}

.popup-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 10px;
  border-top: 1px solid #e2e8f0;
  font-size: 11px;
  color: #64748b;
}

.dev-link {
  color: #475569;
  font-weight: 500;
  text-decoration: none;
}

.dev-link:hover {
  color: #2563eb;
}
`;

  const popupJs = `const DEFAULT_SETTINGS = ${JSON.stringify(defaultConfigObj, null, 2)};

document.addEventListener('DOMContentLoaded', async () => {
  const stored = await chrome.storage.sync.get('pehchaanSettings');
  let settings = { ...DEFAULT_SETTINGS, ...(stored.pehchaanSettings || {}) };

  const elEnabled = document.getElementById('toggle-enabled');
  const elTheming = document.getElementById('toggle-theming');
  const elVerified = document.getElementById('toggle-verified');
  const elBorder = document.getElementById('toggle-border');
  const elHover = document.getElementById('toggle-hover');
  const elPersonal = document.getElementById('toggle-personal');
  const statusMsg = document.getElementById('status-msg');

  const shapeButtons = document.querySelectorAll('#shape-group button');
  const sizeButtons = document.querySelectorAll('#size-group button');

  function syncUI() {
    elEnabled.checked = Boolean(settings.enabled);
    elTheming.checked = Boolean(settings.categoryTheming);
    elVerified.checked = Boolean(settings.showVerifiedBadge);
    elBorder.checked = Boolean(settings.showSubtleBorder);
    elHover.checked = Boolean(settings.hoverZoom);
    elPersonal.checked = settings.personalEmailMode !== 'hide';

    shapeButtons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.shape === settings.shape);
    });
    sizeButtons.forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.size) === Number(settings.size));
    });
  }

  async function save(partial) {
    settings = { ...settings, ...partial };
    syncUI();
    await chrome.storage.sync.set({ pehchaanSettings: settings });
    statusMsg.textContent = 'Saved · Updated open Gmail tabs';
  }

  elEnabled.addEventListener('change', () => save({ enabled: elEnabled.checked }));
  elTheming.addEventListener('change', () => save({ categoryTheming: elTheming.checked }));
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

  syncUI();
});
`;

  const readmeTxt = `Pehchaan — Gmail Sender Logos & Source Themes Extension
========================================================

How to install in Google Chrome, Brave, Arc, or Edge:

1. Unzip this downloaded folder anywhere on your computer (e.g. Desktop/pehchaan-extension).
2. Open Chrome and navigate to: chrome://extensions
3. Turn ON "Developer mode" using the toggle in the top-right corner.
4. Click "Load unpacked" in the top-left corner and select the unzipped folder.
5. Open or refresh https://mail.google.com — sender logos and source category color themes will appear automatically!
6. Click the Pehchaan extension icon in your Chrome toolbar anytime to adjust logo shape, size, or category theming.

Developer
---------
Built by Aayush Sharma — https://aayush-ki-pehchan.vercel.app/
`;

  return [
    {
      path: 'manifest.json',
      language: 'json',
      description: 'Manifest V3 extension configuration targeting mail.google.com',
      content: manifestJson,
    },
    {
      path: 'content.js',
      language: 'javascript',
      description: 'Gmail DOM observer, source classifier, and color-themed logo injector',
      content: contentJs,
    },
    {
      path: 'content.css',
      language: 'css',
      description: 'Sender logo layout, category rings, verified dot, and dark-mode styles',
      content: contentCss,
    },
    {
      path: 'popup.html',
      language: 'html',
      description: 'Toolbar popup markup for live settings control',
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
      description: 'Reads and syncs user preferences via chrome.storage.sync',
      content: popupJs,
    },
    {
      path: 'background.js',
      language: 'javascript',
      description: 'Service worker initializing default extension settings',
      content: backgroundJs,
    },
    {
      path: 'README.txt',
      language: 'text',
      description: 'Quick-start unpacked Chrome installation guide',
      content: readmeTxt,
    },
  ];
}
