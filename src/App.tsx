import { useState, useEffect } from 'react';
import { Download, Check } from 'lucide-react';
import {
  ALL_CATEGORIES,
  DEFAULT_CATEGORY_COLORS,
  DEFAULT_CUSTOM_RULES,
  DEFAULT_LABEL_RULES,
  INITIAL_EMAILS,
  classifyEmailSource,
} from './data/brands';
import {
  EmailSourceType,
  ExtensionConfig,
  MockEmail,
} from './types/extension';
import { GmailPreview } from './components/GmailPreview';
import { ExtensionCustomizer } from './components/ExtensionCustomizer';
import { ExtensionCodeInspector } from './components/ExtensionCodeInspector';
import { PopupSimulator } from './components/PopupSimulator';
import { InstallGuide } from './components/InstallGuide';
import { downloadExtensionZip } from './utils/zipExporter';

type ActiveTab = 'preview' | 'files' | 'popup' | 'install';

const STORAGE_KEY = 'pehchaan_extension_config_v2';
const LEGACY_STORAGE_KEY = 'pehchaan_extension_config_v1';

const DEFAULT_CONFIG: ExtensionConfig = {
  enabled: true,
  shape: 'rounded',
  size: 24,
  showVerifiedBadge: true,
  showSubtleBorder: true,
  hoverZoom: true,
  personalEmailMode: 'monogram',
  gmailTheme: 'light',
  showExtensionLogos: true,
  categoryTheming: true,
  showLogoRing: true,
  showRowTint: true,
  showCategoryBadge: true,
  enabledCategories: [...ALL_CATEGORIES],
  groupingMode: 'grouped',
  categoryColors: { ...DEFAULT_CATEGORY_COLORS },
  customRules: DEFAULT_CUSTOM_RULES,
  labelRules: DEFAULT_LABEL_RULES,
};

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('preview');
  const [config, setConfig] = useState<ExtensionConfig>(() => {
    try {
      const saved =
        localStorage.getItem(STORAGE_KEY) ||
        localStorage.getItem(LEGACY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        const existingRules = Array.isArray(parsed.customRules)
          ? parsed.customRules
          : [];
        const mergedRules = [
          ...existingRules,
          ...DEFAULT_CUSTOM_RULES.filter(
            (preset) =>
              !existingRules.some(
                (r: { domain?: string; senderEmail?: string }) =>
                  !r.senderEmail &&
                  r.domain?.trim().toLowerCase() === preset.domain.toLowerCase()
              )
          ),
        ];

        const existingLabelRules = Array.isArray(parsed.labelRules)
          ? parsed.labelRules
          : [];
        const mergedLabelRules = [
          ...existingLabelRules,
          ...DEFAULT_LABEL_RULES.filter(
            (dl) =>
              !existingLabelRules.some(
                (el: { labelName?: string }) =>
                  el.labelName?.trim().toLowerCase() ===
                  dl.labelName.toLowerCase()
              )
          ),
        ];

        const savedEnabledCats = Array.isArray(parsed.enabledCategories)
          ? ALL_CATEGORIES.filter(
              (c) =>
                parsed.enabledCategories.includes(c) ||
                c === 'banking' ||
                c === 'learning' ||
                c === 'website'
            )
          : [...ALL_CATEGORIES];

        return {
          ...DEFAULT_CONFIG,
          ...parsed,
          enabledCategories:
            savedEnabledCats.length > 0
              ? savedEnabledCats
              : [...ALL_CATEGORIES],
          customRules: mergedRules,
          categoryColors: {
            ...DEFAULT_CATEGORY_COLORS,
            ...(parsed.categoryColors || {}),
          },
          labelRules:
            mergedLabelRules.length > 0
              ? mergedLabelRules
              : DEFAULT_LABEL_RULES,
        };
      }
    } catch {
      // Ignore storage errors
    }
    return DEFAULT_CONFIG;
  });

  const [emails, setEmails] = useState<MockEmail[]>(INITIAL_EMAILS);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadCompleted, setDownloadCompleted] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(config));
    } catch {
      // Ignore storage errors
    }
  }, [config]);

  const updateConfig = (partial: Partial<ExtensionConfig>) => {
    setConfig((prev) => ({ ...prev, ...partial }));
  };

  const resetConfig = () => {
    setConfig(DEFAULT_CONFIG);
  };

  const handleToggleStar = (id: string) => {
    setEmails((prev) =>
      prev.map((m) => (m.id === id ? { ...m, starred: !m.starred } : m))
    );
  };

  const handleToggleRead = (id: string) => {
    setEmails((prev) =>
      prev.map((m) => (m.id === id ? { ...m, unread: !m.unread } : m))
    );
  };

  const handleDeleteEmail = (id: string) => {
    setEmails((prev) => prev.filter((m) => m.id !== id));
  };

  const handleSimulateIncoming = (
    senderName: string,
    senderEmail: string,
    subject: string,
    sourceOverride: EmailSourceType | 'auto' = 'auto',
    labels: string[] = []
  ) => {
    const resolvedSource =
      sourceOverride === 'auto'
        ? classifyEmailSource(
            senderEmail,
            subject,
            config.customRules,
            labels,
            config.labelRules,
            senderName
          )
        : sourceOverride;

    const incoming: MockEmail = {
      id: `sim-${Date.now()}`,
      senderName,
      senderEmail,
      subject,
      snippet: `Incoming message from ${senderEmail} · Category: ${resolvedSource}`,
      time: 'Just now',
      unread: true,
      starred: false,
      sourceType: resolvedSource,
      labels: labels.length > 0 ? labels : undefined,
      bodyParagraphs: [
        `Simulated incoming message from ${senderName} <${senderEmail}>.`,
        `Pehchaan resolved sender identity independently from Gmail labels, categorized as "${resolvedSource}"${
          labels.length > 0
            ? `, and preserved existing Gmail labels: ${labels.join(', ')}`
            : ''
        }.`,
      ],
    };
    setEmails((prev) => [incoming, ...prev]);
  };

  const handleDownloadZip = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    try {
      await downloadExtensionZip(config);
      setDownloadCompleted(true);
      setTimeout(() => setDownloadCompleted(false), 2600);
    } finally {
      setIsDownloading(false);
    }
  };

  const navItems: { id: ActiveTab; label: string }[] = [
    { id: 'preview', label: 'Inbox Preview' },
    { id: 'files', label: 'Extension Files' },
    { id: 'popup', label: 'Popup Simulator' },
    { id: 'install', label: 'Install Guide' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-8 px-6 py-3.5">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('preview')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            Pehchaan
          </button>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav
            aria-label="Primary workspace navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            {navItems.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`relative whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer ${
                    isActive
                      ? 'text-slate-900'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-[15px] h-[2px] bg-blue-600" />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleDownloadZip}
              disabled={isDownloading}
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {downloadCompleted ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  Downloaded .zip
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  {isDownloading ? 'Packaging...' : 'Download Extension'}
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Tab Switcher */}
        <div className="flex md:hidden items-center gap-1 overflow-x-auto border-t border-slate-100 px-4 py-2">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-[1360px] flex-1 px-6 py-8">
        {activeTab === 'preview' && (
          <div className="flex flex-col gap-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
                  Verified sender logos, 8 categories &amp; Gmail label recognition
                </h1>
                <p className="mt-1.5 text-sm text-slate-600">
                  Identifies 17 Indian exam portals, banks, PSUs, and NPTEL alongside existing Gmail labels (Exam Registrations, Nptel, Aayush ki Mehnat) locally inside Chrome.
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs text-slate-500 tabular-nums">
                <span>Manifest V3 · v1.3.0</span>
                <span aria-hidden="true">·</span>
                <span>{config.shape} {config.size}px</span>
                <span aria-hidden="true">·</span>
                <span>
                  {config.categoryTheming
                    ? `${config.enabledCategories.length} categories · ${config.labelRules.filter((l) => l.enabled !== false).length} labels`
                    : 'Themes paused'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-6 xl:grid-cols-12 items-start">
              <div className="xl:col-span-8 min-w-0">
                <GmailPreview
                  emails={emails}
                  config={config}
                  onUpdateConfig={updateConfig}
                  onToggleStar={handleToggleStar}
                  onToggleRead={handleToggleRead}
                  onDeleteEmail={handleDeleteEmail}
                  onSimulateIncoming={handleSimulateIncoming}
                />
              </div>

              <div className="xl:col-span-4">
                <ExtensionCustomizer
                  config={config}
                  onUpdateConfig={updateConfig}
                  onResetConfig={resetConfig}
                  onTestDomainRule={(name, email, sourceType, labels) =>
                    handleSimulateIncoming(
                      name,
                      email,
                      `Verification message from ${name}`,
                      sourceType ?? 'auto',
                      labels ?? []
                    )
                  }
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'files' && (
          <ExtensionCodeInspector
            config={config}
            onDownloadZip={handleDownloadZip}
            isDownloading={isDownloading}
          />
        )}

        {activeTab === 'popup' && (
          <PopupSimulator
            config={config}
            onUpdateConfig={updateConfig}
          />
        )}

        {activeTab === 'install' && (
          <InstallGuide
            config={config}
            onDownloadZip={handleDownloadZip}
            isDownloading={isDownloading}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-4 px-6 py-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-2">
            <span>Pehchaan Chrome Extension Studio</span>
            <span aria-hidden="true">·</span>
            <span>
              Built by{' '}
              <a
                href="https://aayush-ki-pehchan.vercel.app/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-slate-700 hover:text-blue-600 underline decoration-slate-300 underline-offset-2 transition-colors"
              >
                Aayush Sharma
              </a>
            </span>
          </div>
          <div className="flex items-center gap-4">
            <a
              href="https://aayush-ki-pehchan.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900 transition-colors"
            >
              Developer portfolio
            </a>
            <button
              type="button"
              onClick={() => setActiveTab('files')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Inspect source
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('install')}
              className="hover:text-slate-900 transition-colors cursor-pointer"
            >
              Chrome installation steps
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
