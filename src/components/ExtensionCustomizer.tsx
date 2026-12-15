import { useState, useEffect, useRef, FormEvent } from 'react';
import {
  Plus,
  Trash2,
  RotateCcw,
  Pencil,
  Send,
  Search,
  Loader2,
  X,
  Check,
  Tag,
} from 'lucide-react';
import {
  CustomDomainRule,
  CustomRuleIconKey,
  CustomRuleLogoMode,
  EmailSourceType,
  ExtensionConfig,
  GmailLabelRule,
  LogoShape,
  LogoSize,
} from '../types/extension';
import {
  CUSTOM_RULE_ICONS,
  DEFAULT_CUSTOM_RULES,
  SOURCE_CATEGORY_META,
  classifyEmailSource,
  hexToRgba,
} from '../data/brands';
import {
  BrandLogoCandidate,
  fetchBrandLogosForDomain,
  normalizeDomainInput,
} from '../utils/logoFetcher';
import { SenderLogo } from './SenderLogo';

interface ExtensionCustomizerProps {
  config: ExtensionConfig;
  onUpdateConfig: (partial: Partial<ExtensionConfig>) => void;
  onResetConfig: () => void;
  onTestDomainRule?: (
    senderName: string,
    senderEmail: string,
    sourceType?: EmailSourceType
  ) => void;
}

const PRESET_COLORS = [
  '#2563EB',
  '#0D9488',
  '#4F46E5',
  '#D97706',
  '#DC2626',
  '#111827',
];

const SOURCE_ORDER: EmailSourceType[] = [
  'exams',
  'transactional',
  'social',
  'promotional',
  'personal',
];

const ICON_KEYS = Object.keys(CUSTOM_RULE_ICONS) as CustomRuleIconKey[];

export function ExtensionCustomizer({
  config,
  onUpdateConfig,
  onResetConfig,
  onTestDomainRule,
}: ExtensionCustomizerProps) {
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [ruleDomain, setRuleDomain] = useState('');
  const [ruleLabel, setRuleLabel] = useState('');
  const [ruleColor, setRuleColor] = useState('#2563EB');
  const [ruleLogoMode, setRuleLogoMode] = useState<CustomRuleLogoMode>('monogram');
  const [ruleIconKey, setRuleIconKey] = useState<CustomRuleIconKey>('building');
  const [ruleImageUrl, setRuleImageUrl] = useState('');
  const [ruleSourceType, setRuleSourceType] = useState<EmailSourceType | 'auto'>(
    'auto'
  );
  const [domainError, setDomainError] = useState('');

  const [newLabelName, setNewLabelName] = useState('');
  const [newLabelTarget, setNewLabelTarget] = useState<EmailSourceType>('exams');
  const [newLabelColor, setNewLabelColor] = useState('#B91C1C');

  const [isFetchingLogos, setIsFetchingLogos] = useState(false);
  const [fetchedDomain, setFetchedDomain] = useState('');
  const [logoCandidates, setLogoCandidates] = useState<BrandLogoCandidate[]>([]);
  const fetchSeqRef = useRef(0);

  const cleanedDraftDomain = normalizeDomainInput(ruleDomain);

  // Automatically probe Clearbit & domain favicons as user types a valid domain
  useEffect(() => {
    if (!cleanedDraftDomain || !cleanedDraftDomain.includes('.')) {
      setLogoCandidates([]);
      setFetchedDomain('');
      setIsFetchingLogos(false);
      return;
    }

    const parts = cleanedDraftDomain.split('.');
    const tld = parts[parts.length - 1];
    if (!tld || tld.length < 2) return;

    const seq = ++fetchSeqRef.current;
    setIsFetchingLogos(true);

    const timer = window.setTimeout(async () => {
      const result = await fetchBrandLogosForDomain(cleanedDraftDomain);
      if (fetchSeqRef.current !== seq) return;
      setIsFetchingLogos(false);
      setFetchedDomain(result.domain);
      setLogoCandidates(result.candidates);

      if (
        result.bestCandidate &&
        ruleLogoMode === 'url' &&
        !ruleImageUrl.trim()
      ) {
        setRuleImageUrl(result.bestCandidate.url);
      }
    }, 450);

    return () => window.clearTimeout(timer);
  }, [cleanedDraftDomain]);

  const handleManualFetchLogos = async () => {
    const cleaned = normalizeDomainInput(ruleDomain);
    if (!cleaned || !cleaned.includes('.')) {
      setDomainError('Enter a valid domain first (for example, stripe.com).');
      return;
    }

    setDomainError('');
    const seq = ++fetchSeqRef.current;
    setIsFetchingLogos(true);

    const result = await fetchBrandLogosForDomain(cleaned);
    if (fetchSeqRef.current !== seq) return;

    setIsFetchingLogos(false);
    setFetchedDomain(result.domain);
    setLogoCandidates(result.candidates);

    if (result.bestCandidate) {
      setRuleLogoMode('url');
      setRuleImageUrl(result.bestCandidate.url);
    }
  };

  const draftRulePreview: CustomDomainRule = {
    id: editingRuleId || 'draft-preview',
    domain: cleanedDraftDomain || 'acme.io',
    label:
      ruleLabel.trim() ||
      (cleanedDraftDomain ? cleanedDraftDomain.split('.')[0] : 'Acme'),
    color: ruleColor,
    logoMode: ruleLogoMode,
    iconKey: ruleLogoMode === 'icon' ? ruleIconKey : undefined,
    customImageUrl:
      ruleLogoMode === 'url' ? ruleImageUrl.trim() || undefined : undefined,
    sourceType: ruleSourceType === 'auto' ? undefined : ruleSourceType,
  };

  const draftResolvedSource: EmailSourceType =
    ruleSourceType === 'auto'
      ? classifyEmailSource(
          `hello@${cleanedDraftDomain || 'acme.io'}`,
          '',
          []
        )
      : ruleSourceType;

  const resetRuleForm = () => {
    setEditingRuleId(null);
    setRuleDomain('');
    setRuleLabel('');
    setRuleColor('#2563EB');
    setRuleLogoMode('monogram');
    setRuleIconKey('building');
    setRuleImageUrl('');
    setRuleSourceType('auto');
    setDomainError('');
    setLogoCandidates([]);
    setFetchedDomain('');
  };

  const handleSaveRule = (e: FormEvent) => {
    e.preventDefault();
    const cleaned = normalizeDomainInput(ruleDomain);

    if (!cleaned || !cleaned.includes('.')) {
      setDomainError('Enter a valid sender domain (for example, acme.io).');
      return;
    }

    if (ruleLogoMode === 'url' && !ruleImageUrl.trim()) {
      setDomainError('Select a fetched logo, paste an image URL, or switch modes.');
      return;
    }

    setDomainError('');

    const nextRule: CustomDomainRule = {
      id: editingRuleId || `rule-${Date.now()}`,
      domain: cleaned,
      label: ruleLabel.trim() || cleaned.split('.')[0],
      color: ruleColor,
      logoMode: ruleLogoMode,
      iconKey: ruleLogoMode === 'icon' ? ruleIconKey : undefined,
      customImageUrl:
        ruleLogoMode === 'url' ? ruleImageUrl.trim() || undefined : undefined,
      sourceType: ruleSourceType === 'auto' ? undefined : ruleSourceType,
    };

    const remaining = config.customRules.filter(
      (r) => r.id !== editingRuleId && r.domain.toLowerCase() !== cleaned
    );

    onUpdateConfig({
      customRules: [nextRule, ...remaining],
    });

    resetRuleForm();
  };

  const handleEditRule = (rule: CustomDomainRule) => {
    setEditingRuleId(rule.id);
    setRuleDomain(rule.domain);
    setRuleLabel(rule.label);
    setRuleColor(rule.color || '#2563EB');
    setRuleLogoMode(
      rule.logoMode || (rule.customImageUrl ? 'url' : rule.iconKey ? 'icon' : 'monogram')
    );
    setRuleIconKey(rule.iconKey || 'building');
    setRuleImageUrl(rule.customImageUrl || '');
    setRuleSourceType(rule.sourceType || 'auto');
    setDomainError('');
  };

  const handleRemoveRule = (id: string) => {
    if (editingRuleId === id) {
      resetRuleForm();
    }
    onUpdateConfig({
      customRules: config.customRules.filter((r) => r.id !== id),
    });
  };

  const handleCategoryColorChange = (source: EmailSourceType, color: string) => {
    onUpdateConfig({
      categoryColors: {
        ...config.categoryColors,
        [source]: color,
      },
    });
  };

  const handleAddLabelRule = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newLabelName.trim();
    if (!trimmed) return;
    const nextRule: GmailLabelRule = {
      id: `lbl-${Date.now()}`,
      labelName: trimmed,
      description: `Matches Gmail label "${trimmed}"`,
      color: newLabelColor,
      targetSource: newLabelTarget,
    };
    const filtered = config.labelRules.filter(
      (r) => r.labelName.trim().toLowerCase() !== trimmed.toLowerCase()
    );
    onUpdateConfig({ labelRules: [...filtered, nextRule] });
    setNewLabelName('');
  };

  const handleUpdateLabelColor = (id: string, color: string) => {
    onUpdateConfig({
      labelRules: config.labelRules.map((lr) =>
        lr.id === id ? { ...lr, color } : lr
      ),
    });
  };

  const handleRemoveLabelRule = (id: string) => {
    onUpdateConfig({
      labelRules: config.labelRules.filter((lr) => lr.id !== id),
    });
  };

  const hasMissingPresets = DEFAULT_CUSTOM_RULES.some(
    (preset) =>
      !config.customRules.some(
        (r) => r.domain.trim().toLowerCase() === preset.domain.toLowerCase()
      )
  );

  const handleRestorePresets = () => {
    const existingDomains = new Set(
      config.customRules.map((r) => r.domain.trim().toLowerCase())
    );
    const missing = DEFAULT_CUSTOM_RULES.filter(
      (preset) => !existingDomains.has(preset.domain.toLowerCase())
    );
    onUpdateConfig({
      customRules: [...config.customRules, ...missing],
    });
  };

  const loadedCandidates = logoCandidates.filter((c) => c.status === 'loaded');

  return (
    <aside className="flex flex-col rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-4">
        <div>
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Extension Appearance
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Changes update both preview and exported code
          </p>
        </div>
        <button
          type="button"
          onClick={onResetConfig}
          className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          title="Reset to defaults"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* Shape & Size */}
      <div className="flex flex-col gap-4 px-5 py-4">
        <div>
          <label className="block text-xs font-medium text-slate-700 mb-2">
            Logo container shape
          </label>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
            {(
              [
                { value: 'circle', label: 'Circle' },
                { value: 'rounded', label: 'Rounded' },
                { value: 'square', label: 'Square' },
              ] as { value: LogoShape; label: string }[]
            ).map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => onUpdateConfig({ shape: opt.value })}
                className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  config.shape === opt.value
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-2">
            Logo size in inbox row
          </label>
          <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-1">
            {([20, 24, 28] as LogoSize[]).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => onUpdateConfig({ size: sz })}
                className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium tabular-nums transition-colors ${
                  config.size === sz
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {sz}px
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-2">
            Personal email addresses (@gmail, @outlook)
          </label>
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => onUpdateConfig({ personalEmailMode: 'monogram' })}
              className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                config.personalEmailMode === 'monogram'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Show Monogram
            </button>
            <button
              type="button"
              onClick={() => onUpdateConfig({ personalEmailMode: 'hide' })}
              className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                config.personalEmailMode === 'hide'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Hide Logo
            </button>
          </div>
        </div>
      </div>

      {/* Source Categorization & Color Themes */}
      <div className="flex flex-col gap-3 px-5 py-4">
        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <div>
            <span className="block text-xs font-semibold text-slate-900">
              Source category color themes
            </span>
            <span className="block text-[11px] text-slate-500 mt-0.5">
              Color-code logo rings and message cards by sender source
            </span>
          </div>
          <input
            type="checkbox"
            checked={config.categoryTheming}
            onChange={(e) =>
              onUpdateConfig({ categoryTheming: e.target.checked })
            }
            className="h-4 w-4 rounded border-slate-300 accent-blue-600 cursor-pointer shrink-0"
          />
        </label>

        {config.categoryTheming && (
          <div className="flex flex-col gap-2.5 pt-1">
            {SOURCE_ORDER.map((source) => {
              const meta = SOURCE_CATEGORY_META[source];
              const activeColor = config.categoryColors[source];
              return (
                <div
                  key={source}
                  className="flex items-center justify-between gap-3"
                >
                  <span className="text-xs font-medium text-slate-700 truncate">
                    {meta.label}
                  </span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {meta.colorChoices.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() => handleCategoryColorChange(source, hex)}
                        aria-label={`Set ${meta.label} theme color to ${hex}`}
                        className={`h-4 w-4 rounded-full transition-transform ${
                          activeColor === hex
                            ? 'scale-115 ring-2 ring-slate-900 ring-offset-1'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Gmail Label Rules */}
      <div className="flex flex-col gap-3 px-5 py-4">
        <div>
          <h3 className="text-xs font-semibold text-slate-900">
            Gmail label rules
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
            Reads already-placed Gmail label chips, open mail headers, and <code className="font-mono text-[10px] text-slate-700">#label/...</code> folders automatically. Keep names matching your Gmail sidebar labels.
          </p>
        </div>

        <div className="flex flex-col divide-y divide-slate-100 rounded-lg border border-slate-200/80 bg-slate-50/50">
          {config.labelRules.map((lr) => (
            <div
              key={lr.id}
              className="flex items-center justify-between gap-2 px-3 py-2 text-xs"
            >
              <div className="flex items-center gap-2 min-w-0">
                <Tag
                  className="h-3.5 w-3.5 shrink-0"
                  style={{ color: lr.color }}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-semibold text-slate-900 truncate">
                      {lr.labelName}
                    </span>
                    <span className="text-slate-300" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-[11px] text-slate-500 truncate">
                      {SOURCE_CATEGORY_META[lr.targetSource].label}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <input
                  type="color"
                  value={lr.color}
                  onChange={(e) => handleUpdateLabelColor(lr.id, e.target.value)}
                  aria-label={`Theme color for ${lr.labelName}`}
                  className="h-5 w-5 cursor-pointer rounded border border-slate-300 bg-white p-0"
                />
                <button
                  type="button"
                  onClick={() => handleRemoveLabelRule(lr.id)}
                  title={`Remove ${lr.labelName} rule`}
                  className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                  aria-label={`Remove ${lr.labelName}`}
                >
                  <Trash2 className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleAddLabelRule} className="grid grid-cols-12 gap-1.5">
          <input
            type="text"
            placeholder="Gmail label name"
            value={newLabelName}
            onChange={(e) => setNewLabelName(e.target.value)}
            className="col-span-5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
          <select
            value={newLabelTarget}
            onChange={(e) => setNewLabelTarget(e.target.value as EmailSourceType)}
            aria-label="Label target source"
            className="col-span-4 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-[11px] font-medium text-slate-700 focus:border-blue-600 focus:bg-white focus:outline-none"
          >
            <option value="exams">Exams & Govt</option>
            <option value="transactional">Transactional</option>
            <option value="social">Social & Learning</option>
            <option value="promotional">Promotional</option>
            <option value="personal">Personal</option>
          </select>
          <input
            type="color"
            value={newLabelColor}
            onChange={(e) => setNewLabelColor(e.target.value)}
            aria-label="New label color"
            className="col-span-1 h-full w-full cursor-pointer rounded border border-slate-200 bg-white p-0.5"
          />
          <button
            type="submit"
            className="col-span-2 inline-flex items-center justify-center rounded-lg bg-slate-900 px-2 py-1.5 text-[11px] font-medium text-white hover:bg-slate-800 transition-colors"
          >
            Add
          </button>
        </form>
      </div>

      {/* Behavior Toggles */}
      <div className="flex flex-col gap-3 px-5 py-4">
        <span className="text-xs font-medium text-slate-700">
          Visual details
        </span>

        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <span className="text-xs text-slate-700">
            Show verified brand indicator
          </span>
          <input
            type="checkbox"
            checked={config.showVerifiedBadge}
            onChange={(e) =>
              onUpdateConfig({ showVerifiedBadge: e.target.checked })
            }
            className="h-4 w-4 rounded border-slate-300 accent-blue-600 cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <span className="text-xs text-slate-700">
            Subtle hairline border
          </span>
          <input
            type="checkbox"
            checked={config.showSubtleBorder}
            onChange={(e) =>
              onUpdateConfig({ showSubtleBorder: e.target.checked })
            }
            className="h-4 w-4 rounded border-slate-300 accent-blue-600 cursor-pointer"
          />
        </label>

        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <span className="text-xs text-slate-700">
            Subtle zoom on row hover
          </span>
          <input
            type="checkbox"
            checked={config.hoverZoom}
            onChange={(e) => onUpdateConfig({ hoverZoom: e.target.checked })}
            className="h-4 w-4 rounded border-slate-300 accent-blue-600 cursor-pointer"
          />
        </label>
      </div>

      {/* Custom Rule Builder */}
      <div className="flex flex-col gap-3.5 px-5 py-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-xs font-semibold text-slate-900">
              Custom rule builder
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Fetch official Clearbit & favicon icons or set custom category themes.
            </p>
          </div>
          {editingRuleId && (
            <button
              type="button"
              onClick={resetRuleForm}
              className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-3 w-3" />
              Cancel
            </button>
          )}
        </div>

        <form onSubmit={handleSaveRule} className="flex flex-col gap-3">
          {/* Domain & Brand Label */}
          <div className="grid grid-cols-12 gap-2">
            <div className="col-span-7">
              <label
                htmlFor="rule-domain-input"
                className="block text-[11px] font-medium text-slate-600 mb-1"
              >
                Sender domain
              </label>
              <div className="flex items-center gap-1">
                <input
                  id="rule-domain-input"
                  type="text"
                  list="rule-domain-suggestions"
                  placeholder="stripe.com"
                  value={ruleDomain}
                  onChange={(e) => {
                    setRuleDomain(e.target.value);
                    if (domainError) setDomainError('');
                  }}
                  className="w-full min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleManualFetchLogos}
                  disabled={isFetchingLogos}
                  title="Fetch official Clearbit and domain favicons"
                  className="inline-flex h-[30px] shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white px-2 text-slate-600 hover:bg-slate-50 hover:text-blue-600 disabled:opacity-50 transition-colors"
                  aria-label="Fetch official brand logos"
                >
                  {isFetchingLogos ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
                  ) : (
                    <Search className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
              <datalist id="rule-domain-suggestions">
                <option value="ibps.in" />
                <option value="sbi.co.in" />
                <option value="ssc.gov.in" />
                <option value="isro.gov.in" />
                <option value="barc.gov.in" />
                <option value="nptel.ac.in" />
                <option value="federalbank.co.in" />
                <option value="bankofbaroda.in" />
                <option value="sebi.gov.in" />
                <option value="aai.aero" />
                <option value="coalindia.in" />
                <option value="iocl.com" />
                <option value="stripe.com" />
                <option value="github.com" />
                <option value="vercel.com" />
              </datalist>
            </div>

            <div className="col-span-5">
              <label
                htmlFor="rule-label-input"
                className="block text-[11px] font-medium text-slate-600 mb-1"
              >
                Display label
              </label>
              <input
                id="rule-label-input"
                type="text"
                placeholder="Stripe"
                value={ruleLabel}
                onChange={(e) => setRuleLabel(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Automated Official Logo Lookup Results */}
          {(isFetchingLogos || fetchedDomain) && (
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-medium text-slate-700">
                  {isFetchingLogos
                    ? `Probing Clearbit & favicons for ${cleanedDraftDomain}...`
                    : loadedCandidates.length > 0
                    ? `Official icons found for ${fetchedDomain}`
                    : `No public icon resolved for ${fetchedDomain}`}
                </span>
                {!isFetchingLogos && loadedCandidates.length > 0 && (
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {loadedCandidates.length} sources
                  </span>
                )}
              </div>

              {isFetchingLogos ? (
                <div className="grid grid-cols-3 gap-2">
                  {[0, 1, 2].map((i) => (
                    <div
                      key={i}
                      className="h-12 rounded-md border border-slate-200/80 bg-white animate-pulse"
                    />
                  ))}
                </div>
              ) : loadedCandidates.length > 0 ? (
                <div className="grid grid-cols-3 gap-1.5">
                  {loadedCandidates.map((cand) => {
                    const isSelected =
                      ruleLogoMode === 'url' && ruleImageUrl === cand.url;
                    return (
                      <button
                        key={cand.id}
                        type="button"
                        onClick={() => {
                          setRuleLogoMode('url');
                          setRuleImageUrl(cand.url);
                          setDomainError('');
                        }}
                        className={`relative flex flex-col items-center gap-1 rounded-md border bg-white px-2 py-2 text-center transition-colors ${
                          isSelected
                            ? 'border-blue-600 ring-1 ring-blue-600'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {isSelected && (
                          <span className="absolute top-1 right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-blue-600 text-white">
                            <Check className="h-2.5 w-2.5 stroke-[3]" />
                          </span>
                        )}
                        <img
                          src={cand.url}
                          alt={`${fetchedDomain} ${cand.providerName}`}
                          referrerPolicy="no-referrer"
                          className="h-6 w-6 rounded object-contain bg-white"
                        />
                        <span className="text-[10px] font-medium text-slate-700 truncate w-full">
                          {cand.providerName.replace(' Logo', '').replace(' Icon', '')}
                        </span>
                        <span className="font-mono text-[9px] text-slate-400 tabular-nums">
                          {cand.width}×{cand.height}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-[11px] text-slate-500">
                  Use a Monogram, Icon Glyph, or paste a direct image URL below.
                </p>
              )}
            </div>
          )}

          {/* Logo Assignment Mode */}
          <div>
            <span className="block text-[11px] font-medium text-slate-600 mb-1.5">
              Logo assignment
            </span>
            <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { value: 'preset', label: 'Preset' },
                  { value: 'monogram', label: 'Monogram' },
                  { value: 'icon', label: 'Icon' },
                  { value: 'url', label: 'URL' },
                ] as { value: CustomRuleLogoMode; label: string }[]
              ).map((mode) => (
                <button
                  key={mode.value}
                  type="button"
                  onClick={() => {
                    setRuleLogoMode(mode.value);
                    setDomainError('');
                    if (
                      mode.value === 'url' &&
                      !ruleImageUrl.trim() &&
                      loadedCandidates[0]
                    ) {
                      setRuleImageUrl(loadedCandidates[0].url);
                    }
                  }}
                  className={`whitespace-nowrap rounded-md px-1.5 py-1 text-[11px] font-medium transition-colors ${
                    ruleLogoMode === mode.value
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {mode.label}
                </button>
              ))}
            </div>
          </div>

          {/* Mode-specific Logo Controls */}
          {ruleLogoMode === 'icon' && (
            <div className="grid grid-cols-4 gap-1.5">
              {ICON_KEYS.map((key) => {
                const def = CUSTOM_RULE_ICONS[key];
                const selected = ruleIconKey === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setRuleIconKey(key)}
                    title={def.label}
                    className={`flex flex-col items-center gap-1 rounded-lg border py-1.5 text-[10px] font-medium transition-colors ${
                      selected
                        ? 'border-blue-600 bg-blue-50/70 text-blue-700'
                        : 'border-slate-200 bg-slate-50/50 text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      {def.paths.map((d, idx) => (
                        <path key={idx} d={d} />
                      ))}
                    </svg>
                    <span>{def.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {ruleLogoMode === 'url' && (
            <div className="flex items-center gap-1.5">
              <input
                type="url"
                placeholder="https://logo.clearbit.com/stripe.com"
                value={ruleImageUrl}
                onChange={(e) => setRuleImageUrl(e.target.value)}
                className="flex-1 min-w-0 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>
          )}

          {ruleLogoMode !== 'url' && (
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-medium text-slate-600">
                Badge fill color
              </span>
              <div className="flex items-center gap-1.5">
                {PRESET_COLORS.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setRuleColor(hex)}
                    aria-label={`Select color ${hex}`}
                    className={`h-4 w-4 rounded-full transition-transform ${
                      ruleColor === hex
                        ? 'scale-115 ring-2 ring-slate-900 ring-offset-1'
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
                <label
                  className="relative ml-1 flex h-5 w-5 cursor-pointer items-center justify-center overflow-hidden rounded border border-slate-300"
                  title="Custom hex color"
                >
                  <input
                    type="color"
                    value={ruleColor}
                    onChange={(e) => setRuleColor(e.target.value)}
                    aria-label="Custom badge color"
                    className="h-7 w-7 cursor-pointer border-0 p-0"
                  />
                </label>
              </div>
            </div>
          )}

          {/* Category Theme Assignment */}
          <div>
            <label
              htmlFor="rule-category-select"
              className="block text-[11px] font-medium text-slate-600 mb-1"
            >
              Category theme
            </label>
            <select
              id="rule-category-select"
              value={ruleSourceType}
              onChange={(e) =>
                setRuleSourceType(e.target.value as EmailSourceType | 'auto')
              }
              className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none"
            >
              <option value="auto">Auto-detect from sender & subject</option>
              <option value="exams">Exams & Govt</option>
              <option value="transactional">Transactional</option>
              <option value="social">Social & Learning</option>
              <option value="promotional">Promotional</option>
              <option value="personal">Personal</option>
            </select>
          </div>

          {/* Live Rule Preview Strip */}
          <div
            className="flex items-center justify-between gap-2.5 rounded-lg border px-3 py-2"
            style={{
              borderColor: config.categoryTheming
                ? hexToRgba(config.categoryColors[draftResolvedSource], 0.3)
                : '#E2E8F0',
              backgroundColor: config.categoryTheming
                ? hexToRgba(config.categoryColors[draftResolvedSource], 0.06)
                : '#F8FAFC',
            }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <SenderLogo
                senderName={draftRulePreview.label}
                senderEmail={`hello@${draftRulePreview.domain}`}
                config={{ ...config, enabled: true, showExtensionLogos: true }}
                sourceType={draftResolvedSource}
                ruleOverride={draftRulePreview}
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="font-semibold text-slate-900 truncate">
                    {draftRulePreview.label}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span
                    className="font-medium shrink-0"
                    style={{
                      color: config.categoryTheming
                        ? config.categoryColors[draftResolvedSource]
                        : '#475569',
                    }}
                  >
                    {SOURCE_CATEGORY_META[draftResolvedSource].label}
                  </span>
                </div>
                <div className="font-mono text-[11px] text-slate-500 truncate">
                  {draftRulePreview.domain}
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors"
            >
              <Plus className="h-3 w-3" />
              {editingRuleId ? 'Update' : 'Save Rule'}
            </button>
          </div>

          {domainError && (
            <p className="text-[11px] font-medium text-red-600">
              {domainError}
            </p>
          )}
        </form>

        {/* Active Preset & Custom Rules List */}
        <div className="mt-1 border-t border-slate-100 pt-3">
          <div className="flex items-center justify-between gap-2 pb-2">
            <span className="text-[11px] font-semibold text-slate-700 tabular-nums">
              Active rules ({config.customRules.length})
            </span>
            {hasMissingPresets && (
              <button
                type="button"
                onClick={handleRestorePresets}
                className="text-[11px] font-medium text-blue-600 hover:text-blue-700 transition-colors"
              >
                + Restore Indian presets
              </button>
            )}
          </div>

          {config.customRules.length > 0 && (
            <div className="max-h-[320px] overflow-y-auto divide-y divide-slate-100 pr-1">
              {config.customRules.map((rule) => {
                const cat =
                  rule.sourceType ??
                  classifyEmailSource(`hello@${rule.domain}`, '', []);
                const catColor = config.categoryColors[cat];

              return (
                <div
                  key={rule.id}
                  className="flex items-center justify-between gap-2 py-2.5 text-xs"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <SenderLogo
                      senderName={rule.label}
                      senderEmail={`hello@${rule.domain}`}
                      config={{
                        ...config,
                        enabled: true,
                        showExtensionLogos: true,
                      }}
                      sizeOverride={22}
                      ruleOverride={rule}
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-medium text-slate-900 truncate">
                          {rule.domain}
                        </span>
                        <span className="text-slate-300" aria-hidden="true">
                          ·
                        </span>
                        <span
                          className="text-[11px] font-medium shrink-0"
                          style={{
                            color: config.categoryTheming
                              ? catColor
                              : '#64748B',
                          }}
                        >
                          {rule.sourceType
                            ? SOURCE_CATEGORY_META[rule.sourceType].label
                            : 'Auto'}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-500 truncate">
                        {rule.label}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 shrink-0">
                    {onTestDomainRule && (
                      <button
                        type="button"
                        onClick={() =>
                          onTestDomainRule(
                            rule.label,
                            `hello@${rule.domain}`,
                            rule.sourceType
                          )
                        }
                        title={`Send test email from ${rule.domain} to inbox`}
                        className="rounded p-1.5 text-slate-400 hover:bg-blue-50 hover:text-blue-600 transition-colors"
                        aria-label={`Test ${rule.domain} in inbox`}
                      >
                        <Send className="h-3.5 w-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleEditRule(rule)}
                      title={`Edit ${rule.domain}`}
                      className="rounded p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-900 transition-colors"
                      aria-label={`Edit ${rule.domain}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveRule(rule.id)}
                      title={`Remove ${rule.domain}`}
                      className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                      aria-label={`Remove ${rule.domain}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
