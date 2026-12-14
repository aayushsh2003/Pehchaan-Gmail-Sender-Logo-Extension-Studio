import { useState, useEffect } from 'react';
import { Check } from 'lucide-react';
import {
  KNOWN_BRANDS,
  PERSONAL_WEBMAIL_DOMAINS,
  SOURCE_CATEGORY_META,
  classifyEmailSource,
  extractDomainFromEmail,
  getInitials,
  getMonogramStyle,
  hexToRgba,
} from '../data/brands';
import { EmailSourceType, ExtensionConfig } from '../types/extension';

interface SenderLogoProps {
  senderName: string;
  senderEmail: string;
  config: ExtensionConfig;
  sourceType?: EmailSourceType;
  sizeOverride?: number;
}

export function SenderLogo({
  senderName,
  senderEmail,
  config,
  sourceType,
  sizeOverride,
}: SenderLogoProps) {
  const domain = extractDomainFromEmail(senderEmail);
  const [faviconFailed, setFaviconFailed] = useState(false);

  useEffect(() => {
    setFaviconFailed(false);
  }, [domain, config.customRules]);

  if (!config.enabled || !config.showExtensionLogos || !domain) {
    return null;
  }

  const isPersonal = PERSONAL_WEBMAIL_DOMAINS.has(domain);
  if (isPersonal && config.personalEmailMode === 'hide') {
    return null;
  }

  const resolvedSource =
    sourceType ?? classifyEmailSource(senderEmail, '', config.customRules);
  const categoryColor = config.categoryColors[resolvedSource];
  const categoryLabel = SOURCE_CATEGORY_META[resolvedSource].label;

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

  const customRule = config.customRules.find(
    (r) => r.domain.trim().toLowerCase() === domain
  );
  const knownBrand = KNOWN_BRANDS[domain];
  const initials = getInitials(customRule?.label || senderName, domain);
  const fallbackStyle = customRule
    ? { bg: customRule.color, fg: '#FFFFFF' }
    : config.categoryTheming && isPersonal
    ? { bg: categoryColor, fg: '#FFFFFF' }
    : getMonogramStyle(domain);

  const isVerified = Boolean(knownBrand?.verified || customRule);

  const borderClass =
    !config.categoryTheming && config.showSubtleBorder
      ? config.gmailTheme === 'dark'
        ? 'border border-white/15'
        : 'border border-slate-900/12'
      : '';

  const hoverClass = config.hoverZoom
    ? 'transition-transform duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-110'
    : '';

  const renderInner = () => {
    if (customRule?.customImageUrl && !faviconFailed) {
      return (
        <img
          src={customRule.customImageUrl}
          alt={`${senderName} logo`}
          referrerPolicy="no-referrer"
          onError={() => setFaviconFailed(true)}
          className="h-full w-full object-contain bg-white"
        />
      );
    }

    if (customRule && !customRule.customImageUrl) {
      return (
        <span
          className="flex h-full w-full items-center justify-center font-bold tracking-tight"
          style={{
            backgroundColor: customRule.color,
            color: '#FFFFFF',
            fontSize: `${Math.max(9, Math.round(size * 0.42))}px`,
          }}
        >
          {initials}
        </span>
      );
    }

    if (knownBrand) {
      const iconPx = Math.round(size * 0.56);
      return (
        <span
          className="flex h-full w-full items-center justify-center"
          style={{ backgroundColor: knownBrand.bgColor }}
        >
          <svg
            width={iconPx}
            height={iconPx}
            viewBox={knownBrand.viewBox || '0 0 24 24'}
            fill={knownBrand.fgColor}
            aria-hidden="true"
          >
            <path d={knownBrand.svgPath} />
          </svg>
        </span>
      );
    }

    if (!isPersonal && !faviconFailed) {
      const faviconUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(
        domain
      )}&sz=64`;
      return (
        <img
          src={faviconUrl}
          alt={`${senderName} logo`}
          referrerPolicy="no-referrer"
          onError={() => setFaviconFailed(true)}
          onLoad={(e) => {
            const img = e.currentTarget;
            if (img.naturalWidth <= 16 && img.naturalHeight <= 16) {
              setFaviconFailed(true);
            }
          }}
          className="h-full w-full object-contain bg-white p-[2px]"
        />
      );
    }

    return (
      <span
        className="flex h-full w-full items-center justify-center font-bold tracking-tight"
        style={{
          backgroundColor: fallbackStyle.bg,
          color: fallbackStyle.fg,
          fontSize: `${Math.max(9, Math.round(size * 0.42))}px`,
        }}
      >
        {initials}
      </span>
    );
  };

  const wrapperSize = config.categoryTheming ? size + 4 : size;

  return (
    <span
      className={`relative inline-flex shrink-0 items-center justify-center select-none ${outerRadiusClass} ${hoverClass}`}
      style={{
        width: `${wrapperSize}px`,
        height: `${wrapperSize}px`,
        padding: config.categoryTheming ? '2px' : '0px',
        backgroundColor: config.categoryTheming
          ? hexToRgba(categoryColor, config.gmailTheme === 'dark' ? 0.22 : 0.14)
          : 'transparent',
        boxShadow: config.categoryTheming
          ? `inset 0 0 0 1.5px ${categoryColor}`
          : undefined,
      }}
      title={`${customRule?.label || knownBrand?.name || senderName} · ${domain} · ${categoryLabel}`}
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
            backgroundColor: config.categoryTheming ? categoryColor : '#2563EB',
          }}
          aria-label="Verified domain"
        >
          <Check className="h-[7px] w-[7px] stroke-[3]" />
        </span>
      )}
    </span>
  );
}
