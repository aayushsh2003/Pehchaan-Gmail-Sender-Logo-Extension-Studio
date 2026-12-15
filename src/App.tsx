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
          ...existingRules.map(
            (r: { id?: string; isPreset?: boolean; logoMode?: string; enabled?: boolean }) => {
              if (r.isPreset && (!r.logoMode || r.logoMode === 'preset')) {
                const canonical = DEFAULT_CUSTOM_RULES.find((p) => p.id === r.id);
                if (canonical) {
                  return { ...canonical, enabled: r.enabled !== false };
                }
              }
              return r;
            }
          ),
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

  useEffect(() => {
    const canonicalUrl = `${window.location.origin}${window.location.pathname}`;
    const canonicalEl = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonicalEl) canonicalEl.href = canonicalUrl;
    const ogUrlEl = document.querySelector<HTMLMetaElement>('meta[property="og:url"]');
    if (ogUrlEl) ogUrlEl.content = canonicalUrl;
    const ogImageEl = document.querySelector<HTMLMetaElement>('meta[property="og:image"]');
    if (ogImageEl) ogImageEl.content = `${window.location.origin}/og-image.png`;
    const twImageEl = document.querySelector<HTMLMetaElement>('meta[name="twitter:image"]');
    if (twImageEl) twImageEl.content = `${window.location.origin}/og-image.png`;
  }, []);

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
    labels: string[] = [],
    existingGmailLogoUrl?: string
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
      existingGmailLogoUrl,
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
        <div className="mx-auto flex max-w-[1360px] items-center justify-between gap-3 sm:gap-8 px-4 sm:px-6 py-2.5 sm:py-3.5">
          {/* Zone 1: Brand Favicon + Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('preview')}
            className="inline-flex items-center gap-2 font-display text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <img
              src="/favicon.svg"
              alt="Pehchaan icon"
              width={24}
              height={24}
              className="h-6 w-6 rounded-md shrink-0"
            />
            <span>Pehchaan</span>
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
              className="inline-flex items-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 rounded-lg bg-blue-600 px-3 py-1.5 sm:px-4 sm:py-2 text-xs font-medium text-white hover:bg-blue-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {downloadCompleted ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Downloaded .zip</span>
                </>
              ) : (
                <>
                  <Download className="h-3.5 w-3.5" />
                  <span className="sm:hidden">
                    {isDownloading ? 'Packaging...' : 'Download .zip'}
                  </span>
                  <span className="hidden sm:inline">
                    {isDownloading ? 'Packaging...' : 'Download Extension'}
                  </span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Tab Switcher */}
        <div className="flex md:hidden items-center gap-1 overflow-x-auto border-t border-slate-100 px-3 py-1.5">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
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
      <main className="mx-auto w-full max-w-[1360px] flex-1 px-3.5 py-5 sm:px-6 sm:py-8">
        {activeTab === 'preview' && (
          <div className="flex flex-col gap-6 sm:gap-8">
            <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
              <div className="max-w-2xl">
                <h1 className="font-display text-xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
                  Pehchaan — Gmail Sender Logos, 8 Categories &amp; Label Recognition
                </h1>
                <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600">
                  Chrome Manifest V3 extension that preserves native Gmail BIMI logos, adds emblems for 17 Indian exam portals, banks, and PSUs, and recognizes existing Gmail labels like Exam Registrations, Nptel, and Aayush ki Mehnat locally inside your browser.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 tabular-nums">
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

              <div className="xl:col-span-4 min-w-0">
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

            {/* Structured Overview & FAQ for Search Indexing & Quick Reference */}
            <section
              aria-labelledby="pehchaan-overview-heading"
              className="grid grid-cols-1 gap-6 border-t border-slate-200/80 pt-6 sm:pt-8 lg:grid-cols-12"
            >
              <div className="lg:col-span-7 min-w-0 flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
                <div>
                  <h2
                    id="pehchaan-overview-heading"
                    className="font-display text-base sm:text-lg font-semibold text-slate-900"
                  >
                    Built for High-Signal Gmail Triage Across Indian Portals &amp; Everyday Mail
                  </h2>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600">
                    Customize icon shape, size, 8 category themes, custom domain rules, and existing Gmail labels live above, then download your ready-to-load Manifest V3 Chrome extension package in one click.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:gap-4 sm:grid-cols-3 pt-1">
                  <article className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5 sm:p-4">
                    <h3 className="text-xs font-semibold text-slate-900">
                      5-Tier Gmail-First Priority
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Existing genuine Gmail and BIMI sender logos stay untouched first, followed by custom rules, 17 built-in presets, cached favicons, and clean monograms.
                    </p>
                  </article>
                  <article className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5 sm:p-4">
                    <h3 className="text-xs font-semibold text-slate-900">
                      17 Indian Exam, PSU &amp; Bank Presets
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Includes IBPS, SBI, Federal Bank, Bank of Baroda, SSC, DSSSB, RSSB, RRB JE, ISRO, BARC, AAI, Coal India, IndianOil, IB, SEBI, GATE, and NPTEL.
                    </p>
                  </article>
                  <article className="rounded-lg border border-slate-200/80 bg-slate-50/70 p-3.5 sm:p-4">
                    <h3 className="text-xs font-semibold text-slate-900">
                      Independent Gmail Labels &amp; Backup
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-slate-600">
                      Detects Exam Registrations, Nptel, Aayush ki Mehnat, and custom labels independently from sender logos, with JSON backup export and import.
                    </p>
                  </article>
                </div>
              </div>

              <div
                aria-labelledby="pehchaan-faq-heading"
                className="lg:col-span-5 min-w-0 rounded-xl border border-slate-200 bg-white p-4 sm:p-6"
              >
                <h2
                  id="pehchaan-faq-heading"
                  className="font-display text-lg font-semibold text-slate-900"
                >
                  Frequently Asked Questions
                </h2>
                <dl className="mt-3 space-y-3 text-xs">
                  <div className="border-b border-slate-100 pb-2.5">
                    <dt className="font-semibold text-slate-900">
                      How does Pehchaan handle emails that already have a Gmail sender logo?
                    </dt>
                    <dd className="mt-1 leading-relaxed text-slate-600">
                      Pehchaan uses a 5-tier priority engine where genuine Gmail-provided sender and BIMI brand logos rank Priority 1 and are preserved untouched without replacement or duplication, while generic default silhouettes and single-letter placeholders are cleanly upgraded.
                    </dd>
                  </div>
                  <div className="border-b border-slate-100 pb-2.5">
                    <dt className="font-semibold text-slate-900">
                      Which Indian organizations and Gmail labels are built into Pehchaan?
                    </dt>
                    <dd className="mt-1 leading-relaxed text-slate-600">
                      Pehchaan ships offline SVG presets for 17 Indian organizations including IBPS, SBI, Federal Bank, Bank of Baroda, SSC, DSSSB, RSSB, RRB JE, ISRO, BARC, AAI, Coal India, IndianOil, Intelligence Bureau, SEBI, GATE, and NPTEL, alongside automatic recognition of existing Gmail labels such as Exam Registrations, Nptel, and Aayush ki Mehnat.
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-900">
                      Does Pehchaan send my Gmail emails or personal data to external servers?
                    </dt>
                    <dd className="mt-1 leading-relaxed text-slate-600">
                      No. All classification, custom rule matching, and Gmail label detection run locally inside your Chrome browser using storage sync and local storage.
                    </dd>
                  </div>
                </dl>
              </div>
            </section>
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
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3 sm:gap-4 px-4 sm:px-6 py-4 text-xs text-slate-500">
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
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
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
