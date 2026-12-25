export type PaperSize = 'letter' | 'a4';

export interface PaperConfig {
  id: PaperSize;
  shortLabel: string;
  label: string;
  widthPt: number;
  heightPt: number;
  marginPt: number;
}

export type ThemeId =
  | 'ink-saver'
  | 'pastel-rainbow'
  | 'boho-terracotta'
  | 'classic-navy';

export interface ThemeOption {
  id: ThemeId;
  name: string;
  description: string;
  isPro: boolean;
  swatchClasses: [string, string, string];
}

export type CouponsPerSheet = 4 | 3;

export type BucksMode = 'mixed' | 'by-denomination';

export type WeekStart = 'mon' | 'sun';

export interface MixedBillSlot {
  amount: number;
  colorIndex: number;
}

export interface RewardItem {
  id: string;
  label: string;
  amount: number;
}

export interface RewardFormState extends Record<string, unknown> {
  title: string;
  childName: string;
  currencySymbol: string;
  unitSingular: string;
  unitPlural: string;
  includeBucks: boolean;
  includeMenu: boolean;
  includeTracker: boolean;
  couponsPerSheet: CouponsPerSheet;
  bucksMode: BucksMode;
  showCutLines: boolean;
  mixedSlots: MixedBillSlot[];
  selectedDenominations: number[];
  earnItems: RewardItem[];
  redeemItems: RewardItem[];
  savingsGoalLabel: string;
  savingsGoalAmount: number;
  weekStart: WeekStart;
  paperSize: PaperSize;
  themeId: ThemeId;
}

export type HostTier = 'free' | 'pro';

export interface HostContext {
  tier: HostTier;
  remainingQuota: number;
}

export interface ExportMeta {
  pageSize: PaperSize;
  widthPt: number;
  heightPt: number;
  filename: string;
  isProTheme: boolean;
  requestId?: string;
}

export interface ExportPayload extends ExportMeta {
  requestId: string;
  svgs: string[];
}

export type ExportMode = 'ios' | 'android' | 'iframe' | 'standalone';

export interface ExportResult {
  mode: ExportMode;
  requestId: string;
  pageCount: number;
  totalBytes: number;
  payload: ExportPayload;
}

export type ExportCompleteStatus = 'success' | 'error' | 'cancelled';

export interface ExportCompleteEvent {
  requestId?: string;
  status: ExportCompleteStatus;
  message?: string;
}

export interface ToastNotice {
  id: number;
  title: string;
  detail: string;
  tone: 'success' | 'info' | 'error';
}
