import {
  BrandDefinition,
  CategoryColorMap,
  CustomDomainRule,
  EmailSourceType,
  GmailLabelRule,
  MockEmail,
} from '../types/extension';

export const PERSONAL_WEBMAIL_DOMAINS = new Set([
  'gmail.com',
  'googlemail.com',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'yahoo.com',
  'icloud.com',
  'me.com',
  'proton.me',
  'protonmail.com',
  'aol.com',
  'fastmail.com',
]);

export const DEFAULT_CATEGORY_COLORS: CategoryColorMap = {
  exams: '#B91C1C',
  transactional: '#0D9488',
  social: '#4F46E5',
  promotional: '#D97706',
  personal: '#0284C7',
};

export const DEFAULT_LABEL_RULES: GmailLabelRule[] = [
  {
    id: 'lbl-exam-reg',
    labelName: 'Exam Registrations',
    description: 'Applied exams, admit cards, and PSU/bank portals',
    color: '#B91C1C',
    targetSource: 'exams',
  },
  {
    id: 'lbl-nptel',
    labelName: 'Nptel',
    description: 'NPTEL & SWAYAM courses, assignments, and exams',
    color: '#7C3AED',
    targetSource: 'social',
  },
  {
    id: 'lbl-aayush-mehnat',
    labelName: 'Aayush ki Mehnat',
    description: 'Website deployments, domain, and portfolio mails',
    color: '#1D4ED8',
    targetSource: 'transactional',
  },
];

export const SOURCE_CATEGORY_META: Record<
  EmailSourceType,
  {
    label: string;
    description: string;
    colorChoices: string[];
  }
> = {
  exams: {
    label: 'Exams & Govt',
    description: 'IBPS, SSC, GATE, ISRO, BARC, PSUs & registrations',
    colorChoices: ['#B91C1C', '#9A3412', '#BE123C', '#1E3A8A'],
  },
  transactional: {
    label: 'Transactional',
    description: 'Banks, payouts, deployments, orders, and receipts',
    colorChoices: ['#0D9488', '#059669', '#0F766E', '#0891B2'],
  },
  social: {
    label: 'Social & Learning',
    description: 'NPTEL, GitHub, Figma, chats, and updates',
    colorChoices: ['#4F46E5', '#7C3AED', '#2563EB', '#9333EA'],
  },
  promotional: {
    label: 'Promotional',
    description: 'Digests, newsletters, offers, and announcements',
    colorChoices: ['#D97706', '#EA580C', '#E11D48', '#CA8A04'],
  },
  personal: {
    label: 'Personal',
    description: 'Direct messages from individuals',
    colorChoices: ['#0284C7', '#334155', '#2563EB', '#475569'],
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
  // --- Indian Banking, Exams, Gov Agencies, PSUs & NPTEL ---
  'ibps.in': {
    domain: 'ibps.in',
    domains: ['ibps.in', 'ibpsonline.ibps.in'],
    name: 'IBPS',
    bgColor: '#FFFFFF',
    fgColor: '#1E3A8A',
    badgeAccentColor: '#F97316',
    verified: true,
    defaultSource: 'exams',
    badgeText: 'IBPS',
    keywords: ['ibps', 'crp po', 'crp clerk', 'ibps rrb'],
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
    name: 'SBI',
    bgColor: '#FFFFFF',
    fgColor: '#0095D9',
    verified: true,
    defaultSource: 'transactional',
    viewBox: '0 0 24 24',
    svgElements: [
      { tag: 'circle', attrs: { cx: 12, cy: 12, r: 9.8, fill: '#0095D9' } },
      { tag: 'circle', attrs: { cx: 12, cy: 11.2, r: 2.9, fill: '#FFFFFF' } },
      {
        tag: 'rect',
        attrs: { x: 10.75, y: 13.4, width: 2.5, height: 8.6, fill: '#FFFFFF' },
      },
    ],
    keywords: ['sbi', 'state bank of india', 'onlinesbi', 'sbi po', 'sbi clerk'],
  },
  'federalbank.co.in': {
    domain: 'federalbank.co.in',
    domains: ['federalbank.co.in', 'federal.bank.in', 'federalbank.in'],
    name: 'Federal Bank',
    bgColor: '#004C8F',
    fgColor: '#FFB81C',
    verified: true,
    defaultSource: 'transactional',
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
    keywords: ['federal bank', 'federalbank', 'fedmobile'],
  },
  'bankofbaroda.in': {
    domain: 'bankofbaroda.in',
    domains: [
      'bankofbaroda.in',
      'bankofbaroda.bank.in',
      'bankofbaroda.co.in',
      'bobibanking.com',
    ],
    name: 'Bank of Baroda',
    bgColor: '#F26522',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'transactional',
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
    keywords: ['bank of baroda', 'baroda', 'bob world'],
  },
  'ssc.gov.in': {
    domain: 'ssc.gov.in',
    domains: ['ssc.gov.in', 'ssc.nic.in'],
    name: 'SSC',
    bgColor: '#FFFFFF',
    fgColor: '#0F2942',
    badgeAccentColor: '#FF9933',
    verified: true,
    defaultSource: 'exams',
    badgeText: 'SSC',
    keywords: ['ssc', 'staff selection commission', 'ssc cgl', 'ssc chsl', 'ssc je'],
  },
  'dsssb.delhi.gov.in': {
    domain: 'dsssb.delhi.gov.in',
    domains: ['dsssb.delhi.gov.in', 'dsssbonline.nic.in'],
    name: 'DSSSB',
    bgColor: '#FFFFFF',
    fgColor: '#881337',
    badgeAccentColor: '#1E3A8A',
    verified: true,
    defaultSource: 'exams',
    badgeText: 'DSSB',
    keywords: ['dsssb', 'dsssbonline', 'delhi subordinate'],
  },
  'rssb.rajasthan.gov.in': {
    domain: 'rssb.rajasthan.gov.in',
    domains: ['rssb.rajasthan.gov.in', 'rsmssb.rajasthan.gov.in'],
    name: 'RSSB',
    bgColor: '#FFFBF5',
    fgColor: '#9A3412',
    badgeAccentColor: '#D97706',
    verified: true,
    defaultSource: 'exams',
    badgeText: 'RSSB',
    keywords: ['rssb', 'rsmssb', 'rajasthan staff selection'],
  },
  'rrbcdg.gov.in': {
    domain: 'rrbcdg.gov.in',
    domains: [
      'rrbcdg.gov.in',
      'rrbapply.gov.in',
      'rrb.indianrailways.gov.in',
      'indianrailways.gov.in',
    ],
    name: 'RRB JE',
    bgColor: '#B91C1C',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'exams',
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
    keywords: ['rrb je', 'rrb', 'railway recruitment', 'rrbapply'],
  },
  'isro.gov.in': {
    domain: 'isro.gov.in',
    domains: ['isro.gov.in', 'vssc.gov.in', 'sac.gov.in', 'ursc.gov.in'],
    name: 'ISRO',
    bgColor: '#FFFFFF',
    fgColor: '#FF6B00',
    verified: true,
    defaultSource: 'exams',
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
    keywords: ['isro', 'icrb', 'vssc', 'space research'],
  },
  'barc.gov.in': {
    domain: 'barc.gov.in',
    domains: ['barc.gov.in', 'barconlineexam.com'],
    name: 'BARC',
    bgColor: '#0F4C5C',
    fgColor: '#5EEAD4',
    verified: true,
    defaultSource: 'exams',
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
    keywords: ['barc', 'bhabha atomic', 'barconlineexam', 'oces', 'dgfs'],
  },
  'aai.aero': {
    domain: 'aai.aero',
    domains: ['aai.aero'],
    name: 'AAI',
    bgColor: '#FFFFFF',
    fgColor: '#0369A1',
    verified: true,
    defaultSource: 'exams',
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
    keywords: ['aai', 'airports authority', 'atc junior executive'],
  },
  'coalindia.in': {
    domain: 'coalindia.in',
    domains: ['coalindia.in'],
    name: 'Coal India',
    bgColor: '#18181B',
    fgColor: '#FFFFFF',
    badgeAccentColor: '#FACC15',
    verified: true,
    defaultSource: 'exams',
    badgeText: 'CIL',
    keywords: ['coal india', 'coalindia', 'cil mt'],
  },
  'iocl.com': {
    domain: 'iocl.com',
    domains: ['iocl.com', 'indianoil.in'],
    name: 'IndianOil',
    bgColor: '#FFFFFF',
    fgColor: '#003399',
    verified: true,
    defaultSource: 'exams',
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
    keywords: ['indianoil', 'indian oil', 'iocl'],
  },
  'mha.gov.in': {
    domain: 'mha.gov.in',
    domains: ['mha.gov.in', 'ncs.gov.in'],
    name: 'Intelligence Bureau',
    bgColor: '#1E1B4B',
    fgColor: '#FDE047',
    verified: true,
    defaultSource: 'exams',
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
    keywords: ['intelligence bureau', 'ib acio', 'ib sa', 'mha.gov'],
  },
  'sebi.gov.in': {
    domain: 'sebi.gov.in',
    domains: ['sebi.gov.in'],
    name: 'SEBI',
    bgColor: '#FFFFFF',
    fgColor: '#1D4ED8',
    verified: true,
    defaultSource: 'exams',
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
    keywords: ['sebi', 'sebi grade a', 'securities and exchange board'],
  },
  'gate.iisc.ac.in': {
    domain: 'gate.iisc.ac.in',
    domains: [
      'gate.iisc.ac.in',
      'gate.iitm.ac.in',
      'gate.iitkgp.ac.in',
      'gate2025.iitr.ac.in',
      'gate2026.iitg.ac.in',
      'gate2027.iitm.ac.in',
      'iitr.ac.in',
      'iitg.ac.in',
      'iisc.ac.in',
    ],
    name: 'GATE',
    bgColor: '#065F46',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'exams',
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
    keywords: ['gate 202', 'gate exam', 'goaps', 'gate admit card', 'gate scorecard'],
  },
  'nptel.ac.in': {
    domain: 'nptel.ac.in',
    domains: [
      'nptel.ac.in',
      'onlinecourses.nptel.ac.in',
      'nptel.iitm.ac.in',
      'swayam.gov.in',
    ],
    name: 'NPTEL',
    bgColor: '#FFFFFF',
    fgColor: '#991B1B',
    badgeAccentColor: '#D97706',
    verified: true,
    defaultSource: 'social',
    badgeText: 'NPTL',
    keywords: ['nptel', 'swayam', 'nptel exam', 'nptel assignment'],
  },

  // --- Global Tech & Productivity Brands ---
  'github.com': {
    domain: 'github.com',
    name: 'GitHub',
    bgColor: '#181717',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'social',
    viewBox: '0 0 24 24',
    svgPath:
      'M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12',
  },
  'stripe.com': {
    domain: 'stripe.com',
    name: 'Stripe',
    bgColor: '#635BFF',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'transactional',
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
    defaultSource: 'promotional',
    viewBox: '0 0 24 24',
    svgPath:
      'M4.459 4.208c.746.606 1.026.56 2.428.466l13.215-.793c.28 0 .047-.28-.046-.326L17.86 1.968c-.42-.326-.98-.7-2.055-.607L3.01 2.295c-.466.046-.56.28-.374.466l1.823 1.447zm.793 3.08v13.904c0 .747.373 1.027 1.214.98l14.523-.84c.841-.046.935-.56.935-1.167V6.354c0-.606-.233-.933-.748-.886l-15.177.887c-.56.047-.747.327-.747.933zm14.337.745c.093.42 0 .84-.42.888l-.7.14v10.264c-.608.327-1.168.514-1.635.514-.748 0-.935-.234-1.495-.933l-4.577-7.186v6.952l1.448.327s0 .84-1.168.84l-3.222.186c-.093-.186 0-.653.327-.746l.84-.233V9.854L7.822 9.76c-.094-.42.14-1.026.793-1.073l3.456-.233 4.764 7.279v-6.44l-1.215-.14c-.093-.514.28-.887.747-.933l3.222-.187z',
  },
  'vercel.com': {
    domain: 'vercel.com',
    name: 'Vercel',
    bgColor: '#000000',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'transactional',
    viewBox: '0 0 24 24',
    svgPath: 'M12 2L2 20h20L12 2z',
    keywords: ['vercel', 'aayush-ki-pehchan'],
  },
  'slack.com': {
    domain: 'slack.com',
    name: 'Slack',
    bgColor: '#4A154B',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'social',
    viewBox: '0 0 24 24',
    svgPath:
      'M5.042 15.165a2.528 2.528 0 0 1-2.52 2.523A2.528 2.528 0 0 1 0 15.165a2.527 2.527 0 0 1 2.522-2.52h2.52v2.52zm1.271 0a2.527 2.527 0 0 1 2.521-2.52 2.527 2.527 0 0 1 2.521 2.52v6.313A2.528 2.528 0 0 1 8.834 24a2.528 2.528 0 0 1-2.521-2.522v-6.313zM8.834 5.042a2.528 2.528 0 0 1-2.521-2.52A2.528 2.528 0 0 1 8.834 0a2.528 2.528 0 0 1 2.521 2.522v2.52H8.834zm0 1.271a2.528 2.528 0 0 1 2.521 2.521 2.528 2.528 0 0 1-2.521 2.521H2.522A2.528 2.528 0 0 1 0 8.834a2.528 2.528 0 0 1 2.522-2.521h6.312zm10.122 2.521a2.528 2.528 0 0 1 2.522-2.521A2.528 2.528 0 0 1 24 8.834a2.528 2.528 0 0 1-2.522 2.521h-2.522V8.834zm-1.268 0a2.528 2.528 0 0 1-2.523 2.521 2.527 2.527 0 0 1-2.52-2.521V2.522A2.527 2.527 0 0 1 15.165 0a2.528 2.528 0 0 1 2.523 2.522v6.312zm-2.523 10.122a2.528 2.528 0 0 1 2.523 2.522A2.528 2.528 0 0 1 15.165 24a2.527 2.527 0 0 1-2.52-2.522v-2.522h2.52zm0-1.268a2.527 2.527 0 0 1-2.52-2.523 2.526 2.526 0 0 1 2.52-2.52h6.313A2.527 2.527 0 0 1 24 15.165a2.528 2.528 0 0 1-2.522 2.523h-6.313z',
  },
  'amazon.com': {
    domain: 'amazon.com',
    name: 'Amazon',
    bgColor: '#FF9900',
    fgColor: '#111827',
    verified: true,
    defaultSource: 'transactional',
    viewBox: '0 0 24 24',
    svgPath:
      'M13.958 10.09c0 1.232.029 2.256-.591 3.351-.502.891-1.301 1.438-2.186 1.438-1.214 0-1.922-.924-1.922-2.292 0-2.692 2.415-3.182 4.7-3.182v.685zm3.186 7.705a.66.66 0 0 1-.753.075c-1.057-.879-1.247-1.286-1.825-2.123-1.745 1.778-2.982 2.312-5.243 2.312-2.677 0-4.763-1.652-4.763-4.961 0-2.583 1.401-4.342 3.392-5.202 1.727-.758 4.139-.895 5.984-1.103v-.412c0-.756.059-1.651-.386-2.304-.387-.585-1.124-.827-1.774-.827-1.205 0-2.28.619-2.543 1.903-.054.286-.263.567-.551.581l-3.074-.331c-.258-.058-.545-.267-.471-.663C5.812 1.663 9.018.5 11.883.5c1.491 0 3.44.397 4.614 1.524 1.491 1.391 1.351 3.246 1.351 5.265v4.768c0 1.433.595 2.061 1.154 2.835.197.274.24.602-.01.808-.626.523-1.741 1.496-2.353 2.041l.505.054zm2.62 2.942c-2.927 2.16-7.17 3.31-10.822 3.31-5.118 0-9.726-1.894-13.214-5.042-.274-.247-.029-.584.3-.392 3.765 2.192 8.423 3.511 13.235 3.511 3.244 0 6.814-.673 10.097-2.067.495-.212.911.326.404.68z',
  },
  'spotify.com': {
    domain: 'spotify.com',
    name: 'Spotify',
    bgColor: '#1DB954',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'promotional',
    viewBox: '0 0 24 24',
    svgPath:
      'M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z',
  },
  'netflix.com': {
    domain: 'netflix.com',
    name: 'Netflix',
    bgColor: '#E50914',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'promotional',
    viewBox: '0 0 24 24',
    svgPath:
      'M5.398 0v.006c3.028 8.556 5.37 15.175 8.348 23.596 2.344.058 4.85.398 4.854.398-2.8-7.924-5.923-16.747-8.487-24zm8.489 0v9.63L18.6 22.951c-.043-7.86-.004-15.913.002-22.95zM5.398 1.05V24c1.873-.225 2.81-.312 4.715-.398v-9.22z',
  },
  'paypal.com': {
    domain: 'paypal.com',
    name: 'PayPal',
    bgColor: '#003087',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'transactional',
    viewBox: '0 0 24 24',
    svgPath:
      'M7.076 21.337H2.47a.641.641 0 0 1-.633-.74L4.944.901C5.026.382 5.474 0 5.998 0h7.46c2.57 0 4.578.543 5.69 1.81 1.01 1.15 1.304 2.42 1.012 4.287-.023.143-.047.288-.077.437-.983 5.05-4.349 6.797-8.647 6.797h-2.19c-.524 0-.968.382-1.05.9l-1.12 7.106z',
  },
  'shopify.com': {
    domain: 'shopify.com',
    name: 'Shopify',
    bgColor: '#95BF47',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'transactional',
    viewBox: '0 0 24 24',
    svgPath:
      'M15.337 3.415a.44.44 0 0 0-.383-.303c-.156-.013-3.175-.236-3.175-.236s-2.104-2.095-2.337-2.327c-.232-.232-.688-.162-.864-.11-.027.008-.465.144-1.196.37C6.647-.016 5.647.002 5.487.015c-.123.01-.217.04-.304.095-.935.586-1.564 1.84-1.829 3.091-.955.296-1.63.505-1.716.533-.534.168-.55.184-.621.689C.963 4.804 0 12.226 0 12.226l12.695 2.382L18.175 13.4s-2.815-9.903-2.838-9.985z',
  },
  'dropbox.com': {
    domain: 'dropbox.com',
    name: 'Dropbox',
    bgColor: '#0061FF',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'social',
    viewBox: '0 0 24 24',
    svgPath:
      'M6 2L0 6l6 4 6-4-6-4zm12 0l-6 4 6 4 6-4-6-4zM0 14l6 4 6-4-6-4-6 4zm18-4l-6 4 6 4 6-4-6-4zM6 19l6 4 6-4-6-4-6 4z',
  },
  'discord.com': {
    domain: 'discord.com',
    name: 'Discord',
    bgColor: '#5865F2',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'social',
    viewBox: '0 0 24 24',
    svgPath:
      'M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994.021-.041.001-.09-.041-.106a13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.061 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.028z',
  },
  'apple.com': {
    domain: 'apple.com',
    name: 'Apple',
    bgColor: '#1D1D1F',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'transactional',
    viewBox: '0 0 24 24',
    svgPath:
      'M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.78-.96 2.84 1.04.08 2.08-.52 2.72-1.3z',
  },
  'openai.com': {
    domain: 'openai.com',
    name: 'OpenAI',
    bgColor: '#10A37F',
    fgColor: '#FFFFFF',
    verified: true,
    defaultSource: 'transactional',
    viewBox: '0 0 24 24',
    svgPath:
      'M22.282 9.821a5.985 5.985 0 0 0-.516-4.91 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.18a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.097 5.98 5.98 0 0 0 .51 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073zM13.26 22.43a4.476 4.476 0 0 1-2.876-1.04l.141-.081 4.779-2.758a.795.795 0 0 0 .392-.681v-6.737l2.02 1.168a.071.071 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494zM3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.759a.771.771 0 0 0 .78 0l5.843-3.369v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.14-1.646z',
  },
};

export const DEFAULT_CUSTOM_RULES: CustomDomainRule[] = [
  {
    id: 'preset-ibps',
    domain: 'ibps.in',
    label: 'IBPS',
    color: '#1E3A8A',
    logoMode: 'preset',
    sourceType: 'exams',
  },
  {
    id: 'preset-sbi',
    domain: 'sbi.co.in',
    label: 'SBI',
    color: '#0095D9',
    logoMode: 'preset',
    sourceType: 'transactional',
  },
  {
    id: 'preset-ssc',
    domain: 'ssc.gov.in',
    label: 'SSC',
    color: '#0F2942',
    logoMode: 'preset',
    sourceType: 'exams',
  },
  {
    id: 'preset-nptel',
    domain: 'nptel.ac.in',
    label: 'NPTEL',
    color: '#991B1B',
    logoMode: 'preset',
    sourceType: 'social',
  },
  {
    id: 'preset-isro',
    domain: 'isro.gov.in',
    label: 'ISRO',
    color: '#FF6B00',
    logoMode: 'preset',
    sourceType: 'exams',
  },
  {
    id: 'preset-barc',
    domain: 'barc.gov.in',
    label: 'BARC',
    color: '#0F4C5C',
    logoMode: 'preset',
    sourceType: 'exams',
  },
  {
    id: 'preset-rrb',
    domain: 'rrbcdg.gov.in',
    label: 'RRB JE',
    color: '#B91C1C',
    logoMode: 'preset',
    sourceType: 'exams',
  },
  {
    id: 'preset-gate',
    domain: 'gate.iisc.ac.in',
    label: 'GATE',
    color: '#065F46',
    logoMode: 'preset',
    sourceType: 'exams',
  },
  {
    id: 'preset-dsssb',
    domain: 'dsssb.delhi.gov.in',
    label: 'DSSSB',
    color: '#881337',
    logoMode: 'preset',
    sourceType: 'exams',
  },
  {
    id: 'preset-rssb',
    domain: 'rssb.rajasthan.gov.in',
    label: 'RSSB',
    color: '#9A3412',
    logoMode: 'preset',
    sourceType: 'exams',
  },
  {
    id: 'preset-aai',
    domain: 'aai.aero',
    label: 'AAI',
    color: '#0369A1',
    logoMode: 'preset',
    sourceType: 'exams',
  },
  {
    id: 'preset-coalindia',
    domain: 'coalindia.in',
    label: 'Coal India',
    color: '#18181B',
    logoMode: 'preset',
    sourceType: 'exams',
  },
  {
    id: 'preset-iocl',
    domain: 'iocl.com',
    label: 'IndianOil',
    color: '#F37021',
    logoMode: 'preset',
    sourceType: 'exams',
  },
  {
    id: 'preset-ib',
    domain: 'mha.gov.in',
    label: 'Intelligence Bureau',
    color: '#1E1B4B',
    logoMode: 'preset',
    sourceType: 'exams',
  },
  {
    id: 'preset-sebi',
    domain: 'sebi.gov.in',
    label: 'SEBI',
    color: '#1D4ED8',
    logoMode: 'preset',
    sourceType: 'exams',
  },
  {
    id: 'preset-federalbank',
    domain: 'federalbank.co.in',
    label: 'Federal Bank',
    color: '#004C8F',
    logoMode: 'preset',
    sourceType: 'transactional',
  },
  {
    id: 'preset-bob',
    domain: 'bankofbaroda.in',
    label: 'Bank of Baroda',
    color: '#F26522',
    logoMode: 'preset',
    sourceType: 'transactional',
  },
];

export function extractDomainFromEmail(email: string): string {
  const cleaned = email.trim().toLowerCase();
  const atIdx = cleaned.lastIndexOf('@');
  if (atIdx === -1) return cleaned;
  const host = cleaned.slice(atIdx + 1).replace(/[>\s]/g, '');
  const parts = host.split('.').filter(Boolean);
  if (parts.length <= 2) return host;
  const lastTwo = parts.slice(-2).join('.');
  const multiTlds = new Set([
    'co.uk',
    'com.au',
    'co.in',
    'co.jp',
    'org.uk',
    'gov.in',
    'ac.in',
    'nic.in',
  ]);
  if (multiTlds.has(lastTwo) && parts.length >= 3) {
    return parts.slice(-3).join('.');
  }
  return lastTwo;
}

export function findKnownBrand(
  senderEmail: string,
  senderName = '',
  subject = ''
): BrandDefinition | undefined {
  const domain = extractDomainFromEmail(senderEmail);
  const fullHost = senderEmail.includes('@')
    ? senderEmail.split('@')[1].trim().toLowerCase()
    : domain;

  if (KNOWN_BRANDS[domain]) return KNOWN_BRANDS[domain];

  const allBrands = Object.values(KNOWN_BRANDS);
  const domainMatch = allBrands.find((b) =>
    b.domains?.some(
      (d) => fullHost === d || fullHost.endsWith('.' + d) || domain === d
    )
  );
  if (domainMatch) return domainMatch;

  const searchText = `${senderName} ${senderEmail} ${subject}`.toLowerCase();
  return allBrands.find((b) =>
    b.keywords?.some((kw) => searchText.includes(kw))
  );
}

export function findMatchingCustomRule(
  senderEmail: string,
  customRules: CustomDomainRule[] = [],
  senderName = '',
  subject = ''
): CustomDomainRule | undefined {
  if (!customRules.length) return undefined;
  const domain = extractDomainFromEmail(senderEmail);
  const fullHost = senderEmail.includes('@')
    ? senderEmail.split('@')[1].trim().toLowerCase()
    : domain;

  const exactMatch = customRules.find((r) => {
    const ruleDomain = r.domain.trim().toLowerCase();
    return (
      ruleDomain === domain ||
      fullHost === ruleDomain ||
      fullHost.endsWith('.' + ruleDomain)
    );
  });
  if (exactMatch) return exactMatch;

  const brand = findKnownBrand(senderEmail, senderName, subject);
  if (brand) {
    return customRules.find(
      (r) => r.domain.trim().toLowerCase() === brand.domain.toLowerCase()
    );
  }
  return undefined;
}

export function findMatchingLabelRule(
  labels: string[] | undefined,
  labelRules: GmailLabelRule[]
): GmailLabelRule | undefined {
  if (!labels || labels.length === 0) return undefined;
  const lowered = labels.map((l) => l.trim().toLowerCase());
  return labelRules.find((rule) =>
    lowered.includes(rule.labelName.trim().toLowerCase())
  );
}

export function classifyEmailSource(
  senderEmail: string,
  subject = '',
  customRules: CustomDomainRule[] = [],
  labels: string[] = [],
  labelRules: GmailLabelRule[] = [],
  senderName = ''
): EmailSourceType {
  const domain = extractDomainFromEmail(senderEmail);

  const labelMatch = findMatchingLabelRule(labels, labelRules);
  if (labelMatch) {
    return labelMatch.targetSource;
  }

  const customMatch = findMatchingCustomRule(
    senderEmail,
    customRules,
    senderName,
    subject
  );
  if (customMatch?.sourceType) {
    return customMatch.sourceType;
  }

  if (PERSONAL_WEBMAIL_DOMAINS.has(domain)) {
    return 'personal';
  }

  const brand = findKnownBrand(senderEmail, senderName, subject);
  if (brand) {
    return brand.defaultSource;
  }

  const text = `${senderEmail} ${senderName} ${subject}`.toLowerCase();

  if (
    /(exam|admit card|hall ticket|registration|application|ibps|ssc|dsssb|rssb|rrb|isro|barc|aai|coal india|indianoil|intelligence bureau|sebi|gate)/.test(
      text
    )
  ) {
    return 'exams';
  }

  if (
    /(payout|billing|invoice|receipt|order|delivered|payment|security|verify|2fa|deploy|auto-confirm|account|statement)/.test(
      text
    )
  ) {
    return 'transactional';
  }

  if (
    /(mentioned|comment|pull request|pr #|assigned|unread messages|replied|shared|invited|nptel|course|assignment)/.test(
      text
    )
  ) {
    return 'social';
  }

  if (
    /(digest|newsletter|weekly|sale|offer|promo|discount|premium|subscription|launch)/.test(
      text
    )
  ) {
    return 'promotional';
  }

  return 'promotional';
}

export const CUSTOM_RULE_ICONS: Record<
  import('../types/extension').CustomRuleIconKey,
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
    label: 'Billing',
    paths: [
      'M2 7a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7Z',
      'M2 10h20',
    ],
  },
  shield: {
    label: 'Security',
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
    label: 'Docs',
    paths: [
      'M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z',
      'M14 2v6h6',
      'M8 13h8',
      'M8 17h8',
    ],
  },
  globe: {
    label: 'Web',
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

export function resolveEmailSource(
  email: MockEmail,
  customRules: CustomDomainRule[] = [],
  labelRules: GmailLabelRule[] = []
): EmailSourceType {
  const labelMatch = findMatchingLabelRule(email.labels, labelRules);
  if (labelMatch) {
    return labelMatch.targetSource;
  }

  const customMatch = findMatchingCustomRule(
    email.senderEmail,
    customRules,
    email.senderName,
    email.subject
  );
  if (customMatch?.sourceType) {
    return customMatch.sourceType;
  }
  return email.sourceType;
}

export function hexToRgba(hex: string, alpha: number): string {
  const normalized = hex.replace('#', '');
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
    id: 'm-isro',
    senderName: 'ISRO ICRB',
    senderEmail: 'icrb@isro.gov.in',
    subject: 'ISRO Scientist/Engineer SC Recruitment: Admit Card Released',
    snippet: 'Exam Center: New Delhi · Reporting Time: 08:30 AM',
    time: '10:48 AM',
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
    sourceType: 'social',
    labels: ['Nptel'],
    bodyParagraphs: [
      'Week 6 lectures and graded assignment for Programming in Modern C++ are live on the NPTEL portal.',
      'Final exam city selection window closes this Friday.',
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
    sourceType: 'transactional',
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
    sourceType: 'transactional',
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
    sourceType: 'exams',
    labels: ['Exam Registrations'],
    bodyParagraphs: [
      'Your GATE application form and uploaded photo/signature have been verified without defects.',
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
    id: 'm-bob',
    senderName: 'Bank of Baroda',
    senderEmail: 'alerts@bankofbaroda.in',
    subject: 'Bank of Baroda: Monthly e-Statement for December',
    snippet: 'Password-protected PDF attached · Account ending in 3841',
    time: 'Dec 11',
    unread: false,
    starred: false,
    sourceType: 'transactional',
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
    sourceType: 'transactional',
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
    subject: 'Coffee this Friday after your exam prep?',
    snippet: 'Hey! Would love to catch up and see the new website updates.',
    time: 'Dec 9',
    unread: false,
    starred: false,
    sourceType: 'personal',
    bodyParagraphs: [
      'Hey! Would love to catch up and see the new website updates.',
    ],
  },
];
