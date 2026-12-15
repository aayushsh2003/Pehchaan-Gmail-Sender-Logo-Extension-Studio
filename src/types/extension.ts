export type LogoShape = 'circle' | 'rounded' | 'square';
export type LogoSize = 20 | 24 | 28;
export type PersonalEmailMode = 'monogram' | 'hide';
export type GmailTheme = 'light' | 'dark';

export type EmailSourceType =
  | 'exams'
  | 'banking'
  | 'learning'
  | 'website'
  | 'transactional'
  | 'social'
  | 'promotional'
  | 'personal';

export type InboxFilter = 'all' | EmailSourceType;
export type InboxGroupingMode = 'grouped' | 'list';

export type CustomRuleLogoMode =
  | 'preset'
  | 'monogram'
  | 'icon'
  | 'url'
  | 'upload';

export type LogoResolutionSource =
  | 'gmail-native'
  | 'custom-upload'
  | 'custom-url'
  | 'custom-icon'
  | 'custom-monogram'
  | 'preset-emblem'
  | 'domain-favicon'
  | 'monogram-fallback';

export type CustomRuleIconKey =
  | 'building'
  | 'card'
  | 'shield'
  | 'bag'
  | 'code'
  | 'file'
  | 'globe'
  | 'bell';

export interface CustomDomainRule {
  id: string;
  /** Optional exact sender email address (takes precedence over domain-wide matching) */
  senderEmail?: string;
  /** Sender domain or subdomain pattern (e.g. sbi.co.in, alerts.sbi.co.in) */
  domain: string;
  /** Display organization name */
  label: string;
  /** Custom monogram text override when logoMode === 'monogram' */
  monogramText?: string;
  /** Badge accent or fill color */
  color: string;
  logoMode?: CustomRuleLogoMode;
  iconKey?: CustomRuleIconKey;
  /** Verified HTTPS image URL */
  customImageUrl?: string;
  /** Locally uploaded PNG/JPG/WebP/SVG data URI */
  uploadedLogoDataUrl?: string;
  sourceType?: EmailSourceType;
  /** Optional Gmail label expectation/association without replacing existing Gmail labels */
  gmailLabel?: string;
  /** Higher number wins on equal specificity; user rules default to 50, presets to 10 */
  priority?: number;
  /** Toggle rule on/off without removing it */
  enabled?: boolean;
  /** Marks built-in 17 Indian presets vs user-authored rules */
  isPreset?: boolean;
}

export interface GmailLabelRule {
  id: string;
  labelName: string;
  description: string;
  color: string;
  /** Optional subtle surface tint in Gmail rows/cards when this label is present */
  applyTint?: boolean;
  /** Optional badge border highlight */
  showBadge?: boolean;
  /** Optional fallback category only if sender is unclassified; never overrides verified sender identity */
  targetSource?: EmailSourceType;
  enabled?: boolean;
}

export type CategoryColorMap = Record<EmailSourceType, string>;

export interface ExtensionConfig {
  enabled: boolean;
  shape: LogoShape;
  size: LogoSize;
  showVerifiedBadge: boolean;
  showSubtleBorder: boolean;
  hoverZoom: boolean;
  personalEmailMode: PersonalEmailMode;
  gmailTheme: GmailTheme;
  showExtensionLogos: boolean;
  categoryTheming: boolean;
  /** Toggle colored ring around sender logos */
  showLogoRing: boolean;
  /** Toggle soft background row tinting inside inbox */
  showRowTint: boolean;
  /** Toggle inline category badge pill/tag inside inbox rows */
  showCategoryBadge: boolean;
  /** Optional category visibility filter (hidden categories stay unstyled or filtered in studio) */
  enabledCategories: EmailSourceType[];
  groupingMode: InboxGroupingMode;
  categoryColors: CategoryColorMap;
  customRules: CustomDomainRule[];
  labelRules: GmailLabelRule[];
}

export interface MockEmail {
  id: string;
  senderName: string;
  senderEmail: string;
  subject: string;
  snippet: string;
  time: string;
  unread: boolean;
  starred: boolean;
  sourceType: EmailSourceType;
  labels?: string[];
  hasAttachment?: boolean;
  /** Genuine sender/BIMI image already provided by Gmail (Priority 1) */
  existingGmailLogoUrl?: string;
  bodyParagraphs: string[];
}

export interface SvgShapeElement {
  tag: 'path' | 'circle' | 'rect' | 'polygon';
  attrs: Record<string, string | number>;
}

export type VerificationStatus =
  | 'verified-svg'
  | 'verified-emblem'
  | 'domain-favicon';

export interface BrandDefinition {
  domain: string;
  name: string;
  bgColor: string;
  fgColor: string;
  verified: boolean;
  defaultSource: EmailSourceType;
  attribution: string;
  verificationStatus: VerificationStatus;
  officialPortal: string;
  svgPath?: string;
  svgPaths?: string[];
  svgElements?: SvgShapeElement[];
  badgeText?: string;
  badgeAccentColor?: string;
  domains?: string[];
  domainPatterns?: string[];
  senderPatterns?: string[];
  viewBox?: string;
}

export interface RuleMatchResolution {
  senderEmail: string;
  domain: string;
  fullHost: string;
  organizationName: string;
  matchedRule: CustomDomainRule | null;
  matchedBrand: BrandDefinition | null;
  matchReason:
    | 'gmail-native-logo'
    | 'user-exact-email'
    | 'user-domain'
    | 'preset-exact-email'
    | 'preset-domain'
    | 'registry-domain'
    | 'registry-subdomain'
    | 'personal-webmail'
    | 'favicon-fallback'
    | 'monogram-fallback';
  logoSource: LogoResolutionSource;
  logoSourceLabel: string;
  category: EmailSourceType;
  categoryReason: string;
  matchedLabels: GmailLabelRule[];
  unmatchedLabels: string[];
  allLabels: string[];
}
