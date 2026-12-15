import { useState, useEffect, useRef, FormEvent, ChangeEvent } from 'react';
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
  Upload,
  Download,
  FileJson,
  FlaskConical,
  AlertTriangle,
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
  ALL_CATEGORIES,
  CUSTOM_RULE_ICONS,
  DEFAULT_CUSTOM_RULES,
  SOURCE_CATEGORY_META,
  classifyEmailSource,
  hexToRgba,
  inspectEmailResolution,
  isValidSafeLogoUrl,
} from '../data/brands';
import {
  BrandLogoCandidate,
  fetchBrandLogosForDomain,
  normalizeDomainInput,
  readUploadedLogoFile,
} from '../utils/logoFetcher';
import {
  BackupImportMode,
  downloadRulesBackupFile,
  getExportableCustomRules,
  mergeBackupIntoConfig,
  parseAndValidateRulesBackup,
} from '../utils/ruleBackup';
import { SenderLogo } from './SenderLogo';

interface ExtensionCustomizerProps {
  config: ExtensionConfig;
  onUpdateConfig: (partial: Partial<ExtensionConfig>) => void;
  onResetConfig: () => void;
  onTestDomainRule?: (
    senderName: string,
    senderEmail: string,
    sourceType?: EmailSourceType,
    labels?: string[]
  ) => void;
}

const PRESET_COLORS = [
  '#2563EB',
  '#0D9488',
  '#7C3AED',
  '#D97706',
  '#B91C1C',
  '#111827',
];

const ICON_KEYS = Object.keys(CUSTOM_RULE_ICONS) as CustomRuleIconKey[];

export function ExtensionCustomizer({
  config,
  onUpdateConfig,
  onResetConfig,
  onTestDomainRule,
}: ExtensionCustomizerProps) {
  const [editingRuleId, setEditingRuleId] = useState<string | null>(null);
  const [ruleSenderEmail, setRuleSenderEmail] = useState('');
  const [ruleDomain, setRuleDomain] = useState('');
  const [ruleLabel, setRuleLabel] = useState('');
  const [ruleMonogramText, setRuleMonogramText] = useState('');
  const [ruleColor, setRuleColor] = useState('#2563EB');
  const [ruleLogoMode, setRuleLogoMode] =
    useState<CustomRuleLogoMode>('monogram');
  const [ruleIconKey, setRuleIconKey] = useState<CustomRuleIconKey>('building');
  const [ruleImageUrl, setRuleImageUrl] = useState('');
  const [ruleUploadedDataUrl, setRuleUploadedDataUrl] = useState('');
  const [ruleSourceType, setRuleSourceType] = useState<EmailSourceType | 'auto'>(
    'auto'
  );
  const [ruleGmailLabel, setRuleGmailLabel] = useState('');
  const [rulePriority, setRulePriority] = useState(50);
  const [ruleEnabled, setRuleEnabled] = useState(true);
  const [domainError, setDomainError] = useState('');

  // Label editor state
  const [newLabelName, setNewLabelName] = useState('');
  const [newLabelDesc, setNewLabelDesc] = useState('');
  const [newLabelTarget, setNewLabelTarget] =
    useState<EmailSourceType>('exams');
  const [newLabelColor, setNewLabelColor] = useState('#B91C1C');

  // Cached logo probing
  const [isFetchingLogos, setIsFetchingLogos] = useState(false);
  const [fetchedDomain, setFetchedDomain] = useState('');
  const [logoCandidates, setLogoCandidates] = useState<BrandLogoCandidate[]>(
    []
  );
  const fetchSeqRef = useRef(0);

  // Rule Tester state
  const [showRuleTester, setShowRuleTester] = useState(false);
  const [testEmail, setTestEmail] = useState('crpd@sbi.co.in');
  const [testSubject, setTestSubject] = useState(
    'SBI PO Preliminary Examination Call Letter'
  );
  const [testLabelInput, setTestLabelInput] = useState('Exam Registrations');
  const [testHasGmailLogo, setTestHasGmailLogo] = useState(false);

  // JSON Backup & Restore state
  const [backupImportMode, setBackupImportMode] =
    useState<BackupImportMode>('merge');
  const [includePresetsInBackup, setIncludePresetsInBackup] = useState(false);
  const [backupFeedback, setBackupFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);
  const backupFileInputRef = useRef<HTMLInputElement | null>(null);

  const cleanedDraftDomain = normalizeDomainInput(
    ruleDomain || (ruleSenderEmail.includes('@') ? ruleSenderEmail : '')
  );

  // Automatically probe cached favicon providers when drafting a valid domain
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
    const cleaned = cleanedDraftDomain;
    if (!cleaned || !cleaned.includes('.')) {
      setDomainError(
        'Enter a valid domain or sender email first (for example, stripe.com).'
      );
      return;
    }

    setDomainError('');
    const seq = ++fetchSeqRef.current;
    setIsFetchingLogos(true);

    const result = await fetchBrandLogosForDomain(cleaned, true);
    if (fetchSeqRef.current !== seq) return;

    setIsFetchingLogos(false);
    setFetchedDomain(result.domain);
    setLogoCandidates(result.candidates);

    if (result.bestCandidate) {
      setRuleLogoMode('url');
      setRuleImageUrl(result.bestCandidate.url);
    }
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const res = await readUploadedLogoFile(file);
    if (res.error) {
      setDomainError(res.error);
      return;
    }
    if (res.dataUrl) {
      setDomainError('');
      setRuleUploadedDataUrl(res.dataUrl);
      setRuleLogoMode('upload');
    }
  };

  const draftRulePreview: CustomDomainRule = {
    id: editingRuleId || 'draft-preview',
    senderEmail: ruleSenderEmail.trim().toLowerCase() || undefined,
    domain: cleanedDraftDomain || 'acme.io',
    label:
      ruleLabel.trim() ||
      (cleanedDraftDomain ? cleanedDraftDomain.split('.')[0] : 'Acme'),
    monogramText: ruleMonogramText.trim().toUpperCase() || undefined,
    color: ruleColor,
    logoMode: ruleLogoMode,
    iconKey: ruleLogoMode === 'icon' ? ruleIconKey : undefined,
    customImageUrl:
      ruleLogoMode === 'url' ? ruleImageUrl.trim() || undefined : undefined,
    uploadedLogoDataUrl:
      ruleLogoMode === 'upload' ? ruleUploadedDataUrl || undefined : undefined,
    sourceType: ruleSourceType === 'auto' ? undefined : ruleSourceType,
    gmailLabel: ruleGmailLabel.trim() || undefined,
    priority: rulePriority,
    enabled: ruleEnabled,
    isPreset: false,
  };

  const draftResolvedSource: EmailSourceType =
    ruleSourceType === 'auto'
      ? classifyEmailSource(
          ruleSenderEmail.trim() || `hello@${cleanedDraftDomain || 'acme.io'}`,
          '',
          []
        )
      : ruleSourceType;

  const resetRuleForm = () => {
    setEditingRuleId(null);
    setRuleSenderEmail('');
    setRuleDomain('');
    setRuleLabel('');
    setRuleMonogramText('');
    setRuleColor('#2563EB');
    setRuleLogoMode('monogram');
    setRuleIconKey('building');
    setRuleImageUrl('');
    setRuleUploadedDataUrl('');
    setRuleSourceType('auto');
    setRuleGmailLabel('');
    setRulePriority(50);
    setRuleEnabled(true);
    setDomainError('');
    setLogoCandidates([]);
    setFetchedDomain('');
  };

  const handleSaveRule = (e: FormEvent) => {
    e.preventDefault();
    const cleanedEmail = ruleSenderEmail.trim().toLowerCase();
    if (cleanedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail)) {
      setDomainError('Enter a valid exact sender email or leave it blank.');
      return;
    }

    const cleanedDomain = normalizeDomainInput(
      ruleDomain || (cleanedEmail ? cleanedEmail : '')
    );

    if (!cleanedDomain || !cleanedDomain.includes('.')) {
      setDomainError('Enter a valid sender domain (for example, acme.io).');
      return;
    }

    if (ruleLogoMode === 'url' && !isValidSafeLogoUrl(ruleImageUrl)) {
      setDomainError(
        'Enter a valid HTTPS logo URL (or select a fetched icon above).'
      );
      return;
    }

    if (
      ruleLogoMode === 'upload' &&
      !isValidSafeLogoUrl(ruleUploadedDataUrl)
    ) {
      setDomainError('Upload a valid PNG, JPG, WebP, or SVG logo image.');
      return;
    }

    setDomainError('');

    const existingEditing = editingRuleId
      ? config.customRules.find((r) => r.id === editingRuleId)
      : undefined;

    const nextRule: CustomDomainRule = {
      id: editingRuleId || `rule-${Date.now()}`,
      senderEmail: cleanedEmail || undefined,
      domain: cleanedDomain,
      label: ruleLabel.trim() || cleanedDomain.split('.')[0],
      monogramText: ruleMonogramText.trim().toUpperCase() || undefined,
      color: ruleColor,
      logoMode: ruleLogoMode,
      iconKey: ruleLogoMode === 'icon' ? ruleIconKey : undefined,
      customImageUrl:
        ruleLogoMode === 'url' ? ruleImageUrl.trim() || undefined : undefined,
      uploadedLogoDataUrl:
        ruleLogoMode === 'upload'
          ? ruleUploadedDataUrl || undefined
          : undefined,
      sourceType: ruleSourceType === 'auto' ? undefined : ruleSourceType,
      gmailLabel: ruleGmailLabel.trim() || undefined,
      priority: Number.isFinite(rulePriority)
        ? Math.max(1, Math.min(100, rulePriority))
        : 50,
      enabled: ruleEnabled,
      // When user explicitly saves/edits a rule, mark as user-prioritized unless untouched preset
      isPreset:
        existingEditing?.isPreset &&
        ruleLogoMode === 'preset' &&
        (rulePriority ?? 10) <= 10
          ? true
          : false,
    };

    const remaining = config.customRules.filter((r) => {
      if (editingRuleId && r.id === editingRuleId) return false;
      const sameEmail =
        (r.senderEmail || '').toLowerCase() === (nextRule.senderEmail || '');
      const sameDomain = r.domain.toLowerCase() === cleanedDomain;
      return !(sameEmail && sameDomain);
    });

    onUpdateConfig({
      customRules: [nextRule, ...remaining],
    });

    resetRuleForm();
  };

  const handleEditRule = (rule: CustomDomainRule) => {
    setEditingRuleId(rule.id);
    setRuleSenderEmail(rule.senderEmail || '');
    setRuleDomain(rule.domain);
    setRuleLabel(rule.label);
    setRuleMonogramText(rule.monogramText || '');
    setRuleColor(rule.color || '#2563EB');
    setRuleLogoMode(
      rule.logoMode ||
        (rule.uploadedLogoDataUrl
          ? 'upload'
          : rule.customImageUrl
          ? 'url'
          : rule.iconKey
          ? 'icon'
          : 'monogram')
    );
    setRuleIconKey(rule.iconKey || 'building');
    setRuleImageUrl(rule.customImageUrl || '');
    setRuleUploadedDataUrl(rule.uploadedLogoDataUrl || '');
    setRuleSourceType(rule.sourceType || 'auto');
    setRuleGmailLabel(rule.gmailLabel || '');
    setRulePriority(rule.priority ?? (rule.isPreset ? 10 : 50));
    setRuleEnabled(rule.enabled !== false);
    setDomainError('');
  };

  const handleToggleRuleEnabled = (id: string) => {
    onUpdateConfig({
      customRules: config.customRules.map((r) =>
        r.id === id ? { ...r, enabled: r.enabled === false } : r
      ),
    });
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

  const handleToggleCategoryEnabled = (source: EmailSourceType) => {
    const active = config.enabledCategories.includes(source);
    const next = active
      ? config.enabledCategories.filter((c) => c !== source)
      : [...config.enabledCategories, source];
    onUpdateConfig({ enabledCategories: next });
  };

  const handleAddLabelRule = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = newLabelName.trim();
    if (!trimmed) return;
    const nextRule: GmailLabelRule = {
      id: `lbl-${Date.now()}`,
      labelName: trimmed,
      description: newLabelDesc.trim() || `Existing Gmail label "${trimmed}"`,
      color: newLabelColor,
      applyTint: true,
      showBadge: true,
      targetSource: newLabelTarget,
      enabled: true,
    };
    const filtered = config.labelRules.filter(
      (r) => r.labelName.trim().toLowerCase() !== trimmed.toLowerCase()
    );
    onUpdateConfig({ labelRules: [...filtered, nextRule] });
    setNewLabelName('');
    setNewLabelDesc('');
  };

  const handleUpdateLabelRule = (
    id: string,
    patch: Partial<GmailLabelRule>
  ) => {
    onUpdateConfig({
      labelRules: config.labelRules.map((lr) =>
        lr.id === id ? { ...lr, ...patch } : lr
      ),
    });
  };

  const handleRemoveLabelRule = (id: string) => {
    onUpdateConfig({
      labelRules: config.labelRules.filter((lr) => lr.id !== id),
    });
  };

  const hasMissingOrModifiedPresets = DEFAULT_CUSTOM_RULES.some((preset) => {
    const match = config.customRules.find(
      (r) =>
        !r.senderEmail &&
        r.domain.trim().toLowerCase() === preset.domain.toLowerCase()
    );
    if (!match) return true;
    return (
      match.enabled === false ||
      match.logoMode !== 'preset' ||
      match.sourceType !== preset.sourceType
    );
  });

  const handleRestorePresets = () => {
    const presetDomainMap = new Map(
      DEFAULT_CUSTOM_RULES.map((p) => [p.domain.toLowerCase(), p])
    );
    // Keep non-preset custom user rules untouched, restore built-in 17 presets cleanly
    const userOnlyRules = config.customRules.filter((r) => {
      if (r.senderEmail) return true;
      return !presetDomainMap.has(r.domain.trim().toLowerCase());
    });
    onUpdateConfig({
      customRules: [...userOnlyRules, ...DEFAULT_CUSTOM_RULES],
    });
  };

  const exportableRuleCount = getExportableCustomRules(
    config.customRules,
    includePresetsInBackup
  ).length;

  const handleExportBackup = () => {
    try {
      const { filename, ruleCount, labelCount } = downloadRulesBackupFile(
        config,
        { includePresets: includePresetsInBackup, includeCategoryPrefs: true }
      );
      setBackupFeedback({
        type: 'success',
        message: `Exported ${ruleCount} rule${ruleCount === 1 ? '' : 's'} and ${labelCount} label${labelCount === 1 ? '' : 's'} to ${filename}.`,
      });
    } catch {
      setBackupFeedback({
        type: 'error',
        message: 'Could not generate backup JSON file.',
      });
    }
  };

  const handleImportBackupFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    try {
      const text = await file.text();
      const parsed = parseAndValidateRulesBackup(text);
      if (!parsed.ok) {
        setBackupFeedback({ type: 'error', message: parsed.error });
        return;
      }

      const nextConfig = mergeBackupIntoConfig(
        config,
        parsed.data,
        backupImportMode
      );

      onUpdateConfig({
        customRules: nextConfig.customRules,
        labelRules: nextConfig.labelRules,
        categoryColors: nextConfig.categoryColors,
        enabledCategories: nextConfig.enabledCategories,
      });

      setBackupFeedback({
        type: 'success',
        message: `Imported ${parsed.data.customRules.length} rule${
          parsed.data.customRules.length === 1 ? '' : 's'
        } and ${parsed.data.labelRules.length} label${
          parsed.data.labelRules.length === 1 ? '' : 's'
        } (${backupImportMode === 'merge' ? 'merged' : 'replaced user settings'}).`,
      });
    } catch {
      setBackupFeedback({
        type: 'error',
        message: 'Unable to read the selected JSON backup file.',
      });
    }
  };

  const loadedCandidates = logoCandidates.filter((c) => c.status === 'loaded');

  const testLabelsParsed = testLabelInput
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const sampleGmailLogoSvg =
    'data:image/svg+xml;utf8,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"%3E%3Crect width="24" height="24" rx="4" fill="%232563EB"/%3E%3Cpath fill="%23FFFFFF" d="M6 7h12v10H6V7zm1.5 2v6l4.5-3.2L16.5 15V9L12 12.2 7.5 9z"/%3E%3C/svg%3E';

  const testResolution = inspectEmailResolution(
    testEmail || 'noreply@ibps.in',
    testSubject,
    testLabelsParsed,
    config,
    '',
    testHasGmailLogo ? sampleGmailLogoSvg : undefined
  );

  // Duplicate domain & rule conflict detection for the rule currently being drafted
  const draftEmailCleaned = ruleSenderEmail.trim().toLowerCase();
  const otherRules = config.customRules.filter((r) => r.id !== editingRuleId);
  const exactDuplicateRule = cleanedDraftDomain
    ? otherRules.find(
        (r) =>
          (r.senderEmail || '').trim().toLowerCase() === draftEmailCleaned &&
          r.domain.trim().toLowerCase() === cleanedDraftDomain
      )
    : undefined;

  const overlappingDomainRule =
    cleanedDraftDomain && !exactDuplicateRule
      ? otherRules.find(
          (r) =>
            r.domain.trim().toLowerCase() === cleanedDraftDomain ||
            cleanedDraftDomain.endsWith('.' + r.domain.trim().toLowerCase()) ||
            r.domain.trim().toLowerCase().endsWith('.' + cleanedDraftDomain)
        )
      : undefined;

  const draftLogoSourceText =
    ruleLogoMode === 'upload'
      ? 'Priority 2 · Custom Uploaded Logo'
      : ruleLogoMode === 'url'
      ? 'Priority 2 · Custom Image URL'
      : ruleLogoMode === 'icon'
      ? 'Priority 2 · Custom Icon'
      : ruleLogoMode === 'preset'
      ? 'Priority 3 · Built-in Institutional Preset'
      : 'Priority 2 · Custom Monogram';

  return (
    <aside className="flex flex-col rounded-xl border border-slate-200 bg-white divide-y divide-slate-100">
      {/* Header */}
      <div className="flex items-center justify-between gap-2 px-4 sm:px-5 py-3.5 sm:py-4">
        <div className="min-w-0">
          <h2 className="font-display text-sm font-semibold text-slate-900">
            Extension Customizer
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Synced to live preview &amp; Manifest V3 export
          </p>
        </div>
        <button
          type="button"
          onClick={onResetConfig}
          className="inline-flex items-center gap-1 shrink-0 rounded-md px-2 py-1 text-xs font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors"
          title="Reset to defaults"
        >
          <RotateCcw className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* Shape & Size */}
      <div className="flex flex-col gap-4 px-4 sm:px-5 py-4">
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

      {/* 8-Category Themes, Ring/Tint Controls & Category Filtering */}
      <div className="flex flex-col gap-3 px-4 sm:px-5 py-4">
        <label className="flex items-center justify-between gap-3 cursor-pointer">
          <div className="min-w-0">
            <span className="block text-xs font-semibold text-slate-900">
              Category themes (8 groups)
            </span>
            <span className="block text-[11px] text-slate-500 mt-0.5">
              Independent from Gmail labels · 1 category per email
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
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px]">
              <label className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50/70 px-2 py-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showLogoRing}
                  onChange={(e) =>
                    onUpdateConfig({ showLogoRing: e.target.checked })
                  }
                  className="h-3.5 w-3.5 accent-blue-600 shrink-0"
                />
                <span className="text-slate-700 font-medium truncate">
                  Logo ring
                </span>
              </label>
              <label className="flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50/70 px-2 py-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showRowTint}
                  onChange={(e) =>
                    onUpdateConfig({ showRowTint: e.target.checked })
                  }
                  className="h-3.5 w-3.5 accent-blue-600 shrink-0"
                />
                <span className="text-slate-700 font-medium truncate">
                  Row tint
                </span>
              </label>
              <label className="col-span-2 sm:col-span-1 flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50/70 px-2 py-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={config.showCategoryBadge}
                  onChange={(e) =>
                    onUpdateConfig({ showCategoryBadge: e.target.checked })
                  }
                  className="h-3.5 w-3.5 accent-blue-600 shrink-0"
                />
                <span className="text-slate-700 font-medium truncate">
                  Badge tag
                </span>
              </label>
            </div>

            <div className="flex flex-col gap-2 pt-1">
              {ALL_CATEGORIES.map((source) => {
                const meta = SOURCE_CATEGORY_META[source];
                const activeColor = config.categoryColors[source];
                const isCatEnabled = config.enabledCategories.includes(source);
                return (
                  <div
                    key={source}
                    className="flex flex-wrap items-center justify-between gap-2"
                  >
                    <label className="flex items-center gap-2 min-w-0 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={isCatEnabled}
                        onChange={() => handleToggleCategoryEnabled(source)}
                        className="h-3.5 w-3.5 rounded border-slate-300 accent-blue-600 shrink-0"
                        title={`Include ${meta.label} in themed view`}
                      />
                      <span
                        className={`text-xs font-medium truncate ${
                          isCatEnabled ? 'text-slate-700' : 'text-slate-400 line-through'
                        }`}
                      >
                        {meta.label}
                      </span>
                    </label>
                    <div className="flex items-center gap-1.5 shrink-0">
                      {meta.colorChoices.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => handleCategoryColorChange(source, hex)}
                          aria-label={`Set ${meta.label} theme color to ${hex}`}
                          className={`h-3.5 w-3.5 rounded-full transition-transform ${
                            activeColor === hex
                              ? 'scale-115 ring-2 ring-slate-900 ring-offset-1'
                              : 'opacity-75 hover:opacity-100'
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      ))}
                      <input
                        type="color"
                        value={activeColor}
                        onChange={(e) =>
                          handleCategoryColorChange(source, e.target.value)
                        }
                        aria-label={`Custom hex color for ${meta.label}`}
                        className="h-4 w-4 cursor-pointer rounded border border-slate-300 bg-white p-0"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>

      {/* Existing Gmail Label Rule Editor (Independent from Sender Identity) */}
      <div className="flex flex-col gap-3 px-4 sm:px-5 py-4">
        <div>
          <h3 className="text-xs font-semibold text-slate-900">
            Gmail existing-label rules
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
            Recognizes your existing Gmail labels alongside sender logos (even on truncated chips or <code className="font-mono text-[10px] text-slate-700">#label/...</code> views) without altering Gmail labels.
          </p>
        </div>

        <div className="flex flex-col divide-y divide-slate-100 rounded-lg border border-slate-200/80 bg-slate-50/50">
          {config.labelRules.map((lr) => {
            const isEnabled = lr.enabled !== false;
            return (
              <div
                key={lr.id}
                className={`flex items-center justify-between gap-2 px-3 py-2 text-xs ${
                  isEnabled ? '' : 'opacity-50'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <input
                    type="checkbox"
                    checked={isEnabled}
                    onChange={() =>
                      handleUpdateLabelRule(lr.id, { enabled: !isEnabled })
                    }
                    aria-label={`Enable ${lr.labelName} rule`}
                    className="h-3.5 w-3.5 rounded border-slate-300 accent-blue-600 shrink-0 cursor-pointer"
                  />
                  <Tag
                    className="h-3.5 w-3.5 shrink-0"
                    style={{ color: lr.color }}
                  />
                  <div className="min-w-0">
                    <div className="font-semibold text-slate-900 truncate">
                      {lr.labelName}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {lr.description}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      handleUpdateLabelRule(lr.id, {
                        showBadge: lr.showBadge === false,
                      })
                    }
                    className={`rounded px-1.5 py-0.5 text-[10px] font-medium border ${
                      lr.showBadge !== false
                        ? 'border-slate-300 bg-white text-slate-700'
                        : 'border-transparent bg-slate-200/60 text-slate-400'
                    }`}
                    title="Toggle inline label badge"
                  >
                    Badge
                  </button>
                  <input
                    type="color"
                    value={lr.color}
                    onChange={(e) =>
                      handleUpdateLabelRule(lr.id, { color: e.target.value })
                    }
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
            );
          })}
        </div>

        <form onSubmit={handleAddLabelRule} className="grid grid-cols-12 gap-2 sm:gap-1.5">
          <input
            type="text"
            placeholder="Existing Gmail label name"
            value={newLabelName}
            onChange={(e) => setNewLabelName(e.target.value)}
            className="col-span-12 sm:col-span-6 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 sm:py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
          />
          <select
            value={newLabelTarget}
            onChange={(e) => setNewLabelTarget(e.target.value as EmailSourceType)}
            aria-label="Fallback category when unclassified"
            className="col-span-6 sm:col-span-3 rounded-lg border border-slate-200 bg-slate-50 px-2 sm:px-1.5 py-2 sm:py-1.5 text-xs sm:text-[11px] font-medium text-slate-700 focus:border-blue-600 focus:bg-white focus:outline-none"
          >
            {ALL_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {SOURCE_CATEGORY_META[cat].shortLabel}
              </option>
            ))}
          </select>
          <input
            type="color"
            value={newLabelColor}
            onChange={(e) => setNewLabelColor(e.target.value)}
            aria-label="New label color"
            className="col-span-2 sm:col-span-1 h-8 sm:h-full w-full cursor-pointer rounded border border-slate-200 bg-white p-0.5"
          />
          <button
            type="submit"
            className="col-span-4 sm:col-span-2 inline-flex items-center justify-center rounded-lg bg-slate-900 px-2 py-2 sm:py-1.5 text-xs sm:text-[11px] font-medium text-white hover:bg-slate-800 transition-colors"
          >
            Add
          </button>
        </form>
      </div>

      {/* Visual Details Toggles */}
      <div className="flex flex-col gap-2.5 px-4 sm:px-5 py-4">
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
          <span className="text-xs text-slate-700">Subtle hairline border</span>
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

      {/* Full Custom Rule Builder */}
      <div className="flex flex-col gap-3.5 px-4 sm:px-5 py-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-xs font-semibold text-slate-900">
              Custom rule builder
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5">
              User rules outrank built-in presets. Match by exact email or domain.
            </p>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => setShowRuleTester((v) => !v)}
              className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
                showRuleTester
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <FlaskConical className="h-3 w-3" />
              Test
            </button>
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
        </div>

        <form onSubmit={handleSaveRule} className="flex flex-col gap-3">
          {/* Exact Sender Email (Optional) & Domain */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <div className="sm:col-span-6">
              <label
                htmlFor="rule-email-input"
                className="block text-[11px] font-medium text-slate-600 mb-1"
              >
                Sender email (optional)
              </label>
              <input
                id="rule-email-input"
                type="text"
                placeholder="crpd@sbi.co.in"
                value={ruleSenderEmail}
                onChange={(e) => {
                  setRuleSenderEmail(e.target.value);
                  if (!ruleDomain && e.target.value.includes('@')) {
                    setRuleDomain(normalizeDomainInput(e.target.value));
                  }
                  if (domainError) setDomainError('');
                }}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 sm:py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-6">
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
                  placeholder="sbi.co.in"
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
                  title="Probe domain favicon providers"
                  className="inline-flex h-[30px] shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white px-2 text-slate-600 hover:bg-slate-50 hover:text-blue-600 disabled:opacity-50 transition-colors"
                  aria-label="Fetch domain favicons"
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
                <option value="federalbank.co.in" />
                <option value="bankofbaroda.in" />
                <option value="ssc.gov.in" />
                <option value="dsssb.delhi.gov.in" />
                <option value="rssb.rajasthan.gov.in" />
                <option value="rrbcdg.gov.in" />
                <option value="isro.gov.in" />
                <option value="barc.gov.in" />
                <option value="aai.aero" />
                <option value="coalindia.in" />
                <option value="iocl.com" />
                <option value="mha.gov.in" />
                <option value="sebi.gov.in" />
                <option value="gate.iisc.ac.in" />
                <option value="nptel.ac.in" />
              </datalist>
            </div>
          </div>

          {/* Organization Name & Priority & Enable */}
          <div className="grid grid-cols-12 gap-2">
            <div className="col-span-12 sm:col-span-7">
              <label
                htmlFor="rule-label-input"
                className="block text-[11px] font-medium text-slate-600 mb-1"
              >
                Organization name
              </label>
              <input
                id="rule-label-input"
                type="text"
                placeholder="SBI Recruitment"
                value={ruleLabel}
                onChange={(e) => setRuleLabel(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 sm:py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="col-span-8 sm:col-span-3">
              <label
                htmlFor="rule-priority-input"
                className="block text-[11px] font-medium text-slate-600 mb-1"
              >
                Priority
              </label>
              <input
                id="rule-priority-input"
                type="number"
                min={1}
                max={100}
                value={rulePriority}
                onChange={(e) => setRulePriority(Number(e.target.value) || 50)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 sm:py-1.5 text-xs tabular-nums text-slate-900 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>

            <div className="col-span-4 sm:col-span-2 flex flex-col justify-end pb-1">
              <label className="flex items-center justify-center gap-1 text-[11px] font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={ruleEnabled}
                  onChange={(e) => setRuleEnabled(e.target.checked)}
                  className="h-3.5 w-3.5 accent-blue-600"
                />
                On
              </label>
            </div>
          </div>

          {/* Cached Favicon Lookup Results */}
          {(isFetchingLogos || fetchedDomain) && (
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-2.5">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-medium text-slate-700">
                  {isFetchingLogos
                    ? `Probing favicons for ${cleanedDraftDomain}...`
                    : loadedCandidates.length > 0
                    ? `Verified favicons for ${fetchedDomain}`
                    : `No public favicon found for ${fetchedDomain}`}
                </span>
                {!isFetchingLogos && loadedCandidates.length > 0 && (
                  <span className="text-[11px] text-slate-400 tabular-nums">
                    {loadedCandidates.length} cached
                  </span>
                )}
              </div>

              {isFetchingLogos ? (
                <div className="grid grid-cols-2 gap-2">
                  {[0, 1].map((i) => (
                    <div
                      key={i}
                      className="h-12 rounded-md border border-slate-200/80 bg-white animate-pulse"
                    />
                  ))}
                </div>
              ) : loadedCandidates.length > 0 ? (
                <div className="grid grid-cols-2 gap-1.5">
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
                        className={`relative flex items-center gap-2 rounded-md border bg-white px-2.5 py-2 text-left transition-colors ${
                          isSelected
                            ? 'border-blue-600 ring-1 ring-blue-600'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <img
                          src={cand.url}
                          alt={`${fetchedDomain} ${cand.providerName}`}
                          referrerPolicy="no-referrer"
                          className="h-5 w-5 rounded object-contain bg-white shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-medium text-slate-700 truncate">
                            {cand.providerName}
                          </div>
                          <div className="font-mono text-[9px] text-slate-400 tabular-nums">
                            {cand.width}×{cand.height}
                          </div>
                        </div>
                        {isSelected && (
                          <Check className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <p className="text-[11px] text-slate-500">
                  Fallback safely uses your chosen Monogram, Icon, Preset, or Uploaded logo.
                </p>
              )}
            </div>
          )}

          {/* Logo Source Selector (5 Modes) */}
          <div>
            <span className="block text-[11px] font-medium text-slate-600 mb-1.5">
              Logo source
            </span>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-1 rounded-lg bg-slate-100 p-1">
              {(
                [
                  { value: 'preset', label: 'Preset' },
                  { value: 'monogram', label: 'Mono' },
                  { value: 'icon', label: 'Icon' },
                  { value: 'url', label: 'URL' },
                  { value: 'upload', label: 'Upload' },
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
                  className={`whitespace-nowrap rounded-md px-1 py-1.5 sm:py-1 text-[11px] font-medium transition-colors ${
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

          {ruleLogoMode === 'monogram' && (
            <div>
              <label
                htmlFor="rule-monogram-input"
                className="block text-[11px] font-medium text-slate-600 mb-1"
              >
                Monogram characters (optional, max 3)
              </label>
              <input
                id="rule-monogram-input"
                type="text"
                maxLength={3}
                placeholder="SBI"
                value={ruleMonogramText}
                onChange={(e) => setRuleMonogramText(e.target.value.toUpperCase())}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 font-mono text-xs uppercase text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>
          )}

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
            <div>
              <input
                type="url"
                placeholder="https://www.google.com/s2/favicons?domain=stripe.com&sz=128"
                value={ruleImageUrl}
                onChange={(e) => setRuleImageUrl(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
            </div>
          )}

          {ruleLogoMode === 'upload' && (
            <div className="flex items-center justify-between gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50/70 px-3 py-2.5">
              <div className="min-w-0">
                <div className="text-[11px] font-medium text-slate-700">
                  {ruleUploadedDataUrl
                    ? 'Custom logo uploaded (aspect ratio preserved)'
                    : 'Upload PNG, JPG, WebP, or SVG'}
                </div>
                <div className="text-[10px] text-slate-500">
                  Stored locally in extension storage (no external upload)
                </div>
              </div>
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-slate-700 hover:bg-slate-100 shrink-0">
                <Upload className="h-3 w-3" />
                Choose
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/svg+xml"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          )}

          {/* Badge Color */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] font-medium text-slate-600">
              Badge color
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
              <input
                type="color"
                value={ruleColor}
                onChange={(e) => setRuleColor(e.target.value)}
                aria-label="Custom badge color"
                className="h-5 w-5 cursor-pointer rounded border border-slate-300 bg-white p-0"
              />
            </div>
          </div>

          {/* Category & Associated Gmail Label */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
            <div className="sm:col-span-6">
              <label
                htmlFor="rule-category-select"
                className="block text-[11px] font-medium text-slate-600 mb-1"
              >
                Category
              </label>
              <select
                id="rule-category-select"
                value={ruleSourceType}
                onChange={(e) =>
                  setRuleSourceType(e.target.value as EmailSourceType | 'auto')
                }
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 sm:py-1.5 text-xs sm:text-[11px] font-medium text-slate-800 focus:border-blue-600 focus:bg-white focus:outline-none"
              >
                <option value="auto">Auto-detect</option>
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {SOURCE_CATEGORY_META[cat].shortLabel}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-6">
              <label
                htmlFor="rule-gmail-label-select"
                className="block text-[11px] font-medium text-slate-600 mb-1"
              >
                Gmail label link (opt.)
              </label>
              <input
                id="rule-gmail-label-select"
                type="text"
                list="existing-label-suggestions"
                placeholder="Exam Registrations"
                value={ruleGmailLabel}
                onChange={(e) => setRuleGmailLabel(e.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2 py-2 sm:py-1.5 text-xs sm:text-[11px] text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
              <datalist id="existing-label-suggestions">
                {config.labelRules.map((lr) => (
                  <option key={lr.id} value={lr.labelName} />
                ))}
              </datalist>
            </div>
          </div>

          {/* Live Rule Preview Strip */}
          <div
            className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5 rounded-lg border px-3 py-2"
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
                senderEmail={
                  draftRulePreview.senderEmail ||
                  `hello@${draftRulePreview.domain}`
                }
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
                    {SOURCE_CATEGORY_META[draftResolvedSource].shortLabel}
                  </span>
                </div>
                <div className="font-mono text-[10.5px] text-slate-500 truncate">
                  {draftRulePreview.senderEmail || draftRulePreview.domain} · P
                  {rulePriority}
                </div>
                <div className="text-[10px] font-medium text-blue-700 truncate">
                  {draftLogoSourceText} (after Gmail logo if present)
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

          {exactDuplicateRule && (
            <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-2 text-[11px] text-amber-800">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-amber-600" />
              <span>
                Duplicate match: a {exactDuplicateRule.isPreset ? 'built-in preset' : 'custom rule'} for{' '}
                <code className="font-mono font-semibold">
                  {exactDuplicateRule.senderEmail || exactDuplicateRule.domain}
                </code>{' '}
                already exists ({exactDuplicateRule.label}). Saving updates and overrides it.
              </span>
            </div>
          )}

          {overlappingDomainRule && (
            <div className="flex items-start gap-2 rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-2 text-[11px] text-blue-800">
              <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5 text-blue-600" />
              <span>
                Rule overlap with{' '}
                <code className="font-mono font-semibold">
                  {overlappingDomainRule.senderEmail || overlappingDomainRule.domain}
                </code>{' '}
                ({overlappingDomainRule.isPreset ? 'Preset' : `User P${overlappingDomainRule.priority ?? 50}`}). Exact email rules outrank domain rules; user rules outrank presets; genuine Gmail logos always stay Priority 1.
              </span>
            </div>
          )}

          {domainError && (
            <p className="text-[11px] font-medium text-red-600">
              {domainError}
            </p>
          )}
        </form>

        {/* Interactive Rule Precedence & Label Tester */}
        {showRuleTester && (
          <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 flex flex-col gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-800">
                Rule &amp; label precedence tester
              </span>
              <label className="inline-flex items-center gap-1.5 text-[10.5px] font-medium text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={testHasGmailLogo}
                  onChange={(e) => setTestHasGmailLogo(e.target.checked)}
                  className="h-3 w-3 accent-blue-600"
                />
                Gmail logo present
              </label>
            </div>
            <div className="grid grid-cols-1 gap-2">
              <input
                type="email"
                placeholder="crpd@sbi.co.in"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Subject line"
                value={testSubject}
                onChange={(e) => setTestSubject(e.target.value)}
                className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
              <input
                type="text"
                placeholder="Gmail labels (comma separated)"
                value={testLabelInput}
                onChange={(e) => setTestLabelInput(e.target.value)}
                className="rounded border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 rounded-md border border-slate-200 bg-white p-2.5">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <SenderLogo
                  senderName={testResolution.organizationName}
                  senderEmail={testResolution.senderEmail}
                  subject={testSubject}
                  labels={testResolution.allLabels}
                  existingGmailLogoUrl={
                    testHasGmailLogo ? sampleGmailLogoSvg : undefined
                  }
                  config={{ ...config, enabled: true, showExtensionLogos: true }}
                />
                <div className="min-w-0 text-[11px]">
                  <div className="font-semibold text-slate-900 truncate">
                    {testResolution.organizationName} ·{' '}
                    <span
                      style={{
                        color: config.categoryColors[testResolution.category],
                      }}
                    >
                      {SOURCE_CATEGORY_META[testResolution.category].shortLabel}
                    </span>
                  </div>
                  <div className="text-[10.5px] font-medium text-blue-700 truncate">
                    {testResolution.logoSourceLabel}
                  </div>
                  <div className="text-slate-500 truncate">
                    {testResolution.categoryReason} · Labels:{' '}
                    {testResolution.allLabels.length > 0
                      ? testResolution.allLabels.join(', ')
                      : 'None'}
                  </div>
                </div>
              </div>

              {onTestDomainRule && (
                <button
                  type="button"
                  onClick={() =>
                    onTestDomainRule(
                      testResolution.organizationName,
                      testResolution.senderEmail,
                      testResolution.category,
                      testResolution.allLabels
                    )
                  }
                  className="shrink-0 rounded bg-blue-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-blue-700"
                >
                  Send to Inbox
                </button>
              )}
            </div>
          </div>
        )}

        {/* Active Preset & Custom Rules List */}
        <div className="mt-1 border-t border-slate-100 pt-3">
          <div className="flex items-center justify-between gap-2 pb-2">
            <span className="text-[11px] font-semibold text-slate-700 tabular-nums">
              Active rules ({config.customRules.filter((r) => r.enabled !== false).length}/{config.customRules.length})
            </span>
            {hasMissingOrModifiedPresets && (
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
                const isRuleOn = rule.enabled !== false;
                const cat =
                  rule.sourceType ??
                  classifyEmailSource(
                    rule.senderEmail || `hello@${rule.domain}`,
                    '',
                    []
                  );
                const catColor = config.categoryColors[cat];

                return (
                  <div
                    key={rule.id}
                    className={`flex items-center justify-between gap-2 py-2.5 text-xs ${
                      isRuleOn ? '' : 'opacity-50'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0 flex-1">
                      <input
                        type="checkbox"
                        checked={isRuleOn}
                        onChange={() => handleToggleRuleEnabled(rule.id)}
                        aria-label={`Toggle ${rule.label} rule`}
                        className="h-3.5 w-3.5 rounded border-slate-300 accent-blue-600 shrink-0 cursor-pointer"
                      />
                      <SenderLogo
                        senderName={rule.label}
                        senderEmail={rule.senderEmail || `hello@${rule.domain}`}
                        config={{
                          ...config,
                          enabled: true,
                          showExtensionLogos: true,
                        }}
                        sizeOverride={22}
                        ruleOverride={rule}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="font-mono font-medium text-slate-900 truncate">
                            {rule.senderEmail || rule.domain}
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
                            {SOURCE_CATEGORY_META[cat].shortLabel}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 truncate">
                          {rule.label}
                          {rule.isPreset ? ' · Preset' : ` · P${rule.priority ?? 50}`}
                          {rule.gmailLabel ? ` · ${rule.gmailLabel}` : ''}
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
                              rule.senderEmail || `hello@${rule.domain}`,
                              rule.sourceType,
                              rule.gmailLabel ? [rule.gmailLabel] : []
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

      {/* JSON Backup & Restore for Rules & Label Settings */}
      <div className="flex flex-col gap-3 px-4 sm:px-5 py-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
              <FileJson className="h-3.5 w-3.5 text-blue-600" />
              Rules &amp; Labels Backup (JSON)
            </h3>
            <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
              Export or restore your custom rules, Gmail label settings, and category palette ({exportableRuleCount} rule{exportableRuleCount === 1 ? '' : 's'} · {config.labelRules.length} labels ready).
            </p>
          </div>
        </div>

        <label className="flex items-center justify-between gap-2 text-[11px] text-slate-600 cursor-pointer">
          <span>Include built-in 17 Indian presets in export</span>
          <input
            type="checkbox"
            checked={includePresetsInBackup}
            onChange={(e) => setIncludePresetsInBackup(e.target.checked)}
            className="h-3.5 w-3.5 rounded border-slate-300 accent-blue-600 cursor-pointer"
          />
        </label>

        <div className="flex items-center justify-between gap-2 text-[11px]">
          <span className="text-slate-600">On import</span>
          <div className="grid grid-cols-2 gap-1 rounded-md bg-slate-100 p-0.5">
            <button
              type="button"
              onClick={() => setBackupImportMode('merge')}
              className={`rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                backupImportMode === 'merge'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Merge
            </button>
            <button
              type="button"
              onClick={() => setBackupImportMode('replace-user')}
              className={`rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                backupImportMode === 'replace-user'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Replace User
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleExportBackup}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            Export JSON
          </button>

          <button
            type="button"
            onClick={() => backupFileInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-slate-900 px-3 py-2 text-xs font-medium text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Upload className="h-3.5 w-3.5" />
            Import JSON
          </button>

          <input
            ref={backupFileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportBackupFile}
            className="hidden"
            aria-label="Import Pehchaan rules and labels JSON backup"
          />
        </div>

        {backupFeedback && (
          <div
            role="status"
            className={`flex items-start justify-between gap-2 rounded-lg border px-2.5 py-2 text-[11px] ${
              backupFeedback.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-red-200 bg-red-50 text-red-700'
            }`}
          >
            <span>{backupFeedback.message}</span>
            <button
              type="button"
              onClick={() => setBackupFeedback(null)}
              aria-label="Dismiss backup notification"
              className="shrink-0 opacity-70 hover:opacity-100"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}
