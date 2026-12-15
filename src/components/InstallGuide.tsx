import { useState } from 'react';
import { Copy, Check, Download, ExternalLink, Tag } from 'lucide-react';
import {
  INDIAN_ORGANIZATION_DOMAINS,
  KNOWN_BRANDS,
} from '../data/brands';
import { ExtensionConfig } from '../types/extension';
import { SenderLogo } from './SenderLogo';

interface InstallGuideProps {
  config: ExtensionConfig;
  onDownloadZip: () => void;
  isDownloading: boolean;
}

const STEPS = [
  {
    num: '01.',
    title: 'Download the extension package',
    body: 'Export pehchaan-gmail-extension.zip (v1.3.0). It includes Manifest V3 scripts, offline institutional SVGs, cached favicon resolver, toolbar popup UI, PRIVACY.txt, and PNG extension icons.',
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
    body: 'Click Load unpacked in the top-left corner, choose the extracted folder, and reload mail.google.com. Sender brand logos, 8 category themes, and existing Gmail labels render immediately.',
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
    <div className="flex flex-col gap-6 sm:gap-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-slate-200 pb-5 sm:pb-6">
        <div className="max-w-2xl">
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-slate-900">
            Install Pehchaan v1.3.0 in Chrome, Brave, Arc, or Edge
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Manifest V3 unpacked bundle with zero development dependencies, local-only rule evaluation, and full customization sync.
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
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="max-w-3xl">
          <h3 className="font-display text-base font-semibold text-slate-900">
            Independent Gmail existing-label recognition
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Existing labels (<span className="font-medium text-slate-900">Aayush ki Mehnat</span>, <span className="font-medium text-slate-900">Nptel</span>, <span className="font-medium text-slate-900">Exam Registrations</span>, or any label you already use) are detected directly inside Gmail&apos;s DOM and displayed alongside verified sender logos—never overriding sender identity (for example, an SBI recruitment email keeps both the SBI logo and the Exam Registrations label).
          </p>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-4">
            <div className="font-mono text-[11px] font-semibold text-blue-600">
              01 · Truncated &amp; Multi-Label Chips
            </div>
            <h4 className="mt-1.5 text-xs font-semibold text-slate-900">
              Reads row chips &amp; full ARIA titles
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Extracts every label on a row via <code className="font-mono text-[11px]">.yi .at[title]</code>, <code className="font-mono text-[11px]">.ar .av</code>, and <code className="font-mono text-[11px]">aria-label</code>, matching truncated text like <code className="font-mono text-[11px]">Exam Registr...</code> and supporting multiple labels on one message.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-4">
            <div className="font-mono text-[11px] font-semibold text-blue-600">
              02 · Folder &amp; Search Views
            </div>
            <h4 className="mt-1.5 text-xs font-semibold text-slate-900">
              Decodes <code className="font-mono text-[11px]">#label/...</code> URLs
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              When viewing a label folder where Gmail hides the active chip, Pehchaan decodes <code className="font-mono text-[11px]">#label/...</code> and <code className="font-mono text-[11px]">#search/label:...</code> hashes across Inbox tabs, Sent, Archive, and Search.
            </p>
          </div>

          <div className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-4">
            <div className="font-mono text-[11px] font-semibold text-blue-600">
              03 · Conversation Threads
            </div>
            <h4 className="mt-1.5 text-xs font-semibold text-slate-900">
              Syncs opened messages &amp; threads
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-slate-600">
              Reads opened thread headers (<code className="font-mono text-[11px]">.hN</code>) and injects verified sender logos across expanded and collapsed messages inside <code className="font-mono text-[11px]">[role=&quot;main&quot;]</code>.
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

      {/* 5-Tier Logo Priority */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <div className="max-w-3xl">
          <h3 className="font-display text-base font-semibold text-slate-900">
            5-Tier Logo Priority &amp; Gmail Native Logo Preservation
          </h3>
          <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
            Whenever Gmail already renders a genuine sender or BIMI organization logo, Pehchaan keeps that image first without overwriting or showing two logos. Generic Gmail default silhouettes and single-letter placeholders are ignored so Pehchaan cleanly fills missing marks.
          </p>
        </div>

        <ol className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {[
            ['Priority 1', 'Existing Gmail Logo', 'Reuses genuine Gmail sender/BIMI logos untouched'],
            ['Priority 2', 'Custom Rule Logo', 'Applies your uploaded logo, URL, icon, or monogram'],
            ['Priority 3', 'Built-in Preset', 'Uses verified 17 Indian institutional brand emblems'],
            ['Priority 4', 'Domain Favicon', 'Cached verified domain icon lookup (>= 16px)'],
            ['Priority 5', 'Monogram Fallback', 'Clean initials badge with zero broken images'],
          ].map(([tier, title, desc]) => (
            <li
              key={tier}
              className="rounded-lg border border-slate-200/80 bg-slate-50/60 p-3"
            >
              <div className="font-mono text-[10.5px] font-semibold text-blue-600">
                {tier}
              </div>
              <div className="mt-1 text-xs font-semibold text-slate-900">
                {title}
              </div>
              <p className="mt-0.5 text-[11px] leading-relaxed text-slate-600">
                {desc}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Verified 17 Indian Institutional Logo Registry with Provenance */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
        <div>
          <h3 className="font-display text-base font-semibold text-slate-900">
            Institutional Logo Registry ({INDIAN_ORGANIZATION_DOMAINS.length} Indian Organizations)
          </h3>
          <p className="mt-1 text-xs text-slate-600">
            Strict sender domain, subdomain, and portal-address matching with aspect-ratio-preserved SVG marks and verifiable provenance. Never triggered on weak subject keywords in personal mail.
          </p>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {INDIAN_ORGANIZATION_DOMAINS.map((domain) => {
            const brand = KNOWN_BRANDS[domain];
            if (!brand) return null;
            return (
              <div
                key={domain}
                className="flex items-start gap-3 rounded-lg border border-slate-200/80 bg-slate-50/40 px-3.5 py-3"
              >
                <SenderLogo
                  senderName={brand.name}
                  senderEmail={`noreply@${brand.domain}`}
                  sourceType={brand.defaultSource}
                  config={{ ...config, enabled: true, showExtensionLogos: true }}
                  sizeOverride={28}
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-xs font-semibold text-slate-900">
                      {brand.name}
                    </span>
                    <span className="text-[10px] font-medium text-emerald-700 shrink-0">
                      {brand.verificationStatus === 'verified-svg'
                        ? 'Brand Vector'
                        : 'Preset Emblem'}
                    </span>
                  </div>
                  <div className="truncate font-mono text-[10.5px] text-slate-500">
                    {brand.domains?.join(', ') || brand.domain}
                  </div>
                  <div className="mt-0.5 truncate text-[10px] text-slate-400">
                    {brand.attribution}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
        {STEPS.map((step) => (
          <div
            key={step.num}
            className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-4 sm:p-6"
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
              <div className="mt-4 flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 min-w-0">
                <code className="font-mono text-xs text-slate-800 truncate">
                  chrome://extensions
                </code>
                <button
                  type="button"
                  onClick={handleCopyUrl}
                  className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 text-xs font-medium text-blue-600 hover:text-blue-700"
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

      <div className="grid grid-cols-1 gap-4 sm:gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
          <h3 className="font-display text-sm font-semibold text-slate-900">
            Privacy, permissions &amp; security
          </h3>
          <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-slate-600">
            <li>
              <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-slate-800">storage</code> — saves UI preferences in <code className="font-mono">chrome.storage.sync</code> and rules/uploaded logos/favicon cache in <code className="font-mono">chrome.storage.local</code>.
            </li>
            <li>
              <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-slate-800">https://mail.google.com/*</code> — injects sender brand marks and label indicators purely locally. Email bodies and subjects are never sent externally.
            </li>
            <li>
              <code className="rounded bg-slate-100 px-1 py-0.5 font-mono text-slate-800">google.com &amp; icons.duckduckgo.com</code> — queried only by domain string for unknown corporate favicons, with strict URL/SVG sanitization and zero <code className="font-mono">innerHTML</code>.
            </li>
          </ul>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 flex flex-col justify-between gap-4">
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900">
              Developer
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
              Created by <span className="font-medium text-slate-900">Aayush Sharma</span>. Explore projects, source repositories, and contact details on the developer portfolio.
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
