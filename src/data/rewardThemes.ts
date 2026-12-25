import type {
  BucksMode,
  CouponsPerSheet,
  MixedBillSlot,
  PaperSize,
  RewardFormState,
  RewardItem,
  ThemeId,
  ThemeOption,
  WeekStart,
} from '../types/print';

export const TOOL_TITLE = 'Kids Reward Bucks & Chart Maker';
export const TOOL_SUBTITLE =
  'Customize reward bucks, chore points, prizes & print themes';
export const TOOL_SLUG = 'kids-reward-bucks-chart-maker';

export const AVAILABLE_DENOMINATIONS = [
  1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 15, 20, 25, 30,
] as const;

export const MAX_DENOMINATION_SHEETS = 6;
export const MAX_REWARD_ITEMS = 10;

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Crisp black & white print layout for low-ink home printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#111111]', 'bg-[#94A3B8]'],
  },
  {
    id: 'pastel-rainbow',
    name: 'Pastel Rainbow',
    description: '7 soft macaron tones with star-dusted play money bills',
    isPro: true,
    swatchClasses: ['bg-[#E8A0A8]', 'bg-[#F6D896]', 'bg-[#AFCAD0]'],
  },
  {
    id: 'boho-terracotta',
    name: 'Boho Terracotta',
    description: 'Warm sand paper with terracotta, sage & ochre accents',
    isPro: true,
    swatchClasses: ['bg-[#FAF5EE]', 'bg-[#C66B4E]', 'bg-[#7D947E]'],
  },
  {
    id: 'classic-navy',
    name: 'Classic Navy',
    description: 'Crisp navy, antique gold & timeless serif typography',
    isPro: true,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#1B365D]', 'bg-[#A6864B]'],
  },
];

export interface BillColorway {
  name: string;
  bodyFill: string;
  border: string;
  dashStroke: string;
  starFill: string;
  starStroke: string;
  centerHalo: string;
  centerFill: string;
  centerText: string;
  centerInnerRing: string;
  cornerFill: string;
  cornerStroke: string;
  cornerText: string;
  railText: string;
  topTagFill: string;
}

export interface ChartThemePalette {
  pageFill: string;
  frameStroke: string;
  frameWidth: number;
  innerFrameStroke: string | null;
  headingFill: string;
  subtitleFill: string;
  mutedTextFill: string;
  headerBandFill: string | null;
  headerBandText: string | null;
  headerBandSubtext: string | null;
  earnHeaderBg: string;
  earnHeaderText: string;
  earnPillBg: string;
  earnPillText: string;
  redeemHeaderBg: string;
  redeemHeaderText: string;
  redeemPillBg: string;
  redeemPillText: string;
  goalHeaderBg: string;
  goalHeaderText: string;
  goalBarFill: string;
  rowDivider: string;
  rowStripe: string;
  checkStroke: string;
  checkFill: string;
  bankCardBg: string;
  bankCardStroke: string;
  titleFont: string;
  bodyFont: string;
  metaFont: string;
  billColorways: BillColorway[];
}

export const PASTEL_COLOR_NAMES = [
  'Coral Rose',
  'Apricot Peach',
  'Butter Gold',
  'Mint Sage',
  'Dusty Teal',
  'Soft Lavender',
  'Rose Mauve',
] as const;

export const PASTEL_SWATCH_HEX = [
  '#C95B6B',
  '#D97248',
  '#DFA038',
  '#6E9A7E',
  '#64939D',
  '#8B75A0',
  '#A96888',
] as const;

export const THEME_PALETTES: Record<ThemeId, ChartThemePalette> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    frameStroke: '#111111',
    frameWidth: 1,
    innerFrameStroke: null,
    headingFill: '#111111',
    subtitleFill: '#475569',
    mutedTextFill: '#64748B',
    headerBandFill: null,
    headerBandText: null,
    headerBandSubtext: null,
    earnHeaderBg: '#F1F5F9',
    earnHeaderText: '#111111',
    earnPillBg: '#FFFFFF',
    earnPillText: '#111111',
    redeemHeaderBg: '#F1F5F9',
    redeemHeaderText: '#111111',
    redeemPillBg: '#FFFFFF',
    redeemPillText: '#111111',
    goalHeaderBg: '#F8FAFC',
    goalHeaderText: '#111111',
    goalBarFill: '#E2E8F0',
    rowDivider: '#CBD5E1',
    rowStripe: '#F8FAFC',
    checkStroke: '#334155',
    checkFill: '#FFFFFF',
    bankCardBg: '#FFFFFF',
    bankCardStroke: '#334155',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Courier", monospace',
    billColorways: [
      {
        name: 'Crisp Ink',
        bodyFill: '#FFFFFF',
        border: '#1E293B',
        dashStroke: '#64748B',
        starFill: '#E2E8F0',
        starStroke: '#94A3B8',
        centerHalo: '#FFFFFF',
        centerFill: '#111111',
        centerText: '#FFFFFF',
        centerInnerRing: '#94A3B8',
        cornerFill: '#FFFFFF',
        cornerStroke: '#1E293B',
        cornerText: '#111111',
        railText: '#1E293B',
        topTagFill: '#475569',
      },
    ],
  },
  'pastel-rainbow': {
    pageFill: '#FFFFFF',
    frameStroke: '#D8DEE6',
    frameWidth: 1,
    innerFrameStroke: null,
    headingFill: '#334155',
    subtitleFill: '#64748B',
    mutedTextFill: '#7C8798',
    headerBandFill: '#AFCAD0',
    headerBandText: '#1F3A42',
    headerBandSubtext: '#375A63',
    earnHeaderBg: '#B5CEBE',
    earnHeaderText: '#244232',
    earnPillBg: '#EBF4EE',
    earnPillText: '#356047',
    redeemHeaderBg: '#E8A0A8',
    redeemHeaderText: '#57222B',
    redeemPillBg: '#FBEEF0',
    redeemPillText: '#8E3847',
    goalHeaderBg: '#F6D896',
    goalHeaderText: '#5A3E0E',
    goalBarFill: '#FCF1D8',
    rowDivider: '#E5EAF0',
    rowStripe: '#FAFBFD',
    checkStroke: '#8CA7B0',
    checkFill: '#FFFFFF',
    bankCardBg: '#F8FAFC',
    bankCardStroke: '#CBD5E1',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Helvetica", Arial, sans-serif',
    billColorways: [
      {
        name: 'Coral Rose',
        bodyFill: '#EDAAB2',
        border: '#C95E6D',
        dashStroke: '#FFF5F6',
        starFill: '#FFFFFF',
        starStroke: 'none',
        centerHalo: '#FFFFFF',
        centerFill: '#C95E6D',
        centerText: '#FFFFFF',
        centerInnerRing: '#F4C6CC',
        cornerFill: '#FFFFFF',
        cornerStroke: '#C95E6D',
        cornerText: '#A84251',
        railText: '#7E2E3A',
        topTagFill: '#7E2E3A',
      },
      {
        name: 'Apricot Peach',
        bodyFill: '#F4BE9A',
        border: '#D97348',
        dashStroke: '#FFF7F2',
        starFill: '#FFFFFF',
        starStroke: 'none',
        centerHalo: '#FFFFFF',
        centerFill: '#D97348',
        centerText: '#FFFFFF',
        centerInnerRing: '#F8D4BD',
        cornerFill: '#FFFFFF',
        cornerStroke: '#D97348',
        cornerText: '#B4532B',
        railText: '#883B1C',
        topTagFill: '#883B1C',
      },
      {
        name: 'Butter Gold',
        bodyFill: '#F7DC9C',
        border: '#DDA03A',
        dashStroke: '#FFFBF0',
        starFill: '#FFFFFF',
        starStroke: 'none',
        centerHalo: '#FFFFFF',
        centerFill: '#DDA03A',
        centerText: '#FFFFFF',
        centerInnerRing: '#FCE9BD',
        cornerFill: '#FFFFFF',
        cornerStroke: '#DDA03A',
        cornerText: '#A9721A',
        railText: '#7F5411',
        topTagFill: '#7F5411',
      },
      {
        name: 'Mint Sage',
        bodyFill: '#B6D0BF',
        border: '#6C987D',
        dashStroke: '#F4FAF6',
        starFill: '#FFFFFF',
        starStroke: 'none',
        centerHalo: '#FFFFFF',
        centerFill: '#6C987D',
        centerText: '#FFFFFF',
        centerInnerRing: '#D1E3D7',
        cornerFill: '#FFFFFF',
        cornerStroke: '#6C987D',
        cornerText: '#477057',
        railText: '#335340',
        topTagFill: '#335340',
      },
      {
        name: 'Dusty Teal',
        bodyFill: '#B2CDD3',
        border: '#66949F',
        dashStroke: '#F2F9FA',
        starFill: '#FFFFFF',
        starStroke: 'none',
        centerHalo: '#FFFFFF',
        centerFill: '#66949F',
        centerText: '#FFFFFF',
        centerInnerRing: '#D0E2E6',
        cornerFill: '#FFFFFF',
        cornerStroke: '#66949F',
        cornerText: '#416D78',
        railText: '#2E525B',
        topTagFill: '#2E525B',
      },
      {
        name: 'Soft Lavender',
        bodyFill: '#CCBFD7',
        border: '#8D77A3',
        dashStroke: '#F8F5FB',
        starFill: '#FFFFFF',
        starStroke: 'none',
        centerHalo: '#FFFFFF',
        centerFill: '#8D77A3',
        centerText: '#FFFFFF',
        centerInnerRing: '#DFD6E8',
        cornerFill: '#FFFFFF',
        cornerStroke: '#8D77A3',
        cornerText: '#66507D',
        railText: '#4E3B61',
        topTagFill: '#4E3B61',
      },
      {
        name: 'Rose Mauve',
        bodyFill: '#DCAEC2',
        border: '#AC6A8B',
        dashStroke: '#FBF4F7',
        starFill: '#FFFFFF',
        starStroke: 'none',
        centerHalo: '#FFFFFF',
        centerFill: '#AC6A8B',
        centerText: '#FFFFFF',
        centerInnerRing: '#EBD0DC',
        cornerFill: '#FFFFFF',
        cornerStroke: '#AC6A8B',
        cornerText: '#824464',
        railText: '#65314C',
        topTagFill: '#65314C',
      },
    ],
  },
  'boho-terracotta': {
    pageFill: '#FAF5EE',
    frameStroke: '#C66B4E',
    frameWidth: 1.25,
    innerFrameStroke: null,
    headingFill: '#3A2B24',
    subtitleFill: '#785B4C',
    mutedTextFill: '#8B7062',
    headerBandFill: '#C66B4E',
    headerBandText: '#FAF5EE',
    headerBandSubtext: '#F5E5DA',
    earnHeaderBg: '#7D947E',
    earnHeaderText: '#FAF5EE',
    earnPillBg: '#EBF0E9',
    earnPillText: '#445945',
    redeemHeaderBg: '#C66B4E',
    redeemHeaderText: '#FAF5EE',
    redeemPillBg: '#F6E6DF',
    redeemPillText: '#8F432B',
    goalHeaderBg: '#C79A4B',
    goalHeaderText: '#FFFFFF',
    goalBarFill: '#F5EAD6',
    rowDivider: '#E7DACB',
    rowStripe: '#F5EDE3',
    checkStroke: '#A38878',
    checkFill: '#FAF5EE',
    bankCardBg: '#F4ECE2',
    bankCardStroke: '#D5C3B1',
    titleFont: '"Helvetica", Arial, sans-serif',
    bodyFont: '"Helvetica", Arial, sans-serif',
    metaFont: '"Courier", monospace',
    billColorways: [
      {
        name: 'Terracotta',
        bodyFill: '#E3B09D',
        border: '#B85C3F',
        dashStroke: '#FAF2ED',
        starFill: '#FAF5EE',
        starStroke: 'none',
        centerHalo: '#FAF5EE',
        centerFill: '#B85C3F',
        centerText: '#FAF5EE',
        centerInnerRing: '#EBC6B8',
        cornerFill: '#FAF5EE',
        cornerStroke: '#B85C3F',
        cornerText: '#8C3F27',
        railText: '#6D2E1B',
        topTagFill: '#6D2E1B',
      },
      {
        name: 'Warm Ochre',
        bodyFill: '#E6CA95',
        border: '#B78836',
        dashStroke: '#FCF7EC',
        starFill: '#FAF5EE',
        starStroke: 'none',
        centerHalo: '#FAF5EE',
        centerFill: '#B78836',
        centerText: '#FAF5EE',
        centerInnerRing: '#F0DCB3',
        cornerFill: '#FAF5EE',
        cornerStroke: '#B78836',
        cornerText: '#87601D',
        railText: '#694A14',
        topTagFill: '#694A14',
      },
      {
        name: 'Desert Sage',
        bodyFill: '#C2D0BF',
        border: '#6C846E',
        dashStroke: '#F5F8F4',
        starFill: '#FAF5EE',
        starStroke: 'none',
        centerHalo: '#FAF5EE',
        centerFill: '#6C846E',
        centerText: '#FAF5EE',
        centerInnerRing: '#D6E0D4',
        cornerFill: '#FAF5EE',
        cornerStroke: '#6C846E',
        cornerText: '#475D49',
        railText: '#354837',
        topTagFill: '#354837',
      },
      {
        name: 'Dusty Clay',
        bodyFill: '#D9B9B0',
        border: '#9C685C',
        dashStroke: '#FAF3F0',
        starFill: '#FAF5EE',
        starStroke: 'none',
        centerHalo: '#FAF5EE',
        centerFill: '#9C685C',
        centerText: '#FAF5EE',
        centerInnerRing: '#E5CEC7',
        cornerFill: '#FAF5EE',
        cornerStroke: '#9C685C',
        cornerText: '#73453A',
        railText: '#58332A',
        topTagFill: '#58332A',
      },
      {
        name: 'Canyon Slate',
        bodyFill: '#BCC8CE',
        border: '#5E7582',
        dashStroke: '#F3F7F9',
        starFill: '#FAF5EE',
        starStroke: 'none',
        centerHalo: '#FAF5EE',
        centerFill: '#5E7582',
        centerText: '#FAF5EE',
        centerInnerRing: '#D2DCE1',
        cornerFill: '#FAF5EE',
        cornerStroke: '#5E7582',
        cornerText: '#3E525D',
        railText: '#2D3E47',
        topTagFill: '#2D3E47',
      },
      {
        name: 'Warm Sand',
        bodyFill: '#DFCEBC',
        border: '#9B7F62',
        dashStroke: '#FBF7F2',
        starFill: '#FAF5EE',
        starStroke: 'none',
        centerHalo: '#FAF5EE',
        centerFill: '#9B7F62',
        centerText: '#FAF5EE',
        centerInnerRing: '#EADEC9',
        cornerFill: '#FAF5EE',
        cornerStroke: '#9B7F62',
        cornerText: '#6F5841',
        railText: '#544230',
        topTagFill: '#544230',
      },
      {
        name: 'Muted Fig',
        bodyFill: '#D2BCC4',
        border: '#8C6271',
        dashStroke: '#F9F3F5',
        starFill: '#FAF5EE',
        starStroke: 'none',
        centerHalo: '#FAF5EE',
        centerFill: '#8C6271',
        centerText: '#FAF5EE',
        centerInnerRing: '#E1CFD6',
        cornerFill: '#FAF5EE',
        cornerStroke: '#8C6271',
        cornerText: '#64414E',
        railText: '#4A2F39',
        topTagFill: '#4A2F39',
      },
    ],
  },
  'classic-navy': {
    pageFill: '#FFFFFF',
    frameStroke: '#1B365D',
    frameWidth: 1.5,
    innerFrameStroke: '#A6864B',
    headingFill: '#1B365D',
    subtitleFill: '#495D7A',
    mutedTextFill: '#62748E',
    headerBandFill: null,
    headerBandText: null,
    headerBandSubtext: null,
    earnHeaderBg: '#1B365D',
    earnHeaderText: '#FFFFFF',
    earnPillBg: '#EDF2F8',
    earnPillText: '#1B365D',
    redeemHeaderBg: '#8B6E3B',
    redeemHeaderText: '#FFFFFF',
    redeemPillBg: '#F8F3E8',
    redeemPillText: '#765B2C',
    goalHeaderBg: '#2E5949',
    goalHeaderText: '#FFFFFF',
    goalBarFill: '#EAF2EE',
    rowDivider: '#D7E0EC',
    rowStripe: '#F8FAFC',
    checkStroke: '#495D7A',
    checkFill: '#FFFFFF',
    bankCardBg: '#F8FAFC',
    bankCardStroke: '#1B365D',
    titleFont: '"Times", Georgia, serif',
    bodyFont: '"Times", Georgia, serif',
    metaFont: '"Times", Georgia, serif',
    billColorways: [
      {
        name: 'Royal Navy',
        bodyFill: '#DCE5F2',
        border: '#1B365D',
        dashStroke: '#7A93B5',
        starFill: '#FFFFFF',
        starStroke: 'none',
        centerHalo: '#FFFFFF',
        centerFill: '#1B365D',
        centerText: '#FFFFFF',
        centerInnerRing: '#C5A96E',
        cornerFill: '#FFFFFF',
        cornerStroke: '#1B365D',
        cornerText: '#1B365D',
        railText: '#1B365D',
        topTagFill: '#1B365D',
      },
      {
        name: 'Antique Gold',
        bodyFill: '#F2E7CF',
        border: '#9C7B3E',
        dashStroke: '#CBB17D',
        starFill: '#FFFFFF',
        starStroke: 'none',
        centerHalo: '#FFFFFF',
        centerFill: '#9C7B3E',
        centerText: '#FFFFFF',
        centerInnerRing: '#E7D5AE',
        cornerFill: '#FFFFFF',
        cornerStroke: '#9C7B3E',
        cornerText: '#765B29',
        railText: '#5F481E',
        topTagFill: '#5F481E',
      },
      {
        name: 'Evergreen',
        bodyFill: '#D7E6DF',
        border: '#2E5949',
        dashStroke: '#7EA394',
        starFill: '#FFFFFF',
        starStroke: 'none',
        centerHalo: '#FFFFFF',
        centerFill: '#2E5949',
        centerText: '#FFFFFF',
        centerInnerRing: '#B7CFC5',
        cornerFill: '#FFFFFF',
        cornerStroke: '#2E5949',
        cornerText: '#234538',
        railText: '#1A352B',
        topTagFill: '#1A352B',
      },
      {
        name: 'Burgundy Crest',
        bodyFill: '#EEDCE0',
        border: '#7C3242',
        dashStroke: '#BA8591',
        starFill: '#FFFFFF',
        starStroke: 'none',
        centerHalo: '#FFFFFF',
        centerFill: '#7C3242',
        centerText: '#FFFFFF',
        centerInnerRing: '#DFB6BF',
        cornerFill: '#FFFFFF',
        cornerStroke: '#7C3242',
        cornerText: '#5E2330',
        railText: '#491924',
        topTagFill: '#491924',
      },
      {
        name: 'Slate Blue',
        bodyFill: '#DEE7EE',
        border: '#44627D',
        dashStroke: '#8EA6BC',
        starFill: '#FFFFFF',
        starStroke: 'none',
        centerHalo: '#FFFFFF',
        centerFill: '#44627D',
        centerText: '#FFFFFF',
        centerInnerRing: '#BCCDD9',
        cornerFill: '#FFFFFF',
        cornerStroke: '#44627D',
        cornerText: '#31495E',
        railText: '#233647',
        topTagFill: '#233647',
      },
      {
        name: 'Plum Heritage',
        bodyFill: '#E6DFEC',
        border: '#5A436E',
        dashStroke: '#9D89AF',
        starFill: '#FFFFFF',
        starStroke: 'none',
        centerHalo: '#FFFFFF',
        centerFill: '#5A436E',
        centerText: '#FFFFFF',
        centerInnerRing: '#CBBDD8',
        cornerFill: '#FFFFFF',
        cornerStroke: '#5A436E',
        cornerText: '#433054',
        railText: '#31223E',
        topTagFill: '#31223E',
      },
      {
        name: 'Warm Bronze',
        bodyFill: '#EDE2D7',
        border: '#7D573B',
        dashStroke: '#BA9A81',
        starFill: '#FFFFFF',
        starStroke: 'none',
        centerHalo: '#FFFFFF',
        centerFill: '#7D573B',
        centerText: '#FFFFFF',
        centerInnerRing: '#DCC3B0',
        cornerFill: '#FFFFFF',
        cornerStroke: '#7D573B',
        cornerText: '#5E402A',
        railText: '#472F1E',
        topTagFill: '#472F1E',
      },
    ],
  },
};

export interface CurrencyPreset {
  id: string;
  label: string;
  currencySymbol: string;
  unitSingular: string;
  unitPlural: string;
}

export const CURRENCY_PRESETS: CurrencyPreset[] = [
  {
    id: 'bucks',
    label: '$ Bucks',
    currencySymbol: '$',
    unitSingular: 'Buck',
    unitPlural: 'Bucks',
  },
  {
    id: 'mom-bucks',
    label: '$ Mom Bucks',
    currencySymbol: '$',
    unitSingular: 'Mom Buck',
    unitPlural: 'Mom Bucks',
  },
  {
    id: 'stars',
    label: '★ Stars',
    currencySymbol: '★',
    unitSingular: 'Star',
    unitPlural: 'Stars',
  },
  {
    id: 'points',
    label: 'Points',
    currencySymbol: '',
    unitSingular: 'Point',
    unitPlural: 'Points',
  },
];

export interface MixedPackPreset {
  id: string;
  label: string;
  slots: MixedBillSlot[];
}

export const MIXED_PACK_PRESETS: MixedPackPreset[] = [
  {
    id: 'starter',
    label: 'Starter (1·2·5·10)',
    slots: [
      { amount: 1, colorIndex: 0 },
      { amount: 2, colorIndex: 1 },
      { amount: 5, colorIndex: 2 },
      { amount: 10, colorIndex: 3 },
    ],
  },
  {
    id: 'mid',
    label: 'Everyday (1·5·10·20)',
    slots: [
      { amount: 1, colorIndex: 4 },
      { amount: 5, colorIndex: 5 },
      { amount: 10, colorIndex: 6 },
      { amount: 20, colorIndex: 0 },
    ],
  },
  {
    id: 'big',
    label: 'Big Goals (5·10·20·30)',
    slots: [
      { amount: 5, colorIndex: 0 },
      { amount: 10, colorIndex: 1 },
      { amount: 20, colorIndex: 2 },
      { amount: 30, colorIndex: 4 },
    ],
  },
];

export const DEFAULT_EARN_ITEMS: RewardItem[] = [
  { id: 'e1', label: 'Make bed & tidy bedroom', amount: 1 },
  { id: 'e2', label: 'Finish homework without reminders', amount: 2 },
  { id: 'e3', label: 'Read for 20 minutes', amount: 2 },
  { id: 'e4', label: 'Help set or clear the table', amount: 1 },
  { id: 'e5', label: 'Put away toys & laundry', amount: 2 },
  { id: 'e6', label: 'Practice kindness & great attitude', amount: 3 },
  { id: 'e7', label: 'Help feed pets or water plants', amount: 1 },
];

export const DEFAULT_REDEEM_ITEMS: RewardItem[] = [
  { id: 'r1', label: '30 min extra screen or game time', amount: 5 },
  { id: 'r2', label: 'Pick a family dessert or snack', amount: 6 },
  { id: 'r3', label: 'Choose tonight’s family dinner', amount: 10 },
  { id: 'r4', label: 'Stay up 30 minutes past bedtime', amount: 10 },
  { id: 'r5', label: 'Ice cream or bakery outing', amount: 15 },
  { id: 'r6', label: 'Movie night host & popcorn pick', amount: 20 },
  { id: 'r7', label: 'Special book, craft kit, or toy', amount: 30 },
];

export const DEFAULT_FORM_STATE: RewardFormState = {
  title: 'Mom Bucks Reward System',
  childName: '',
  currencySymbol: '$',
  unitSingular: 'Mom Buck',
  unitPlural: 'Mom Bucks',
  includeBucks: true,
  includeMenu: true,
  includeTracker: true,
  couponsPerSheet: 4,
  bucksMode: 'mixed',
  showCutLines: true,
  mixedSlots: [
    { amount: 1, colorIndex: 0 },
    { amount: 5, colorIndex: 1 },
    { amount: 10, colorIndex: 2 },
    { amount: 20, colorIndex: 3 },
  ],
  selectedDenominations: [1, 5, 10],
  earnItems: DEFAULT_EARN_ITEMS,
  redeemItems: DEFAULT_REDEEM_ITEMS,
  savingsGoalLabel: 'Special weekend outing or favorite toy',
  savingsGoalAmount: 30,
  weekStart: 'mon',
  paperSize: 'letter',
  themeId: 'ink-saver',
};

const VALID_THEME_IDS = new Set<ThemeId>(THEME_OPTIONS.map((o) => o.id));
const VALID_DENOMS = new Set<number>(AVAILABLE_DENOMINATIONS);

function clampInt(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return fallback;
  }
  return Math.max(min, Math.min(max, Math.round(value)));
}

function sanitizeRewardItems(raw: unknown, fallback: RewardItem[]): RewardItem[] {
  if (!Array.isArray(raw)) {
    return fallback.map((item) => ({ ...item }));
  }
  const cleaned: RewardItem[] = [];
  for (let i = 0; i < raw.length && cleaned.length < MAX_REWARD_ITEMS; i++) {
    const entry = raw[i];
    if (!entry || typeof entry !== 'object') continue;
    const obj = entry as Record<string, unknown>;
    const id =
      typeof obj.id === 'string' && obj.id.trim().length > 0
        ? obj.id.slice(0, 24)
        : `item-${i + 1}`;
    const label = typeof obj.label === 'string' ? obj.label.slice(0, 56) : '';
    const amount = clampInt(obj.amount, 1, 999, 1);
    cleaned.push({ id, label, amount });
  }
  return cleaned.length > 0 ? cleaned : fallback.map((item) => ({ ...item }));
}

function sanitizeMixedSlots(raw: unknown, fallback: MixedBillSlot[]): MixedBillSlot[] {
  if (!Array.isArray(raw)) {
    return fallback.map((slot) => ({ ...slot }));
  }
  const result: MixedBillSlot[] = [];
  for (let i = 0; i < 4; i++) {
    const entry = raw[i];
    const fb = fallback[i] ?? { amount: 1, colorIndex: i % 7 };
    if (!entry || typeof entry !== 'object') {
      result.push({ ...fb });
      continue;
    }
    const obj = entry as Record<string, unknown>;
    const amount =
      typeof obj.amount === 'number' && VALID_DENOMS.has(obj.amount)
        ? obj.amount
        : clampInt(obj.amount, 1, 99, fb.amount);
    const colorIndex = clampInt(obj.colorIndex, 0, 6, fb.colorIndex);
    result.push({ amount, colorIndex });
  }
  return result;
}

export function sanitizeFormState(
  raw: Record<string, unknown>,
  defaults: RewardFormState
): RewardFormState {
  const title =
    typeof raw.title === 'string' ? raw.title.slice(0, 60) : defaults.title;
  const childName =
    typeof raw.childName === 'string' ? raw.childName.slice(0, 36) : defaults.childName;
  const currencySymbol =
    typeof raw.currencySymbol === 'string'
      ? raw.currencySymbol.slice(0, 4)
      : defaults.currencySymbol;
  const unitSingular =
    typeof raw.unitSingular === 'string'
      ? raw.unitSingular.slice(0, 18)
      : defaults.unitSingular;
  const unitPlural =
    typeof raw.unitPlural === 'string'
      ? raw.unitPlural.slice(0, 20)
      : defaults.unitPlural;

  let includeBucks =
    typeof raw.includeBucks === 'boolean' ? raw.includeBucks : defaults.includeBucks;
  const includeMenu =
    typeof raw.includeMenu === 'boolean' ? raw.includeMenu : defaults.includeMenu;
  const includeTracker =
    typeof raw.includeTracker === 'boolean' ? raw.includeTracker : defaults.includeTracker;

  if (!includeBucks && !includeMenu && !includeTracker) {
    includeBucks = true;
  }

  const couponsPerSheet: CouponsPerSheet =
    raw.couponsPerSheet === 3 || raw.couponsPerSheet === 4
      ? raw.couponsPerSheet
      : defaults.couponsPerSheet;

  const bucksMode: BucksMode =
    raw.bucksMode === 'mixed' || raw.bucksMode === 'by-denomination'
      ? raw.bucksMode
      : defaults.bucksMode;

  const showCutLines =
    typeof raw.showCutLines === 'boolean' ? raw.showCutLines : defaults.showCutLines;

  const mixedSlots = sanitizeMixedSlots(raw.mixedSlots, defaults.mixedSlots);

  let selectedDenominations = defaults.selectedDenominations;
  if (Array.isArray(raw.selectedDenominations)) {
    const valid = Array.from(
      new Set(
        raw.selectedDenominations.filter(
          (v): v is number => typeof v === 'number' && VALID_DENOMS.has(v)
        )
      )
    )
      .sort((a, b) => a - b)
      .slice(0, MAX_DENOMINATION_SHEETS);
    if (valid.length > 0) {
      selectedDenominations = valid;
    }
  }

  const earnItems = sanitizeRewardItems(raw.earnItems, defaults.earnItems);
  const redeemItems = sanitizeRewardItems(raw.redeemItems, defaults.redeemItems);

  const savingsGoalLabel =
    typeof raw.savingsGoalLabel === 'string'
      ? raw.savingsGoalLabel.slice(0, 48)
      : defaults.savingsGoalLabel;
  const savingsGoalAmount = clampInt(
    raw.savingsGoalAmount,
    1,
    999,
    defaults.savingsGoalAmount
  );

  const weekStart: WeekStart =
    raw.weekStart === 'mon' || raw.weekStart === 'sun'
      ? raw.weekStart
      : defaults.weekStart;

  const paperSize: PaperSize =
    raw.paperSize === 'letter' || raw.paperSize === 'a4'
      ? raw.paperSize
      : defaults.paperSize;

  const themeId: ThemeId =
    typeof raw.themeId === 'string' && VALID_THEME_IDS.has(raw.themeId as ThemeId)
      ? (raw.themeId as ThemeId)
      : defaults.themeId;

  return {
    title,
    childName,
    currencySymbol,
    unitSingular,
    unitPlural,
    includeBucks,
    includeMenu,
    includeTracker,
    couponsPerSheet,
    bucksMode,
    showCutLines,
    mixedSlots,
    selectedDenominations,
    earnItems,
    redeemItems,
    savingsGoalLabel,
    savingsGoalAmount,
    weekStart,
    paperSize,
    themeId,
  };
}

export function formatValue(
  amount: number,
  currencySymbol: string,
  unitSingular: string,
  unitPlural: string,
  compact = true
): string {
  const sym = currencySymbol.trim();
  if (sym === '$') {
    return `$${amount}`;
  }
  if (sym.length > 0) {
    return `${amount} ${sym}`;
  }
  if (compact) {
    const unit = (amount === 1 ? unitSingular : unitPlural).trim() || 'pts';
    const shortUnit = unit.length > 6 ? unit.slice(0, 4) : unit;
    return `${amount} ${shortUnit}`;
  }
  const unit = (amount === 1 ? unitSingular : unitPlural).trim() || 'Points';
  return `${amount} ${unit}`;
}

export function formatBillCenterValue(amount: number, currencySymbol: string): string {
  const sym = currencySymbol.trim();
  if (sym === '$') {
    return `$${amount}`;
  }
  if (sym === '★') {
    return `${amount}★`;
  }
  if (sym.length > 0 && sym.length <= 2) {
    return `${sym}${amount}`;
  }
  return `${amount}`;
}

const ONES = [
  'Zero',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
];

const TENS = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
];

export function numberToEnglishWords(n: number): string {
  const num = Math.max(0, Math.min(999, Math.round(n)));
  if (num < 20) return ONES[num];
  if (num < 100) {
    const ten = Math.floor(num / 10);
    const rem = num % 10;
    return rem === 0 ? TENS[ten] : `${TENS[ten]} ${ONES[rem]}`;
  }
  const hundred = Math.floor(num / 100);
  const rem = num % 100;
  return rem === 0
    ? `${ONES[hundred]} Hundred`
    : `${ONES[hundred]} Hundred ${numberToEnglishWords(rem)}`;
}

export function formatBillRailLabel(
  amount: number,
  unitSingular: string,
  unitPlural: string
): string {
  const words = numberToEnglishWords(amount);
  const unit =
    (amount === 1 ? unitSingular.trim() || 'Buck' : unitPlural.trim() || 'Bucks');
  const full = `${words} ${unit}`;
  return full.length > 22 ? `${amount} ${unit}` : full;
}

export function getSheetCount(state: RewardFormState): number {
  let count = 0;
  if (state.includeBucks) {
    count +=
      state.bucksMode === 'mixed'
        ? 1
        : Math.max(1, state.selectedDenominations.length);
  }
  if (state.includeMenu) count += 1;
  if (state.includeTracker) count += 1;
  return Math.max(1, count);
}
