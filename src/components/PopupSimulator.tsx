import { ExtensionConfig, LogoShape, LogoSize } from '../types/extension';

interface PopupSimulatorProps {
  config: ExtensionConfig;
  onUpdateConfig: (partial: Partial<ExtensionConfig>) => void;
}

export function PopupSimulator({ config, onUpdateConfig }: PopupSimulatorProps) {
  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
      <div className="lg:col-span-5 flex flex-col gap-4">
        <h2 className="font-display text-xl font-semibold text-slate-900">
          Chrome Toolbar Popup Simulator
        </h2>
        <p className="text-sm leading-relaxed text-slate-600">
          Once installed, clicking the Pehchaan icon in your Chrome toolbar opens this compact control popup. All changes sync immediately to open Gmail tabs using <code className="rounded bg-slate-100 px-1.5 py-0.5 text-xs text-slate-800">chrome.storage.sync</code>.
        </p>

        <div className="border-t border-slate-200 pt-4 flex flex-col gap-3 text-sm text-slate-600">
          <div className="flex items-start justify-between gap-4">
            <span className="font-medium text-slate-900">Source color themes</span>
            <span className="text-xs text-slate-500 text-right">
              Transactional, Social, Promo, Personal
            </span>
          </div>
          <div className="flex items-start justify-between gap-4">
            <span className="font-medium text-slate-900">Instant DOM re-render</span>
            <span className="text-xs text-slate-500 text-right">
              No page reload needed
            </span>
          </div>
          <div className="flex items-start justify-between gap-4">
            <span className="font-medium text-slate-900">Zero external tracking</span>
            <span className="text-xs text-slate-500 text-right">
              Runs locally inside Gmail
            </span>
          </div>
        </div>
      </div>

      {/* Simulated Chrome Toolbar + Popup Window */}
      <div className="lg:col-span-7 flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-100/70 p-8 sm:p-12">
        <div className="w-full max-w-[360px] flex flex-col items-end">
          {/* Mock Browser Toolbar Strip */}
          <div className="w-full flex items-center justify-between rounded-t-lg border border-slate-200 bg-white px-3 py-2 mb-2">
            <div className="flex items-center gap-2 text-xs text-slate-400 truncate">
              <span className="font-mono text-[11px] text-slate-500">
                https://mail.google.com/mail/u/0/#inbox
              </span>
            </div>
            <div
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-blue-50 ring-1 ring-blue-200"
              title="Pehchaan Extension Icon"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <rect width="24" height="24" rx="5" fill="#2563EB" />
                <rect
                  x="5.5"
                  y="7"
                  width="13"
                  height="10"
                  rx="1.5"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                />
                <path
                  d="M6 8l6 5 6-5"
                  stroke="#FFFFFF"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>

          {/* Exact 310px Popup UI */}
          <div className="w-[310px] rounded-xl border border-slate-200 bg-white shadow-lg overflow-hidden">
            <div className="p-4 flex flex-col gap-4">
              {/* Popup Header */}
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <h3 className="text-[15px] font-bold text-slate-900">
                    Pehchaan
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Gmail sender logo settings
                  </p>
                </div>

                <button
                  type="button"
                  role="switch"
                  aria-checked={config.enabled}
                  onClick={() => onUpdateConfig({ enabled: !config.enabled })}
                  className={`relative inline-flex h-[22px] w-[38px] shrink-0 cursor-pointer rounded-full transition-colors ${
                    config.enabled ? 'bg-blue-600' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white transition-transform mt-[3px] ${
                      config.enabled ? 'translate-x-[19px]' : 'translate-x-[3px]'
                    }`}
                  />
                </button>
              </div>

              {/* Shape */}
              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Logo shape
                </span>
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-[3px]">
                  {(['circle', 'rounded', 'square'] as LogoShape[]).map((shape) => (
                    <button
                      key={shape}
                      type="button"
                      onClick={() => onUpdateConfig({ shape })}
                      className={`rounded-md py-1.5 text-xs font-medium capitalize transition-colors ${
                        config.shape === shape
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {shape}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size */}
              <div>
                <span className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Icon size
                </span>
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-slate-100 p-[3px]">
                  {([20, 24, 28] as LogoSize[]).map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => onUpdateConfig({ size: sz })}
                      className={`rounded-md py-1.5 text-xs font-medium tabular-nums transition-colors ${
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

              {/* Toggles */}
              <div className="flex flex-col gap-2.5 pt-1">
                <label className="flex items-center justify-between text-[13px] text-slate-800 cursor-pointer">
                  <span>Source category color themes</span>
                  <input
                    type="checkbox"
                    checked={config.categoryTheming}
                    onChange={(e) =>
                      onUpdateConfig({ categoryTheming: e.target.checked })
                    }
                    className="h-4 w-4 accent-blue-600 cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between text-[13px] text-slate-800 cursor-pointer">
                  <span>Verified domain indicator</span>
                  <input
                    type="checkbox"
                    checked={config.showVerifiedBadge}
                    onChange={(e) =>
                      onUpdateConfig({ showVerifiedBadge: e.target.checked })
                    }
                    className="h-4 w-4 accent-blue-600 cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between text-[13px] text-slate-800 cursor-pointer">
                  <span>Subtle container border</span>
                  <input
                    type="checkbox"
                    checked={config.showSubtleBorder}
                    onChange={(e) =>
                      onUpdateConfig({ showSubtleBorder: e.target.checked })
                    }
                    className="h-4 w-4 accent-blue-600 cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between text-[13px] text-slate-800 cursor-pointer">
                  <span>Hover zoom animation</span>
                  <input
                    type="checkbox"
                    checked={config.hoverZoom}
                    onChange={(e) =>
                      onUpdateConfig({ hoverZoom: e.target.checked })
                    }
                    className="h-4 w-4 accent-blue-600 cursor-pointer"
                  />
                </label>
                <label className="flex items-center justify-between text-[13px] text-slate-800 cursor-pointer">
                  <span>Show monogram for personal email</span>
                  <input
                    type="checkbox"
                    checked={config.personalEmailMode !== 'hide'}
                    onChange={(e) =>
                      onUpdateConfig({
                        personalEmailMode: e.target.checked ? 'monogram' : 'hide',
                      })
                    }
                    className="h-4 w-4 accent-blue-600 cursor-pointer"
                  />
                </label>
              </div>

              <div className="flex items-center justify-between border-t border-slate-200 pt-2.5 text-[11px] text-slate-500">
                <span>
                  {config.enabled
                    ? 'Active · Synced'
                    : 'Paused'}
                </span>
                <a
                  href="https://aayush-ki-pehchan.vercel.app/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-slate-600 hover:text-blue-600 transition-colors"
                >
                  By Aayush
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
