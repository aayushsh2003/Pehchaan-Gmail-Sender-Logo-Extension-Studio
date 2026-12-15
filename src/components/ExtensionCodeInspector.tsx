import { useMemo, useState } from 'react';
import { Copy, Check, FileCode2, Download } from 'lucide-react';
import { ExtensionConfig } from '../types/extension';
import { generateExtensionFiles } from '../utils/extensionGenerator';

interface ExtensionCodeInspectorProps {
  config: ExtensionConfig;
  onDownloadZip: () => void;
  isDownloading: boolean;
}

export function ExtensionCodeInspector({
  config,
  onDownloadZip,
  isDownloading,
}: ExtensionCodeInspectorProps) {
  const files = useMemo(() => generateExtensionFiles(config), [config]);
  const [activePath, setActivePath] = useState<string>(files[0].path);
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const activeFile =
    files.find((f) => f.path === activePath) || files[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.content);
      setCopiedPath(activeFile.path);
      setTimeout(() => setCopiedPath(null), 1800);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const lineCount = activeFile.content.split('\n').length;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-xl font-semibold text-slate-900">
            Generated Chrome Extension Source
          </h2>
          <p className="text-sm text-slate-600 mt-1">
            Every visual setting and custom domain override is compiled directly into this Manifest V3 package.
          </p>
        </div>

        <button
          type="button"
          onClick={onDownloadZip}
          disabled={isDownloading}
          className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
        >
          <Download className="h-4 w-4" />
          {isDownloading ? 'Packaging ZIP...' : 'Download Ready-to-Load .zip'}
        </button>
      </div>

      <div className="grid grid-cols-1 overflow-hidden rounded-xl border border-slate-200 bg-white lg:grid-cols-12 min-w-0">
        {/* File Tree */}
        <div className="border-b border-slate-200 bg-slate-50/70 p-2.5 sm:p-3 lg:col-span-3 lg:border-r lg:border-b-0 min-w-0">
          <div className="px-2 pb-2 text-xs font-semibold text-slate-500">
            Package files · {files.length}
          </div>
          <nav className="flex flex-row gap-1 overflow-x-auto pb-1 lg:pb-0 lg:flex-col">
            {files.map((file) => {
              const isActive = file.path === activeFile.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => setActivePath(file.path)}
                  className={`flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg px-3 py-2 text-left font-mono text-xs transition-colors ${
                    isActive
                      ? 'bg-white font-semibold text-blue-600 shadow-xs ring-1 ring-slate-200'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <FileCode2 className="h-3.5 w-3.5 shrink-0 opacity-70" />
                  <span>{file.path}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Code Viewer */}
        <div className="flex flex-col lg:col-span-9 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-white px-3.5 sm:px-4 py-3">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs">
                <span className="font-mono font-semibold text-slate-900 truncate">
                  {activeFile.path}
                </span>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="text-slate-500 tabular-nums shrink-0">
                  {lineCount} lines
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5 truncate">
                {activeFile.description}
              </p>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            >
              {copiedPath === activeFile.path ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy File
                </>
              )}
            </button>
          </div>

          <div className="max-h-[420px] sm:max-h-[540px] overflow-auto bg-[#0F172A] p-3 sm:p-4 text-slate-100">
            <pre className="font-mono text-[11px] sm:text-xs leading-relaxed">
              <code>{activeFile.content}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
