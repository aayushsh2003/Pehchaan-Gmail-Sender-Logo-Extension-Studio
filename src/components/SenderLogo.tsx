import { useState, useEffect } from 'react';
import { Check } from 'lucide-react';
import {
  CUSTOM_RULE_ICONS,
  PERSONAL_WEBMAIL_DOMAINS,
  SOURCE_CATEGORY_META,
  classifyEmailSource,
  extractDomainFromEmail,
  findKnownBrand,
  findMatchingCustomRule,
  findMatchingLabelRules,
  getInitials,
  getMonogramStyle,
  hexToRgba,
  isGenuineGmailLogoUrl,
  isValidSafeLogoUrl,
} from '../data/brands';
import {
  CustomDomainRule,
  EmailSourceType,
  ExtensionConfig,
} from '../types/extension';
import {
  fetchBrandLogosForDomain,
  getCachedDomainLogo,
} from '../utils/logoFetcher';

interface SenderLogoProps {
  senderName: string;
  senderEmail: string;
  config: ExtensionConfig;
  subject?: string;
  labels?: string[];
  sourceType?: EmailSourceType;
  sizeOverride?: number;
  ruleOverride?: CustomDomainRule;
  existingGmailLogoUrl?: string;
}

export function SenderLogo({
  senderName,
  senderEmail,
  config,
  subject = '',
  labels,
  sourceType,
  sizeOverride,
  ruleOverride,
  existingGmailLogoUrl,
}: SenderLogoProps) {
  const domain = extractDomainFromEmail(senderEmail);
  const [gmailNativeFailed, setGmailNativeFailed] = useState(false);
  const [urlRuleFailed, setUrlRuleFailed] = useState(false);
  const [resolvedFaviconUrl, setResolvedFaviconUrl] = useState<string | null>(() => {
    const cached = getCachedDomainLogo(domain);
    return cached?.bestCandidate?.url || null;
  });

  const customRule =
    ruleOverride ??
    findMatchingCustomRule(senderEmail, config.customRules, senderName, subject);
  const knownBrand = findKnownBrand(senderEmail, senderName, subject);
  const isPersonal = PERSONAL_WEBMAIL_DOMAINS.has(domain);
  const hasGmailNativeLogo = Boolean(
    existingGmailLogoUrl &&
      isGenuineGmailLogoUrl(existingGmailLogoUrl) &&
      !gmailNativeFailed
  );

  useEffect(() => {
    setGmailNativeFailed(false);
  }, [existingGmailLogoUrl, domain]);

  useEffect(() => {
    setUrlRuleFailed(false);
  }, [
    domain,
    customRule?.customImageUrl,
    customRule?.uploadedLogoDataUrl,
    customRule?.logoMode,
    config.customRules,
  ]);

  useEffect(() => {
    let active = true;
    const needsFallbackProbe =
      Boolean(domain) &&
      domain.includes('.') &&
      !hasGmailNativeLogo &&
      !isPersonal &&
      !knownBrand &&
      (!customRule || (customRule.logoMode === 'preset' && !knownBrand));

    if (!needsFallbackProbe) {
      return;
    }

    const cached = getCachedDomainLogo(domain);
    if (cached) {
      setResolvedFaviconUrl(cached.bestCandidate?.url || null);
      return;
    }

    setResolvedFaviconUrl(null);
    fetchBrandLogosForDomain(domain).then((res) => {
      if (!active) return;
      setResolvedFaviconUrl(res.bestCandidate?.url || null);
    });

    return () => {
      active = false;
    };
  }, [domain, hasGmailNativeLogo, isPersonal, knownBrand, customRule]);

  if (!config.enabled || !config.showExtensionLogos || !domain) {
    return null;
  }

  if (isPersonal && !hasGmailNativeLogo && !customRule && config.personalEmailMode === 'hide') {
    return null;
  }

  // Sender identity & category are resolved strictly from sender/rule/intent — independent from Gmail labels
  const resolvedSource =
    customRule?.sourceType ??
    sourceType ??
    classifyEmailSource(
      senderEmail,
      subject,
      config.customRules,
      labels,
      config.labelRules,
      senderName
    );

  const isCategoryEnabled = config.enabledCategories.includes(resolvedSource);
  const showRing = config.categoryTheming && config.showLogoRing && isCategoryEnabled;
  const categoryColor = config.categoryColors[resolvedSource];
  const categoryLabel = SOURCE_CATEGORY_META[resolvedSource].label;
  const labelMatches = findMatchingLabelRules(labels, config.labelRules);

  const size = sizeOverride ?? config.size;
  const radiusClass =
    config.shape === 'circle'
      ? 'rounded-full'
      : config.shape === 'rounded'
      ? 'rounded-[6px]'
      : 'rounded-[2px]';

  const outerRadiusClass =
    config.shape === 'circle'
      ? 'rounded-full'
      : config.shape === 'rounded'
      ? 'rounded-[8px]'
      : 'rounded-[3px]';

  const initials =
    customRule?.monogramText?.trim().slice(0, 3).toUpperCase() ||
    getInitials(customRule?.label || senderName, domain);

  const fallbackStyle = customRule
    ? { bg: customRule.color || '#2563EB', fg: '#FFFFFF' }
    : showRing && isPersonal
    ? { bg: categoryColor, fg: '#FFFFFF' }
    : getMonogramStyle(domain);

  const isVerified = Boolean(knownBrand?.verified || customRule);

  const borderClass =
    !showRing && config.showSubtleBorder
      ? config.gmailTheme === 'dark'
        ? 'border border-white/15'
        : 'border border-slate-900/12'
      : '';

  const hoverClass = config.hoverZoom
    ? 'transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110'
    : '';

  const renderInner = () => {
    // Priority 1: Genuine existing Gmail sender/BIMI logo (never overwritten or duplicated)
    if (hasGmailNativeLogo && existingGmailLogoUrl) {
      return (
        <img
          src={existingGmailLogoUrl}
          alt={`${senderName || domain} Gmail sender logo`}
          referrerPolicy="no-referrer"
          onError={() => setGmailNativeFailed(true)}
          className="h-full w-full object-contain bg-white"
        />
      );
    }

    // Priority 2a: User-uploaded logo image (validated Data URI, aspect ratio preserved)
    if (
      customRule &&
      customRule.logoMode === 'upload' &&
      isValidSafeLogoUrl(customRule.uploadedLogoDataUrl) &&
      !urlRuleFailed
    ) {
      return (
        <img
          src={customRule.uploadedLogoDataUrl}
          alt={`${customRule.label || senderName} logo`}
          onError={() => setUrlRuleFailed(true)}
          className="h-full w-full object-contain bg-white p-[1.5px]"
        />
      );
    }

    // 2. Explicit External Image URL (validated HTTPS, aspect ratio preserved)
    if (
      customRule &&
      (customRule.logoMode === 'url' ||
        (!customRule.logoMode && customRule.customImageUrl)) &&
      isValidSafeLogoUrl(customRule.customImageUrl) &&
      !urlRuleFailed
    ) {
      return (
        <img
          src={customRule.customImageUrl}
          alt={`${customRule.label || senderName} logo`}
          referrerPolicy="no-referrer"
          onError={() => setUrlRuleFailed(true)}
          className="h-full w-full object-contain bg-white p-[1.5px]"
        />
      );
    }

    // 3. Built-in vector icon glyph
    if (customRule && customRule.logoMode === 'icon' && customRule.iconKey) {
      const iconDef = CUSTOM_RULE_ICONS[customRule.iconKey];
      if (iconDef) {
        const iconPx = Math.round(size * 0.56);
        return (
          <span
            className="flex h-full w-full items-center justify-center"
            style={{ backgroundColor: customRule.color || '#2563EB' }}
          >
            <svg
              width={iconPx}
              height={iconPx}
              viewBox="0 0 24 24"
              preserveAspectRatio="xMidYMid meet"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {iconDef.paths.map((d, idx) => (
                <path key={idx} d={d} />
              ))}
            </svg>
          </span>
        );
      }
    }

    // 4. Custom monogram badge (skipped if logoMode === 'preset' and official brand emblem exists)
    if (customRule && !(customRule.logoMode === 'preset' && knownBrand)) {
      return (
        <span
          className="flex h-full w-full items-center justify-center font-bold tracking-tight"
          style={{
            backgroundColor: customRule.color || '#2563EB',
            color: '#FFFFFF',
            fontSize: `${Math.max(
              8,
              Math.round(size * (initials.length > 2 ? 0.34 : 0.42))
            )}px`,
          }}
        >
          {initials}
        </span>
      );
    }

    // 5. Verified Institutional & Brand Vector Registry
    if (knownBrand) {
      if (knownBrand.svgElements && knownBrand.svgElements.length > 0) {
        const iconPx = Math.round(size * 0.8);
        return (
          <span
            className="flex h-full w-full items-center justify-center"
            style={{ backgroundColor: knownBrand.bgColor }}
          >
            <svg
              width={iconPx}
              height={iconPx}
              viewBox={knownBrand.viewBox || '0 0 24 24'}
              preserveAspectRatio="xMidYMid meet"
              aria-hidden="true"
            >
              {knownBrand.svgElements.map((el, idx) => {
                if (el.tag === 'circle') {
                  return <circle key={idx} {...el.attrs} />;
                }
                if (el.tag === 'rect') {
                  return <rect key={idx} {...el.attrs} />;
                }
                if (el.tag === 'polygon') {
                  return <polygon key={idx} {...el.attrs} />;
                }
                return <path key={idx} {...el.attrs} />;
              })}
            </svg>
          </span>
        );
      }

      const iconPx = Math.round(size * 0.56);
      if (knownBrand.svgPaths && knownBrand.svgPaths.length > 0) {
        return (
          <span
            className="flex h-full w-full items-center justify-center"
            style={{ backgroundColor: knownBrand.bgColor }}
          >
            <svg
              width={iconPx}
              height={iconPx}
              viewBox={knownBrand.viewBox || '0 0 24 24'}
              preserveAspectRatio="xMidYMid meet"
              fill="none"
              stroke={knownBrand.fgColor}
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              {knownBrand.svgPaths.map((d, idx) => (
                <path key={idx} d={d} />
              ))}
            </svg>
          </span>
        );
      }

      return (
        <span
          className="flex h-full w-full items-center justify-center"
          style={{ backgroundColor: knownBrand.bgColor }}
        >
          <svg
            width={iconPx}
            height={iconPx}
            viewBox={knownBrand.viewBox || '0 0 24 24'}
            preserveAspectRatio="xMidYMid meet"
            fill={knownBrand.fgColor}
            aria-hidden="true"
          >
            <path d={knownBrand.svgPath || ''} />
          </svg>
        </span>
      );
    }

    // 6. Validated & Cached Favicon Fallback (never renders broken image frames)
    if (!isPersonal && resolvedFaviconUrl && !urlRuleFailed) {
      return (
        <img
          src={resolvedFaviconUrl}
          alt={`${senderName || domain} icon`}
          referrerPolicy="no-referrer"
          onError={() => setUrlRuleFailed(true)}
          className="h-full w-full object-contain bg-white p-[2px]"
        />
      );
    }

    // 7. Deterministic monogram fallback
    return (
      <span
        className="flex h-full w-full items-center justify-center font-bold tracking-tight"
        style={{
          backgroundColor: fallbackStyle.bg,
          color: fallbackStyle.fg,
          fontSize: `${Math.max(
            8,
            Math.round(size * (initials.length > 2 ? 0.34 : 0.42))
          )}px`,
        }}
      >
        {initials}
      </span>
    );
  };

  const wrapperSize = showRing ? size + 4 : size;
  const labelText =
    labelMatches.length > 0
      ? ` · Labels: ${labelMatches.map((l) => l.labelName).join(', ')}`
      : '';

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${outerRadiusClass} ${hoverClass}`}
      style={{
        width: `${wrapperSize}px`,
        height: `${wrapperSize}px`,
        padding: showRing ? '2px' : '0px',
        backgroundColor: showRing
          ? hexToRgba(categoryColor, config.gmailTheme === 'dark' ? 0.22 : 0.14)
          : 'transparent',
        boxShadow: showRing
          ? `inset 0 0 0 1.5px ${categoryColor}`
          : undefined,
      }}
      title={`${customRule?.label || knownBrand?.name || senderName} · ${domain} · ${categoryLabel}${
        hasGmailNativeLogo ? ' · Gmail Native Logo (Priority 1)' : ''
      }${labelText}`}
    >
      <span
        className={`inline-flex h-full w-full items-center justify-center overflow-hidden ${radiusClass} ${borderClass}`}
      >
        {renderInner()}
      </span>

      {config.showVerifiedBadge && isVerified && (
        <span
          className={`absolute -right-0.5 -bottom-0.5 flex h-[11px] w-[11px] items-center justify-center rounded-full text-white ${
            config.gmailTheme === 'dark'
              ? 'ring-[1.5px] ring-zinc-900'
              : 'ring-[1.5px] ring-white'
          }`}
          style={{
            backgroundColor: showRing ? categoryColor : '#2563EB',
          }}
          aria-label="Verified domain"
        >
          <Check className="h-[7px] w-[7px] stroke-[3]" />
        </span>
      )}
    </span>
  );
}
