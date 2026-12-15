import { useState, FormEvent } from 'react';
import {
  Search,
  Star,
  Paperclip,
  ArrowLeft,
  Mail,
  MailOpen,
  Trash2,
  Sun,
  Moon,
  Plus,
  RotateCw,
  Inbox,
  Receipt,
  Users,
  Megaphone,
  User,
  LayoutGrid,
  List,
  GraduationCap,
  Landmark,
  BookOpen,
  Globe,
  Tag,
  Menu,
  X,
} from 'lucide-react';
import {
  EmailSourceType,
  ExtensionConfig,
  InboxFilter,
  MockEmail,
} from '../types/extension';
import {
  ALL_CATEGORIES,
  SOURCE_CATEGORY_META,
  doesLabelMatchRuleName,
  extractDomainFromEmail,
  findMatchingLabelRules,
  hexToRgba,
  resolveEmailSource,
} from '../data/brands';
import { SenderLogo } from './SenderLogo';

interface GmailPreviewProps {
  emails: MockEmail[];
  config: ExtensionConfig;
  onUpdateConfig: (partial: Partial<ExtensionConfig>) => void;
  onToggleStar: (id: string) => void;
  onToggleRead: (id: string) => void;
  onDeleteEmail: (id: string) => void;
  onSimulateIncoming: (
    senderName: string,
    senderEmail: string,
    subject: string,
    sourceOverride?: EmailSourceType | 'auto',
    labels?: string[],
    existingGmailLogoUrl?: string
  ) => void;
}

const SAMPLE_GMAIL_BIMI_SVG =
  'data:image/svg+xml;utf8,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"%3E%3Crect width="24" height="24" rx="4" fill="%230A66C2"/%3E%3Cpath fill="%23FFFFFF" d="M7.5 10h2.4v7.5H7.5V10zm1.2-3.8a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8zM11.6 10h2.3v1c.3-.6 1.1-1.2 2.2-1.2 2.4 0 2.8 1.6 2.8 3.6v4.1h-2.4v-3.6c0-.9 0-2-1.2-2s-1.4.9-1.4 1.9v3.7h-2.3V10z"/%3E%3C/svg%3E';

const PRESET_SENDERS: {
  name: string;
  email: string;
  subject: string;
  source?: EmailSourceType | 'auto';
  labels?: string[];
  existingGmailLogoUrl?: string;
}[] = [
  {
    name: 'SBI Exam',
    email: 'crpd@sbi.co.in',
    subject: 'SBI PO Recruitment: Preliminary Admit Card Live',
    source: 'exams',
    labels: ['Exam Registrations'],
  },
  {
    name: 'IBPS',
    email: 'noreply@ibps.in',
    subject: 'IBPS CRP RRB Officer Scale-I: Admit Card',
    source: 'exams',
    labels: ['Exam Registrations'],
  },
  {
    name: 'SSC',
    email: 'helpdesk@ssc.gov.in',
    subject: 'SSC JE Paper-II Admit Card & Exam City Released',
    source: 'exams',
    labels: ['Exam Registrations'],
  },
  {
    name: 'ISRO',
    email: 'icrb@isro.gov.in',
    subject: 'ISRO ICRB Scientist/Engineer Interview Call Letter',
    source: 'exams',
    labels: ['Exam Registrations'],
  },
  {
    name: 'BARC',
    email: 'support@barconlineexam.com',
    subject: 'BARC OCES-2026 Screening Test Result Declared',
    source: 'exams',
    labels: ['Exam Registrations'],
  },
  {
    name: 'RRB JE',
    email: 'rrb@rrbcdg.gov.in',
    subject: 'RRB JE CEN 03/2024: CBT-II Exam City Slip Live',
    source: 'exams',
    labels: ['Exam Registrations'],
  },
  {
    name: 'NPTEL',
    email: 'onlinecourses@nptel.ac.in',
    subject: 'NPTEL Hall Ticket Released for Registered Course',
    source: 'learning',
    labels: ['Nptel', 'Exam Registrations'],
  },
  {
    name: 'GATE',
    email: 'gate@iisc.ac.in',
    subject: 'GATE GOAPS Scorecard Available for Download',
    source: 'learning',
    labels: ['Exam Registrations'],
  },
  {
    name: 'Vercel',
    email: 'ship@vercel.com',
    subject: 'Deployment live on https://aayush-ki-pehchan.vercel.app/',
    source: 'website',
    labels: ['Aayush ki Mehnat'],
  },
  {
    name: 'LinkedIn (Gmail BIMI)',
    email: 'messages-noreply@linkedin.com',
    subject: 'Recruiter profile views summary',
    source: 'social',
    existingGmailLogoUrl: SAMPLE_GMAIL_BIMI_SVG,
  },
];

function SourceIcon({
  type,
  color,
}: {
  type: EmailSourceType;
  color: string;
}) {
  const props = { className: 'h-3.5 w-3.5 shrink-0', style: { color } };
  switch (type) {
    case 'exams':
      return <GraduationCap {...props} />;
    case 'banking':
      return <Landmark {...props} />;
    case 'learning':
      return <BookOpen {...props} />;
    case 'website':
      return <Globe {...props} />;
    case 'transactional':
      return <Receipt {...props} />;
    case 'social':
      return <Users {...props} />;
    case 'promotional':
      return <Megaphone {...props} />;
    case 'personal':
      return <User {...props} />;
  }
}

export function GmailPreview({
  emails,
  config,
  onUpdateConfig,
  onToggleStar,
  onToggleRead,
  onDeleteEmail,
  onSimulateIncoming,
}: GmailPreviewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<InboxFilter>('all');
  const [activeLabel, setActiveLabel] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [openEmailId, setOpenEmailId] = useState<string | null>(null);

  const [newSenderEmail, setNewSenderEmail] = useState('');
  const [newSenderName, setNewSenderName] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newSourceOverride, setNewSourceOverride] = useState<
    EmailSourceType | 'auto'
  >('auto');
  const [selectedTestLabels, setSelectedTestLabels] = useState<string[]>([]);
  const [simulateNativeGmailLogo, setSimulateNativeGmailLogo] = useState(false);
  const [showComposerBar, setShowComposerBar] = useState(false);
  const [mobileRailOpen, setMobileRailOpen] = useState(false);

  const isDark = config.gmailTheme === 'dark';

  const getEffectiveSource = (email: MockEmail): EmailSourceType =>
    resolveEmailSource(email, config.customRules, config.labelRules);

  const filteredEmails = emails.filter((email) => {
    const effectiveSource = getEffectiveSource(email);
    const matchesCategoryVisibility =
      activeFilter !== 'all' ||
      config.enabledCategories.includes(effectiveSource);
    const matchesFilter =
      activeFilter === 'all' || effectiveSource === activeFilter;
    const matchesLabel =
      !activeLabel ||
      (email.labels || []).some((l) =>
        doesLabelMatchRuleName(l, activeLabel)
      );
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      email.senderName.toLowerCase().includes(q) ||
      email.senderEmail.toLowerCase().includes(q) ||
      email.subject.toLowerCase().includes(q) ||
      email.snippet.toLowerCase().includes(q) ||
      (email.labels || []).some((l) => l.toLowerCase().includes(q)) ||
      SOURCE_CATEGORY_META[effectiveSource].label.toLowerCase().includes(q);
    return (
      matchesCategoryVisibility &&
      matchesFilter &&
      matchesLabel &&
      matchesQuery
    );
  });

  const openEmail = emails.find((e) => e.id === openEmailId) || null;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleTestLabel = (labelName: string) => {
    setSelectedTestLabels((prev) =>
      prev.includes(labelName)
        ? prev.filter((l) => l !== labelName)
        : [...prev, labelName]
    );
  };

  const handleSimulateSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmedEmail = newSenderEmail.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@')) return;

    const domain = extractDomainFromEmail(trimmedEmail);
    const derivedName =
      newSenderName.trim() ||
      domain
        .split('.')[0]
        .replace(/^\w/, (c) => c.toUpperCase());

    const derivedSubject =
      newSubject.trim() || `Incoming update from ${derivedName}`;

    onSimulateIncoming(
      derivedName,
      trimmedEmail,
      derivedSubject,
      newSourceOverride,
      selectedTestLabels,
      simulateNativeGmailLogo ? SAMPLE_GMAIL_BIMI_SVG : undefined
    );
    setNewSenderEmail('');
    setNewSenderName('');
    setNewSubject('');
    setNewSourceOverride('auto');
    setSelectedTestLabels([]);
    setSimulateNativeGmailLogo(false);
    setShowComposerBar(false);
    setActiveFilter('all');
    setActiveLabel(null);
  };

  const countBySource = (source: InboxFilter) =>
    emails.filter(
      (e) => source === 'all' || getEffectiveSource(e) === source
    ).length;

  const unreadCountBySource = (source: InboxFilter) =>
    emails.filter(
      (e) => e.unread && (source === 'all' || getEffectiveSource(e) === source)
    ).length;

  const countByLabel = (labelName: string) =>
    emails.filter((e) =>
      (e.labels || []).some((l) => doesLabelMatchRuleName(l, labelName))
    ).length;

  const renderEmailRow = (email: MockEmail, groupedMode = false) => {
    const isSelected = selectedIds.has(email.id);
    const effectiveSource = getEffectiveSource(email);
    const isCategoryVisible = config.enabledCategories.includes(effectiveSource);
    const matchedLabels = findMatchingLabelRules(email.labels, config.labelRules);
    const catColor = config.categoryColors[effectiveSource];
    const catLabel = SOURCE_CATEGORY_META[effectiveSource].shortLabel;
    const themed =
      config.categoryTheming &&
      config.showExtensionLogos &&
      config.enabled &&
      isCategoryVisible;

    const tintedLabel = matchedLabels.find((l) => l.applyTint !== false);

    const rowBgStyle =
      themed && config.showRowTint
        ? {
            backgroundColor: hexToRgba(
              catColor,
              email.unread ? (isDark ? 0.11 : 0.05) : isDark ? 0.04 : 0.02
            ),
          }
        : undefined;

    const fallbackRowClass =
      !themed || !config.showRowTint
        ? email.unread
          ? isDark
            ? 'bg-[#202026]'
            : 'bg-white'
          : isDark
          ? 'bg-[#17171B]'
          : 'bg-[#F8FAFC]'
        : '';

    const rawLabels = email.labels || [];

    return (
      <div
        key={email.id}
        onClick={() => {
          if (email.unread) onToggleRead(email.id);
          setOpenEmailId(email.id);
        }}
        style={rowBgStyle}
        className={`group flex cursor-pointer items-start sm:items-center gap-2.5 sm:gap-3 px-3 sm:px-3.5 py-2.5 text-[13px] transition-colors ${fallbackRowClass} ${
          isDark ? 'hover:bg-zinc-800/75' : 'hover:bg-slate-100/80'
        }`}
      >
        {/* Checkbox & Star */}
        <div
          className="flex items-center gap-1.5 sm:gap-2 shrink-0 pt-0.5 sm:pt-0"
          onClick={(e) => e.stopPropagation()}
        >
          <input
            type="checkbox"
            checked={isSelected}
            onChange={() => toggleSelect(email.id)}
            aria-label={`Select email from ${email.senderName}`}
            className="h-3.5 w-3.5 rounded border-slate-300 accent-blue-600 cursor-pointer"
          />
          <button
            type="button"
            onClick={() => onToggleStar(email.id)}
            aria-label={email.starred ? 'Unstar email' : 'Star email'}
            className={`p-0.5 rounded ${
              isDark ? 'hover:bg-white/10' : 'hover:bg-black/5'
            }`}
          >
            <Star
              className={`h-3.5 w-3.5 ${
                email.starred ? 'fill-amber-400 text-amber-400' : 'opacity-35'
              }`}
            />
          </button>
        </div>

        {/* Responsive Body: stacked 2-line card on mobile, classic single-row Gmail on sm+ */}
        <div className="flex flex-1 flex-col gap-1 min-w-0 sm:flex-row sm:items-center sm:gap-3">
          {/* Sender Logo + Sender Name (+ mobile timestamp) */}
          <div className="flex items-center justify-between gap-2 min-w-0 sm:w-48 sm:shrink-0">
            <div className="flex items-center gap-2 sm:gap-2.5 min-w-0">
              <SenderLogo
                senderName={email.senderName}
                senderEmail={email.senderEmail}
                subject={email.subject}
                labels={email.labels}
                sourceType={effectiveSource}
                existingGmailLogoUrl={email.existingGmailLogoUrl}
                config={config}
              />
              <span
                className={`truncate ${
                  email.unread ? 'font-semibold' : 'font-normal opacity-85'
                }`}
              >
                {email.senderName}
              </span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0 sm:hidden">
              {email.hasAttachment && (
                <Paperclip className="h-3 w-3 opacity-50" />
              )}
              <span
                className={`text-[11px] tabular-nums ${
                  email.unread ? 'font-semibold' : 'opacity-65'
                }`}
              >
                {email.time}
              </span>
            </div>
          </div>

          {/* Subject + Independent Gmail Labels + Optional Category Badge + Snippet */}
          <div className="flex flex-wrap sm:flex-nowrap flex-1 items-baseline gap-x-1.5 gap-y-1 min-w-0">
            <span
              className={`truncate max-w-full sm:max-w-none ${
                email.unread ? 'font-semibold' : 'font-normal opacity-90'
              }`}
            >
              {email.subject}
            </span>

            {/* Render ALL recognized or preserved native Gmail labels independently */}
            {rawLabels.map((lblName) => {
              const rule = matchedLabels.find((m) =>
                doesLabelMatchRuleName(lblName, m.labelName)
              );
              if (rule && rule.showBadge === false) return null;
              const badgeColor = rule
                ? rule.color
                : isDark
                ? '#94A3B8'
                : '#475569';
              return (
                <span
                  key={lblName}
                  className="inline-flex items-center gap-1 shrink-0 rounded-[4px] px-1.5 py-[1px] text-[10.5px] font-semibold leading-tight"
                  style={{
                    color: badgeColor,
                    backgroundColor: hexToRgba(
                      badgeColor,
                      isDark ? 0.18 : 0.09
                    ),
                  }}
                  title={`Gmail label: ${lblName}`}
                >
                  <Tag className="h-2.5 w-2.5 shrink-0" />
                  {lblName}
                </span>
              );
            })}

            {!groupedMode && themed && config.showCategoryBadge && (
              <span
                className="inline shrink-0 text-[11px] font-medium"
                style={{
                  color: tintedLabel ? catColor : catColor,
                }}
              >
                · {catLabel}
              </span>
            )}

            <span className="hidden lg:inline truncate text-xs opacity-55">
              — {email.snippet}
            </span>
          </div>

          <p className="sm:hidden truncate text-[11.5px] opacity-60">
            {email.snippet}
          </p>
        </div>

        {/* Desktop Attachment + Time */}
        <div className="hidden sm:flex items-center gap-2.5 shrink-0 pl-2">
          {email.hasAttachment && <Paperclip className="h-3.5 w-3.5 opacity-50" />}
          <span
            className={`text-xs tabular-nums ${
              email.unread ? 'font-semibold' : 'opacity-65'
            }`}
          >
            {email.time}
          </span>
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-4">
      {/* Workspace Action Toolbar above Gmail Window */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => onUpdateConfig({ showExtensionLogos: true })}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                config.showExtensionLogos
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              With Pehchaan
            </button>
            <button
              type="button"
              onClick={() => onUpdateConfig({ showExtensionLogos: false })}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                !config.showExtensionLogos
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Standard Gmail
            </button>
          </div>

          <div className="flex items-center gap-1 rounded-lg border border-slate-200 bg-white p-1">
            <button
              type="button"
              onClick={() => onUpdateConfig({ groupingMode: 'grouped' })}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                config.groupingMode === 'grouped'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Grouped Cards
            </button>
            <button
              type="button"
              onClick={() => onUpdateConfig({ groupingMode: 'list' })}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                config.groupingMode === 'list'
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              Chronological
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowComposerBar((v) => !v)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Plus className="h-3.5 w-3.5 text-blue-600" />
            Test Any Domain
          </button>

          <button
            type="button"
            onClick={() =>
              onUpdateConfig({ gmailTheme: isDark ? 'light' : 'dark' })
            }
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
            aria-label="Toggle Gmail theme"
          >
            {isDark ? (
              <>
                <Sun className="h-3.5 w-3.5 text-amber-500" />
                Light Gmail
              </>
            ) : (
              <>
                <Moon className="h-3.5 w-3.5 text-slate-600" />
                Dark Gmail
              </>
            )}
          </button>
        </div>
      </div>

      {/* Interactive Incoming Email Tester */}
      {showComposerBar && (
        <form
          onSubmit={handleSimulateSubmit}
          className="rounded-xl border border-slate-200 bg-white p-4"
        >
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Simulate incoming email &amp; multi-label state
                </h3>
                <p className="text-xs text-slate-500">
                  Test domain logo verification, category assignment, and existing Gmail label combinations.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {PRESET_SENDERS.map((preset) => (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => {
                      onSimulateIncoming(
                        preset.name,
                        preset.email,
                        preset.subject,
                        preset.source || 'auto',
                        preset.labels || [],
                        preset.existingGmailLogoUrl
                      );
                      setShowComposerBar(false);
                    }}
                    className="whitespace-nowrap rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-100 transition-colors"
                  >
                    + {preset.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-12">
              <input
                type="email"
                required
                placeholder="sender@sbi.co.in"
                value={newSenderEmail}
                onChange={(e) => setNewSenderEmail(e.target.value)}
                className="sm:col-span-4 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                placeholder="Sender name (optional)"
                value={newSenderName}
                onChange={(e) => setNewSenderName(e.target.value)}
                className="sm:col-span-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
              <input
                type="text"
                placeholder="Subject line (optional)"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                className="sm:col-span-3 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:outline-none"
              />
              <select
                value={newSourceOverride}
                onChange={(e) =>
                  setNewSourceOverride(
                    e.target.value as EmailSourceType | 'auto'
                  )
                }
                aria-label="Category"
                className="sm:col-span-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-medium text-slate-700 focus:border-blue-600 focus:bg-white focus:outline-none"
              >
                <option value="auto">Auto category</option>
                {ALL_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {SOURCE_CATEGORY_META[cat].shortLabel}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-slate-600">
                  Attach existing Gmail labels:
                </span>
                {config.labelRules.map((lr) => {
                  const active = selectedTestLabels.includes(lr.labelName);
                  return (
                    <button
                      key={lr.id}
                      type="button"
                      onClick={() => toggleTestLabel(lr.labelName)}
                      className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors ${
                        active
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <Tag
                        className="h-3 w-3"
                        style={{ color: active ? '#FFFFFF' : lr.color }}
                      />
                      {lr.labelName}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={simulateNativeGmailLogo}
                    onChange={(e) => setSimulateNativeGmailLogo(e.target.checked)}
                    className="h-3.5 w-3.5 accent-blue-600"
                  />
                  Has existing Gmail logo (Priority 1)
                </label>

                <button
                  type="submit"
                  className="whitespace-nowrap rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-blue-700 transition-colors"
                >
                  Simulate Mail
                </button>
              </div>
            </div>
          </div>
        </form>
      )}

      {/* Simulated Gmail Browser Frame */}
      <div
        className={`overflow-hidden rounded-xl border transition-colors ${
          isDark
            ? 'border-zinc-800 bg-[#111113] text-zinc-100'
            : 'border-slate-200 bg-[#F6F8FC] text-slate-900'
        }`}
      >
        {/* Gmail Search Header */}
        <div
          className={`flex items-center justify-between gap-2 sm:gap-4 border-b px-3 sm:px-4 py-2.5 ${
            isDark
              ? 'border-zinc-800 bg-[#18181B]'
              : 'border-slate-200/80 bg-[#F6F8FC]'
          }`}
        >
          <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMobileRailOpen((v) => !v)}
              aria-label={mobileRailOpen ? 'Close Gmail folders and labels' : 'Open Gmail folders and labels'}
              aria-expanded={mobileRailOpen}
              className={`md:hidden inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                isDark
                  ? 'text-zinc-300 hover:bg-zinc-800'
                  : 'text-slate-700 hover:bg-slate-200/70'
              }`}
            >
              {mobileRailOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <svg width="20" height="15" viewBox="0 0 24 18" aria-hidden="true">
                <path
                  fill="#EA4335"
                  d="M2 18h3V9l7 5 7-5v9h3V3.5C22 1.6 19.8.5 18.2 1.7L12 6.3 5.8 1.7C4.2.5 2 1.6 2 3.5V18z"
                />
                <path fill="#4285F4" d="M2 18h3V9L2 6.8V18z" />
                <path fill="#34A853" d="M19 18h3V6.8L19 9v9z" />
              </svg>
              <span className="hidden sm:inline font-display text-sm font-semibold tracking-tight">
                Gmail
              </span>
            </div>

            <div
              className={`flex items-center gap-2 rounded-lg px-2.5 sm:px-3 py-1.5 w-full max-w-md min-w-0 border ${
                isDark
                  ? 'border-zinc-700 bg-zinc-900 text-zinc-100'
                  : 'border-slate-200 bg-[#EAF1FB] text-slate-800'
              }`}
            >
              <Search className="h-3.5 w-3.5 shrink-0 opacity-60" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search sender, domain, or label"
                className="w-full min-w-0 bg-transparent text-xs focus:outline-none placeholder:opacity-65"
              />
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-3 text-xs opacity-70 tabular-nums shrink-0">
            {activeLabel && (
              <>
                <span className="font-mono text-[11px]">
                  #label/{encodeURIComponent(activeLabel)}
                </span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>{filteredEmails.length} conversations</span>
          </div>
        </div>

        {/* Mobile Folders & Existing Gmail Labels Drawer */}
        {mobileRailOpen && (
          <div
            className={`md:hidden border-b px-3 py-3 flex flex-col gap-3 ${
              isDark
                ? 'border-zinc-800 bg-[#141417]'
                : 'border-slate-200/80 bg-[#F6F8FC]'
            }`}
          >
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setOpenEmailId(null);
                  setActiveFilter('all');
                  setActiveLabel(null);
                  setMobileRailOpen(false);
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  activeFilter === 'all' && !activeLabel && !openEmailId
                    ? isDark
                      ? 'bg-blue-500/20 text-blue-300'
                      : 'bg-[#D3E3FD] text-[#041E49]'
                    : isDark
                    ? 'bg-zinc-900 text-zinc-300'
                    : 'bg-white text-slate-700 border border-slate-200'
                }`}
              >
                <Inbox className="h-3.5 w-3.5" />
                Inbox ({unreadCountBySource('all')})
              </button>
              {config.labelRules.map((lr) => {
                const isLblActive =
                  activeLabel?.toLowerCase() === lr.labelName.toLowerCase() &&
                  !openEmailId;
                return (
                  <button
                    key={lr.id}
                    type="button"
                    onClick={() => {
                      setOpenEmailId(null);
                      setActiveFilter('all');
                      setActiveLabel(isLblActive ? null : lr.labelName);
                      setMobileRailOpen(false);
                    }}
                    style={
                      isLblActive
                        ? {
                            backgroundColor: hexToRgba(
                              lr.color,
                              isDark ? 0.24 : 0.14
                            ),
                            borderColor: hexToRgba(lr.color, 0.4),
                          }
                        : undefined
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      isLblActive
                        ? ''
                        : isDark
                        ? 'border-zinc-800 bg-zinc-900 text-zinc-300'
                        : 'border-slate-200 bg-white text-slate-700'
                    }`}
                  >
                    <Tag className="h-3 w-3 shrink-0" style={{ color: lr.color }} />
                    <span>{lr.labelName}</span>
                    <span className="tabular-nums opacity-65">
                      {countByLabel(lr.labelName)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Gmail Body: Compact Rail + Inbox List or Reader */}
        <div className="flex min-h-[420px] sm:min-h-[580px]">
          {/* Left Gmail Rail */}
          <aside
            className={`hidden md:flex w-52 shrink-0 flex-col gap-1 border-r p-3 ${
              isDark
                ? 'border-zinc-800 bg-[#141417]'
                : 'border-slate-200/70 bg-[#F6F8FC]'
            }`}
          >
            <button
              type="button"
              onClick={() => {
                setOpenEmailId(null);
                setActiveFilter('all');
                setActiveLabel(null);
              }}
              className={`flex items-center justify-between rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                activeFilter === 'all' && !activeLabel && !openEmailId
                  ? isDark
                    ? 'bg-blue-500/20 text-blue-300'
                    : 'bg-[#D3E3FD] text-[#041E49]'
                  : isDark
                  ? 'text-zinc-400 hover:bg-zinc-800/70'
                  : 'text-slate-700 hover:bg-slate-200/60'
              }`}
            >
              <span className="flex items-center gap-2">
                <Inbox className="h-3.5 w-3.5" />
                Inbox
              </span>
              <span className="tabular-nums font-semibold">
                {unreadCountBySource('all')}
              </span>
            </button>

            <div className="mt-2 mb-1 px-3 text-[11px] font-medium opacity-50">
              Categories
            </div>

            {ALL_CATEGORIES.map((source) => {
              const active =
                activeFilter === source && !activeLabel && !openEmailId;
              const catColor = config.categoryColors[source];
              const unread = unreadCountBySource(source);
              const total = countBySource(source);

              return (
                <button
                  key={source}
                  type="button"
                  onClick={() => {
                    setOpenEmailId(null);
                    setActiveLabel(null);
                    setActiveFilter(source);
                  }}
                  style={
                    active
                      ? {
                          backgroundColor: hexToRgba(
                            catColor,
                            isDark ? 0.2 : 0.12
                          ),
                          color: isDark ? '#F8FAFC' : '#0F172A',
                        }
                      : undefined
                  }
                  className={`flex items-center justify-between rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? ''
                      : isDark
                      ? 'text-zinc-400 hover:bg-zinc-800/70'
                      : 'text-slate-700 hover:bg-slate-200/60'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <SourceIcon type={source} color={catColor} />
                    <span className="truncate">
                      {SOURCE_CATEGORY_META[source].shortLabel}
                    </span>
                  </span>
                  <span className="tabular-nums opacity-75">
                    {unread > 0 ? unread : total}
                  </span>
                </button>
              );
            })}

            {config.labelRules.length > 0 && (
              <>
                <div className="mt-3 mb-1 px-3 text-[11px] font-medium opacity-50">
                  Existing Gmail labels
                </div>

                {config.labelRules.map((lr) => {
                  const isLblActive =
                    activeLabel?.toLowerCase() === lr.labelName.toLowerCase() &&
                    !openEmailId;
                  const lblCount = countByLabel(lr.labelName);

                  return (
                    <button
                      key={lr.id}
                      type="button"
                      onClick={() => {
                        setOpenEmailId(null);
                        setActiveFilter('all');
                        setActiveLabel(isLblActive ? null : lr.labelName);
                      }}
                      style={
                        isLblActive
                          ? {
                              backgroundColor: hexToRgba(
                                lr.color,
                                isDark ? 0.2 : 0.12
                              ),
                              color: isDark ? '#F8FAFC' : '#0F172A',
                            }
                          : undefined
                      }
                      className={`flex items-center justify-between rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                        isLblActive
                          ? ''
                          : isDark
                          ? 'text-zinc-400 hover:bg-zinc-800/70'
                          : 'text-slate-700 hover:bg-slate-200/60'
                      }`}
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <Tag
                          className="h-3.5 w-3.5 shrink-0"
                          style={{ color: lr.color }}
                        />
                        <span className="truncate">{lr.labelName}</span>
                      </span>
                      <span className="tabular-nums opacity-75">
                        {lblCount}
                      </span>
                    </button>
                  );
                })}
              </>
            )}
          </aside>

          {/* Main Gmail Surface */}
          <div
            className={`flex-1 min-w-0 flex flex-col ${
              isDark ? 'bg-[#1A1A1E]' : 'bg-white'
            }`}
          >
            {openEmail ? (
              /* Opened Message / Conversation View */
              (() => {
                const effectiveSource = getEffectiveSource(openEmail);
                const catColor = config.categoryColors[effectiveSource];
                const catLabel = SOURCE_CATEGORY_META[effectiveSource].label;
                const themed =
                  config.categoryTheming &&
                  config.enabledCategories.includes(effectiveSource);
                const matchedLabels = findMatchingLabelRules(
                  openEmail.labels,
                  config.labelRules
                );

                return (
                  <div className="flex flex-col h-full p-3.5 sm:p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-3.5 sm:pb-4">
                      <button
                        type="button"
                        onClick={() => setOpenEmailId(null)}
                        className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                          isDark
                            ? 'text-zinc-300 hover:bg-zinc-800'
                            : 'text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        <ArrowLeft className="h-3.5 w-3.5" />
                        Back to Inbox
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onToggleRead(openEmail.id)}
                          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                            isDark
                              ? 'text-zinc-300 hover:bg-zinc-800'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {openEmail.unread ? (
                            <>
                              <MailOpen className="h-3.5 w-3.5" />
                              Mark read
                            </>
                          ) : (
                            <>
                              <Mail className="h-3.5 w-3.5" />
                              Mark unread
                            </>
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteEmail(openEmail.id);
                            setOpenEmailId(null);
                          }}
                          className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-red-600 transition-colors ${
                            isDark ? 'hover:bg-zinc-800' : 'hover:bg-red-50'
                          }`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </div>
                    </div>

                    <div
                      className="rounded-xl border overflow-hidden"
                      style={{
                        borderColor: themed
                          ? hexToRgba(catColor, isDark ? 0.4 : 0.28)
                          : isDark
                          ? '#27272A'
                          : '#E2E8F0',
                        backgroundColor: themed
                          ? hexToRgba(catColor, isDark ? 0.05 : 0.02)
                          : undefined,
                      }}
                    >
                      <div
                        className="border-b px-4 py-3.5 sm:px-6 sm:py-4 flex flex-col gap-2.5 sm:gap-3"
                        style={{
                          borderColor: themed
                            ? hexToRgba(catColor, isDark ? 0.24 : 0.16)
                            : isDark
                            ? '#27272A'
                            : '#F1F5F9',
                          backgroundColor: themed
                            ? hexToRgba(catColor, isDark ? 0.12 : 0.06)
                            : undefined,
                        }}
                      >
                        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
                          <SourceIcon
                            type={effectiveSource}
                            color={themed ? catColor : '#64748B'}
                          />
                          <span style={{ color: themed ? catColor : undefined }}>
                            {catLabel}
                          </span>
                          <span className="opacity-40" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-mono opacity-65 break-all sm:break-normal">
                            {extractDomainFromEmail(openEmail.senderEmail)}
                          </span>

                          {(openEmail.labels || []).map((lblName) => {
                            const rule = matchedLabels.find((m) =>
                              doesLabelMatchRuleName(lblName, m.labelName)
                            );
                            const badgeColor = rule
                              ? rule.color
                              : isDark
                              ? '#CBD5E1'
                              : '#475569';
                            return (
                              <span
                                key={lblName}
                                className="inline-flex items-center gap-1 rounded-[4px] px-1.5 py-0.5 text-[11px] font-semibold"
                                style={{
                                  color: badgeColor,
                                  backgroundColor: hexToRgba(
                                    badgeColor,
                                    isDark ? 0.2 : 0.1
                                  ),
                                }}
                              >
                                <Tag className="h-3 w-3" />
                                {lblName}
                              </span>
                            );
                          })}
                        </div>

                        <h2 className="font-display text-base sm:text-lg font-semibold leading-snug">
                          {openEmail.subject}
                        </h2>
                      </div>

                      <div className="p-4 sm:p-6 flex flex-col gap-4 sm:gap-5">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-4">
                          <div className="flex items-start sm:items-center gap-3 min-w-0">
                            <SenderLogo
                              senderName={openEmail.senderName}
                              senderEmail={openEmail.senderEmail}
                              subject={openEmail.subject}
                              labels={openEmail.labels}
                              sourceType={effectiveSource}
                              existingGmailLogoUrl={openEmail.existingGmailLogoUrl}
                              config={config}
                              sizeOverride={36}
                            />
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-sm">
                                <span className="font-semibold">
                                  {openEmail.senderName}
                                </span>
                                <span className="font-mono text-xs opacity-60 break-all sm:truncate">
                                  &lt;{openEmail.senderEmail}&gt;
                                </span>
                              </div>
                              <div className="text-xs opacity-60 mt-0.5">
                                to me · Verified sender identity &amp; {catLabel} theme
                              </div>
                            </div>
                          </div>

                          <span className="text-xs opacity-65 tabular-nums shrink-0 self-end sm:self-center">
                            {openEmail.time}
                          </span>
                        </div>

                        <div
                          className={`border-t pt-4 sm:pt-5 flex flex-col gap-3 text-sm leading-relaxed ${
                            isDark
                              ? 'border-zinc-800 text-zinc-300'
                              : 'border-slate-200/70 text-slate-700'
                          }`}
                        >
                          {openEmail.bodyParagraphs.map((para, idx) => (
                            <p key={idx}>{para}</p>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })()
            ) : (
              /* Inbox List / Grouped Cards View */
              <>
                {/* Horizontal Category Filter Bar */}
                <div
                  className={`flex items-center justify-between gap-2 border-b px-2 sm:px-3 ${
                    isDark ? 'border-zinc-800' : 'border-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-1 overflow-x-auto min-w-0">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveFilter('all');
                        setActiveLabel(null);
                      }}
                      className={`relative whitespace-nowrap shrink-0 px-3 py-2.5 text-xs font-medium transition-colors ${
                        activeFilter === 'all' && !activeLabel
                          ? isDark
                            ? 'text-blue-400'
                            : 'text-blue-600'
                          : isDark
                          ? 'text-zinc-400 hover:text-zinc-200'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      All ({countBySource('all')})
                      {activeFilter === 'all' && !activeLabel && (
                        <span className="absolute inset-x-2 bottom-0 h-[2px] rounded-t bg-blue-600" />
                      )}
                    </button>

                    {ALL_CATEGORIES.map((source) => {
                      const active = activeFilter === source && !activeLabel;
                      const catColor = config.categoryColors[source];
                      const count = countBySource(source);
                      if (count === 0 && !active) return null;
                      return (
                        <button
                          key={source}
                          type="button"
                          onClick={() => {
                            setActiveFilter(source);
                            setActiveLabel(null);
                          }}
                          className={`relative inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 px-2.5 py-2.5 text-xs font-medium transition-colors ${
                            active
                              ? isDark
                                ? 'text-white'
                                : 'text-slate-900'
                              : isDark
                              ? 'text-zinc-400 hover:text-zinc-200'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <SourceIcon type={source} color={catColor} />
                          <span>{SOURCE_CATEGORY_META[source].shortLabel}</span>
                          <span className="tabular-nums opacity-60">
                            {count}
                          </span>
                          {active && (
                            <span
                              className="absolute inset-x-2 bottom-0 h-[2px] rounded-t"
                              style={{ backgroundColor: catColor }}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveFilter('all');
                      setActiveLabel(null);
                    }}
                    className={`${
                      searchQuery || activeFilter !== 'all' || activeLabel
                        ? 'inline-flex'
                        : 'hidden sm:inline-flex'
                    } items-center gap-1 rounded px-2 py-1 text-[11px] opacity-65 hover:opacity-100 transition-opacity shrink-0`}
                    title="Reset search and filters"
                  >
                    <RotateCw className="h-3 w-3" />
                    <span className="hidden sm:inline">Reset</span>
                  </button>
                </div>

                {/* Email Content Area */}
                {filteredEmails.length === 0 ? (
                  <div className="flex flex-1 flex-col items-center justify-center p-8 sm:p-10 text-center">
                    <p className="text-sm font-medium">No matching conversations</p>
                    <p className="mt-1 text-xs opacity-65">
                      Clear your search/category filter or simulate a new incoming email above.
                    </p>
                  </div>
                ) : config.groupingMode === 'grouped' ? (
                  <div className="flex flex-col gap-3 p-2.5 sm:gap-4 sm:p-4">
                    {ALL_CATEGORIES.map((source) => {
                      const groupEmails = filteredEmails.filter(
                        (e) => getEffectiveSource(e) === source
                      );
                      if (groupEmails.length === 0) return null;

                      const catColor = config.categoryColors[source];
                      const catMeta = SOURCE_CATEGORY_META[source];
                      const themed = config.categoryTheming;

                      return (
                        <section
                          key={source}
                          className="overflow-hidden rounded-xl border transition-colors"
                          style={{
                            borderColor: themed
                              ? hexToRgba(catColor, isDark ? 0.35 : 0.26)
                              : isDark
                              ? '#27272A'
                              : '#E2E8F0',
                          }}
                        >
                          <div
                            className="flex items-center justify-between gap-3 border-b px-3 sm:px-4 py-2 sm:py-2.5"
                            style={{
                              backgroundColor: themed
                                ? hexToRgba(catColor, isDark ? 0.16 : 0.08)
                                : isDark
                                ? '#1F2024'
                                : '#F8FAFC',
                              borderColor: themed
                                ? hexToRgba(catColor, isDark ? 0.28 : 0.2)
                                : isDark
                                ? '#27272A'
                                : '#E2E8F0',
                            }}
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <SourceIcon
                                type={source}
                                color={themed ? catColor : '#64748B'}
                              />
                              <h3
                                className="font-display text-xs font-semibold tracking-tight"
                                style={{
                                  color: themed
                                    ? isDark
                                      ? '#F8FAFC'
                                      : catColor
                                    : undefined,
                                }}
                              >
                                {catMeta.label}
                              </h3>
                              <span className="hidden sm:inline text-[11px] opacity-60 truncate">
                                · {catMeta.description}
                              </span>
                            </div>

                            <span className="text-[11px] font-medium opacity-75 tabular-nums shrink-0">
                              {groupEmails.length}{' '}
                              {groupEmails.length === 1 ? 'mail' : 'mails'}
                            </span>
                          </div>

                          <div
                            className={`divide-y ${
                              isDark ? 'divide-zinc-800/80' : 'divide-slate-100'
                            }`}
                          >
                            {groupEmails.map((email) =>
                              renderEmailRow(email, true)
                            )}
                          </div>
                        </section>
                      );
                    })}
                  </div>
                ) : (
                  <div
                    className={`divide-y ${
                      isDark ? 'divide-zinc-800/80' : 'divide-slate-100'
                    }`}
                  >
                    {filteredEmails.map((email) => renderEmailRow(email, false))}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
