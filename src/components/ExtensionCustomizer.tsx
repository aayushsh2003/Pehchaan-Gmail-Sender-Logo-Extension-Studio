import { useState, FormEvent } from 'react';
import { Plus, Trash2, RotateCcw } from 'lucide-react';
import {
  EmailSourceType,
  ExtensionConfig,
  LogoShape,
  LogoSize,
} from '../types/extension';
import { SOURCE_CATEGORY_META } from '../data/brands';

interface ExtensionCustomizerProps {
  config: ExtensionConfig;
  onUpdateConfig: (partial: Partial<ExtensionConfig>) => void;
  onResetConfig: () => void;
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
  'transactional',
  'social',
  'promotional',
  'personal',
];

export function ExtensionCustomizer({
  config,
  onUpdateConfig,
  onResetConfig,
}: ExtensionCustomizerProps) {
  const [ruleDomain, setRuleDomain] = useState('');
  const [ruleLabel, setRuleLabel] = useState('');
  const [ruleColor, setRuleColor] = useState('#2563EB');
  const [ruleImageUrl, setRuleImageUrl] = useState('');
  const [ruleSourceType, setRuleSourceType] = useState<EmailSourceType | 'auto'>(
    'auto'
  );

  const handleAddRule = (e: FormEvent) => {
    e.preventDefault();
    const cleanedDomain = ruleDomain
      .trim()
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .split('/')[0];

    if (!cleanedDomain || !cleanedDomain.includes('.')) return;

    const existingFiltered = config.customRules.filter(
      (r) => r.domain.toLowerCase() !== cleanedDomain
    );

    onUpdateConfig({
      customRules: [
        {
          id: `rule-${Date.now()}`,
          domain: cleanedDomain,
          label: ruleLabel.trim() || cleanedDomain.split('.')[0],
          color: ruleColor,
          customImageUrl: ruleImageUrl.trim() || undefined,
          sourceType: ruleSourceType === 'auto' ? undefined : ruleSourceType,
        },
        ...existingFiltered,
      ],
    });

    setRuleDomain('');
    setRuleLabel('');
    setRuleImageUrl('');
    setRuleSourceType('auto');
  };

  const handleRemoveRule = (id: string) => {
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

      {/* Custom Domain Rules */}
      <div className="flex flex-col gap-3 px-5 py-4">
        <div>
          <h3 className="text-xs font-semibold text-slate-900">
            Custom domain overrides
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Assign a brand color, custom logo URL, or forced source category.
          </p>
        </div>

        <form onSubmit={handleAddRule} className="flex flex-col gap-2">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="domain.com"
              value={ruleDomain}
              onChange={(e) => setRuleDomain(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
            <input
              type="text"
              placeholder="Brand label"
              value={ruleLabel}
              onChange={(e) => setRuleLabel(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="url"
              placeholder="Logo URL (optional)"
              value={ruleImageUrl}
              onChange={(e) => setRuleImageUrl(e.target.value)}
              className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
            />
            <select
              value={ruleSourceType}
              onChange={(e) =>
                setRuleSourceType(e.target.value as EmailSourceType | 'auto')
              }
              aria-label="Override source category"
              className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs text-slate-700 focus:border-blue-600 focus:bg-white focus:outline-none"
            >
              <option value="auto">Auto category</option>
              <option value="transactional">Transactional</option>
              <option value="social">Social & Dev</option>
              <option value="promotional">Promotional</option>
              <option value="personal">Personal</option>
            </select>
          </div>

          <div className="flex items-center justify-between gap-2 pt-0.5">
            <div className="flex items-center gap-1.5">
              {PRESET_COLORS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setRuleColor(hex)}
                  aria-label={`Select color ${hex}`}
                  className={`h-5 w-5 rounded-full transition-transform ${
                    ruleColor === hex
                      ? 'scale-110 ring-2 ring-slate-900 ring-offset-1'
                      : 'hover:scale-105'
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors"
            >
              <Plus className="h-3 w-3" />
              Add Rule
            </button>
          </div>
        </form>

        {config.customRules.length > 0 && (
          <div className="mt-1 divide-y divide-slate-100 border-t border-slate-100">
            {config.customRules.map((rule) => (
              <div
                key={rule.id}
                className="flex items-center justify-between py-2 text-xs"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span
                    className="h-3.5 w-3.5 shrink-0 rounded-sm"
                    style={{ backgroundColor: rule.color }}
                  />
                  <span className="font-mono text-slate-800 truncate">
                    {rule.domain}
                  </span>
                  <span className="text-slate-400">·</span>
                  <span className="text-slate-500 truncate">
                    {rule.sourceType
                      ? SOURCE_CATEGORY_META[rule.sourceType].label
                      : rule.label}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemoveRule(rule.id)}
                  aria-label={`Remove ${rule.domain}`}
                  className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
