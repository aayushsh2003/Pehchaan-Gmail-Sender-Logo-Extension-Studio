import { useState } from 'react';
import { Copy, Check, Download, ExternalLink, Tag } from 'lucide-react';
import { KNOWN_BRANDS } from '../data/brands';
import { ExtensionConfig } from '../types/extension';
import { SenderLogo } from './SenderLogo';

interface InstallGuideProps {
  config: ExtensionConfig;
  onDownloadZip: () => void;
  isDownloading: boolean;
}

const INDIAN_LOGO_DOMAINS = [
  'ibps.in',
  'sbi.co.in',
  'federalbank.co.in',
  'bankofbaroda.in',
  'ssc.gov.in',
  'dsssb.delhi.gov.in',
  'rssb.rajasthan.gov.in',
  'rrbcdg.gov.in',
  'isro.gov.in',
  'barc.gov.in',
  'aai.aero',
  'coalindia.in',
  'iocl.com',
  'mha.gov.in',
  'sebi.gov.in',
  'gate.iisc.ac.in',
  'nptel.ac.in',
];

const STEPS = [
  {
    num: '01.',
    title: 'Download the extension package',
    body: 'Export the customized Pehchaan .zip archive. It includes manifest.json, content scripts, toolbar popup UI, and pre-rendered PNG extension icons.',
  },
  {
    num: '02.',
    title: 'Unzip into a permanent folder',
    body: 'Extract pehchaan-gmail-extension.zip to a folder you will keep (for example, Documents/pehchaan-extension). Chrome reads the folder directly while active.',
  },
  {
    num: '03.',
    title: 'Enable Developer Mode in Chrome',
    body: 'Open chrome://extensions in a new browser tab and switch on the Developer mode toggle in the upper-right corner.',
  },
  {
    num: '04.',
    title: 'Load unpacked and refresh Gmail',
    body: 'Click Load unpacked in the top-left corner, choose the extracted folder, and reload mail.google.com. Sender brand logos appear alongside incoming rows immediately.',
  },
];

export function InstallGuide({
  config,
  onDownloadZip,
  isDownloading,
}: InstallGuideProps) {
  const [copiedUrl, setCopiedUrl] = useState(false);

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText('chrome://extensions');
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-2xl font-semibold text-slate-900">
            Install Pehchaan in Chrome, Brave, Arc, or Edge
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            No Chrome Web Store wait required. Load your customized Manifest V3 extension locally in under a minute.
          </p>
        </div>

        <button
          type="button"
          onClick={onDownloadZip}
          disabled={isDownloading}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
        >
          <Download className="h-4 w-4" />
          {isDownloading ? 'Packaging ZIP...' : 'Download Extension .zip'}
        </button>
      </div>

      {/* How Pehchaan Identifies Already-Placed Gmail Labels */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="max-w-2xl">
            <h3 className="font-display text-base font-semibold text-slate-900">
              How Pehchaan identifies already-placed Gmail labels
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Your existing labels (<span className="font-medium text-slate-900">Exam Registrations</span>, <span className="font-medium text-slate-900">Nptel</span>, <span className="font-medium text-slate-900">Aayush ki Mehnat</span>, or any custom label) are detected right inside Gmail&apos;s DOM with zero OAuth or API setup required.
            </p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-4">
            <div className="font-mono text-[11px] font-semibold text-blue-600">
              01 · Inbox Row Chips
            </div>
            <h4 className="mt-1.5 text-xs font-semibold text-slate-900">
              Reads row label tags &amp; tooltips
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Scans Gmail&apos;s label chip titles (<code className="font-mono text-[11px]">.at[title]</code>, <code className="font-mono text-[11px]">.av</code>, and <code className="font-mono text-[11px]">data-tooltip</code>) on every inbox row—even when long label names are visually truncated.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-4">
            <div className="font-mono text-[11px] font-semibold text-blue-600">
              02 · Folder &amp; Search Views
            </div>
            <h4 className="mt-1.5 text-xs font-semibold text-slate-900">
              Detects active <code className="font-mono text-[11px]">#label/...</code> URLs
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              When you open a label folder from Gmail&apos;s sidebar, Gmail hides that label&apos;s chip on rows. Pehchaan decodes the active <code className="font-mono text-[11px]">#label/</code> URL so every row keeps its theme.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-4">
            <div className="font-mono text-[11px] font-semibold text-blue-600">
              03 · Opened Email Threads
            </div>
            <h4 className="mt-1.5 text-xs font-semibold text-slate-900">
              Syncs inside the reading pane
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Reads thread header labels (<code className="font-mono text-[11px]">.hN</code>) when viewing an email and adds the verified brand emblem beside each sender.
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-600">
          <span className="font-medium text-slate-800">Active label rules:</span>
          {config.labelRules.map((lr) => (
            <span
              key={lr.id}
              className="inline-flex items-center gap-1.5 font-medium"
              style={{ color: lr.color }}
            >
              <Tag className="h-3 w-3" />
              {lr.labelName}
            </span>
          ))}
        </div>
      </section>

      {/* Built-in Govt, Bank & Exam Logo Verification Grid */}
      <section className="rounded-xl border border-slate-200 bg-white p-6">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Built-in Govt, Bank, PSU &amp; Exam Emblems ({INDIAN_LOGO_DOMAINS.length})
            </h3>
            <p className="mt-1 text-xs text-slate-600">
              Matched by official domain, alternate exam portals (like <code className="font-mono text-[11px]">barconlineexam.com</code> or <code className="font-mono text-[11px]">.bank.in</code>), and subject/sender keywords.
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {INDIAN_LOGO_DOMAINS.map((domain) => {
            const brand = KNOWN_BRANDS[domain];
            if (!brand) return null;
            return (
              <div
                key={domain}
                className="flex items-center gap-2.5 rounded-lg border border-slate-200/80 bg-slate-50/40 px-3 py-2.5"
              >
                <SenderLogo
                  senderName={brand.name}
                  senderEmail={`noreply@${brand.domain}`}
                  sourceType={brand.defaultSource}
                  config={{ ...config, enabled: true, showExtensionLogos: true }}
                  sizeOverride={26}
                />
                <div className="min-w-0">
                  <div className="truncate text-xs font-semibold text-slate-900">
                    {brand.name}
                  </div>
                  <div className="truncate font-mono text-[10px] text-slate-500">
                    {brand.domain}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {STEPS.map((step) => (
          <div
            key={step.num}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6"
          >
            <div>
              <span className="font-mono text-xs font-semibold text-blue-600 tabular-nums">
                {step.num}
              </span>
              <h3 className="mt-2 font-display text-base font-semibold text-slate-900">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {step.body}
              </p>
            </div>

            {step.num === '03.' && (
              <div className="mt-4 flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2">
                <code className="font-mono text-xs text-slate-800">
                  chrome://extensions
                </code>
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  {copiedUrl ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Copied
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copy URL
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6">
          <h3 className="font-display text-sm font-semibold text-slate-900">
            Permissions transparency
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Pehchaan only runs on <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">https://mail.google.com/*</code> and requests <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs">storage</code> permission to save your shape, size, and custom domain preferences. It never reads email body contents or transmits your inbox data to any backend server.
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Developer
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Created by <span className="font-medium text-slate-900">Aayush Sharma</span>. Explore more projects, updates, and contact details on the developer site.
            </p>
          </div>
          <div>
            <a
              href="https://aayush-ki-pehchan.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 hover:text-blue-700"
            >
              <span>aayush-ki-pehchan.vercel.app</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
