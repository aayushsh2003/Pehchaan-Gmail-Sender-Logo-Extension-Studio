import { useState, useEffect, useRef } from 'react';
import { Check } from 'lucide-react';
import {
  CUSTOM_RULE_ICONS,
  PERSONAL_WEBMAIL_DOMAINS,
  SOURCE_CATEGORY_META,
  classifyEmailSource,
  extractDomainFromEmail,
  findKnownBrand,
  findMatchingCustomRule,
  findMatchingLabelRule,
  getInitials,
  getMonogramStyle,
  hexToRgba,
} from '../data/brands';
import {
  CustomDomainRule,
  EmailSourceType,
  ExtensionConfig,
} from '../types/extension';

interface SenderLogoProps {
  senderName: string;
  senderEmail: string;
  config: ExtensionConfig;
  subject?: string;
  labels?: string[];
  sourceType?: EmailSourceType;
  sizeOverride?: number;
  ruleOverride?: CustomDomainRule;
}

type AutoLogoStage = 'clearbit' | 'favicon' | 'monogram';

export function SenderLogo({
  senderName,
  senderEmail,
  config,
  subject = '',
  labels,
  sourceType,
  sizeOverride,
  ruleOverride,
}: SenderLogoProps) {
  const domain = extractDomainFromEmail(senderEmail);
  const [urlRuleFailed, setUrlRuleFailed] = useState(false);
  const [autoStage, setAutoStage] = useState<AutoLogoStage>('clearbit');
  const prevDomainRef = useRef(domain);

  const customRule =
    ruleOverride ??
    findMatchingCustomRule(senderEmail, config.customRules, senderName, subject);

  useEffect(() => {
    setUrlRuleFailed(false);
  }, [domain, customRule?.customImageUrl, customRule?.logoMode, config.customRules]);

  useEffect(() => {
    if (prevDomainRef.current !== domain) {
      prevDomainRef.current = domain;
      setAutoStage('clearbit');
    }
  }, [domain]);

  if (!config.enabled || !config.showExtensionLogos || !domain) {
    return null;
  }

  const isPersonal = PERSONAL_WEBMAIL_DOMAINS.has(domain);
  if (isPersonal && !customRule && config.personalEmailMode === 'hide') {
    return null;
  }

  const labelMatch = findMatchingLabelRule(labels, config.labelRules);
  const resolvedSource =
    customRule?.sourceType ??
    labelMatch?.targetSource ??
    sourceType ??
    classifyEmailSource(
      senderEmail,
      subject,
      config.customRules,
      labels,
      config.labelRules,
      senderName
    );
  const categoryColor = labelMatch
    ? labelMatch.color
    : config.categoryColors[resolvedSource];
  const categoryLabel = labelMatch
    ? labelMatch.labelName
    : SOURCE_CATEGORY_META[resolvedSource].label;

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

  const knownBrand = findKnownBrand(senderEmail, senderName, subject);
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
    // 1. Custom rule with explicit Image URL
    if (
      customRule &&
      (customRule.logoMode === 'url' ||
        (!customRule.logoMode && customRule.customImageUrl)) &&
      customRule.customImageUrl &&
      !urlRuleFailed
    ) {
      return (
        <img
          src={customRule.customImageUrl}
          alt={`${customRule.label || senderName} logo`}
          referrerPolicy="no-referrer"
          onError={() => setUrlRuleFailed(true)}
          className="h-full w-full object-contain bg-white"
        />
      );
    }

    // 2. Custom rule with built-in vector icon glyph
    if (customRule && customRule.logoMode === 'icon' && customRule.iconKey) {
      const iconDef = CUSTOM_RULE_ICONS[customRule.iconKey];
      const iconPx = Math.round(size * 0.56);
      return (
        <span
          className="flex h-full w-full items-center justify-center"
          style={{ backgroundColor: customRule.color }}
        >
          <svg
            width={iconPx}
            height={iconPx}
            viewBox="0 0 24 24"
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

    // 3. Custom rule monogram badge (skip when logoMode === 'preset' and official brand emblem exists)
    if (customRule && !(customRule.logoMode === 'preset' && knownBrand)) {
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

    // 4. Built-in known brand emblem (multi-color vector emblem, institutional badge, or single-path SVG)
    if (knownBrand) {
      if (knownBrand.svgElements && knownBrand.svgElements.length > 0) {
        const iconPx = Math.round(size * 0.78);
        return (
          <span
            className="flex h-full w-full items-center justify-center"
            style={{ backgroundColor: knownBrand.bgColor }}
          >
            <svg
              width={iconPx}
              height={iconPx}
              viewBox={knownBrand.viewBox || '0 0 24 24'}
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

      if (knownBrand.badgeText) {
        const len = knownBrand.badgeText.length;
        const badgeFontPx =
          len >= 4
            ? Math.max(6, Math.round(size * 0.27))
            : Math.max(7, Math.round(size * 0.34));
        return (
          <span
            className="relative flex h-full w-full items-center justify-center font-extrabold tracking-tighter leading-none"
            style={{
              backgroundColor: knownBrand.bgColor,
              color: knownBrand.fgColor,
              fontSize: `${badgeFontPx}px`,
            }}
          >
            {knownBrand.badgeAccentColor && (
              <span
                className="absolute inset-x-0 top-0 h-[2.5px]"
                style={{ backgroundColor: knownBrand.badgeAccentColor }}
              />
            )}
            <span className="relative z-10">{knownBrand.badgeText}</span>
            {knownBrand.badgeAccentColor && (
              <span
                className="absolute inset-x-0 bottom-0 h-[2px]"
                style={{ backgroundColor: knownBrand.fgColor }}
              />
            )}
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
            fill={knownBrand.fgColor}
            aria-hidden="true"
          >
            <path d={knownBrand.svgPath || ''} />
          </svg>
        </span>
      );
    }

    // 5. Automated Clearbit -> Google S2 Favicon cascade for corporate domains
    if (!isPersonal && autoStage === 'clearbit') {
      return (
        <img
          src={`https://logo.clearbit.com/${encodeURIComponent(domain)}?size=128`}
          alt={`${senderName} logo`}
          referrerPolicy="no-referrer"
          onError={() => setAutoStage('favicon')}
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth === 0) {
              setAutoStage('favicon');
            }
          }}
          className="h-full w-full object-contain bg-white p-[2px]"
        />
      );
    }

    if (!isPersonal && autoStage === 'favicon') {
      return (
        <img
          src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(
            domain
          )}&sz=128`}
          alt={`${senderName} logo`}
          referrerPolicy="no-referrer"
          onError={() => setAutoStage('monogram')}
          onLoad={(e) => {
            const img = e.currentTarget;
            if (img.naturalWidth <= 16 && img.naturalHeight <= 16) {
              setAutoStage('monogram');
            }
          }}
          className="h-full w-full object-contain bg-white p-[2px]"
        />
      );
    }

    // 6. Deterministic monogram fallback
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
