import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Download, Loader2, Lock, Plus, Trash2 } from 'lucide-react';
import { WorkspaceLayout } from './components/WorkspaceLayout';
import { RewardCanvas } from './components/RewardCanvas';
import type {
  BucksMode,
  CouponsPerSheet,
  HostContext,
  HostTier,
  PaperSize,
  RewardFormState,
  RewardItem,
  ToastNotice,
  WeekStart,
} from './types/print';
import {
  AVAILABLE_DENOMINATIONS,
  CURRENCY_PRESETS,
  DEFAULT_FORM_STATE,
  MAX_DENOMINATION_SHEETS,
  MAX_REWARD_ITEMS,
  MIXED_PACK_PRESETS,
  PASTEL_COLOR_NAMES,
  PASTEL_SWATCH_HEX,
  THEME_OPTIONS,
  THEME_PALETTES,
  TOOL_SLUG,
  TOOL_SUBTITLE,
  TOOL_TITLE,
  formatValue,
  getSheetCount,
  sanitizeFormState,
} from './data/rewardThemes';
import {
  DEFAULT_HOST_CONTEXT,
  EXPORT_FALLBACK_TIMEOUT_MS,
  PAPER_CONFIGS,
  createExportRequestId,
  exportSvgStream,
  formatBytes,
  hasReceivedHostInit,
  isStandaloneWindow,
  subscribeExportComplete,
  subscribeHostInit,
} from './utils/printBridge';
import { buildStorageKey, usePersistedFormState } from './utils/formStorage';

const FORM_STORAGE_KEY = buildStorageKey(TOOL_SLUG, 1);

function toSafeFilename(rawTitle: string): string {
  const slug = rawTitle
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `${slug || TOOL_SLUG}.pdf`;
}

export default function App() {
  const [formState, setFormState] = usePersistedFormState<RewardFormState>(
    FORM_STORAGE_KEY,
    DEFAULT_FORM_STATE,
    sanitizeFormState
  );

  const [activeListTab, setActiveListTab] = useState<'earn' | 'redeem'>('earn');

  const pageCount = useMemo(() => getSheetCount(formState), [formState]);

  const updateFormField = useCallback(
    <K extends keyof RewardFormState>(field: K, value: RewardFormState[K]) => {
      setFormState((prev) =>
        prev[field] === value ? prev : { ...prev, [field]: value }
      );
    },
    [setFormState]
  );

  const [hostContext, setHostContext] = useState<HostContext>(DEFAULT_HOST_CONTEXT);
  const showDevTierToggle = useMemo(
    () => import.meta.env.DEV && isStandaloneWindow(),
    []
  );
  const [devTierOverride, setDevTierOverride] = useState<HostTier | null>(null);
  const [toast, setToast] = useState<ToastNotice | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const toastTimerRef = useRef<number | null>(null);
  const isExportingRef = useRef(false);
  const activeExportRef = useRef<{
    requestId: string;
    filename: string;
    pageCount: number;
    paperLabel: string;
  } | null>(null);
  const exportTimerRef = useRef<number | null>(null);
  const exportRafRef = useRef<number | null>(null);
  const afterPrintCleanupRef = useRef<(() => void) | null>(null);

  const clearExportPending = useCallback(() => {
    if (exportTimerRef.current !== null) {
      window.clearTimeout(exportTimerRef.current);
      exportTimerRef.current = null;
    }
    if (exportRafRef.current !== null) {
      window.cancelAnimationFrame(exportRafRef.current);
      exportRafRef.current = null;
    }
    if (afterPrintCleanupRef.current) {
      afterPrintCleanupRef.current();
      afterPrintCleanupRef.current = null;
    }
  }, []);

  useEffect(() => {
    return subscribeHostInit((incoming) => {
      setHostContext(incoming);
    });
  }, []);

  useEffect(() => {
    svgRefs.current.length = pageCount;
  }, [pageCount]);

  useEffect(() => {
    return () => {
      clearExportPending();
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [clearExportPending]);

  const showToast = useCallback((notice: Omit<ToastNotice, 'id'>) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), ...notice });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 5500);
  }, []);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(null);
  }, []);

  const finishExport = useCallback(
    (notice?: Omit<ToastNotice, 'id'>) => {
      clearExportPending();
      activeExportRef.current = null;
      isExportingRef.current = false;
      setIsExporting(false);
      if (notice) {
        showToast(notice);
      }
    },
    [clearExportPending, showToast]
  );

  useEffect(() => {
    return subscribeExportComplete((event) => {
      if (!isExportingRef.current) {
        return;
      }
      const active = activeExportRef.current;
      if (event.requestId && active?.requestId && event.requestId !== active.requestId) {
        return;
      }

      if (event.status === 'error') {
        finishExport({
          tone: 'error',
          title: 'PDF export failed',
          detail:
            event.message ?? 'Unable to generate your vector PDF. Please try again.',
        });
        return;
      }

      if (event.status === 'cancelled') {
        finishExport(
          event.message
            ? {
                tone: 'info',
                title: 'Export cancelled',
                detail: event.message,
              }
            : undefined
        );
        return;
      }

      const pageWord = active?.pageCount === 1 ? 'page' : 'pages';
      finishExport({
        tone: 'success',
        title: 'Vector PDF downloaded',
        detail:
          event.message ??
          (active
            ? `${active.filename} · ${active.pageCount} ${pageWord} · ${active.paperLabel}`
            : 'Your vector PDF is ready.'),
      });
    });
  }, [finishExport]);

  const handleRegisterSvg = useCallback((pageIndex: number, el: SVGSVGElement | null) => {
    svgRefs.current[pageIndex] = el;
  }, []);

  const handleReset = useCallback(() => {
    setFormState(DEFAULT_FORM_STATE);
    showToast({
      tone: 'info',
      title: 'Workspace reset',
      detail: 'Restored default Mom Bucks bundle, chores, rewards, and Ink Saver theme.',
    });
  }, [setFormState, showToast]);

  const toggleSheetInclusion = useCallback(
    (field: 'includeBucks' | 'includeMenu' | 'includeTracker') => {
      setFormState((prev) => {
        const next = { ...prev, [field]: !prev[field] };
        if (!next.includeBucks && !next.includeMenu && !next.includeTracker) {
          showToast({
            tone: 'info',
            title: 'At least one sheet required',
            detail: 'Keep at least one printable sheet enabled in your bundle.',
          });
          return prev;
        }
        return next;
      });
    },
    [setFormState, showToast]
  );

  const updateMixedSlot = useCallback(
    (slotIndex: number, patch: { amount?: number; colorIndex?: number }) => {
      setFormState((prev) => {
        const nextSlots = prev.mixedSlots.map((slot, idx) =>
          idx === slotIndex ? { ...slot, ...patch } : slot
        );
        return { ...prev, mixedSlots: nextSlots };
      });
    },
    [setFormState]
  );

  const toggleDenomination = useCallback(
    (denom: number) => {
      setFormState((prev) => {
        const exists = prev.selectedDenominations.includes(denom);
        if (exists) {
          if (prev.selectedDenominations.length <= 1) {
            showToast({
              tone: 'info',
              title: 'Keep at least one value',
              detail: 'Select at least one denomination when printing full value sheets.',
            });
            return prev;
          }
          return {
            ...prev,
            selectedDenominations: prev.selectedDenominations.filter((v) => v !== denom),
          };
        }
        if (prev.selectedDenominations.length >= MAX_DENOMINATION_SHEETS) {
          showToast({
            tone: 'info',
            title: `Up to ${MAX_DENOMINATION_SHEETS} sheets per export`,
            detail: 'Deselect one denomination before adding another full sheet.',
          });
          return prev;
        }
        return {
          ...prev,
          selectedDenominations: [...prev.selectedDenominations, denom].sort((a, b) => a - b),
        };
      });
    },
    [setFormState, showToast]
  );

  const updateRewardItem = useCallback(
    (
      listKey: 'earnItems' | 'redeemItems',
      itemId: string,
      patch: Partial<Pick<RewardItem, 'label' | 'amount'>>
    ) => {
      setFormState((prev) => ({
        ...prev,
        [listKey]: prev[listKey].map((item) =>
          item.id === itemId ? { ...item, ...patch } : item
        ),
      }));
    },
    [setFormState]
  );

  const addRewardItem = useCallback(
    (listKey: 'earnItems' | 'redeemItems') => {
      setFormState((prev) => {
        if (prev[listKey].length >= MAX_REWARD_ITEMS) return prev;
        const newItem: RewardItem = {
          id: `${listKey === 'earnItems' ? 'e' : 'r'}-${Date.now()}`,
          label: listKey === 'earnItems' ? 'New daily habit or chore' : 'New reward or privilege',
          amount: listKey === 'earnItems' ? 2 : 10,
        };
        return { ...prev, [listKey]: [...prev[listKey], newItem] };
      });
    },
    [setFormState]
  );

  const removeRewardItem = useCallback(
    (listKey: 'earnItems' | 'redeemItems', itemId: string) => {
      setFormState((prev) => {
        if (prev[listKey].length <= 1) return prev;
        return {
          ...prev,
          [listKey]: prev[listKey].filter((item) => item.id !== itemId),
        };
      });
    },
    [setFormState]
  );

  const paper = PAPER_CONFIGS[formState.paperSize];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === formState.themeId) ?? THEME_OPTIONS[0];
  const activePalette = THEME_PALETTES[formState.themeId];
  const effectiveTier: HostTier =
    showDevTierToggle && devTierOverride !== null ? devTierOverride : hostContext.tier;
  const showProLock = activeTheme.isPro && effectiveTier === 'free';

  const handleExport = () => {
    if (isExportingRef.current) {
      return;
    }

    const requestId = createExportRequestId();
    const filename = toSafeFilename(formState.title);
    const activePaper = paper;
    const isProTheme = activeTheme.isPro;

    isExportingRef.current = true;
    setIsExporting(true);
    activeExportRef.current = {
      requestId,
      filename,
      pageCount,
      paperLabel: activePaper.shortLabel,
    };

    exportRafRef.current = window.requestAnimationFrame(() => {
      exportRafRef.current = window.requestAnimationFrame(() => {
        exportRafRef.current = null;
        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        let result;
        try {
          const activeRefs = svgRefs.current.slice(0, pageCount);
          result = exportSvgStream(activeRefs, {
            pageSize: activePaper.id,
            widthPt: activePaper.widthPt,
            heightPt: activePaper.heightPt,
            filename,
            isProTheme,
            requestId,
          });
        } catch {
          finishExport({
            tone: 'error',
            title: 'PDF export failed',
            detail: 'Unable to serialize vector sheets for export. Please try again.',
          });
          return;
        }

        if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
          return;
        }

        if (result.pageCount === 0) {
          finishExport({
            tone: 'error',
            title: 'No printable vector sheets found',
            detail: 'Unable to serialize SVG stream from the preview stage.',
          });
          return;
        }

        const sizeLabel = formatBytes(result.totalBytes);
        const proFlag = isProTheme ? 'Pro theme' : 'Free theme';
        const pageWord = result.pageCount === 1 ? 'page' : 'pages';

        const shouldUseDevPdfDownload =
          import.meta.env.DEV &&
          (result.mode === 'standalone' ||
            (result.mode === 'iframe' && !hasReceivedHostInit()));

        if (import.meta.env.DEV && shouldUseDevPdfDownload) {
          void (async () => {
            try {
              const { exportDevVectorPdf } = await import('./utils/devPdfExport');
              const pdfResult = await exportDevVectorPdf(result.payload);
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'success',
                title: 'Vector PDF downloaded',
                detail: `${pdfResult.filename} · ${pdfResult.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${formatBytes(pdfResult.pdfBytes)}`,
              });
            } catch {
              if (!isExportingRef.current || activeExportRef.current?.requestId !== requestId) {
                return;
              }
              finishExport({
                tone: 'error',
                title: 'PDF export failed',
                detail: 'Unable to compile your vector PDF in dev mode. Please try again.',
              });
            }
          })();
          return;
        }

        if (result.mode === 'standalone') {
          const completeStandalone = () => {
            finishExport({
              tone: 'success',
              title: 'Vector SVG stream generated',
              detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${proFlag} · ${sizeLabel}`,
            });
          };

          const handleAfterPrint = () => {
            completeStandalone();
          };
          window.addEventListener('afterprint', handleAfterPrint, { once: true });
          afterPrintCleanupRef.current = () => {
            window.removeEventListener('afterprint', handleAfterPrint);
          };

          if (typeof window.print === 'function') {
            window.print();
          }

          exportTimerRef.current = window.setTimeout(() => {
            completeStandalone();
          }, 500);
          return;
        }

        const bridgeTitle =
          result.mode === 'iframe'
            ? 'Sent to PrintReady host'
            : result.mode === 'android'
              ? 'Sent to Android print bridge'
              : 'Sent to iOS print bridge';

        exportTimerRef.current = window.setTimeout(() => {
          finishExport({
            tone: 'info',
            title: bridgeTitle,
            detail: `${result.pageCount} ${pageWord} · ${activePaper.shortLabel} · ${sizeLabel}`,
          });
        }, EXPORT_FALLBACK_TIMEOUT_MS);
      });
    });
  };

  const headerActions = (
    <>
      <span className="text-xs font-medium text-slate-500 sm:hidden">Paper Size</span>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        {showDevTierToggle ? (
          <div
            role="group"
            aria-label="Simulate host tier"
            className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
          >
            {(['free', 'pro'] as const).map((tierValue) => {
              const active = effectiveTier === tierValue;
              return (
                <button
                  key={tierValue}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDevTierOverride(tierValue)}
                  className={`min-h-[28px] sm:min-h-[30px] px-2.5 py-1 rounded-lg text-xs font-medium capitalize transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    active
                      ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tierValue}
                </button>
              );
            })}
          </div>
        ) : null}

        <div
          role="group"
          aria-label="Paper size"
          className="inline-flex items-center gap-0.5 p-1 bg-slate-200/70 sm:bg-slate-100 border border-slate-200/90 sm:border-slate-200/80 rounded-xl shrink-0"
        >
          {(['letter', 'a4'] as PaperSize[]).map((sizeKey) => {
            const cfg = PAPER_CONFIGS[sizeKey];
            const isSelected = formState.paperSize === sizeKey;
            return (
              <button
                key={sizeKey}
                type="button"
                aria-pressed={isSelected}
                onClick={() => updateFormField('paperSize', sizeKey)}
                className={`min-h-[28px] sm:min-h-[30px] px-2.5 sm:px-3 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'bg-white text-slate-900 shadow-[0_1px_2px_rgba(15,23,42,0.08)]'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cfg.shortLabel}
              </button>
            );
          })}
        </div>
      </div>
    </>
  );

  const primaryAction = (
    <button
      type="button"
      onClick={handleExport}
      disabled={isExporting}
      aria-busy={isExporting}
      className="w-full lg:w-auto lg:min-w-[204px] min-h-[42px] lg:min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold hover:bg-slate-800 active:bg-slate-950 disabled:bg-slate-900/75 disabled:text-white/90 disabled:hover:bg-slate-900/75 disabled:cursor-not-allowed shadow-xs transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap touch-manipulation cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
    >
      {isExporting ? (
        <Loader2 className="w-4 h-4 text-slate-200 shrink-0 animate-spin" aria-hidden="true" />
      ) : showProLock ? (
        <Lock className="w-4 h-4 text-slate-300 shrink-0" aria-hidden="true" />
      ) : (
        <Download className="w-4 h-4 text-slate-200 shrink-0" aria-hidden="true" />
      )}
      <span className="truncate">
        {isExporting ? 'Generating PDF...' : 'Download Vector PDF'}
      </span>
    </button>
  );

  const bucksSheetCount = formState.includeBucks
    ? formState.bucksMode === 'mixed'
      ? 1
      : formState.selectedDenominations.length
    : 0;

  const activeItems =
    activeListTab === 'earn' ? formState.earnItems : formState.redeemItems;
  const activeListKey = activeListTab === 'earn' ? 'earnItems' : 'redeemItems';
  const colorSwatchesForTheme = activePalette.billColorways;

  const controls = (
    <>
      {/* 1. Included Sheets & Identity */}
      <section aria-labelledby="section-bundle" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-bundle" className="text-xs font-semibold text-slate-900">
            1. Sheets &amp; Reward Currency
          </h2>
          <div className="flex items-center gap-2.5">
            <span className="text-[11px] text-slate-500 font-tabular whitespace-nowrap">
              {pageCount} {pageCount === 1 ? 'page' : 'pages'}
            </span>
            <span aria-hidden="true" className="text-slate-300 text-xs">
              ·
            </span>
            <button
              type="button"
              onClick={handleReset}
              className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Selectable Printable Bundle */}
        <div className="space-y-1.5">
          <span className="text-xs font-medium text-slate-700 block">
            Included Printable Pages
          </span>
          <div className="space-y-1.5">
            {[
              {
                key: 'includeBucks' as const,
                label: 'Reward Bucks Play Money',
                meta: formState.includeBucks
                  ? `${bucksSheetCount} ${bucksSheetCount === 1 ? 'sheet' : 'sheets'}`
                  : 'Off',
              },
              {
                key: 'includeMenu' as const,
                label: 'Earn & Redeem Reward Menu',
                meta: formState.includeMenu ? '1 sheet' : 'Off',
              },
              {
                key: 'includeTracker' as const,
                label: 'Weekly Chore & Bank Tracker',
                meta: formState.includeTracker ? '1 sheet' : 'Off',
              },
            ].map((item) => {
              const checked = formState[item.key];
              return (
                <label
                  key={item.key}
                  className={`flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl border transition-colors cursor-pointer ${
                    checked
                      ? 'border-slate-900/20 bg-slate-50/90 text-slate-900'
                      : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleSheetInclusion(item.key)}
                      className="w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer shrink-0"
                    />
                    <span className="text-xs font-medium truncate">{item.label}</span>
                  </span>
                  <span className="text-[11px] text-slate-500 font-tabular whitespace-nowrap shrink-0">
                    {item.meta}
                  </span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Chart Title */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="reward-title" className="text-xs font-medium text-slate-700">
              Chart &amp; Bucks Title
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.title.length}/60
            </span>
          </div>
          <input
            id="reward-title"
            type="text"
            value={formState.title}
            maxLength={60}
            onChange={(e) => updateFormField('title', e.target.value)}
            placeholder="Mom Bucks Reward System"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>

        {/* Optional Child / Family Name */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="child-name" className="text-xs font-medium text-slate-700">
              Child or Family Name (Optional)
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.childName.length}/36
            </span>
          </div>
          <input
            id="child-name"
            type="text"
            value={formState.childName}
            maxLength={36}
            onChange={(e) => updateFormField('childName', e.target.value)}
            placeholder="Leave blank for write-in line"
            className="w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors"
          />
        </div>

        {/* Currency & Unit Presets + Custom Inputs */}
        <div className="space-y-2">
          <span className="text-xs font-medium text-slate-700 block">
            Currency &amp; Points Unit
          </span>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {CURRENCY_PRESETS.map((preset) => {
              const isSelected =
                formState.currencySymbol === preset.currencySymbol &&
                formState.unitPlural === preset.unitPlural;
              return (
                <button
                  key={preset.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() =>
                    setFormState((prev) => ({
                      ...prev,
                      currencySymbol: preset.currencySymbol,
                      unitSingular: preset.unitSingular,
                      unitPlural: preset.unitPlural,
                    }))
                  }
                  className={`px-2 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-[72px_1fr_1fr] gap-2">
            <div className="space-y-1">
              <label htmlFor="currency-symbol" className="text-[11px] text-slate-500 block">
                Symbol
              </label>
              <input
                id="currency-symbol"
                type="text"
                value={formState.currencySymbol}
                maxLength={4}
                onChange={(e) => updateFormField('currencySymbol', e.target.value)}
                placeholder="$"
                className="w-full min-h-[38px] px-2.5 py-1.5 text-base lg:text-sm text-center text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 focus:bg-white focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="unit-singular" className="text-[11px] text-slate-500 block">
                Singular Unit
              </label>
              <input
                id="unit-singular"
                type="text"
                value={formState.unitSingular}
                maxLength={18}
                onChange={(e) => updateFormField('unitSingular', e.target.value)}
                placeholder="Buck"
                className="w-full min-h-[38px] px-2.5 py-1.5 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 focus:bg-white focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div className="space-y-1">
              <label htmlFor="unit-plural" className="text-[11px] text-slate-500 block">
                Plural Unit
              </label>
              <input
                id="unit-plural"
                type="text"
                value={formState.unitPlural}
                maxLength={20}
                onChange={(e) => updateFormField('unitPlural', e.target.value)}
                placeholder="Bucks"
                className="w-full min-h-[38px] px-2.5 py-1.5 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 focus:bg-white focus:border-slate-900 focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 2. Reward Bucks Setup */}
      {formState.includeBucks ? (
        <>
          <div className="border-t border-slate-100" />
          <section aria-labelledby="section-bucks" className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 id="section-bucks" className="text-xs font-semibold text-slate-900">
                2. Reward Bucks Layout
              </h2>
              <span className="text-[11px] text-slate-500 font-tabular whitespace-nowrap">
                {formState.couponsPerSheet} coupons / sheet
              </span>
            </div>

            {/* 4 or 3 per sheet + Mode */}
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <span className="text-[11px] font-medium text-slate-600 block">
                  Coupons per Sheet
                </span>
                <div
                  role="group"
                  aria-label="Coupons per sheet"
                  className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/80"
                >
                  {([4, 3] as CouponsPerSheet[]).map((count) => {
                    const active = formState.couponsPerSheet === count;
                    return (
                      <button
                        key={count}
                        type="button"
                        aria-pressed={active}
                        onClick={() => updateFormField('couponsPerSheet', count)}
                        className={`py-1.5 rounded-lg text-xs font-medium font-tabular transition-colors cursor-pointer ${
                          active
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {count} / Sheet
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-[11px] font-medium text-slate-600 block">
                  Denomination Mode
                </span>
                <div
                  role="group"
                  aria-label="Denomination mode"
                  className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/80"
                >
                  {(
                    [
                      { id: 'mixed', label: 'Mixed' },
                      { id: 'by-denomination', label: 'By Value' },
                    ] as { id: BucksMode; label: string }[]
                  ).map((mode) => {
                    const active = formState.bucksMode === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => updateFormField('bucksMode', mode.id)}
                        className={`py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {mode.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {formState.bucksMode === 'mixed' ? (
              <div className="space-y-2.5">
                <div className="flex flex-wrap gap-1.5">
                  {MIXED_PACK_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        updateFormField(
                          'mixedSlots',
                          preset.slots.map((s) => ({ ...s }))
                        )
                      }
                      className="px-2.5 py-1 rounded-lg text-[11px] font-medium text-slate-700 bg-slate-100 hover:bg-slate-200/80 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>

                <div className="space-y-2">
                  {formState.mixedSlots
                    .slice(0, formState.couponsPerSheet)
                    .map((slot, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50/50"
                      >
                        <span className="text-xs font-medium text-slate-600 font-tabular whitespace-nowrap">
                          Bill {idx + 1}
                        </span>

                        <select
                          aria-label={`Bill ${idx + 1} value`}
                          value={slot.amount}
                          onChange={(e) =>
                            updateMixedSlot(idx, { amount: Number(e.target.value) })
                          }
                          className="min-h-[34px] px-2 py-1 text-base lg:text-xs font-semibold font-tabular text-slate-900 bg-white border border-slate-300 rounded-lg focus:border-slate-900 focus:outline-none cursor-pointer"
                        >
                          {AVAILABLE_DENOMINATIONS.map((val) => (
                            <option key={val} value={val}>
                              {formatValue(
                                val,
                                formState.currencySymbol,
                                formState.unitSingular,
                                formState.unitPlural
                              )}
                            </option>
                          ))}
                        </select>

                        {colorSwatchesForTheme.length > 1 ? (
                          <div
                            className="flex items-center gap-1"
                            role="group"
                            aria-label={`Bill ${idx + 1} color`}
                          >
                            {colorSwatchesForTheme.map((cw, colorIdx) => {
                              const isSelected = slot.colorIndex % colorSwatchesForTheme.length === colorIdx;
                              const dotColor =
                                formState.themeId === 'pastel-rainbow'
                                  ? PASTEL_SWATCH_HEX[colorIdx]
                                  : cw.border;
                              return (
                                <button
                                  key={cw.name}
                                  type="button"
                                  title={
                                    formState.themeId === 'pastel-rainbow'
                                      ? PASTEL_COLOR_NAMES[colorIdx]
                                      : cw.name
                                  }
                                  aria-label={`Select ${cw.name}`}
                                  aria-pressed={isSelected}
                                  onClick={() => updateMixedSlot(idx, { colorIndex: colorIdx })}
                                  className={`w-5 h-5 rounded-full transition-transform cursor-pointer flex items-center justify-center ${
                                    isSelected
                                      ? 'ring-2 ring-slate-900 ring-offset-1 scale-105'
                                      : 'opacity-75 hover:opacity-100'
                                  }`}
                                  style={{ backgroundColor: dotColor }}
                                />
                              );
                            })}
                          </div>
                        ) : (
                          <span className="text-[11px] text-slate-400 whitespace-nowrap">
                            Ink Saver B&amp;W
                          </span>
                        )}
                      </div>
                    ))}
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] text-slate-600">
                    Pick values (1 full sheet each)
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono font-tabular">
                    {formState.selectedDenominations.length}/{MAX_DENOMINATION_SHEETS}
                  </span>
                </div>
                <div className="grid grid-cols-5 sm:grid-cols-7 gap-1.5">
                  {AVAILABLE_DENOMINATIONS.map((val) => {
                    const isSelected = formState.selectedDenominations.includes(val);
                    return (
                      <button
                        key={val}
                        type="button"
                        aria-pressed={isSelected}
                        onClick={() => toggleDenomination(val)}
                        className={`min-h-[34px] px-1 py-1 rounded-lg text-xs font-semibold font-tabular border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {formState.currencySymbol === '$' ? `$${val}` : val}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Cut guides toggle */}
            <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer pt-0.5">
              <input
                type="checkbox"
                checked={formState.showCutLines}
                onChange={(e) => updateFormField('showCutLines', e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 accent-slate-900 cursor-pointer"
              />
              <span>Show dashed scissor cut guides around bills</span>
            </label>
          </section>
        </>
      ) : null}

      {/* 3. Ways to Earn, Reward Store & Tracker */}
      {formState.includeMenu || formState.includeTracker ? (
        <>
          <div className="border-t border-slate-100" />
          <section aria-labelledby="section-lists" className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h2 id="section-lists" className="text-xs font-semibold text-slate-900">
                {formState.includeBucks ? '3.' : '2.'} Chores, Rewards &amp; Goal
              </h2>
              <span className="text-[11px] text-slate-500 font-tabular whitespace-nowrap">
                {activeItems.length}/{MAX_REWARD_ITEMS} items
              </span>
            </div>

            {/* Segmented Tab between Ways to Earn and Reward Store */}
            <div
              role="tablist"
              aria-label="Edit earn chores or reward store"
              className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl border border-slate-200/80"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeListTab === 'earn'}
                onClick={() => setActiveListTab('earn')}
                className={`py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeListTab === 'earn'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Ways to Earn ({formState.earnItems.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeListTab === 'redeem'}
                onClick={() => setActiveListTab('redeem')}
                className={`py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  activeListTab === 'redeem'
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Reward Store ({formState.redeemItems.length})
              </button>
            </div>

            {/* Editable Rows */}
            <div className="space-y-1.5">
              {activeItems.map((item, idx) => (
                <div key={item.id} className="flex items-center gap-1.5">
                  <input
                    type="text"
                    aria-label={`${activeListTab === 'earn' ? 'Chore' : 'Reward'} ${idx + 1} description`}
                    value={item.label}
                    maxLength={56}
                    onChange={(e) =>
                      updateRewardItem(activeListKey, item.id, { label: e.target.value })
                    }
                    placeholder={
                      activeListTab === 'earn' ? 'Chore or daily habit' : 'Prize or privilege'
                    }
                    className="flex-1 min-w-0 min-h-[38px] px-2.5 py-1.5 text-base lg:text-xs text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 focus:bg-white focus:border-slate-900 focus:outline-none"
                  />
                  <input
                    type="number"
                    min={1}
                    max={999}
                    aria-label={`${activeListTab === 'earn' ? 'Chore' : 'Reward'} ${idx + 1} value`}
                    value={item.amount}
                    onChange={(e) => {
                      const parsed = Number.parseInt(e.target.value, 10);
                      updateRewardItem(activeListKey, item.id, {
                        amount: Number.isFinite(parsed) ? Math.max(1, Math.min(999, parsed)) : 1,
                      });
                    }}
                    className="w-[62px] shrink-0 min-h-[38px] px-2 py-1.5 text-base lg:text-xs font-semibold font-tabular text-center text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl focus:bg-white focus:border-slate-900 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={activeItems.length <= 1}
                    onClick={() => removeRewardItem(activeListKey, item.id)}
                    aria-label={`Remove item ${idx + 1}`}
                    className="w-8 h-9 shrink-0 rounded-lg text-slate-400 hover:text-red-600 hover:bg-red-50 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              ))}

              {activeItems.length < MAX_REWARD_ITEMS ? (
                <button
                  type="button"
                  onClick={() => addRewardItem(activeListKey)}
                  className="w-full py-2 rounded-xl border border-dashed border-slate-300 text-xs font-medium text-slate-600 hover:text-slate-900 hover:border-slate-400 hover:bg-slate-50/80 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {activeListTab === 'earn' ? 'Add Chore / Habit' : 'Add Reward Item'}
                  </span>
                </button>
              ) : null}
            </div>

            {/* Savings Goal (for Earn & Redeem Menu) */}
            {formState.includeMenu ? (
              <div className="grid grid-cols-[1fr_76px] gap-2 pt-1">
                <div className="space-y-1">
                  <label htmlFor="savings-goal" className="text-[11px] font-medium text-slate-600 block">
                    Big Savings Goal (Menu Footer)
                  </label>
                  <input
                    id="savings-goal"
                    type="text"
                    value={formState.savingsGoalLabel}
                    maxLength={48}
                    onChange={(e) => updateFormField('savingsGoalLabel', e.target.value)}
                    placeholder="Leave blank for write-in line"
                    className="w-full min-h-[38px] px-2.5 py-1.5 text-base lg:text-xs text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 focus:bg-white focus:border-slate-900 focus:outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="savings-target" className="text-[11px] font-medium text-slate-600 block">
                    Target
                  </label>
                  <input
                    id="savings-target"
                    type="number"
                    min={1}
                    max={999}
                    value={formState.savingsGoalAmount}
                    onChange={(e) => {
                      const parsed = Number.parseInt(e.target.value, 10);
                      updateFormField(
                        'savingsGoalAmount',
                        Number.isFinite(parsed) ? Math.max(1, Math.min(999, parsed)) : 10
                      );
                    }}
                    className="w-full min-h-[38px] px-2 py-1.5 text-base lg:text-xs font-semibold font-tabular text-center text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl focus:bg-white focus:border-slate-900 focus:outline-none"
                  />
                </div>
              </div>
            ) : null}

            {/* Week Start Toggle (for Weekly Chore Tracker) */}
            {formState.includeTracker ? (
              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-xs font-medium text-slate-700">
                  Tracker Week Starts
                </span>
                <div
                  role="group"
                  aria-label="Week start day"
                  className="inline-flex items-center gap-0.5 p-1 bg-slate-100 rounded-xl border border-slate-200/80"
                >
                  {(
                    [
                      { id: 'mon', label: 'Mon–Sun' },
                      { id: 'sun', label: 'Sun–Sat' },
                    ] as { id: WeekStart; label: string }[]
                  ).map((opt) => {
                    const active = formState.weekStart === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => updateFormField('weekStart', opt.id)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </section>
        </>
      ) : null}

      <div className="border-t border-slate-100" />

      {/* 4. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            {formState.includeBucks && (formState.includeMenu || formState.includeTracker)
              ? '4.'
              : formState.includeBucks || formState.includeMenu || formState.includeTracker
                ? '3.'
                : '2.'}{' '}
            Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = formState.themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => updateFormField('themeId', option.id)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );

  const proNotice = showProLock ? (
    <div className="bg-amber-50/90 border-b border-amber-200/90 px-4 sm:px-6 py-2 flex items-center gap-2 text-xs text-amber-950">
      <Lock className="w-3.5 h-3.5 text-amber-700 shrink-0" aria-hidden="true" />
      <p className="leading-snug min-w-0">
        <span className="font-semibold">Pro Theme</span>
        <span aria-hidden="true" className="mx-1.5 text-amber-400">
          ·
        </span>
        <span>Free to preview, Pro required to download.</span>
      </p>
    </div>
  ) : undefined;

  const printGuide = (
    <section
      aria-labelledby="print-guide-heading"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 text-xs text-slate-600"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-slate-100">
        <h2 id="print-guide-heading" className="text-sm font-semibold text-slate-900">
          Print &amp; Cutting Guide
        </h2>
        <span className="text-[11px] text-slate-500 font-tabular">
          Recommended · 65–110 lb cardstock for bucks · 24–32 lb paper for charts
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 leading-relaxed">
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            1. Print at 100% / Actual Size
          </strong>
          Disable &ldquo;Fit to Page&rdquo; or &ldquo;Shrink to Fit&rdquo; so bill proportions and
          36 pt safe margins remain exact on both US Letter and A4 paper.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            2. Cardstock &amp; Reusable Charts
          </strong>
          Print Reward Bucks on heavyweight cardstock for durable play money, and slip the Weekly
          Chore Tracker into a dry-erase sleeve or laminate it for weekly reuse.
        </div>
        <div>
          <strong className="text-slate-900 font-semibold block mb-0.5">
            3. Crisp Vector Cutting Guides
          </strong>
          Every star, medallion, dashed border, and chore table exports as pure scalable vector
          graphics so edges stay razor-sharp at any printer resolution.
        </div>
      </div>
    </section>
  );

  return (
    <WorkspaceLayout
      toolTitle={TOOL_TITLE}
      toolSubtitle={TOOL_SUBTITLE}
      paper={paper}
      pageCount={pageCount}
      controls={controls}
      headerActions={headerActions}
      primaryAction={primaryAction}
      proNotice={proNotice}
      printGuide={printGuide}
      toast={toast}
      onDismissToast={dismissToast}
      renderPreview={(sheetWidthClass) => (
        <RewardCanvas
          formState={formState}
          paper={paper}
          hostTier={effectiveTier}
          sheetWidthClass={sheetWidthClass}
          onRegisterSvg={handleRegisterSvg}
        />
      )}
    />
  );
}
