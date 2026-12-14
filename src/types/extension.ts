export type LogoShape = 'circle' | 'rounded' | 'square';
export type LogoSize = 20 | 24 | 28;
export type PersonalEmailMode = 'monogram' | 'hide';
export type GmailTheme = 'light' | 'dark';
export type EmailSourceType = 'transactional' | 'social' | 'promotional' | 'personal';
export type InboxFilter = 'all' | EmailSourceType;
export type InboxGroupingMode = 'grouped' | 'list';

export type CustomRuleLogoMode = 'monogram' | 'icon' | 'url';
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
  domain: string;
  label: string;
  color: string;
  logoMode?: CustomRuleLogoMode;
  iconKey?: CustomRuleIconKey;
  customImageUrl?: string;
  sourceType?: EmailSourceType;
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
  groupingMode: InboxGroupingMode;
  categoryColors: CategoryColorMap;
  customRules: CustomDomainRule[];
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
  hasAttachment?: boolean;
  bodyParagraphs: string[];
}

export interface BrandDefinition {
  domain: string;
  name: string;
  bgColor: string;
  fgColor: string;
  verified: boolean;
  defaultSource: EmailSourceType;
  svgPath: string;
  viewBox?: string;
}
