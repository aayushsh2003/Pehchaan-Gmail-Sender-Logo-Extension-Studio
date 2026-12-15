import {
  BrandDefinition,
  CategoryColorMap,
  CustomDomainRule,
  CustomRuleIconKey,
  EmailSourceType,
  ExtensionConfig,
  GmailLabelRule,
  LogoResolutionSource,
  MockEmail,
  RuleMatchResolution,
} from '../types/extension';

export const PERSONAL_WEBMAIL_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'yahoo.com',
  'yahoo.co.in',
  'icloud.com',
  'me.com',
  'proton.me',
  'protonmail.com',
  'aol.com',
  'fastmail.com',
  'zohomail.in',
  'rediffmail.com',
]);

export const ALL_CATEGORIES: EmailSourceType[] = [
  'exams',
  'banking',
  'learning',
  'website',
  'transactional',
  'social',
  'promotional',
  'personal',
];

export const DEFAULT_CATEGORY_COLORS: CategoryColorMap = {
  exams: '#B91C1C',
  banking: '#0369A1',
  learning: '#7C3AED',
  website: '#1D4ED8',
  transactional: '#0D9488',
  social: '#4F46E5',
  promotional: '#D97706',
  personal: '#475569',
};

export const DEFAULT_LABEL_RULES: GmailLabelRule[] = [
  {
    id: 'lbl-aayush-mehnat',
    labelName: 'Aayush ki Mehnat',
    description: 'Website-related emails, deployments, and domain alerts',
    color: '#1D4ED8',
    applyTint: true,
    showBadge: true,
    targetSource: 'website',
    enabled: true,
  },
  {
    id: 'lbl-nptel',
    labelName: 'Nptel',
    description: 'NPTEL & SWAYAM courses, assignments, and exam updates',
    color: '#7C3AED',
    applyTint: true,
    showBadge: true,
    targetSource: 'learning',
    enabled: true,
  },
  {
    id: 'lbl-exam-reg',
    labelName: 'Exam Registrations',
    description: 'Applied examinations, admit cards, and hall tickets',
    color: '#B91C1C',
    applyTint: true,
    showBadge: true,
    targetSource: 'exams',
    enabled: true,
  },
];

export const SOURCE_CATEGORY_META: Record<
  EmailSourceType,
  {
    label: string;
    shortLabel: string;
    description: string;
    colorChoices: string[];
  }
> = {
  exams: {
    label: 'Exams & Government',
    shortLabel: 'Exams & Govt',
    description: 'IBPS, SSC, DSSSB, RSSB, RRB, ISRO, BARC, AAI, Coal India, IndianOil, IB & SEBI',
    colorChoices: ['#B91C1C', '#9A3412', '#BE123C', '#1E3A8A'],
  },
  banking: {
    label: 'Banking',
    shortLabel: 'Banking',
    description: 'SBI, Federal Bank, Bank of Baroda & statements',
    colorChoices: ['#0369A1', '#0095D9', '#004C8F', '#EA580C'],
  },
  learning: {
    label: 'Learning & Education',
    shortLabel: 'Learning',
    description: 'NPTEL, GATE, SWAYAM, coursework & academic notices',
    colorChoices: ['#7C3AED', '#6D28D9', '#991B1B', '#2563EB'],
  },
  website: {
    label: 'Website & Projects',
    shortLabel: 'Website',
    description: 'Deployments, portfolio domains & hosting builds',
    colorChoices: ['#1D4ED8', '#0F172A', '#0284C7', '#059669'],
  },
  transactional: {
    label: 'Transactional',
    shortLabel: 'Transactional',
    description: 'Receipts, payouts, billing, security & 2FA',
    colorChoices: ['#0D9488', '#059669', '#0F766E', '#0891B2'],
  },
  social: {
    label: 'Social & Development',
    shortLabel: 'Social & Dev',
    description: 'GitHub, Figma, Linear, Slack & developer threads',
    colorChoices: ['#4F46E5', '#4338CA', '#2563EB', '#5865F2'],
  },
  promotional: {
    label: 'Promotional',
    shortLabel: 'Promotional',
    description: 'Digests, newsletters, offers & announcements',
    colorChoices: ['#D97706', '#EA580C', '#E11D48', '#CA8A04'],
  },
  personal: {
    label: 'Personal',
    shortLabel: 'Personal',
    description: 'Direct messages from individuals',
    colorChoices: ['#475569', '#334155', '#0284C7', '#1E293B'],
  },
};

export const MONOGRAM_PALETTE = [
  { bg: '#1E293B', fg: '#F8FAFC' },
  { bg: '#1D4ED8', fg: '#FFFFFF' },
  { bg: '#0F766E', fg: '#FFFFFF' },
  { bg: '#7C2D12', fg: '#FFF7ED' },
  { bg: '#4338CA', fg: '#FFFFFF' },
  { bg: '#047857', fg: '#FFFFFF' },
  { bg: '#B45309', fg: '#FFFFFF' },
  { bg: '#BE123C', fg: '#FFFFFF' },
];

export const KNOWN_BRANDS: Record<string, BrandDefinition> = {
  // --- 17 Verified Indian Exam Portals, Banks, PSUs & Education ---
  'ibps.in': {
    domain: 'ibps.in',
    domains: ['ibps.in', 'ibpsonline.ibps.in'],
    domainPatterns: ['^([a-z0-9-]+\\.)?ibps\\.in$'],
    senderPatterns: ['^.*ibps.*@(?:[a-z0-9-]+\\.)?(digialm\\.com|ibps\\.in)$'],
    name: 'IBPS',
    bgColor: '#FFFFFF',
    fgColor: '#1E3A8A',
    badgeAccentColor: '#F97316',
    verified: true,
    defaultSource: 'exams',
    officialPortal: 'https://www.ibps.in',
    attribution: 'IBPS Torch & Shield Mark · ibps.in',
    verificationStatus: 'verified-emblem',
    viewBox: '0 0 24 24',
    svgElements: [
      { tag: 'circle', attrs: { cx: 12, cy: 12, r: 9.8, fill: '#1E3A8A' } },
      {
        tag: 'circle',
        attrs: {
          cx: 12,
          cy: 12,
          r: 8.2,
          fill: 'none',
          stroke: '#F97316',
          strokeWidth: 1.3,
        },
      },
      {
        tag: 'path',
        attrs: {
          d: 'M12 5.2C13.6 7 14.3 8.4 13.7 10.2C13.3 11.2 12.5 11.7 12 12C11.5 11.7 10.7 11.2 10.3 10.2C9.7 8.4 10.4 7 12 5.2Z',
          fill: '#FB923C',
        },
      },
      {
        tag: 'path',
        attrs: {
          d: 'M7 13.2C8.8 12.6 10.6 12.8 12 13.7C13.4 12.8 15.2 12.6 17 13.2V17.4C15.2 16.8 13.4 17 12 18C10.6 17 8.8 16.8 7 17.4V13.2Z',
          fill: '#FFFFFF',
        },
      },
    ],
  },
  'sbi.co.in': {
    domain: 'sbi.co.in',
    domains: [
      'sbi.co.in',
      'sbi.bank.in',
      'onlinesbi.sbi',
      'onlinesbi.com',
      'bank.sbi',
    ],
    domainPatterns: ['^([a-z0-9-]+\\.)?sbi\\.(co\\.in|bank\\.in)$'],
    name: 'SBI',
    bgColor: '#FFFFFF',
    fgColor: '#0095D9',
    verified: true,
    defaultSource: 'banking',
    officialPortal: 'https://sbi.co.in',
    attribution: 'SBI Vector Keyhole Emblem · bank.sbi',
    verificationStatus: 'verified-svg',
    viewBox: '0 0 24 24',
    svgElements: [
      { tag: 'circle', attrs: { cx: 12, cy: 12, r: 9.8, fill: '#0095D9' } },
      { tag: 'circle', attrs: { cx: 12, cy: 11.2, r: 2.9, fill: '#FFFFFF' } },
      {
        tag: 'rect',
        attrs: { x: 10.75, y: 13.4, width: 2.5, height: 8.6, fill: '#FFFFFF' },
      },
    ],
  },
  'federalbank.co.in': {
    domain: 'federalbank.co.in',
    domains: ['federalbank.co.in', 'federal.bank.in', 'federalbank.in'],
    domainPatterns: ['^([a-z0-9-]+\\.)?federal(bank)?\\.(co\\.in|bank\\.in|in)$'],
    name: 'Federal Bank',
    bgColor: '#004C8F',
    fgColor: '#FFB81C',
    verified: true,
    defaultSource: 'banking',
    officialPortal: 'https://www.federalbank.co.in',
    attribution: 'Federal Bank Twin-Wave Mark · federalbank.co.in',
    verificationStatus: 'verified-svg',
    viewBox: '0 0 24 24',
    svgElements: [
      {
        tag: 'path',
        attrs: {
          d: 'M3 10.5C6.5 6.5 11.5 6.5 15 10.5C17.5 13.2 19.5 13.2 21.5 11',
          fill: 'none',
          stroke: '#FFB81C',
          strokeWidth: 2.5,
          strokeLinecap: 'round',
        },
      },
      {
        tag: 'path',
        attrs: {
          d: 'M3 15.5C6.5 11.5 11.5 11.5 15 15.5C17.5 18.2 19.5 18.2 21.5 16',
          fill: 'none',
          stroke: '#FFFFFF',
          strokeWidth: 2.2,
          strokeLinecap: 'round',
        },
      },
    ],
  },
  'bankofbaroda.in': {
    domain: 'bankofbaroda.in',
    domains: [
      'bankofbaroda.in',
      'bankofbaroda.bank.in',
      'bankofbaroda.co.in',
      'bobibanking.com',
    ],
    domainPatterns: ['^([a-z0-9-]+\\.)?bankofbaroda\\.(in|co\\.in|bank\\.in)$'],
    name: 'Bank of Baroda',
    bgColor: '#F26522',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'banking',
    officialPortal: 'https://www.bankofbaroda.in',
    attribution: 'Bank of Baroda Rising Sun Mark · bankofbaroda.in',
    verificationStatus: 'verified-svg',
    viewBox: '0 0 24 24',
    svgElements: [
      {
        tag: 'path',
        attrs: {
          d: 'M5 17.5C5 13.6 8.1 10.5 12 10.5C15.9 10.5 19 13.6 19 17.5',
          fill: 'none',
          stroke: '#FFFFFF',
          strokeWidth: 2.1,
          strokeLinecap: 'round',
        },
      },
      {
        tag: 'path',
        attrs: {
          d: 'M8 17.5C8 15.3 9.8 13.5 12 13.5C14.2 13.5 16 15.3 16 17.5',
          fill: 'none',
          stroke: '#FFFFFF',
          strokeWidth: 2.1,
          strokeLinecap: 'round',
        },
      },
      {
        tag: 'path',
        attrs: {
          d: 'M12 4.5V8M7 6.5L9 9M17 6.5L15 9M4.5 10.5L7.5 11.5M19.5 10.5L16.5 11.5',
          fill: 'none',
          stroke: '#FFFFFF',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
        },
      },
    ],
  },
  'ssc.gov.in': {
    domain: 'ssc.gov.in',
    domains: [
      'ssc.gov.in',
      'ssc.nic.in',
      'sscnr.net.in',
      'sscsr.gov.in',
      'sscer.org',
      'sscwr.net',
      'sscmpr.org',
      'sscnwr.org',
      'ssckkr.kar.nic.in',
    ],
    domainPatterns: ['^ssc[a-z0-9-]*\\.(gov\\.in|nic\\.in|net\\.in|org|net)$'],
    senderPatterns: ['^.*ssc.*@(?:[a-z0-9-]+\\.)?(digialm\\.com|gov\\.in|nic\\.in)$'],
    name: 'SSC',
    bgColor: '#FFFFFF',
    fgColor: '#0F2942',
    badgeAccentColor: '#FF9933',
    verified: true,
    defaultSource: 'exams',
    officialPortal: 'https://ssc.gov.in',
    attribution: 'Staff Selection Commission Pillar Crest · ssc.gov.in',
    verificationStatus: 'verified-emblem',
    viewBox: '0 0 24 24',
    svgElements: [
      {
        tag: 'circle',
        attrs: {
          cx: 12,
          cy: 12,
          r: 9.6,
          fill: '#0F2942',
        },
      },
      {
        tag: 'circle',
        attrs: {
          cx: 12,
          cy: 12,
          r: 7.8,
          fill: 'none',
          stroke: '#FF9933',
          strokeWidth: 1.2,
        },
      },
      {
        tag: 'rect',
        attrs: { x: 9.2, y: 15.5, width: 5.6, height: 2, rx: 0.6, fill: '#FFFFFF' },
      },
      {
        tag: 'path',
        attrs: {
          d: 'M10.2 15V9.5H13.8V15M9 9.5H15L13.8 6.8H10.2L9 9.5Z',
          fill: '#FACC15',
        },
      },
      {
        tag: 'circle',
        attrs: { cx: 12, cy: 13.5, r: 1.4, fill: '#0F2942' },
      },
    ],
  },
  'dsssb.delhi.gov.in': {
    domain: 'dsssb.delhi.gov.in',
    domains: ['dsssb.delhi.gov.in', 'dsssbonline.nic.in'],
    domainPatterns: ['^dsssb[a-z0-9-]*\\.(delhi\\.gov\\.in|nic\\.in)$'],
    senderPatterns: ['^.*dsssb.*@(?:[a-z0-9-]+\\.)?(digialm\\.com|delhi\\.gov\\.in|nic\\.in)$'],
    name: 'DSSSB',
    bgColor: '#FFFFFF',
    fgColor: '#881337',
    badgeAccentColor: '#1E3A8A',
    verified: true,
    defaultSource: 'exams',
    officialPortal: 'https://dsssb.delhi.gov.in',
    attribution: 'Delhi Subordinate Services Selection Board · dsssb.delhi.gov.in',
    verificationStatus: 'verified-emblem',
    viewBox: '0 0 24 24',
    svgElements: [
      {
        tag: 'polygon',
        attrs: {
          points: '12,2.5 20.5,6.8 20.5,14.5 12,21.5 3.5,14.5 3.5,6.8',
          fill: '#881337',
        },
      },
      {
        tag: 'path',
        attrs: {
          d: 'M7 14.5H17M8.5 14.5V10.5M12 14.5V9.5M15.5 14.5V10.5M7.5 10.5C9.5 7.2 14.5 7.2 16.5 10.5',
          fill: 'none',
          stroke: '#FFFFFF',
          strokeWidth: 1.6,
          strokeLinecap: 'round',
        },
      },
      {
        tag: 'circle',
        attrs: { cx: 12, cy: 7, r: 1.2, fill: '#FDE047' },
      },
    ],
  },
  'rssb.rajasthan.gov.in': {
    domain: 'rssb.rajasthan.gov.in',
    domains: ['rssb.rajasthan.gov.in', 'rsmssb.rajasthan.gov.in'],
    domainPatterns: ['^(rssb|rsmssb)\\.rajasthan\\.gov\\.in$'],
    senderPatterns: ['^.*(rssb|rsmssb).*@(?:[a-z0-9-]+\\.)?(digialm\\.com|rajasthan\\.gov\\.in|nic\\.in)$'],
    name: 'RSSB',
    bgColor: '#9A3412',
    fgColor: '#FFFFFF',
    badgeAccentColor: '#FBBF24',
    verified: true,
    defaultSource: 'exams',
    officialPortal: 'https://rssb.rajasthan.gov.in',
    attribution: 'Rajasthan Staff Selection Board Crest · rssb.rajasthan.gov.in',
    verificationStatus: 'verified-emblem',
    viewBox: '0 0 24 24',
    svgElements: [
      {
        tag: 'rect',
        attrs: { x: 2.5, y: 2.5, width: 19, height: 19, rx: 4, fill: '#9A3412' },
      },
      {
        tag: 'path',
        attrs: {
          d: 'M6.5 18V11.2C6.5 7.8 9.2 5.8 12 5C14.8 5.8 17.5 7.8 17.5 11.2V18',
          fill: 'none',
          stroke: '#FDE68A',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
        },
      },
      {
        tag: 'path',
        attrs: {
          d: 'M9.5 18V12.5C9.5 10.5 10.7 9.4 12 8.8C13.3 9.4 14.5 10.5 14.5 12.5V18',
          fill: '#FFFFFF',
        },
      },
    ],
  },
  'rrbcdg.gov.in': {
    domain: 'rrbcdg.gov.in',
    domains: [
      'rrbcdg.gov.in',
      'rrbapply.gov.in',
      'rrb.indianrailways.gov.in',
      'indianrailways.gov.in',
      'rrbajmer.gov.in',
      'rrbmumbai.gov.in',
      'rrbkolkata.gov.in',
      'rrballahabad.gov.in',
      'rrbchennai.gov.in',
      'rrbpatna.gov.in',
      'rrbbpl.gov.in',
      'rrbsecunderabad.gov.in',
      'rrbahmedabad.gov.in',
      'rrbbilaspur.gov.in',
      'rrbgkp.gov.in',
      'rrbguwahati.gov.in',
      'rrbjammu.nic.in',
      'rrbmalda.gov.in',
      'rrbmuzaffarpur.gov.in',
      'rrbranchi.gov.in',
      'rrbsiliguri.gov.in',
      'rrbthiruvananthapuram.gov.in',
      'rrbonlinereg.in',
    ],
    domainPatterns: ['^rrb[a-z0-9-]*\\.(gov\\.in|nic\\.in|in)$'],
    senderPatterns: ['^.*rrb.*@(?:[a-z0-9-]+\\.)?(digialm\\.com|gov\\.in|nic\\.in|in)$'],
    name: 'RRB JE',
    bgColor: '#B91C1C',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'exams',
    officialPortal: 'https://www.rrbapply.gov.in',
    attribution: 'Indian Railways RRB Wheel Emblem · rrbapply.gov.in',
    verificationStatus: 'verified-svg',
    viewBox: '0 0 24 24',
    svgElements: [
      {
        tag: 'circle',
        attrs: {
          cx: 12,
          cy: 12,
          r: 8.2,
          fill: 'none',
          stroke: '#FFFFFF',
          strokeWidth: 1.8,
        },
      },
      { tag: 'circle', attrs: { cx: 12, cy: 12, r: 2.2, fill: '#FDE047' } },
      {
        tag: 'path',
        attrs: {
          d: 'M12 4V20M4 12H20M6.3 6.3L17.7 17.7M17.7 6.3L6.3 17.7',
          fill: 'none',
          stroke: '#FFFFFF',
          strokeWidth: 1.4,
          strokeLinecap: 'round',
        },
      },
    ],
  },
  'isro.gov.in': {
    domain: 'isro.gov.in',
    domains: [
      'isro.gov.in',
      'iirs.gov.in',
      'elearning.iirs.gov.in',
      'vssc.gov.in',
      'sac.gov.in',
      'ursc.gov.in',
      'sdsc.gov.in',
      'lpsc.gov.in',
      'nrsc.gov.in',
      'iprc.gov.in',
      'shar.gov.in',
    ],
    domainPatterns: ['^([a-z0-9-]+\\.)?(isro|iirs|vssc|sac|ursc|sdsc|lpsc|nrsc)\\.gov\\.in$'],
    senderPatterns: ['^.*(isro|iirs).*@(?:[a-z0-9-]+\\.)?(digialm\\.com|gov\\.in)$'],
    name: 'ISRO',
    bgColor: '#FFFFFF',
    fgColor: '#FF6B00',
    verified: true,
    defaultSource: 'exams',
    officialPortal: 'https://www.isro.gov.in',
    attribution: 'ISRO Vector Delta Emblem · isro.gov.in',
    verificationStatus: 'verified-svg',
    viewBox: '0 0 24 24',
    svgElements: [
      {
        tag: 'path',
        attrs: {
          d: 'M12 2.5L15.6 13.2H12.9V19.5H11.1V13.2H8.4L12 2.5Z',
          fill: '#FF6B00',
        },
      },
      {
        tag: 'path',
        attrs: {
          d: 'M3.5 16.5C7 9.5 17 9.5 20.5 16.5',
          fill: 'none',
          stroke: '#0072BC',
          strokeWidth: 2.1,
          strokeLinecap: 'round',
        },
      },
      {
        tag: 'path',
        attrs: {
          d: 'M6 19.5C9 14.2 15 14.2 18 19.5',
          fill: 'none',
          stroke: '#0072BC',
          strokeWidth: 1.8,
          strokeLinecap: 'round',
        },
      },
    ],
  },
  'barc.gov.in': {
    domain: 'barc.gov.in',
    domains: ['barc.gov.in', 'barconlineexam.com'],
    domainPatterns: ['^([a-z0-9-]+\\.)?(barc\\.gov\\.in|barconlineexam\\.com)$'],
    senderPatterns: ['^.*barc.*@(?:[a-z0-9-]+\\.)?(digialm\\.com|gov\\.in)$'],
    name: 'BARC',
    bgColor: '#0F4C5C',
    fgColor: '#5EEAD4',
    verified: true,
    defaultSource: 'exams',
    officialPortal: 'https://www.barc.gov.in',
    attribution: 'Bhabha Atomic Research Centre Atom Mark · barc.gov.in',
    verificationStatus: 'verified-svg',
    viewBox: '0 0 24 24',
    svgElements: [
      { tag: 'circle', attrs: { cx: 12, cy: 12, r: 2.1, fill: '#FFFFFF' } },
      {
        tag: 'path',
        attrs: {
          d: 'M12 4.5C16.8 4.5 19.5 7.8 19.5 12C19.5 16.2 16.8 19.5 12 19.5C7.2 19.5 4.5 16.2 4.5 12C4.5 7.8 7.2 4.5 12 4.5Z',
          fill: 'none',
          stroke: '#5EEAD4',
          strokeWidth: 1.5,
        },
      },
      {
        tag: 'path',
        attrs: {
          d: 'M4.5 9C9.5 6 14.5 18 19.5 15',
          fill: 'none',
          stroke: '#FFFFFF',
          strokeWidth: 1.5,
          strokeLinecap: 'round',
        },
      },
      {
        tag: 'path',
        attrs: {
          d: 'M19.5 9C14.5 6 9.5 18 4.5 15',
          fill: 'none',
          stroke: '#5EEAD4',
          strokeWidth: 1.5,
          strokeLinecap: 'round',
        },
      },
    ],
  },
  'aai.aero': {
    domain: 'aai.aero',
    domains: ['aai.aero'],
    domainPatterns: ['^([a-z0-9-]+\\.)?aai\\.aero$'],
    name: 'AAI',
    bgColor: '#FFFFFF',
    fgColor: '#0369A1',
    verified: true,
    defaultSource: 'exams',
    officialPortal: 'https://www.aai.aero',
    attribution: 'Airports Authority of India Wing Mark · aai.aero',
    verificationStatus: 'verified-svg',
    viewBox: '0 0 24 24',
    svgElements: [
      {
        tag: 'path',
        attrs: {
          d: 'M4 17.5C8 14 16 14 20 17.5',
          fill: 'none',
          stroke: '#0369A1',
          strokeWidth: 2.2,
          strokeLinecap: 'round',
        },
      },
      {
        tag: 'polygon',
        attrs: {
          points: '4,13 20.5,6.5 13.5,14.5 10.5,12 4,13',
          fill: '#0284C7',
        },
      },
      {
        tag: 'polygon',
        attrs: {
          points: '10.5,12 13.5,14.5 12,17.5 10.5,12',
          fill: '#F97316',
        },
      },
    ],
  },
  'coalindia.in': {
    domain: 'coalindia.in',
    domains: ['coalindia.in', 'easterncoal.gov.in', 'westerncoal.in'],
    domainPatterns: ['^([a-z0-9-]+\\.)?coalindia\\.in$'],
    name: 'Coal India',
    bgColor: '#18181B',
    fgColor: '#FFFFFF',
    badgeAccentColor: '#FACC15',
    verified: true,
    defaultSource: 'exams',
    officialPortal: 'https://www.coalindia.in',
    attribution: 'Coal India Limited Mineral Diamond Crest · coalindia.in',
    verificationStatus: 'verified-emblem',
    viewBox: '0 0 24 24',
    svgElements: [
      {
        tag: 'polygon',
        attrs: {
          points: '12,2.5 20.5,7.2 20.5,16.8 12,21.5 3.5,16.8 3.5,7.2',
          fill: '#18181B',
          stroke: '#FACC15',
          strokeWidth: 1.5,
        },
      },
      {
        tag: 'polygon',
        attrs: {
          points: '12,5.8 17.2,11.5 12,18.2 6.8,11.5',
          fill: '#FFFFFF',
        },
      },
      {
        tag: 'polygon',
        attrs: {
          points: '12,8.8 14.6,12 12,15.5 9.4,12',
          fill: '#FACC15',
        },
      },
    ],
  },
  'iocl.com': {
    domain: 'iocl.com',
    domains: ['iocl.com', 'indianoil.in', 'xtrapower.in'],
    domainPatterns: ['^([a-z0-9-]+\\.)?(iocl\\.com|indianoil\\.in)$'],
    name: 'IndianOil',
    bgColor: '#FFFFFF',
    fgColor: '#003399',
    verified: true,
    defaultSource: 'exams',
    officialPortal: 'https://iocl.com',
    attribution: 'IndianOil Vector Roundel Emblem · iocl.com',
    verificationStatus: 'verified-svg',
    viewBox: '0 0 24 24',
    svgElements: [
      {
        tag: 'circle',
        attrs: {
          cx: 12,
          cy: 12,
          r: 8.6,
          fill: 'none',
          stroke: '#003399',
          strokeWidth: 2.6,
        },
      },
      { tag: 'circle', attrs: { cx: 12, cy: 12, r: 5.1, fill: '#F37021' } },
      {
        tag: 'rect',
        attrs: { x: 2.2, y: 10.7, width: 19.6, height: 2.6, fill: '#003399' },
      },
    ],
  },
  'mha.gov.in': {
    domain: 'mha.gov.in',
    domains: ['mha.gov.in', 'ncs.gov.in'],
    domainPatterns: ['^([a-z0-9-]+\\.)?mha\\.gov\\.in$'],
    name: 'Intelligence Bureau',
    bgColor: '#1E1B4B',
    fgColor: '#FDE047',
    verified: true,
    defaultSource: 'exams',
    officialPortal: 'https://www.mha.gov.in',
    attribution: 'Intelligence Bureau / MHA Emblem · mha.gov.in',
    verificationStatus: 'verified-emblem',
    viewBox: '0 0 24 24',
    svgElements: [
      {
        tag: 'polygon',
        attrs: {
          points: '8.5,3 15.5,3 21,8.5 21,15.5 15.5,21 8.5,21 3,15.5 3,8.5',
          fill: 'none',
          stroke: '#FDE047',
          strokeWidth: 1.8,
        },
      },
      {
        tag: 'circle',
        attrs: {
          cx: 12,
          cy: 12,
          r: 4.5,
          fill: 'none',
          stroke: '#FFFFFF',
          strokeWidth: 1.6,
        },
      },
      { tag: 'circle', attrs: { cx: 12, cy: 12, r: 1.5, fill: '#FDE047' } },
    ],
  },
  'sebi.gov.in': {
    domain: 'sebi.gov.in',
    domains: ['sebi.gov.in'],
    domainPatterns: ['^([a-z0-9-]+\\.)?sebi\\.gov\\.in$'],
    name: 'SEBI',
    bgColor: '#FFFFFF',
    fgColor: '#1D4ED8',
    verified: true,
    defaultSource: 'exams',
    officialPortal: 'https://www.sebi.gov.in',
    attribution: 'SEBI Pyramid Logo Mark · sebi.gov.in',
    verificationStatus: 'verified-svg',
    viewBox: '0 0 24 24',
    svgElements: [
      {
        tag: 'polygon',
        attrs: { points: '12,3 20.5,19 3.5,19', fill: '#1D4ED8' },
      },
      {
        tag: 'polygon',
        attrs: { points: '12,8.5 17,19 7,19', fill: '#0EA5E9' },
      },
      {
        tag: 'rect',
        attrs: { x: 10.8, y: 13.5, width: 2.4, height: 5.5, fill: '#FFFFFF' },
      },
    ],
  },
  'gate.iisc.ac.in': {
    domain: 'gate.iisc.ac.in',
    domains: [
      'gate.iisc.ac.in',
      'gate.iitm.ac.in',
      'gate.iitkgp.ac.in',
      'gate.iitb.ac.in',
      'gate.iitd.ac.in',
      'gate2025.iitr.ac.in',
      'gate2026.iitg.ac.in',
      'gate2027.iitm.ac.in',
    ],
    domainPatterns: [
      '^gate[0-9]*\\.(iisc|iitm|iitkgp|iitr|iitg|iitb|iitd|iitk)\\.ac\\.in$',
      '^goaps\\.(iisc|iitm|iitkgp|iitr|iitg|iitb|iitd|iitk)\\.ac\\.in$',
    ],
    senderPatterns: [
      '^(gate[0-9]*|goaps)@(iisc|iitm|iitkgp|iitr|iitg|iitb|iitd|iitk)\\.ac\\.in$',
    ],
    name: 'GATE',
    bgColor: '#065F46',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'learning',
    officialPortal: 'https://gate2026.iitg.ac.in',
    attribution: 'GATE Examination Crest Emblem · gate.iisc.ac.in',
    verificationStatus: 'verified-emblem',
    viewBox: '0 0 24 24',
    svgElements: [
      {
        tag: 'polygon',
        attrs: { points: '12,4 21,9 12,14 3,9', fill: '#FFFFFF' },
      },
      {
        tag: 'path',
        attrs: {
          d: 'M7 12.2V17C10 19.4 14 19.4 17 17V12.2',
          fill: 'none',
          stroke: '#FCD34D',
          strokeWidth: 2.1,
          strokeLinecap: 'round',
        },
      },
      {
        tag: 'rect',
        attrs: { x: 19.5, y: 9.5, width: 1.8, height: 6.5, fill: '#FCD34D' },
      },
    ],
  },
  'nptel.ac.in': {
    domain: 'nptel.ac.in',
    domains: [
      'nptel.ac.in',
      'onlinecourses.nptel.ac.in',
      'nptel.iitm.ac.in',
      'archive.nptel.ac.in',
      'swayam.gov.in',
    ],
    domainPatterns: [
      '^([a-z0-9-]+\\.)?nptel\\.(ac\\.in|iitm\\.ac\\.in)$',
      '^([a-z0-9-]+\\.)?swayam\\.gov\\.in$',
    ],
    name: 'NPTEL',
    bgColor: '#FFFFFF',
    fgColor: '#991B1B',
    badgeAccentColor: '#D97706',
    verified: true,
    defaultSource: 'learning',
    officialPortal: 'https://nptel.ac.in',
    attribution: 'NPTEL / SWAYAM Academic Crest · nptel.ac.in',
    verificationStatus: 'verified-emblem',
    viewBox: '0 0 24 24',
    svgElements: [
      {
        tag: 'circle',
        attrs: { cx: 12, cy: 12, r: 9.6, fill: '#991B1B' },
      },
      {
        tag: 'path',
        attrs: {
          d: 'M6.5 8.5C8.5 7.7 10.6 7.9 12 8.9C13.4 7.9 15.5 7.7 17.5 8.5V16.2C15.5 15.4 13.4 15.6 12 16.6C10.6 15.6 8.5 15.4 6.5 16.2V8.5Z',
          fill: '#FFFFFF',
        },
      },
      {
        tag: 'circle',
        attrs: { cx: 12, cy: 6, r: 1.3, fill: '#FBBF24' },
      },
      {
        tag: 'path',
        attrs: {
          d: 'M12 8.9V16.6',
          fill: 'none',
          stroke: '#991B1B',
          strokeWidth: 1.3,
        },
      },
    ],
  },

  // --- Global Tech & Productivity Brands ---
  'github.com': {
    domain: 'github.com',
    name: 'GitHub',
    bgColor: '#181717',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'social',
    officialPortal: 'https://github.com',
    attribution: 'GitHub Invertocat Mark · github.com',
    verificationStatus: 'verified-svg',
    viewBox: '0 0 24 24',
    svgPath:
      'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  },
  'linkedin.com': {
    domain: 'linkedin.com',
    domains: ['linkedin.com', 'e.linkedin.com'],
    name: 'LinkedIn',
    bgColor: '#0A66C2',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'social',
    officialPortal: 'https://www.linkedin.com',
    attribution: 'LinkedIn Brand Mark · linkedin.com',
    verificationStatus: 'verified-svg',
    viewBox: '0 0 24 24',
    svgPath:
      'M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z',
  },
  'stripe.com': {
    domain: 'stripe.com',
    name: 'Stripe',
    bgColor: '#635BFF',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'transactional',
    officialPortal: 'https://stripe.com',
    attribution: 'Stripe Brand Mark · stripe.com',
    verificationStatus: 'verified-svg',
    viewBox: '0 0 24 24',
    svgPath:
      'M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.591-7.305z',
  },
  'linear.app': {
    domain: 'linear.app',
    name: 'Linear',
    bgColor: '#5E6AD2',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'social',
    officialPortal: 'https://linear.app',
    attribution: 'Linear App Mark · linear.app',
    verificationStatus: 'verified-svg',
    viewBox: '0 0 24 24',
    svgPath:
      'M2.32 13.72a10.02 10.02 0 0 0 7.96 7.96L2.32 13.72Zm-.77-3.44 12.17 12.17a10.05 10.05 0 0 0 2.5-.91L2.46 7.78a10.05 10.05 0 0 0-.91 2.5Zm2.09-4.53L18.25 20.36a10.03 10.03 0 0 0 1.6-1.5L5.14 4.15a10.03 10.03 0 0 0-1.5 1.6Zm3.44-2.8 13.97 13.97A10 10 0 0 0 7.08 2.95Z',
  },
  'figma.com': {
    domain: 'figma.com',
    name: 'Figma',
    bgColor: '#1E1E1E',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'social',
    officialPortal: 'https://figma.com',
    attribution: 'Figma Brand Mark · figma.com',
    verificationStatus: 'verified-svg',
    viewBox: '0 0 24 24',
    svgPath:
      'M8.5 2A3.5 3.5 0 0 0 5 5.5 3.5 3.5 0 0 0 8.5 9H12V2H8.5zm0 7A3.5 3.5 0 0 0 5 12.5 3.5 3.5 0 0 0 8.5 16H12V9H8.5zm0 7A3.5 3.5 0 0 0 5 19.5 3.5 3.5 0 0 0 8.5 23a3.5 3.5 0 0 0 3.5-3.5V16H8.5zM12 2v7h3.5a3.5 3.5 0 1 0 0-7H12zm3.5 7a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z',
  },
  'notion.so': {
    domain: 'notion.so',
    name: 'Notion',
    bgColor: '#FFFFFF',
    fgColor: '#111827',
    verified: true,
    defaultSource: 'learning',
    officialPortal: 'https://notion.so',
    attribution: 'Notion Cube Mark · notion.so',
    verificationStatus: 'verified-svg',
    viewBox: '0 0 24 24',
    svgPath:
      'M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.98-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466l1.823 1.447zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.886l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952l1.448.327s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.14c-.093-.514.28-.887.747-.933l3.222-.187z',
  },
  'vercel.com': {
    domain: 'vercel.com',
    domains: ['vercel.com', 'vercel.app'],
    name: 'Vercel',
    bgColor: '#000000',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'website',
    officialPortal: 'https://vercel.com',
    attribution: 'Vercel Triangle Mark · vercel.com',
    verificationStatus: 'verified-svg',
    viewBox: '0 0 24 24',
    svgPath: 'M12 2L2 20h20L12 2z',
  },
  'spotify.com': {
    domain: 'spotify.com',
    name: 'Spotify',
    bgColor: '#1DB954',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'promotional',
    officialPortal: 'https://spotify.com',
    attribution: 'Spotify Wave Mark · spotify.com',
    verificationStatus: 'verified-svg',
    viewBox: '0 0 24 24',
    svgPath:
      'M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z',
  },
  'amazon.com': {
    domain: 'amazon.com',
    domains: ['amazon.com', 'amazon.in'],
    name: 'Amazon',
    bgColor: '#FF9900',
    fgColor: '#111827',
    verified: true,
    defaultSource: 'transactional',
    officialPortal: 'https://amazon.in',
    attribution: 'Amazon Smile Mark · amazon.com',
    verificationStatus: 'verified-svg',
    viewBox: '0 0 24 24',
    svgPath:
      'M13.958 10.09c0 1.232.029 2.256-.591 3.351-.502.891-1.301 1.438-2.186 1.438-1.214 0-1.922-.924-1.922-2.292 0-2.692 2.415-3.182 4.7-3.182v.685zm3.186 7.705a.66.66 0 0 1-.753.075c-1.057-.879-1.247-1.286-1.825-2.123-1.745 1.778-2.982 2.312-5.243 2.312-2.677 0-4.763-1.652-4.763-4.961 0-2.583 1.401-4.342 3.392-5.202 1.727-.758 4.139-.895 5.984-1.103v-.412c0-.756.059-1.651-.386-2.304-.387-.585-1.124-.827-1.774-.827-1.205 0-2.28.619-2.543 1.903-.054.286-.263.567-.551.581l-3.074-.331c-.258-.058-.545-.267-.471-.663C5.812 1.663 9.018.5 11.883.5c1.491 0 3.44.397 4.614 1.524 1.491 1.391 1.351 3.246 1.351 5.265v4.768c0 1.433.595 2.061 1.154 2.835.197.274.24.602-.01.808-.626.523-1.741 1.496-2.353 2.041l.505.054zm2.62 2.942c-2.927 2.16-7.17 3.31-10.822 3.31-5.118 0-9.726-1.894-13.214-5.042-.274-.247-.029-.584.3-.392 3.765 2.192 8.423 3.511 13.235 3.511 3.244 0 6.814-.673 10.097-2.067.495-.212.911.326.404.68z',
  },
};

export const INDIAN_ORGANIZATION_DOMAINS = [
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
] as const;

export const DEFAULT_CUSTOM_RULES: CustomDomainRule[] = [
  {
    id: 'preset-ibps',
    domain: 'ibps.in',
    label: 'IBPS',
    color: '#1E3A8A',
    logoMode: 'preset',
    sourceType: 'exams',
    gmailLabel: 'Exam Registrations',
    priority: 10,
    enabled: true,
    isPreset: true,
  },
  {
    id: 'preset-sbi',
    domain: 'sbi.co.in',
    label: 'SBI',
    color: '#0095D9',
    logoMode: 'preset',
    sourceType: 'banking',
    priority: 10,
    enabled: true,
    isPreset: true,
  },
  {
    id: 'preset-federalbank',
    domain: 'federalbank.co.in',
    label: 'Federal Bank',
    color: '#004C8F',
    logoMode: 'preset',
    sourceType: 'banking',
    priority: 10,
    enabled: true,
    isPreset: true,
  },
  {
    id: 'preset-bob',
    domain: 'bankofbaroda.in',
    label: 'Bank of Baroda',
    color: '#F26522',
    logoMode: 'preset',
    sourceType: 'banking',
    priority: 10,
    enabled: true,
    isPreset: true,
  },
  {
    id: 'preset-ssc',
    domain: 'ssc.gov.in',
    label: 'SSC',
    color: '#0F2942',
    logoMode: 'preset',
    sourceType: 'exams',
    gmailLabel: 'Exam Registrations',
    priority: 10,
    enabled: true,
    isPreset: true,
  },
  {
    id: 'preset-dsssb',
    domain: 'dsssb.delhi.gov.in',
    label: 'DSSSB',
    color: '#881337',
    logoMode: 'preset',
    sourceType: 'exams',
    gmailLabel: 'Exam Registrations',
    priority: 10,
    enabled: true,
    isPreset: true,
  },
  {
    id: 'preset-rssb',
    domain: 'rssb.rajasthan.gov.in',
    label: 'RSSB',
    color: '#9A3412',
    logoMode: 'preset',
    sourceType: 'exams',
    gmailLabel: 'Exam Registrations',
    priority: 10,
    enabled: true,
    isPreset: true,
  },
  {
    id: 'preset-rrb',
    domain: 'rrbcdg.gov.in',
    label: 'RRB / RRB JE',
    color: '#B91C1C',
    logoMode: 'preset',
    sourceType: 'exams',
    gmailLabel: 'Exam Registrations',
    priority: 10,
    enabled: true,
    isPreset: true,
  },
  {
    id: 'preset-isro',
    domain: 'isro.gov.in',
    label: 'ISRO',
    color: '#FF6B00',
    logoMode: 'preset',
    sourceType: 'exams',
    gmailLabel: 'Exam Registrations',
    priority: 10,
    enabled: true,
    isPreset: true,
  },
  {
    id: 'preset-barc',
    domain: 'barc.gov.in',
    label: 'BARC',
    color: '#0F4C5C',
    logoMode: 'preset',
    sourceType: 'exams',
    gmailLabel: 'Exam Registrations',
    priority: 10,
    enabled: true,
    isPreset: true,
  },
  {
    id: 'preset-aai',
    domain: 'aai.aero',
    label: 'AAI',
    color: '#0369A1',
    logoMode: 'preset',
    sourceType: 'exams',
    gmailLabel: 'Exam Registrations',
    priority: 10,
    enabled: true,
    isPreset: true,
  },
  {
    id: 'preset-coalindia',
    domain: 'coalindia.in',
    label: 'Coal India',
    color: '#18181B',
    logoMode: 'preset',
    sourceType: 'exams',
    gmailLabel: 'Exam Registrations',
    priority: 10,
    enabled: true,
    isPreset: true,
  },
  {
    id: 'preset-iocl',
    domain: 'iocl.com',
    label: 'IndianOil',
    color: '#F37021',
    logoMode: 'preset',
    sourceType: 'exams',
    gmailLabel: 'Exam Registrations',
    priority: 10,
    enabled: true,
    isPreset: true,
  },
  {
    id: 'preset-ib',
    domain: 'mha.gov.in',
    label: 'Intelligence Bureau',
    color: '#1E1B4B',
    logoMode: 'preset',
    sourceType: 'exams',
    gmailLabel: 'Exam Registrations',
    priority: 10,
    enabled: true,
    isPreset: true,
  },
  {
    id: 'preset-sebi',
    domain: 'sebi.gov.in',
    label: 'SEBI',
    color: '#1D4ED8',
    logoMode: 'preset',
    sourceType: 'exams',
    gmailLabel: 'Exam Registrations',
    priority: 10,
    enabled: true,
    isPreset: true,
  },
  {
    id: 'preset-gate',
    domain: 'gate.iisc.ac.in',
    label: 'GATE',
    color: '#065F46',
    logoMode: 'preset',
    sourceType: 'learning',
    gmailLabel: 'Exam Registrations',
    priority: 10,
    enabled: true,
    isPreset: true,
  },
  {
    id: 'preset-nptel',
    domain: 'nptel.ac.in',
    label: 'NPTEL',
    color: '#991B1B',
    logoMode: 'preset',
    sourceType: 'learning',
    gmailLabel: 'Nptel',
    priority: 10,
    enabled: true,
    isPreset: true,
  },
];

export function extractFullHostFromEmail(email: string): string {
  const cleaned = email.trim().toLowerCase();
  const atIdx = cleaned.lastIndexOf('@');
  const rawHost = atIdx === -1 ? cleaned : cleaned.slice(atIdx + 1);
  return rawHost
    .replace(/^https?:\/\//, '')
    .replace(/[>\s]/g, '')
    .split('/')[0]
    .split('?')[0];
}

export function extractDomainFromEmail(email: string): string {
  const host = extractFullHostFromEmail(email);
  const parts = host.split('.').filter(Boolean);
  if (parts.length <= 2) return host;
  const lastTwo = parts.slice(-2).join('.');
  const multiTlds = new Set([
    'co.uk',
    'com.au',
    'co.in',
    'bank.in',
    'co.jp',
    'org.uk',
    'gov.in',
    'ac.in',
    'nic.in',
    'net.in',
    'org.in',
    'edu.in',
  ]);
  if (multiTlds.has(lastTwo) && parts.length >= 3) {
    return parts.slice(-3).join('.');
  }
  return lastTwo;
}

function decodeSvgDataUri(dataUri: string): string | null {
  const commaIdx = dataUri.indexOf(',');
  if (commaIdx === -1) return null;
  const header = dataUri.slice(0, commaIdx).toLowerCase();
  const payload = dataUri.slice(commaIdx + 1);
  try {
    if (header.includes(';base64')) {
      return atob(payload);
    }
    return decodeURIComponent(payload);
  } catch {
    return null;
  }
}

export function isValidSafeLogoUrl(url: string | undefined): boolean {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (/^https:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      return parsed.protocol === 'https:' && Boolean(parsed.hostname);
    } catch {
      return false;
    }
  }
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed.length <= 180_000;
  }
  if (/^data:image\/svg\+xml/i.test(trimmed)) {
    if (trimmed.length > 80_000) return false;
    const decoded = (decodeSvgDataUri(trimmed) ?? trimmed).toLowerCase();
    return (
      !decoded.includes('<script') &&
      !decoded.includes('javascript:') &&
      !decoded.includes('<foreignobject') &&
      !/\bon[a-z]+\s*=/.test(decoded)
    );
  }
  return false;
}

/**
 * Validates that a Gmail-provided avatar/BIMI URL is a genuine sender/brand logo
 * rather than Gmail's generic silhouette, default-user placeholder, or tracking pixel.
 */
export function isGenuineGmailLogoUrl(url: string | undefined): boolean {
  if (!isValidSafeLogoUrl(url)) return false;
  const trimmed = (url || '').trim();
  const lower = trimmed.toLowerCase();

  // Reject Google/Gmail generic default silhouettes, sprites & tracking pixels
  if (
    lower.includes('default-user') ||
    lower.includes('profile_mask') ||
    lower.includes('silhouette') ||
    lower.includes('cleardot.gif') ||
    lower.includes('transparent.gif') ||
    (lower.includes('/mail/u/') && lower.includes('sprite')) ||
    lower.includes('gstatic.com/ui/v1/icons') ||
    lower.includes('ssl.gstatic.com/s2/profiles/images/silhouette') ||
    lower.includes('ui-avatars.com') ||
    lower.includes('anonymous')
  ) {
    return false;
  }

  // Reject single-letter SVG placeholder monograms generated by webmail clients
  if (lower.startsWith('data:image/svg+xml')) {
    const decoded = (decodeSvgDataUri(trimmed) ?? lower).toLowerCase();
    if (
      decoded.includes('data-generic') ||
      (/<text[^>]*>\s*[a-z0-9?]{1,2}\s*<\/text>/i.test(decoded) &&
        !/lineargradient|<image/i.test(decoded))
    ) {
      return false;
    }
  }

  return true;
}

const EXAM_RELAY_HOST_RE =
  /(?:^|\.)(?:digialm\.com|cdac\.in|nta\.ac\.in|nic\.in|gov\.in|samarth\.edu\.in|swayam2\.ac\.in|iirs\.gov\.in)$/i;

const EXAM_RELAY_BRAND_TOKENS: Array<{ domainKey: string; pattern: RegExp }> = [
  { domainKey: 'dsssb.delhi.gov.in', pattern: /\bdsssb\b/i },
  { domainKey: 'rrbcdg.gov.in', pattern: /\brrb(?:\s*(?:ntpc|je|alp|group|cen|apply))?\b/i },
  { domainKey: 'ssc.gov.in', pattern: /\bssc\b|\bstaff selection commission\b/i },
  { domainKey: 'ibps.in', pattern: /\bibps\b/i },
  { domainKey: 'rssb.rajasthan.gov.in', pattern: /\b(?:rssb|rsmssb)\b/i },
  { domainKey: 'isro.gov.in', pattern: /\b(?:isro|iirs)\b/i },
  { domainKey: 'barc.gov.in', pattern: /\bbarc\b/i },
  { domainKey: 'aai.aero', pattern: /\baai\b|\bairports authority of india\b/i },
  { domainKey: 'coalindia.in', pattern: /\bcoal india\b/i },
  { domainKey: 'iocl.com', pattern: /\b(?:indianoil|iocl)\b/i },
  { domainKey: 'mha.gov.in', pattern: /\bintelligence bureau\b/i },
  { domainKey: 'sebi.gov.in', pattern: /\bsebi\b/i },
  { domainKey: 'gate.iisc.ac.in', pattern: /\b(?:gate|goaps)\b/i },
  { domainKey: 'nptel.ac.in', pattern: /\b(?:nptel|swayam)\b/i },
];

/**
 * Matches sender against verified domain, official subdomain, and portal sender patterns.
 * For shared exam/govt relay hosts (like mail.digialm.com / nic.in), resolves strict board acronyms
 * from the relay sender display name / subject without matching personal webmail.
 */
export function findKnownBrand(
  senderEmail: string,
  senderName = '',
  subject = ''
): BrandDefinition | undefined {
  const domain = extractDomainFromEmail(senderEmail);
  const fullHost = extractFullHostFromEmail(senderEmail);
  if (!domain || !fullHost) return undefined;

  // Reject personal webmail providers from falsely assuming institutional identity
  if (PERSONAL_WEBMAIL_DOMAINS.has(domain)) {
    return undefined;
  }

  if (KNOWN_BRANDS[fullHost]) return KNOWN_BRANDS[fullHost];
  if (KNOWN_BRANDS[domain]) return KNOWN_BRANDS[domain];

  const allBrands = Object.values(KNOWN_BRANDS);
  const explicitMatch = allBrands.find((b) =>
    b.domains?.some(
      (d) => fullHost === d || fullHost.endsWith('.' + d) || domain === d
    )
  );
  if (explicitMatch) return explicitMatch;

  const cleanedEmail = senderEmail.trim().toLowerCase();
  const patternMatch = allBrands.find(
    (b) =>
      b.domainPatterns?.some((pattern) => {
        try {
          return new RegExp(pattern, 'i').test(fullHost);
        } catch {
          return false;
        }
      }) ||
      b.senderPatterns?.some((pattern) => {
        try {
          return new RegExp(pattern, 'i').test(cleanedEmail);
        } catch {
          return false;
        }
      })
  );
  if (patternMatch) return patternMatch;

  if (EXAM_RELAY_HOST_RE.test(fullHost) && (senderName || subject)) {
    const relayText = `${cleanedEmail} ${senderName} ${subject}`;
    for (const entry of EXAM_RELAY_BRAND_TOKENS) {
      if (entry.pattern.test(relayText) && KNOWN_BRANDS[entry.domainKey]) {
        return KNOWN_BRANDS[entry.domainKey];
      }
    }
  }

  return undefined;
}

/**
 * Clear precedence between user-created rules and built-in presets:
 * 1. Rule must be enabled (`rule.enabled !== false`).
 * 2. Exact senderEmail match (tier 4) > Exact fullHost (tier 3) > Root domain (tier 2) > Subdomain/Registry alias (tier 1).
 * 3. User-created rules (`!rule.isPreset`) outrank built-in presets (`rule.isPreset === true`) at equal specificity.
 * 4. Higher explicit numeric `priority` wins within the same tier.
 */
export function findMatchingCustomRule(
  senderEmail: string,
  customRules: CustomDomainRule[] = [],
  senderName = '',
  subject = ''
): CustomDomainRule | undefined {
  if (!customRules.length) return undefined;
  const cleanedEmail = senderEmail.trim().toLowerCase();
  const domain = extractDomainFromEmail(senderEmail);
  const fullHost = extractFullHostFromEmail(senderEmail);
  const knownBrand = findKnownBrand(senderEmail, senderName, subject);

  const scored: { rule: CustomDomainRule; score: number }[] = [];

  for (const rule of customRules) {
    if (rule.enabled === false) continue;

    const ruleEmail = rule.senderEmail?.trim().toLowerCase();
    const ruleDomain = rule.domain.trim().toLowerCase().replace(/^www\./, '');
    const priority = typeof rule.priority === 'number' ? rule.priority : rule.isPreset ? 10 : 50;
    const userBoost = rule.isPreset ? 0 : 1000;

    let tier = 0;
    if (ruleEmail && cleanedEmail && ruleEmail === cleanedEmail) {
      tier = 4;
    } else if (!ruleEmail && ruleDomain) {
      if (fullHost === ruleDomain) {
        tier = 3;
      } else if (domain === ruleDomain) {
        tier = 2;
      } else if (fullHost.endsWith('.' + ruleDomain)) {
        tier = 1.5;
      } else if (knownBrand && knownBrand.domain.toLowerCase() === ruleDomain) {
        tier = 1;
      }
    }

    if (tier > 0) {
      const score = tier * 100_000 + userBoost + priority;
      scored.push({ rule, score });
    }
  }

  if (!scored.length) return undefined;
  scored.sort((a, b) => b.score - a.score);
  return scored[0].rule;
}

function normalizeLabelText(raw: string): string {
  return raw
    .replace(/^Search for all messages with label\s+/i, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function normalizeLabelForCompare(raw: string): string {
  return normalizeLabelText(raw)
    .toLowerCase()
    .replace(/\bexams?\s+registrations?\b/g, 'exam registration');
}

export function doesLabelMatchRuleName(domLabel: string, ruleLabelName: string): boolean {
  const cleanDom = normalizeLabelText(domLabel).toLowerCase();
  const cleanRule = ruleLabelName.replace(/\s+/g, ' ').trim().toLowerCase();
  if (!cleanDom || !cleanRule) return false;
  if (cleanDom === cleanRule) return true;
  if (normalizeLabelForCompare(domLabel) === normalizeLabelForCompare(ruleLabelName)) {
    return true;
  }

  // Handle truncated Gmail label chips (e.g. "Exam Registr..." or "Exams Registr…")
  const stripped = cleanDom.replace(/(\.\.\.|…)+$/, '').trim();
  if (
    stripped.length >= 4 &&
    cleanDom !== stripped &&
    (cleanRule.startsWith(stripped) ||
      normalizeLabelForCompare(ruleLabelName).startsWith(
        stripped.replace(/\bexams?\b/g, 'exam')
      ))
  ) {
    return true;
  }
  return false;
}

export function findMatchingLabelRules(
  labels: string[] | undefined,
  labelRules: GmailLabelRule[]
): GmailLabelRule[] {
  if (!labels || labels.length === 0 || !labelRules.length) return [];
  const activeRules = labelRules.filter((r) => r.enabled !== false);
  const matched: GmailLabelRule[] = [];
  const seenIds = new Set<string>();

  for (const rule of activeRules) {
    if (seenIds.has(rule.id)) continue;
    const isHit = labels.some((lbl) => doesLabelMatchRuleName(lbl, rule.labelName));
    if (isHit) {
      seenIds.add(rule.id);
      matched.push(rule);
    }
  }
  return matched;
}

export function findMatchingLabelRule(
  labels: string[] | undefined,
  labelRules: GmailLabelRule[]
): GmailLabelRule | undefined {
  return findMatchingLabelRules(labels, labelRules)[0];
}

const RECRUITMENT_EXAM_INTENT_RE =
  /(admit card|hall ticket|call letter|exam registration|exam city|city intimation|intimation slip|preliminary exam|recruitment|crpd@|roll no|\botr\b|one time registration|\bcbt\b|answer key|score\s*card|\bdsssb\b|\brssb\b|\brsmssb\b|\bdigialm\b|\bctet\b|\bupsc\b|\bssc\b|\bibps\b|\brrb\b|\bntpc\b|\bisro\b|\bbarc\b|(?:otp|one[- ]time password|verification code).{0,60}\b(?:exam|exams|examination|registration|otr|candidate|exam portal|application portal|recruitment portal|dsssb|rssb|rsmssb|ssc|rrb|ibps|isro|barc|gate|digialm)\b|\b(?:exam|exams|examination|registration|otr|candidate|exam portal|application portal|recruitment portal|dsssb|rssb|rsmssb|ssc|rrb|ibps|isro|barc|gate|digialm)\b.{0,60}(?:otp|one[- ]time password|verification code))/i;

export function classifyEmailSource(
  senderEmail: string,
  subject = '',
  customRules: CustomDomainRule[] = [],
  labels: string[] = [],
  labelRules: GmailLabelRule[] = [],
  senderName = ''
): EmailSourceType {
  // 1. Explicit user-created/edited custom rule category assignment always wins
  const customMatch = findMatchingCustomRule(
    senderEmail,
    customRules,
    senderName,
    subject
  );
  if (customMatch && !customMatch.isPreset && customMatch.sourceType) {
    return customMatch.sourceType;
  }

  const domain = extractDomainFromEmail(senderEmail);
  if (PERSONAL_WEBMAIL_DOMAINS.has(domain)) {
    return 'personal';
  }

  const text = `${senderEmail} ${senderName} ${subject}`.toLowerCase();
  const brand = findKnownBrand(senderEmail, senderName, subject);

  // Banking organizations sending recruitment/examination alerts (e.g. crpd@sbi.co.in)
  // preserve Banking brand identity while classifying recruitment mail under Exams & Government.
  if (
    (customMatch?.sourceType === 'banking' || brand?.defaultSource === 'banking') &&
    RECRUITMENT_EXAM_INTENT_RE.test(text)
  ) {
    return 'exams';
  }

  if (customMatch?.sourceType) {
    return customMatch.sourceType;
  }

  // 2. Verified Institutional & Platform Registry category
  if (brand) {
    return brand.defaultSource;
  }

  // 3. Domain & subject heuristics (single deterministic category, no duplicates)
  if (RECRUITMENT_EXAM_INTENT_RE.test(text)) {
    return 'exams';
  }

  if (
    /(upi|neft|rtgs|imps|e-statement|bank account|debited|credited|ifsc|netbanking|passbook)/.test(
      text
    )
  ) {
    return 'banking';
  }

  if (
    /(nptel|swayam|gate|goaps|coursework|lecture|assignment|syllabus|certificate|coursera|edx|quiz)/.test(
      text
    )
  ) {
    return 'learning';
  }

  if (
    /(vercel|netlify|cloudflare|namecheap|deployment|portfolio|aayush-ki-pehchan|domain renewal|dns|ssl certificate|build succeeded)/.test(
      text
    )
  ) {
    return 'website';
  }

  if (
    /(mentioned|comment|pull request|pr #|assigned|unread messages|replied|shared|invited|github|linkedin|gitlab|figma|linear)/.test(
      text
    )
  ) {
    return 'social';
  }

  if (
    /(payout|billing|invoice|receipt|order|delivered|payment|security|verify|2fa|otp|one[- ]time password|verification code|security code|passcode|account)/.test(
      text
    )
  ) {
    return 'transactional';
  }

  // 4. Optional label-assisted fallback ONLY when sender heuristics don't specify category
  const labelMatch = findMatchingLabelRule(labels, labelRules);
  if (labelMatch?.targetSource) {
    return labelMatch.targetSource;
  }

  return 'promotional';
}

export function resolveEmailSource(
  email: MockEmail,
  customRules: CustomDomainRule[] = [],
  labelRules: GmailLabelRule[] = []
): EmailSourceType {
  const customMatch = findMatchingCustomRule(
    email.senderEmail,
    customRules,
    email.senderName,
    email.subject
  );
  if (customMatch && !customMatch.isPreset && customMatch.sourceType) {
    return customMatch.sourceType;
  }

  if (PERSONAL_WEBMAIL_DOMAINS.has(extractDomainFromEmail(email.senderEmail))) {
    return 'personal';
  }

  const known = findKnownBrand(email.senderEmail, email.senderName, email.subject);
  const text = `${email.senderEmail} ${email.senderName} ${email.subject}`.toLowerCase();

  if (
    (customMatch?.sourceType === 'banking' || known?.defaultSource === 'banking') &&
    RECRUITMENT_EXAM_INTENT_RE.test(text)
  ) {
    return 'exams';
  }

  if (customMatch?.sourceType) {
    return customMatch.sourceType;
  }

  if (known) {
    return known.defaultSource;
  }

  return (
    email.sourceType ||
    classifyEmailSource(
      email.senderEmail,
      email.subject,
      customRules,
      email.labels || [],
      labelRules,
      email.senderName
    )
  );
}

export function inspectEmailResolution(
  senderEmail: string,
  subject: string,
  labels: string[],
  config: ExtensionConfig,
  senderName = '',
  existingGmailLogoUrl?: string
): RuleMatchResolution {
  const domain = extractDomainFromEmail(senderEmail);
  const fullHost = extractFullHostFromEmail(senderEmail);
  const matchedRule =
    findMatchingCustomRule(
      senderEmail,
      config.customRules,
      senderName,
      subject
    ) || null;
  const matchedBrand = findKnownBrand(senderEmail, senderName, subject) || null;
  const matchedLabels = findMatchingLabelRules(labels, config.labelRules);
  const cleanAllLabels = labels.map(normalizeLabelText).filter(Boolean);
  const unmatchedLabels = cleanAllLabels.filter(
    (l) => !matchedLabels.some((m) => doesLabelMatchRuleName(l, m.labelName))
  );

  const hasGenuineGmailLogo = isGenuineGmailLogoUrl(existingGmailLogoUrl);
  const isPersonal = PERSONAL_WEBMAIL_DOMAINS.has(domain);

  let matchReason: RuleMatchResolution['matchReason'] = 'monogram-fallback';
  if (hasGenuineGmailLogo) {
    matchReason = 'gmail-native-logo';
  } else if (matchedRule) {
    if (matchedRule.senderEmail) {
      matchReason = matchedRule.isPreset ? 'preset-exact-email' : 'user-exact-email';
    } else {
      matchReason = matchedRule.isPreset ? 'preset-domain' : 'user-domain';
    }
  } else if (matchedBrand) {
    matchReason = fullHost === matchedBrand.domain ? 'registry-domain' : 'registry-subdomain';
  } else if (isPersonal) {
    matchReason = 'personal-webmail';
  } else if (domain.includes('.')) {
    matchReason = 'favicon-fallback';
  }

  // Exact 5-tier Logo Priority resolution
  let logoSource: LogoResolutionSource = 'monogram-fallback';
  let logoSourceLabel = 'Priority 5 · Monogram Fallback';

  if (hasGenuineGmailLogo) {
    logoSource = 'gmail-native';
    logoSourceLabel = 'Priority 1 · Existing Gmail Sender Logo';
  } else if (
    matchedRule &&
    matchedRule.logoMode === 'upload' &&
    isValidSafeLogoUrl(matchedRule.uploadedLogoDataUrl)
  ) {
    logoSource = 'custom-upload';
    logoSourceLabel = 'Priority 2 · Custom Uploaded Logo';
  } else if (
    matchedRule &&
    (matchedRule.logoMode === 'url' ||
      (!matchedRule.logoMode && matchedRule.customImageUrl)) &&
    isValidSafeLogoUrl(matchedRule.customImageUrl)
  ) {
    logoSource = 'custom-url';
    logoSourceLabel = 'Priority 2 · Custom Rule Image URL';
  } else if (matchedRule && matchedRule.logoMode === 'icon' && matchedRule.iconKey) {
    logoSource = 'custom-icon';
    logoSourceLabel = 'Priority 2 · Custom Rule Icon';
  } else if (matchedRule && !(matchedRule.logoMode === 'preset' && matchedBrand)) {
    logoSource = 'custom-monogram';
    logoSourceLabel = 'Priority 2 · Custom Rule Monogram';
  } else if (matchedBrand) {
    logoSource = 'preset-emblem';
    logoSourceLabel = 'Priority 3 · Built-in Institutional Preset';
  } else if (!isPersonal && domain.includes('.')) {
    logoSource = 'domain-favicon';
    logoSourceLabel = 'Priority 4 · Domain Favicon Lookup';
  }

  const category = classifyEmailSource(
    senderEmail,
    subject,
    config.customRules,
    labels,
    config.labelRules,
    senderName
  );

  let categoryReason = 'Content heuristic classification';
  if (matchedRule && !matchedRule.isPreset && matchedRule.sourceType) {
    categoryReason = `User rule (${matchedRule.label}, priority ${matchedRule.priority ?? 50})`;
  } else if (
    (matchedRule?.sourceType === 'banking' || matchedBrand?.defaultSource === 'banking') &&
    category === 'exams'
  ) {
    categoryReason = `Banking sender (${matchedBrand?.name || matchedRule?.label}) with recruitment/exam notice`;
  } else if (matchedRule?.sourceType) {
    categoryReason = matchedRule.isPreset
      ? `Preset rule (${matchedRule.label})`
      : `User rule (${matchedRule.label}, priority ${matchedRule.priority ?? 50})`;
  } else if (matchedBrand) {
    categoryReason = `Institutional registry (${matchedBrand.name})`;
  } else if (isPersonal) {
    categoryReason = 'Personal webmail provider';
  }

  const organizationName =
    matchedRule?.label ||
    matchedBrand?.name ||
    senderName.trim() ||
    domain.split('.')[0] ||
    'Unknown Sender';

  return {
    senderEmail,
    domain,
    fullHost,
    organizationName,
    matchedRule,
    matchedBrand,
    matchReason,
    logoSource,
    logoSourceLabel,
    category,
    categoryReason,
    matchedLabels,
    unmatchedLabels,
    allLabels: cleanAllLabels,
  };
}

export const CUSTOM_RULE_ICONS: Record<
  CustomRuleIconKey,
  { label: string; paths: string[] }
> = {
  building: {
    label: 'Company',
    paths: [
      'M6 22V4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18Z',
      'M6 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h2',
      'M18 9h2a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2',
      'M10 6h4',
      'M10 10h4',
      'M10 14h4',
      'M10 18h4',
    ],
  },
  card: {
    label: 'Banking',
    paths: [
      'M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7Z',
      'M2 10h20',
    ],
  },
  shield: {
    label: 'Govt',
    paths: [
      'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z',
      'm9 12 2 2 4-4',
    ],
  },
  bag: {
    label: 'Store',
    paths: [
      'M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z',
      'M3 6h18',
      'M16 10a4 4 0 0 1-8 0',
    ],
  },
  code: {
    label: 'Dev',
    paths: ['m18 16 4-4-4-4', 'm6 8-4 4 4 4', 'm14.5 4-5 16'],
  },
  file: {
    label: 'Exams',
    paths: [
      'M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z',
      'M14 2v6h6',
      'M8 13h8',
      'M8 17h8',
    ],
  },
  globe: {
    label: 'Website',
    paths: [
      'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z',
      'M2 12h20',
      'M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20Z',
    ],
  },
  bell: {
    label: 'Alerts',
    paths: [
      'M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9',
      'M10.3 21a1.94 1.94 0 0 0 3.4 0',
    ],
  },
};

export function hexToRgba(hex: string, alpha: number): string {
  const normalized = (hex || '#2563EB').replace('#', '');
  const full =
    normalized.length === 3
      ? normalized
          .split('')
          .map((c) => c + c)
          .join('')
      : normalized;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(37, 99, 235, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getMonogramStyle(key: string): { bg: string; fg: string } {
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = key.charCodeAt(i) + ((hash << 5) - hash);
  }
  return MONOGRAM_PALETTE[Math.abs(hash) % MONOGRAM_PALETTE.length];
}

export function getInitials(name: string, domain: string): string {
  const trimmed = name.trim();
  if (trimmed) {
    const words = trimmed.split(/\s+/).filter(Boolean);
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return trimmed.slice(0, 2).toUpperCase();
  }
  return domain.slice(0, 2).toUpperCase() || '?';
}

export const INITIAL_EMAILS: MockEmail[] = [
  {
    id: 'm-ibps',
    senderName: 'IBPS Online',
    senderEmail: 'noreply@ibps.in',
    subject: 'IBPS CRP PO/MT-XIV: Application Registration Confirmed',
    snippet: 'Registration No. 249183042 · Download application printout',
    time: '11:05 AM',
    unread: true,
    starred: true,
    sourceType: 'exams',
    labels: ['Exam Registrations'],
    hasAttachment: true,
    bodyParagraphs: [
      'Your online application for IBPS CRP PO/MT-XIV has been successfully registered.',
      'Please preserve your Registration Number and Provisional Password for downloading the Admit Card.',
    ],
  },
  {
    id: 'm-sbi-exam',
    senderName: 'SBI Recruitment',
    senderEmail: 'crpd@sbi.co.in',
    subject: 'SBI PO Recruitment: Preliminary Examination Call Letter Released',
    snippet: 'Download Admit Card from bank.sbi/careers · Exam Date Dec 21',
    time: '10:56 AM',
    unread: true,
    starred: true,
    sourceType: 'exams',
    labels: ['Exam Registrations'],
    hasAttachment: true,
    bodyParagraphs: [
      'State Bank of India Central Recruitment & Promotion Department has issued your Preliminary Exam Call Letter.',
      'Notice how Pehchaan displays the SBI Banking logo, classifies the recruitment message under Exams & Government, and preserves your Exam Registrations label simultaneously.',
    ],
  },
  {
    id: 'm-isro',
    senderName: 'ISRO ICRB',
    senderEmail: 'icrb@isro.gov.in',
    subject: 'ISRO Scientist/Engineer SC Recruitment: Admit Card Released',
    snippet: 'Exam Center: New Delhi · Reporting Time: 08:30 AM',
    time: '10:42 AM',
    unread: true,
    starred: true,
    sourceType: 'exams',
    labels: ['Exam Registrations'],
    hasAttachment: true,
    bodyParagraphs: [
      'Your e-Admit Card for the ISRO Centralized Recruitment Board (ICRB) written examination is now available.',
      'Carry a printed copy along with a valid government photo ID to the examination venue.',
    ],
  },
  {
    id: 'm-nptel',
    senderName: 'NPTEL SWAYAM',
    senderEmail: 'onlinecourses@nptel.ac.in',
    subject: 'NPTEL Week 6 Assignment & Exam Registration Reminder',
    snippet: 'Programming in Modern C++ · Submission deadline Wednesday 11:59 PM',
    time: '10:15 AM',
    unread: true,
    starred: false,
    sourceType: 'learning',
    labels: ['Nptel', 'Exam Registrations'],
    bodyParagraphs: [
      'Week 6 lectures and graded assignment for Programming in Modern C++ are live on the NPTEL portal.',
      'Notice how multiple existing Gmail labels (Nptel + Exam Registrations) are both recognized and rendered simultaneously.',
    ],
  },
  {
    id: 'm-vercel',
    senderName: 'Vercel',
    senderEmail: 'ship@vercel.com',
    subject: 'Production deployment succeeded for aayush-ki-pehchan',
    snippet: 'Deployed to https://aayush-ki-pehchan.vercel.app/ · Build 19s',
    time: '9:40 AM',
    unread: true,
    starred: true,
    sourceType: 'website',
    labels: ['Aayush ki Mehnat'],
    bodyParagraphs: [
      'Your latest commit to aayush-ki-pehchan has been built and promoted to production.',
      'Live URL: https://aayush-ki-pehchan.vercel.app/',
    ],
  },
  {
    id: 'm-sbi',
    senderName: 'SBI Alerts',
    senderEmail: 'cbssbi.alert@sbi.co.in',
    subject: 'SBI Account Alert: UPI payment of ₹1,250.00 debited',
    snippet: 'Ref No. 434918203912 · Available balance updated',
    time: '9:12 AM',
    unread: false,
    starred: false,
    sourceType: 'banking',
    bodyParagraphs: [
      'Your SBI Savings Account was debited by ₹1,250.00 via UPI Ref 434918203912.',
      'If you did not authorize this transaction, report immediately via SBI YONO or 1800-11-1109.',
    ],
  },
  {
    id: 'm-ssc',
    senderName: 'SSC HQ',
    senderEmail: 'helpdesk@ssc.gov.in',
    subject: 'SSC CGL Tier-II Application Status & City Intimation',
    snippet: 'Application Status: Provisionally Accepted · Roll No. 2201948210',
    time: 'Yesterday',
    unread: false,
    starred: false,
    sourceType: 'exams',
    labels: ['Exam Registrations'],
    bodyParagraphs: [
      'Your application for SSC Combined Graduate Level Examination (Tier-II) has been provisionally accepted.',
      'Download your city intimation slip from ssc.gov.in using your OTR credentials.',
    ],
  },
  {
    id: 'm-barc',
    senderName: 'BARC OCES',
    senderEmail: 'support@barconlineexam.com',
    subject: 'BARC OCES/DGFS-2026: Exam Slot Booking Confirmed',
    snippet: 'Slot booked for Morning Session · Venue Code DL-04',
    time: 'Yesterday',
    unread: false,
    starred: false,
    sourceType: 'exams',
    labels: ['Exam Registrations'],
    bodyParagraphs: [
      'Your slot for the BARC OCES/DGFS Online Screening Examination has been locked.',
      'Hall ticket download begins 7 days prior to your scheduled slot.',
    ],
  },
  {
    id: 'm-gate',
    senderName: 'GATE GOAPS',
    senderEmail: 'gate@iisc.ac.in',
    subject: 'GATE Examination Application Form Verified Successfully',
    snippet: 'Paper: CS (Computer Science & IT) · Status: Under Scrutiny Complete',
    time: 'Dec 12',
    unread: false,
    starred: false,
    sourceType: 'learning',
    labels: ['Exam Registrations'],
    bodyParagraphs: [
      'Your GATE application form and uploaded photo/signature have been verified without defects.',
    ],
  },
  {
    id: 'm-linkedin',
    senderName: 'LinkedIn',
    senderEmail: 'messages-noreply@linkedin.com',
    subject: 'You appeared in 18 searches this week',
    snippet: 'See who viewed your profile · Existing Gmail BIMI logo preserved (Priority 1)',
    time: 'Dec 12',
    unread: false,
    starred: false,
    sourceType: 'social',
    existingGmailLogoUrl:
      'data:image/svg+xml;utf8,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"%3E%3Crect width="24" height="24" rx="4" fill="%230A66C2"/%3E%3Cpath fill="%23FFFFFF" d="M7.5 10h2.4v7.5H7.5V10zm1.2-3.8a1.4 1.4 0 1 1 0 2.8 1.4 1.4 0 0 1 0-2.8zM11.6 10h2.3v1c.3-.6 1.1-1.2 2.2-1.2 2.4 0 2.8 1.6 2.8 3.6v4.1h-2.4v-3.6c0-.9 0-2-1.2-2s-1.4.9-1.4 1.9v3.7h-2.3V10z"/%3E%3C/svg%3E',
    bodyParagraphs: [
      'Your profile appeared in 18 recruiter and engineering searches this week.',
      'Priority 1 demonstration: Gmail already provided a genuine sender BIMI logo for this message, so Pehchaan preserves and renders that exact Gmail logo without replacing or duplicating it.',
    ],
  },
  {
    id: 'm-github',
    senderName: 'GitHub',
    senderEmail: 'notifications@github.com',
    subject: '[aayush/pehchaan] PR #142: Add Gmail Label rule detection',
    snippet: 'Merged 4 commits into main · Check run passed in 38s',
    time: 'Dec 12',
    unread: false,
    starred: true,
    sourceType: 'social',
    labels: ['Aayush ki Mehnat'],
    bodyParagraphs: [
      'Pull Request #142 was merged into main.',
      'Added DOM label matching for Exam Registrations, Nptel, and Aayush ki Mehnat.',
    ],
  },
  {
    id: 'm-stripe',
    senderName: 'Stripe',
    senderEmail: 'receipts@stripe.com',
    subject: 'Receipt for domain renewal (#INV-9042)',
    snippet: 'Paid ₹1,199.00 · Invoice PDF attached',
    time: 'Dec 11',
    unread: false,
    starred: false,
    sourceType: 'transactional',
    hasAttachment: true,
    bodyParagraphs: [
      'Your payment receipt #INV-9042 has been processed successfully.',
    ],
  },
  {
    id: 'm-bob',
    senderName: 'Bank of Baroda',
    senderEmail: 'alerts@bankofbaroda.in',
    subject: 'Bank of Baroda: Monthly e-Statement for December',
    snippet: 'Password-protected PDF attached · Account ending in 3841',
    time: 'Dec 11',
    unread: false,
    starred: false,
    sourceType: 'banking',
    hasAttachment: true,
    bodyParagraphs: [
      'Your monthly Bank of Baroda e-Statement is attached.',
    ],
  },
  {
    id: 'm-federal',
    senderName: 'Federal Bank',
    senderEmail: 'alerts@federalbank.co.in',
    subject: 'Federal Bank: NEFT Credit of ₹18,500.00 received',
    snippet: 'UTR FDRL2026121190482 · Credited to your savings account',
    time: 'Dec 10',
    unread: false,
    starred: false,
    sourceType: 'banking',
    bodyParagraphs: [
      'An amount of ₹18,500.00 has been credited via NEFT to your Federal Bank account.',
    ],
  },
  {
    id: 'm-spotify',
    senderName: 'Spotify',
    senderEmail: 'no-reply@spotify.com',
    subject: 'Holiday offer: Upgrade to Spotify Duo and save 25%',
    snippet: 'Limited-time winter listener offer · Ends December 20',
    time: 'Dec 10',
    unread: false,
    starred: false,
    sourceType: 'promotional',
    bodyParagraphs: [
      'Enjoy two Premium accounts under one discounted plan for the holidays.',
    ],
  },
  {
    id: 'm-personal',
    senderName: 'Elena Vance',
    senderEmail: 'elena.vance@gmail.com',
    subject: 'Good luck with IBPS & SBI prep this Friday!',
    snippet: 'Hey! Let me know after your mock test if you want to catch up.',
    time: 'Dec 9',
    unread: false,
    starred: false,
    sourceType: 'personal',
    bodyParagraphs: [
      'Hey! Good luck with your mock test this week. Notice that even though "IBPS" and "SBI" appear in this personal message subject, Pehchaan strictly validates sender domains and never misidentifies @gmail.com senders as IBPS or SBI.',
    ],
  },
];
