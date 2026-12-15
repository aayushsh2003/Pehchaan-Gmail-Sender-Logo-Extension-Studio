import {
  ALL_CATEGORIES,
  CUSTOM_RULE_ICONS,
  DEFAULT_CATEGORY_COLORS,
  DEFAULT_CUSTOM_RULES,
  isValidSafeLogoUrl,
} from '../data/brands';
import {
  CategoryColorMap,
  CustomDomainRule,
  CustomRuleIconKey,
  CustomRuleLogoMode,
  EmailSourceType,
  ExtensionConfig,
  GmailLabelRule,
} from '../types/extension';
import { normalizeDomainInput } from './logoFetcher';

export const BACKUP_FORMAT_ID = 'pehchaan-rules-backup' as const;
export const BACKUP_SCHEMA_VERSION = 1 as const;
const MAX_BACKUP_BYTES = 2_000_000;
const MAX_CUSTOM_RULES = 500;
const MAX_LABEL_RULES = 200;

const VALID_LOGO_MODES = new Set<CustomRuleLogoMode>([
  'preset',
  'monogram',
  'icon',
  'url',
  'upload',
]);

const VALID_ICON_KEYS = new Set<string>(Object.keys(CUSTOM_RULE_ICONS));
const VALID_CATEGORIES = new Set<string>(ALL_CATEGORIES);
const HEX_COLOR_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const DOMAIN_RE = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+$/i;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface PehchaanRulesBackup {
  app: 'pehchaan';
  format: typeof BACKUP_FORMAT_ID;
  schemaVersion: typeof BACKUP_SCHEMA_VERSION;
  extensionVersion: string;
  exportedAt: string;
  includePresets: boolean;
  customRules: CustomDomainRule[];
  labelRules: GmailLabelRule[];
  categoryColors?: Partial<CategoryColorMap>;
  enabledCategories?: EmailSourceType[];
}

export interface ValidatedBackupResult {
  ok: true;
  data: {
    customRules: CustomDomainRule[];
    labelRules: GmailLabelRule[];
    categoryColors?: Partial<CategoryColorMap>;
    enabledCategories?: EmailSourceType[];
    exportedAt?: string;
    includePresets: boolean;
  };
}

export interface InvalidBackupResult {
  ok: false;
  error: string;
}

export type ParseBackupOutcome = ValidatedBackupResult | InvalidBackupResult;

export type BackupImportMode = 'merge' | 'replace-user';

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function sanitizeHexColor(value: unknown, fallback = '#2563EB'): string {
  if (typeof value === 'string' && HEX_COLOR_RE.test(value.trim())) {
    return value.trim();
  }
  return fallback;
}

export function isDeepSafeLogoUrl(url: string | undefined): boolean {
  if (!isValidSafeLogoUrl(url)) return false;
  const trimmed = (url || '').trim();
  if (/^data:image\/svg\+xml/i.test(trimmed)) {
    // Also inspect decoded URL-encoded or base64-encoded SVG payloads for embedded scripts/events
    const commaIdx = trimmed.indexOf(',');
    if (commaIdx === -1) return false;
    const header = trimmed.slice(0, commaIdx).toLowerCase();
    const payload = trimmed.slice(commaIdx + 1);
    let decoded = '';
    try {
      if (header.includes(';base64')) {
        decoded =
          typeof atob === 'function'
            ? atob(payload)
            : Buffer.from(payload, 'base64').toString('utf8');
      } else {
        decoded = decodeURIComponent(payload);
      }
    } catch {
      return false;
    }
    const lower = decoded.toLowerCase();
    if (
      lower.includes('<script') ||
      lower.includes('javascript:') ||
      lower.includes('<foreignobject') ||
      /\bon[a-z]+\s*=/.test(lower)
    ) {
      return false;
    }
  }
  return true;
}

function isRuleModifiedFromPreset(rule: CustomDomainRule): boolean {
  if (!rule.isPreset) return true;
  const preset = DEFAULT_CUSTOM_RULES.find(
    (p) =>
      (p.senderEmail || '') === (rule.senderEmail || '') &&
      p.domain.toLowerCase() === rule.domain.toLowerCase()
  );
  if (!preset) return true;
  return (
    rule.enabled === false ||
    rule.label !== preset.label ||
    rule.color !== preset.color ||
    (rule.logoMode || 'preset') !== (preset.logoMode || 'preset') ||
    rule.sourceType !== preset.sourceType ||
    (rule.gmailLabel || '') !== (preset.gmailLabel || '') ||
    (rule.priority ?? 10) !== (preset.priority ?? 10) ||
    Boolean(rule.customImageUrl) ||
    Boolean(rule.uploadedLogoDataUrl) ||
    Boolean(rule.monogramText)
  );
}

export function getExportableCustomRules(
  rules: CustomDomainRule[],
  includePresets = false
): CustomDomainRule[] {
  if (includePresets) {
    return rules.map((r) => ({ ...r }));
  }
  return rules.filter(isRuleModifiedFromPreset).map((r) => ({ ...r }));
}

export function buildRulesBackupPayload(
  config: ExtensionConfig,
  options?: { includePresets?: boolean; includeCategoryPrefs?: boolean }
): PehchaanRulesBackup {
  const includePresets = Boolean(options?.includePresets);
  const includeCategoryPrefs = options?.includeCategoryPrefs !== false;

  const customRules = getExportableCustomRules(config.customRules, includePresets).map(
    (rule) => ({
      id: rule.id,
      ...(rule.senderEmail ? { senderEmail: rule.senderEmail.trim().toLowerCase() } : {}),
      domain: rule.domain.trim().toLowerCase(),
      label: rule.label,
      ...(rule.monogramText ? { monogramText: rule.monogramText } : {}),
      color: sanitizeHexColor(rule.color),
      logoMode: rule.logoMode || (rule.isPreset ? 'preset' : 'monogram'),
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
    })
  );

  const labelRules: GmailLabelRule[] = config.labelRules.map((lr) => ({
    id: lr.id,
    labelName: lr.labelName,
    description: lr.description,
    color: sanitizeHexColor(lr.color),
    applyTint: lr.applyTint !== false,
    showBadge: lr.showBadge !== false,
    ...(lr.targetSource ? { targetSource: lr.targetSource } : {}),
    enabled: lr.enabled !== false,
  }));

  const payload: PehchaanRulesBackup = {
    app: 'pehchaan',
    format: BACKUP_FORMAT_ID,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    extensionVersion: '1.3.0',
    exportedAt: new Date().toISOString(),
    includePresets,
    customRules,
    labelRules,
  };

  if (includeCategoryPrefs) {
    payload.categoryColors = { ...config.categoryColors };
    payload.enabledCategories = [...config.enabledCategories];
  }

  return payload;
}

export function serializeRulesBackup(
  config: ExtensionConfig,
  options?: { includePresets?: boolean; includeCategoryPrefs?: boolean }
): string {
  return JSON.stringify(buildRulesBackupPayload(config, options), null, 2);
}

export function downloadRulesBackupFile(
  config: ExtensionConfig,
  options?: { includePresets?: boolean; includeCategoryPrefs?: boolean }
): { filename: string; ruleCount: number; labelCount: number } {
  const payload = buildRulesBackupPayload(config, options);
  const json = JSON.stringify(payload, null, 2);
  const datePart = new Date().toISOString().slice(0, 10);
  const filename = `pehchaan-backup-${datePart}.json`;

  const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);

  return {
    filename,
    ruleCount: payload.customRules.length,
    labelCount: payload.labelRules.length,
  };
}

export function parseAndValidateRulesBackup(rawJson: string): ParseBackupOutcome {
  if (typeof rawJson !== 'string' || !rawJson.trim()) {
    return { ok: false, error: 'Backup file is empty.' };
  }
  if (rawJson.length > MAX_BACKUP_BYTES) {
    return { ok: false, error: 'Backup file exceeds the 2 MB safety limit.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'File is not valid JSON.' };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: 'Backup JSON must contain a root configuration object.' };
  }

  if (
    parsed.format !== undefined &&
    parsed.format !== BACKUP_FORMAT_ID
  ) {
    return { ok: false, error: 'Unrecognized backup file format.' };
  }

  if (parsed.schemaVersion !== undefined) {
    if (
      typeof parsed.schemaVersion !== 'number' ||
      !Number.isInteger(parsed.schemaVersion) ||
      parsed.schemaVersion < 1 ||
      parsed.schemaVersion > BACKUP_SCHEMA_VERSION
    ) {
      return {
        ok: false,
        error: `Unsupported backup schema version "${String(
          parsed.schemaVersion
        )}". Supported schemaVersion is ${BACKUP_SCHEMA_VERSION}.`,
      };
    }
  }

  const hasCustomRules = Array.isArray(parsed.customRules);
  const hasLabelRules = Array.isArray(parsed.labelRules);

  if (!hasCustomRules && !hasLabelRules) {
    return {
      ok: false,
      error: 'Backup file must include a customRules or labelRules array.',
    };
  }

  const rawCustomRules = hasCustomRules ? (parsed.customRules as unknown[]) : [];
  const rawLabelRules = hasLabelRules ? (parsed.labelRules as unknown[]) : [];

  if (rawCustomRules.length > MAX_CUSTOM_RULES) {
    return {
      ok: false,
      error: `Backup exceeds the maximum of ${MAX_CUSTOM_RULES} custom rules.`,
    };
  }

  if (rawLabelRules.length > MAX_LABEL_RULES) {
    return {
      ok: false,
      error: `Backup exceeds the maximum of ${MAX_LABEL_RULES} label rules.`,
    };
  }

  const validatedRules: CustomDomainRule[] = [];
  const seenIds = new Set<string>();

  for (let i = 0; i < rawCustomRules.length; i++) {
    const item = rawCustomRules[i];
    if (!isPlainObject(item)) {
      return { ok: false, error: `Custom rule at index ${i} is not a valid object.` };
    }

    let senderEmail: string | undefined;
    if (typeof item.senderEmail === 'string' && item.senderEmail.trim()) {
      const candidateEmail = item.senderEmail.trim().toLowerCase();
      if (!EMAIL_RE.test(candidateEmail) || candidateEmail.length > 160) {
        return {
          ok: false,
          error: `Rule #${i + 1} has an invalid senderEmail ("${item.senderEmail.slice(0, 40)}").`,
        };
      }
      senderEmail = candidateEmail;
    }

    const rawDomain =
      typeof item.domain === 'string'
        ? item.domain
        : senderEmail || '';
    const domain = normalizeDomainInput(rawDomain);
    if (!domain || !DOMAIN_RE.test(domain) || domain.length > 120) {
      return {
        ok: false,
        error: `Rule #${i + 1} has an invalid domain.`,
      };
    }

    const rawLogoMode =
      typeof item.logoMode === 'string' && VALID_LOGO_MODES.has(item.logoMode as CustomRuleLogoMode)
        ? (item.logoMode as CustomRuleLogoMode)
        : undefined;

    let customImageUrl: string | undefined;
    if (typeof item.customImageUrl === 'string' && item.customImageUrl.trim()) {
      const urlCandidate = item.customImageUrl.trim();
      if (!isDeepSafeLogoUrl(urlCandidate)) {
        return {
          ok: false,
          error: `Rule for ${domain} contains an unsafe or unsupported customImageUrl.`,
        };
      }
      customImageUrl = urlCandidate;
    }

    let uploadedLogoDataUrl: string | undefined;
    if (
      typeof item.uploadedLogoDataUrl === 'string' &&
      item.uploadedLogoDataUrl.trim()
    ) {
      const dataCandidate = item.uploadedLogoDataUrl.trim();
      if (!isDeepSafeLogoUrl(dataCandidate)) {
        return {
          ok: false,
          error: `Rule for ${domain} contains an unsafe or oversized uploadedLogoDataUrl.`,
        };
      }
      uploadedLogoDataUrl = dataCandidate;
    }

    const logoMode: CustomRuleLogoMode =
      rawLogoMode ||
      (uploadedLogoDataUrl
        ? 'upload'
        : customImageUrl
        ? 'url'
        : typeof item.iconKey === 'string' && VALID_ICON_KEYS.has(item.iconKey)
        ? 'icon'
        : 'monogram');

    const iconKey: CustomRuleIconKey | undefined =
      logoMode === 'icon' &&
      typeof item.iconKey === 'string' &&
      VALID_ICON_KEYS.has(item.iconKey)
        ? (item.iconKey as CustomRuleIconKey)
        : logoMode === 'icon'
        ? 'building'
        : undefined;

    const sourceType: EmailSourceType | undefined =
      typeof item.sourceType === 'string' && VALID_CATEGORIES.has(item.sourceType)
        ? (item.sourceType as EmailSourceType)
        : undefined;

    const label =
      typeof item.label === 'string' && item.label.trim()
        ? item.label.trim().slice(0, 80)
        : domain.split('.')[0];

    const monogramText =
      typeof item.monogramText === 'string' && item.monogramText.trim()
        ? item.monogramText.trim().toUpperCase().slice(0, 4)
        : undefined;

    const gmailLabel =
      typeof item.gmailLabel === 'string' && item.gmailLabel.trim()
        ? item.gmailLabel.trim().slice(0, 80)
        : undefined;

    const isPreset = item.isPreset === true;
    const rawPriority =
      typeof item.priority === 'number' && Number.isFinite(item.priority)
        ? Math.round(item.priority)
        : isPreset
        ? 10
        : 50;
    const priority = Math.max(1, Math.min(100, rawPriority));

    // Align unmodified built-in preset categories with current registry assignments (e.g. GATE -> learning)
    let resolvedSourceType = sourceType;
    if (isPreset) {
      const canonicalPreset = DEFAULT_CUSTOM_RULES.find(
        (p) =>
          (p.senderEmail || '') === (senderEmail || '') &&
          p.domain.toLowerCase() === domain
      );
      if (canonicalPreset?.sourceType) {
        resolvedSourceType = canonicalPreset.sourceType;
      }
    }

    let ruleId =
      typeof item.id === 'string' && item.id.trim()
        ? item.id.trim().slice(0, 80)
        : `rule-import-${i}-${domain}`;
    while (seenIds.has(ruleId)) {
      ruleId = `${ruleId}-${i}`;
    }
    seenIds.add(ruleId);

    const candidateRule: CustomDomainRule = {
      id: ruleId,
      ...(senderEmail ? { senderEmail } : {}),
      domain,
      label,
      ...(monogramText ? { monogramText } : {}),
      color: sanitizeHexColor(item.color),
      logoMode,
      ...(iconKey ? { iconKey } : {}),
      ...(customImageUrl ? { customImageUrl } : {}),
      ...(uploadedLogoDataUrl ? { uploadedLogoDataUrl } : {}),
      ...(resolvedSourceType ? { sourceType: resolvedSourceType } : {}),
      ...(gmailLabel ? { gmailLabel } : {}),
      priority,
      enabled: item.enabled !== false,
      isPreset,
    };

    // Deduplicate rules with identical (senderEmail, domain), preferring user rules & higher priority
    const key = getRuleIdentityKey(candidateRule);
    const dupIdx = validatedRules.findIndex((r) => getRuleIdentityKey(r) === key);
    if (dupIdx !== -1) {
      const existing = validatedRules[dupIdx];
      const candidateRank = (candidateRule.isPreset ? 0 : 1000) + (candidateRule.priority ?? 50);
      const existingRank = (existing.isPreset ? 0 : 1000) + (existing.priority ?? 50);
      if (candidateRank >= existingRank) {
        validatedRules[dupIdx] = candidateRule;
      }
    } else {
      validatedRules.push(candidateRule);
    }
  }

  const validatedLabels: GmailLabelRule[] = [];
  const seenLabelIds = new Set<string>();
  const seenLabelNames = new Set<string>();

  for (let i = 0; i < rawLabelRules.length; i++) {
    const item = rawLabelRules[i];
    if (!isPlainObject(item)) {
      return { ok: false, error: `Label rule at index ${i} is not a valid object.` };
    }

    const labelName =
      typeof item.labelName === 'string' ? item.labelName.trim().slice(0, 80) : '';
    if (!labelName) {
      return { ok: false, error: `Label rule #${i + 1} is missing a labelName.` };
    }

    const normName = labelName.toLowerCase();
    if (seenLabelNames.has(normName)) continue;
    seenLabelNames.add(normName);

    const description =
      typeof item.description === 'string' && item.description.trim()
        ? item.description.trim().slice(0, 160)
        : `Existing Gmail label "${labelName}"`;

    const targetSource: EmailSourceType | undefined =
      typeof item.targetSource === 'string' &&
      VALID_CATEGORIES.has(item.targetSource)
        ? (item.targetSource as EmailSourceType)
        : undefined;

    let labelId =
      typeof item.id === 'string' && item.id.trim()
        ? item.id.trim().slice(0, 80)
        : `lbl-import-${i}`;
    while (seenLabelIds.has(labelId)) {
      labelId = `${labelId}-${i}`;
    }
    seenLabelIds.add(labelId);

    validatedLabels.push({
      id: labelId,
      labelName,
      description,
      color: sanitizeHexColor(item.color),
      applyTint: item.applyTint !== false,
      showBadge: item.showBadge !== false,
      ...(targetSource ? { targetSource } : {}),
      enabled: item.enabled !== false,
    });
  }

  let categoryColors: Partial<CategoryColorMap> | undefined;
  if (isPlainObject(parsed.categoryColors)) {
    const nextColors: Partial<CategoryColorMap> = {};
    for (const cat of ALL_CATEGORIES) {
      const val = parsed.categoryColors[cat];
      if (typeof val === 'string' && HEX_COLOR_RE.test(val.trim())) {
        nextColors[cat] = val.trim();
      }
    }
    if (Object.keys(nextColors).length > 0) {
      categoryColors = nextColors;
    }
  }

  let enabledCategories: EmailSourceType[] | undefined;
  if (Array.isArray(parsed.enabledCategories)) {
    const valid = parsed.enabledCategories.filter(
      (c): c is EmailSourceType =>
        typeof c === 'string' && VALID_CATEGORIES.has(c)
    );
    if (valid.length > 0) {
      enabledCategories = Array.from(new Set(valid));
    }
  }

  return {
    ok: true,
    data: {
      customRules: validatedRules,
      labelRules: validatedLabels,
      categoryColors,
      enabledCategories,
      exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : undefined,
      includePresets: parsed.includePresets === true,
    },
  };
}

function getRuleIdentityKey(rule: CustomDomainRule): string {
  const tier = rule.isPreset ? 'preset' : 'user';
  return `${tier}::${(rule.senderEmail || '').trim().toLowerCase()}::${rule.domain
    .trim()
    .toLowerCase()}`;
}

export function mergeBackupIntoConfig(
  current: ExtensionConfig,
  backup: ValidatedBackupResult['data'],
  mode: BackupImportMode = 'merge'
): ExtensionConfig {
  const existingByKey = new Map<string, CustomDomainRule>();
  for (const r of current.customRules) {
    existingByKey.set(getRuleIdentityKey(r), r);
  }

  // Preserve existing IDs when importing an update to an already-tracked rule
  const normalizedImported = backup.customRules.map((imported) => {
    const existing = existingByKey.get(getRuleIdentityKey(imported));
    return existing ? { ...imported, id: existing.id } : imported;
  });

  const importedKeySet = new Set(normalizedImported.map(getRuleIdentityKey));

  let nextCustomRules: CustomDomainRule[];
  if (mode === 'replace-user') {
    // Keep built-in 17 presets unless overridden by imported rules with the same key
    const basePresets = DEFAULT_CUSTOM_RULES.filter(
      (preset) => !importedKeySet.has(getRuleIdentityKey(preset))
    );
    nextCustomRules = [...normalizedImported, ...basePresets];
  } else {
    const preservedExisting = current.customRules.filter(
      (existing) => !importedKeySet.has(getRuleIdentityKey(existing))
    );
    const importedNonPresets = normalizedImported.filter((r) => !r.isPreset);
    const importedPresets = normalizedImported.filter((r) => r.isPreset);
    nextCustomRules = [
      ...importedNonPresets,
      ...preservedExisting,
      ...importedPresets,
    ];
  }

  // Final safeguard against duplicate (senderEmail, domain) rules or duplicate IDs
  const dedupedRules: CustomDomainRule[] = [];
  const seenKeys = new Set<string>();
  const seenRuleIds = new Set<string>();
  for (const rule of nextCustomRules) {
    const key = getRuleIdentityKey(rule);
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    let safeId = rule.id;
    while (seenRuleIds.has(safeId)) {
      safeId = `${safeId}-dedup`;
    }
    seenRuleIds.add(safeId);
    dedupedRules.push(safeId === rule.id ? rule : { ...rule, id: safeId });
  }

  const existingLabelsByName = new Map<string, GmailLabelRule>();
  for (const lr of current.labelRules) {
    existingLabelsByName.set(lr.labelName.trim().toLowerCase(), lr);
  }
  const normalizedImportedLabels = backup.labelRules.map((lr) => {
    const existing = existingLabelsByName.get(lr.labelName.trim().toLowerCase());
    return existing ? { ...lr, id: existing.id } : lr;
  });

  let nextLabelRules: GmailLabelRule[];
  if (normalizedImportedLabels.length === 0 && mode === 'merge') {
    nextLabelRules = current.labelRules;
  } else if (mode === 'replace-user') {
    nextLabelRules = normalizedImportedLabels;
  } else {
    const importedLabelNames = new Set(
      normalizedImportedLabels.map((lr) => lr.labelName.trim().toLowerCase())
    );
    const remainingLabels = current.labelRules.filter(
      (lr) => !importedLabelNames.has(lr.labelName.trim().toLowerCase())
    );
    nextLabelRules = [...remainingLabels, ...normalizedImportedLabels];
  }

  return {
    ...current,
    customRules: dedupedRules,
    labelRules: nextLabelRules,
    categoryColors: backup.categoryColors
      ? {
          ...DEFAULT_CATEGORY_COLORS,
          ...current.categoryColors,
          ...backup.categoryColors,
        }
      : current.categoryColors,
    enabledCategories: backup.enabledCategories
      ? backup.enabledCategories
      : current.enabledCategories,
  };
}
