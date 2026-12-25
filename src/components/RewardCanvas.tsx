import React from 'react';
import type {
  HostTier,
  PaperConfig,
  RewardFormState,
} from '../types/print';
import {
  THEME_OPTIONS,
  THEME_PALETTES,
  formatBillCenterValue,
  formatBillRailLabel,
  formatValue,
  type BillColorway,
  type ChartThemePalette,
} from '../data/rewardThemes';

function clampText(text: string, maxChars: number): string {
  const cleaned = text.trim();
  if (cleaned.length <= maxChars) {
    return cleaned;
  }
  return `${cleaned.slice(0, maxChars - 1).trimEnd()}…`;
}

function starPoints(cx: number, cy: number, outerR: number, innerR: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (Math.PI / 5) * i - Math.PI / 2;
    const x = cx + r * Math.cos(angle);
    const y = cy + r * Math.sin(angle);
    pts.push(`${x.toFixed(2)},${y.toFixed(2)}`);
  }
  return pts.join(' ');
}

interface BillDescriptor {
  amount: number;
  colorway: BillColorway;
}

interface BucksPageSpec {
  kind: 'bucks';
  key: string;
  label: string;
  bills: BillDescriptor[];
}

interface MenuPageSpec {
  kind: 'menu';
  key: string;
  label: string;
}

interface TrackerPageSpec {
  kind: 'tracker';
  key: string;
  label: string;
}

type PageSpec = BucksPageSpec | MenuPageSpec | TrackerPageSpec;

const LEFT_STAR_OFFSETS: ReadonlyArray<readonly [number, number, number]> = [
  [0.175, 0.34, 4.1],
  [0.175, 0.66, 4.1],
  [0.225, 0.50, 6.2],
  [0.275, 0.25, 5.3],
  [0.275, 0.75, 5.3],
  [0.33, 0.41, 4.4],
  [0.33, 0.61, 4.7],
];

interface PageFooterProps {
  paper: PaperConfig;
  contentX: number;
  contentW: number;
  footerY: number;
  pageNumber: number;
  pageCount: number;
  palette: ChartThemePalette;
  showFreeWatermark: boolean;
}

function PageFooter({
  paper,
  contentX,
  contentW,
  footerY,
  pageNumber,
  pageCount,
  palette,
  showFreeWatermark,
}: PageFooterProps) {
  const centerX = paper.widthPt / 2;
  return (
    <g>
      <text
        x={contentX}
        y={footerY}
        fill={palette.mutedTextFill}
        fontFamily={palette.metaFont}
        fontSize={8}
        dominantBaseline="alphabetic"
      >
        {`${paper.shortLabel} (${paper.widthPt} × ${paper.heightPt} pt)`}
      </text>

      {showFreeWatermark ? (
        <text
          x={centerX}
          y={footerY}
          fill="#999999"
          fontFamily={palette.bodyFont}
          fontSize={8}
          fontWeight={400}
          letterSpacing={0.4}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          PrintReadyTool.com
        </text>
      ) : null}

      <text
        x={contentX + contentW}
        y={footerY}
        fill={palette.headingFill}
        fontFamily={palette.metaFont}
        fontSize={8}
        fontWeight={700}
        textAnchor="end"
        dominantBaseline="alphabetic"
      >
        {`Page ${pageNumber} of ${pageCount}`}
      </text>
    </g>
  );
}

interface RewardBillSvgProps {
  x: number;
  y: number;
  w: number;
  h: number;
  amount: number;
  swatch: BillColorway;
  currencySymbol: string;
  unitSingular: string;
  unitPlural: string;
  showCutLines: boolean;
  titleFont: string;
  bodyFont: string;
}

function RewardBillSvg({
  x,
  y,
  w,
  h,
  amount,
  swatch,
  currencySymbol,
  unitSingular,
  unitPlural,
  showCutLines,
  titleFont,
  bodyFont,
}: RewardBillSvgProps) {
  const cx = x + w / 2;
  const cy = y + h / 2;
  const railInset = 24;
  const leftRailX = x + railInset;
  const rightRailX = x + w - railInset;
  const railDividerOffset = 37;
  const cornerInsetX = 53;
  const cornerInsetY = 24;
  const cornerR = h > 165 ? 11.5 : 10;

  const centerR = Math.min(h * 0.355, 62);
  const centerValue = formatBillCenterValue(amount, currencySymbol);
  const railLabel = formatBillRailLabel(amount, unitSingular, unitPlural);

  const rawUnitLabel = (amount === 1 ? unitSingular : unitPlural).trim();
  const showCenterSublabel = rawUnitLabel.length > 0 && rawUnitLabel.length <= 12;
  const centerSublabel = rawUnitLabel.toUpperCase();

  let valueFontSize = centerR * 0.68;
  if (centerValue.length === 3) valueFontSize = centerR * 0.56;
  else if (centerValue.length === 4) valueFontSize = centerR * 0.45;
  else if (centerValue.length >= 5) valueFontSize = centerR * 0.37;

  const valueBaselineY = showCenterSublabel
    ? cy + valueFontSize * 0.16
    : cy + valueFontSize * 0.34;

  const cornerPositions: ReadonlyArray<readonly [number, number]> = [
    [x + cornerInsetX, y + cornerInsetY],
    [x + cornerInsetX, y + h - cornerInsetY],
    [x + w - cornerInsetX, y + cornerInsetY],
    [x + w - cornerInsetX, y + h - cornerInsetY],
  ];

  const cornerNumText = String(amount);
  const cornerFontSize = cornerNumText.length >= 3 ? 7 : 8.5;

  return (
    <g>
      {/* Optional outer dashed cut guide */}
      {showCutLines ? (
        <rect
          x={x - 4}
          y={y - 4}
          width={w + 8}
          height={h + 8}
          rx={4}
          fill="none"
          stroke="#CBD5E1"
          strokeWidth={0.75}
          strokeDasharray="4 3"
        />
      ) : null}

      {/* Outer solid color bill frame */}
      <rect x={x} y={y} width={w} height={h} rx={3} fill={swatch.border} />

      {/* Inner pastel field */}
      <rect
        x={x + 5}
        y={y + 5}
        width={w - 10}
        height={h - 10}
        rx={2}
        fill={swatch.bodyFill}
      />

      {/* Inner decorative dashed border */}
      <rect
        x={x + 9.5}
        y={y + 9.5}
        width={w - 19}
        height={h - 19}
        rx={1.5}
        fill="none"
        stroke={swatch.dashStroke}
        strokeWidth={1.15}
        strokeDasharray="3.5 3"
      />

      {/* Subtle vertical rail divider lines */}
      <line
        x1={x + railDividerOffset}
        y1={y + 14}
        x2={x + railDividerOffset}
        y2={y + h - 14}
        stroke={swatch.dashStroke}
        strokeWidth={0.85}
        strokeDasharray="2.5 3"
      />
      <line
        x1={x + w - railDividerOffset}
        y1={y + 14}
        x2={x + w - railDividerOffset}
        y2={y + h - 14}
        stroke={swatch.dashStroke}
        strokeWidth={0.85}
        strokeDasharray="2.5 3"
      />

      {/* Left vertical rotated rail label */}
      <g transform={`translate(${leftRailX}, ${cy}) rotate(-90)`}>
        <text
          x={0}
          y={3.5}
          fill={swatch.railText}
          fontFamily={bodyFont}
          fontSize={h > 165 ? 10.5 : 9.5}
          fontWeight={700}
          letterSpacing={0.6}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {`• ${railLabel} •`}
        </text>
      </g>

      {/* Right vertical rotated rail label */}
      <g transform={`translate(${rightRailX}, ${cy}) rotate(90)`}>
        <text
          x={0}
          y={3.5}
          fill={swatch.railText}
          fontFamily={bodyFont}
          fontSize={h > 165 ? 10.5 : 9.5}
          fontWeight={700}
          letterSpacing={0.6}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {`• ${railLabel} •`}
        </text>
      </g>

      {/* Scattered symmetric 5-point vector stars (left & mirrored right) */}
      {LEFT_STAR_OFFSETS.map(([nx, ny, radius], idx) => {
        const scaledR = h > 165 ? radius * 1.12 : radius;
        const innerR = scaledR * 0.44;
        const lx = x + w * nx;
        const rx = x + w * (1 - nx);
        const sy = y + h * ny;
        return (
          <g key={idx}>
            <polygon
              points={starPoints(lx, sy, scaledR, innerR)}
              fill={swatch.starFill}
              stroke={swatch.starStroke === 'none' ? undefined : swatch.starStroke}
              strokeWidth={swatch.starStroke === 'none' ? undefined : 0.6}
            />
            <polygon
              points={starPoints(rx, sy, scaledR, innerR)}
              fill={swatch.starFill}
              stroke={swatch.starStroke === 'none' ? undefined : swatch.starStroke}
              strokeWidth={swatch.starStroke === 'none' ? undefined : 0.6}
            />
          </g>
        );
      })}

      {/* Four corner mini denomination medallions */}
      {cornerPositions.map(([ccx, ccy], idx) => (
        <g key={idx}>
          <circle
            cx={ccx}
            cy={ccy}
            r={cornerR}
            fill={swatch.cornerFill}
            stroke={swatch.cornerStroke}
            strokeWidth={1.25}
          />
          <text
            x={ccx}
            y={ccy + cornerFontSize * 0.35}
            fill={swatch.cornerText}
            fontFamily={titleFont}
            fontSize={cornerFontSize}
            fontWeight={700}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {cornerNumText}
          </text>
        </g>
      ))}

      {/* Center denomination medallion */}
      <circle cx={cx} cy={cy} r={centerR + 4} fill={swatch.centerHalo} />
      <circle cx={cx} cy={cy} r={centerR} fill={swatch.centerFill} />
      <circle
        cx={cx}
        cy={cy}
        r={centerR - 4.5}
        fill="none"
        stroke={swatch.centerInnerRing}
        strokeWidth={0.9}
        strokeDasharray="2.5 2.5"
      />
      <text
        x={cx}
        y={valueBaselineY}
        fill={swatch.centerText}
        fontFamily={titleFont}
        fontSize={valueFontSize}
        fontWeight={700}
        textAnchor="middle"
        dominantBaseline="alphabetic"
      >
        {centerValue}
      </text>
      {showCenterSublabel ? (
        <text
          x={cx}
          y={cy + centerR * 0.50}
          fill={swatch.centerInnerRing === '#94A3B8' ? '#E2E8F0' : swatch.centerText}
          fontFamily={bodyFont}
          fontSize={Math.max(6.8, centerR * 0.16)}
          fontWeight={700}
          letterSpacing={0.8}
          textAnchor="middle"
          dominantBaseline="alphabetic"
        >
          {centerSublabel}
        </text>
      ) : null}
    </g>
  );
}

export interface RewardCanvasProps {
  formState: RewardFormState;
  paper: PaperConfig;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function buildPageSpecs(formState: RewardFormState): PageSpec[] {
  const palette = THEME_PALETTES[formState.themeId];
  const colorways = palette.billColorways;
  const pages: PageSpec[] = [];

  if (formState.includeBucks) {
    if (formState.bucksMode === 'mixed') {
      const activeSlots = formState.mixedSlots.slice(0, formState.couponsPerSheet);
      pages.push({
        kind: 'bucks',
        key: 'bucks-mixed',
        label: 'Mixed Value Sheet',
        bills: activeSlots.map((slot, idx) => ({
          amount: slot.amount,
          colorway: colorways[slot.colorIndex % colorways.length] ?? colorways[idx % colorways.length],
        })),
      });
    } else {
      const denoms =
        formState.selectedDenominations.length > 0
          ? formState.selectedDenominations
          : [1];
      denoms.forEach((amount, sheetIdx) => {
        const startOffset = (sheetIdx * 2) % colorways.length;
        const bills: BillDescriptor[] = Array.from(
          { length: formState.couponsPerSheet },
          (_, billIdx) => ({
            amount,
            colorway: colorways[(startOffset + billIdx) % colorways.length],
          })
        );
        const formattedVal = formatValue(
          amount,
          formState.currencySymbol,
          formState.unitSingular,
          formState.unitPlural
        );
        pages.push({
          kind: 'bucks',
          key: `bucks-val-${amount}`,
          label: `${formattedVal} Sheet`,
          bills,
        });
      });
    }
  }

  if (formState.includeMenu) {
    pages.push({
      kind: 'menu',
      key: 'earn-redeem-menu',
      label: 'Earn & Redeem Menu',
    });
  }

  if (formState.includeTracker) {
    pages.push({
      kind: 'tracker',
      key: 'weekly-tracker',
      label: 'Weekly Chore Tracker',
    });
  }

  return pages;
}

export function RewardCanvas({
  formState,
  paper,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: RewardCanvasProps) {
  const palette = THEME_PALETTES[formState.themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === formState.themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, marginPt } = paper;
  const innerX = marginPt;
  const innerY = marginPt;
  const innerW = widthPt - marginPt * 2;
  const innerH = heightPt - marginPt * 2;
  const contentPad = 20;
  const contentX = innerX + contentPad;
  const contentW = innerW - contentPad * 2;
  const centerX = widthPt / 2;
  const footerY = innerY + innerH - 12;

  const pages = buildPageSpecs(formState);
  const pageCount = pages.length;
  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';

  const baseTitle = clampText(formState.title || 'Mom Bucks Reward System', 46);
  const childClean = formState.childName.trim();
  const unitPluralClean = formState.unitPlural.trim() || 'Bucks';

  const renderChartHeader = (heading: string, subline: string) => {
    const isCenteredSerif = formState.themeId === 'classic-navy';
    const hasBand = Boolean(palette.headerBandFill);

    if (hasBand && palette.headerBandFill) {
      return (
        <g>
          <rect
            x={innerX}
            y={innerY}
            width={innerW}
            height={78}
            fill={palette.headerBandFill}
          />
          <text
            x={contentX}
            y={innerY + 37}
            fill={palette.headerBandText ?? '#FFFFFF'}
            fontFamily={palette.titleFont}
            fontSize={20}
            fontWeight={700}
            dominantBaseline="alphabetic"
          >
            {heading}
          </text>
          <text
            x={contentX}
            y={innerY + 58}
            fill={palette.headerBandSubtext ?? '#FFFFFF'}
            fontFamily={palette.bodyFont}
            fontSize={10.5}
            fontWeight={400}
            dominantBaseline="alphabetic"
          >
            {subline}
          </text>
          {childClean ? (
            <g>
              <rect
                x={innerX + innerW - 144}
                y={innerY + 23}
                width={124}
                height={30}
                rx={4}
                fill="#FFFFFF"
              />
              <text
                x={innerX + innerW - 82}
                y={innerY + 42}
                fill={palette.headingFill}
                fontFamily={palette.titleFont}
                fontSize={11}
                fontWeight={700}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                {clampText(childClean, 16)}
              </text>
            </g>
          ) : null}
        </g>
      );
    }

    if (isCenteredSerif) {
      return (
        <g>
          <text
            x={centerX}
            y={innerY + 36}
            fill={palette.headingFill}
            fontFamily={palette.titleFont}
            fontSize={22}
            fontWeight={700}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {childClean ? clampText(`${childClean}'s ${heading}`, 48) : heading}
          </text>
          <text
            x={centerX}
            y={innerY + 55}
            fill={palette.subtitleFill}
            fontFamily={palette.bodyFont}
            fontSize={10.5}
            fontWeight={400}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            {subline}
          </text>
          <line
            x1={contentX + 70}
            y1={innerY + 67}
            x2={contentX + contentW - 70}
            y2={innerY + 67}
            stroke={palette.innerFrameStroke ?? palette.frameStroke}
            strokeWidth={1}
          />
        </g>
      );
    }

    // Ink Saver clean minimalist header
    return (
      <g>
        <text
          x={contentX}
          y={innerY + 36}
          fill={palette.headingFill}
          fontFamily={palette.titleFont}
          fontSize={20}
          fontWeight={700}
          dominantBaseline="alphabetic"
        >
          {heading}
        </text>
        <text
          x={contentX}
          y={innerY + 56}
          fill={palette.subtitleFill}
          fontFamily={palette.bodyFont}
          fontSize={10.5}
          fontWeight={400}
          dominantBaseline="alphabetic"
        >
          {subline}
        </text>
        {childClean ? (
          <text
            x={contentX + contentW}
            y={innerY + 36}
            fill={palette.headingFill}
            fontFamily={palette.titleFont}
            fontSize={12}
            fontWeight={700}
            textAnchor="end"
            dominantBaseline="alphabetic"
          >
            {clampText(`For: ${childClean}`, 24)}
          </text>
        ) : null}
        <line
          x1={contentX}
          y1={innerY + 68}
          x2={contentX + contentW}
          y2={innerY + 68}
          stroke={palette.frameStroke}
          strokeWidth={1}
        />
      </g>
    );
  };

  return (
    <>
      {pages.map((page, pageIndex) => {
        const pageNumber = pageIndex + 1;

        if (page.kind === 'bucks') {
          const headerY = innerY + 20;
          const areaTop = innerY + 34;
          const areaBottom = footerY - 18;
          const availH = areaBottom - areaTop;
          const billCount = page.bills.length;
          const gapY = billCount === 3 ? 22 : 14;
          const rawBillH = (availH - gapY * (billCount - 1)) / billCount;
          const billH = Math.min(billCount === 3 ? 186 : 154, rawBillH);
          const billW = Math.min(innerW - 18, billH * (billCount === 3 ? 2.72 : 2.94));
          const totalStackH = billH * billCount + gapY * (billCount - 1);
          const startY = areaTop + (availH - totalStackH) / 2;
          const billX = (widthPt - billW) / 2;

          const headerLeft = clampText(
            childClean ? `${childClean} · ${baseTitle}` : baseTitle,
            46
          );
          const headerRight = `${page.label} · ${billCount} per sheet`;

          return (
            <div
              key={`${paper.id}-${page.key}`}
              className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
            >
              <svg
                ref={(el) => onRegisterSvg(pageIndex, el)}
                xmlns="http://www.w3.org/2000/svg"
                width={widthPt}
                height={heightPt}
                viewBox={`0 0 ${widthPt} ${heightPt}`}
                preserveAspectRatio="xMidYMid meet"
                className="w-full h-auto block"
                role="img"
                aria-label={`${baseTitle} - ${page.label} - Page ${pageNumber} of ${pageCount}`}
              >
                <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

                {/* Clean top strip metadata */}
                <text
                  x={billX}
                  y={headerY}
                  fill={palette.headingFill}
                  fontFamily={palette.titleFont}
                  fontSize={11}
                  fontWeight={700}
                  dominantBaseline="alphabetic"
                >
                  {headerLeft}
                </text>
                <text
                  x={billX + billW}
                  y={headerY}
                  fill={palette.mutedTextFill}
                  fontFamily={palette.bodyFont}
                  fontSize={9}
                  fontWeight={400}
                  textAnchor="end"
                  dominantBaseline="alphabetic"
                >
                  {headerRight}
                </text>

                {/* Stacked Reward Bucks Bills */}
                {page.bills.map((bill, idx) => (
                  <RewardBillSvg
                    key={`${page.key}-bill-${idx}`}
                    x={billX}
                    y={startY + idx * (billH + gapY)}
                    w={billW}
                    h={billH}
                    amount={bill.amount}
                    swatch={bill.colorway}
                    currencySymbol={formState.currencySymbol}
                    unitSingular={formState.unitSingular}
                    unitPlural={formState.unitPlural}
                    showCutLines={formState.showCutLines}
                    titleFont={palette.titleFont}
                    bodyFont={palette.bodyFont}
                  />
                ))}

                <PageFooter
                  paper={paper}
                  contentX={billX}
                  contentW={billW}
                  footerY={footerY}
                  pageNumber={pageNumber}
                  pageCount={pageCount}
                  palette={palette}
                  showFreeWatermark={showFreeWatermark}
                />
              </svg>
            </div>
          );
        }

        if (page.kind === 'menu') {
          const headerBottom = innerY + 86;
          const goalBoxH = 112;
          const goalBoxY = footerY - 18 - goalBoxH;
          const columnsTop = headerBottom + 10;
          const columnsBottom = goalBoxY - 18;
          const colGap = 16;
          const colW = (contentW - colGap) / 2;
          const leftX = contentX;
          const rightX = contentX + colW + colGap;
          const colHeaderH = 30;
          const listTop = columnsTop + colHeaderH + 6;
          const listH = columnsBottom - listTop;

          const maxRows = Math.max(
            formState.earnItems.length,
            formState.redeemItems.length,
            6
          );
          const rowH = Math.min(44, listH / maxRows);

          const goalTargetText = formatValue(
            formState.savingsGoalAmount,
            formState.currencySymbol,
            formState.unitSingular,
            formState.unitPlural,
            false
          );
          const goalSegments = 10;
          const segGap = 4;
          const segPadX = 14;
          const segTotalW = contentW - segPadX * 2;
          const segW = (segTotalW - segGap * (goalSegments - 1)) / goalSegments;

          return (
            <div
              key={`${paper.id}-${page.key}`}
              className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
            >
              <svg
                ref={(el) => onRegisterSvg(pageIndex, el)}
                xmlns="http://www.w3.org/2000/svg"
                width={widthPt}
                height={heightPt}
                viewBox={`0 0 ${widthPt} ${heightPt}`}
                preserveAspectRatio="xMidYMid meet"
                className="w-full h-auto block"
                role="img"
                aria-label={`${baseTitle} - Earn & Redeem Menu - Page ${pageNumber} of ${pageCount}`}
              >
                <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

                {/* Outer Safe Frame */}
                <rect
                  x={innerX}
                  y={innerY}
                  width={innerW}
                  height={innerH}
                  fill="none"
                  stroke={palette.frameStroke}
                  strokeWidth={palette.frameWidth}
                />
                {palette.innerFrameStroke ? (
                  <rect
                    x={innerX + 4}
                    y={innerY + 4}
                    width={innerW - 8}
                    height={innerH - 8}
                    fill="none"
                    stroke={palette.innerFrameStroke}
                    strokeWidth={0.65}
                  />
                ) : null}

                {renderChartHeader(
                  baseTitle,
                  `Earn ${unitPluralClean} for daily habits & kindness · Redeem them for rewards`
                )}

                {/* Left Column: Ways to Earn */}
                <g>
                  <rect
                    x={leftX}
                    y={columnsTop}
                    width={colW}
                    height={colHeaderH}
                    rx={4}
                    fill={palette.earnHeaderBg}
                    stroke={formState.themeId === 'ink-saver' ? palette.frameStroke : 'none'}
                    strokeWidth={formState.themeId === 'ink-saver' ? 0.85 : 0}
                  />
                  <polygon
                    points={starPoints(leftX + 16, columnsTop + colHeaderH / 2, 6, 2.7)}
                    fill={palette.earnHeaderText}
                  />
                  <text
                    x={leftX + 28}
                    y={columnsTop + 19}
                    fill={palette.earnHeaderText}
                    fontFamily={palette.titleFont}
                    fontSize={12}
                    fontWeight={700}
                    dominantBaseline="alphabetic"
                  >
                    Ways to Earn
                  </text>
                  <text
                    x={leftX + colW - 10}
                    y={columnsTop + 18.5}
                    fill={palette.earnHeaderText}
                    fontFamily={palette.bodyFont}
                    fontSize={9}
                    fontWeight={700}
                    textAnchor="end"
                    dominantBaseline="alphabetic"
                  >
                    VALUE
                  </text>

                  {formState.earnItems.map((item, idx) => {
                    const ry = listTop + idx * rowH;
                    const midY = ry + rowH / 2;
                    const valueLabel = `+${formatValue(
                      item.amount,
                      formState.currencySymbol,
                      formState.unitSingular,
                      formState.unitPlural
                    )}`;
                    const pillW = Math.max(46, Math.min(72, valueLabel.length * 6.5 + 16));
                    const pillX = leftX + colW - pillW - 4;
                    const pillH = Math.min(22, rowH - 10);

                    return (
                      <g key={item.id}>
                        {idx % 2 === 1 ? (
                          <rect
                            x={leftX}
                            y={ry}
                            width={colW}
                            height={rowH}
                            fill={palette.rowStripe}
                          />
                        ) : null}
                        <text
                          x={leftX + 8}
                          y={midY + 3.5}
                          fill={palette.headingFill}
                          fontFamily={palette.bodyFont}
                          fontSize={10.2}
                          fontWeight={400}
                          dominantBaseline="alphabetic"
                        >
                          {clampText(item.label || `Chore ${idx + 1}`, 28)}
                        </text>
                        <rect
                          x={pillX}
                          y={midY - pillH / 2}
                          width={pillW}
                          height={pillH}
                          rx={4}
                          fill={palette.earnPillBg}
                          stroke={formState.themeId === 'ink-saver' ? '#334155' : 'none'}
                          strokeWidth={formState.themeId === 'ink-saver' ? 0.75 : 0}
                        />
                        <text
                          x={pillX + pillW / 2}
                          y={midY + 3.5}
                          fill={palette.earnPillText}
                          fontFamily={palette.titleFont}
                          fontSize={9.5}
                          fontWeight={700}
                          textAnchor="middle"
                          dominantBaseline="alphabetic"
                        >
                          {valueLabel}
                        </text>
                        <line
                          x1={leftX}
                          y1={ry + rowH}
                          x2={leftX + colW}
                          y2={ry + rowH}
                          stroke={palette.rowDivider}
                          strokeWidth={0.65}
                        />
                      </g>
                    );
                  })}
                </g>

                {/* Right Column: Reward Store */}
                <g>
                  <rect
                    x={rightX}
                    y={columnsTop}
                    width={colW}
                    height={colHeaderH}
                    rx={4}
                    fill={palette.redeemHeaderBg}
                    stroke={formState.themeId === 'ink-saver' ? palette.frameStroke : 'none'}
                    strokeWidth={formState.themeId === 'ink-saver' ? 0.85 : 0}
                  />
                  {/* Simple vector diamond/gift emblem */}
                  <polygon
                    points={`${rightX + 16},${columnsTop + 9.5} ${rightX + 21.5},${columnsTop + 15} ${rightX + 16},${columnsTop + 20.5} ${rightX + 10.5},${columnsTop + 15}`}
                    fill={palette.redeemHeaderText}
                  />
                  <text
                    x={rightX + 28}
                    y={columnsTop + 19}
                    fill={palette.redeemHeaderText}
                    fontFamily={palette.titleFont}
                    fontSize={12}
                    fontWeight={700}
                    dominantBaseline="alphabetic"
                  >
                    Reward Store
                  </text>
                  <text
                    x={rightX + colW - 10}
                    y={columnsTop + 18.5}
                    fill={palette.redeemHeaderText}
                    fontFamily={palette.bodyFont}
                    fontSize={9}
                    fontWeight={700}
                    textAnchor="end"
                    dominantBaseline="alphabetic"
                  >
                    COST
                  </text>

                  {formState.redeemItems.map((item, idx) => {
                    const ry = listTop + idx * rowH;
                    const midY = ry + rowH / 2;
                    const costLabel = formatValue(
                      item.amount,
                      formState.currencySymbol,
                      formState.unitSingular,
                      formState.unitPlural
                    );
                    const pillW = Math.max(46, Math.min(72, costLabel.length * 6.5 + 16));
                    const pillX = rightX + colW - pillW - 4;
                    const pillH = Math.min(22, rowH - 10);

                    return (
                      <g key={item.id}>
                        {idx % 2 === 1 ? (
                          <rect
                            x={rightX}
                            y={ry}
                            width={colW}
                            height={rowH}
                            fill={palette.rowStripe}
                          />
                        ) : null}
                        <text
                          x={rightX + 8}
                          y={midY + 3.5}
                          fill={palette.headingFill}
                          fontFamily={palette.bodyFont}
                          fontSize={10.2}
                          fontWeight={400}
                          dominantBaseline="alphabetic"
                        >
                          {clampText(item.label || `Reward ${idx + 1}`, 28)}
                        </text>
                        <rect
                          x={pillX}
                          y={midY - pillH / 2}
                          width={pillW}
                          height={pillH}
                          rx={4}
                          fill={palette.redeemPillBg}
                          stroke={formState.themeId === 'ink-saver' ? '#334155' : 'none'}
                          strokeWidth={formState.themeId === 'ink-saver' ? 0.75 : 0}
                        />
                        <text
                          x={pillX + pillW / 2}
                          y={midY + 3.5}
                          fill={palette.redeemPillText}
                          fontFamily={palette.titleFont}
                          fontSize={9.5}
                          fontWeight={700}
                          textAnchor="middle"
                          dominantBaseline="alphabetic"
                        >
                          {costLabel}
                        </text>
                        <line
                          x1={rightX}
                          y1={ry + rowH}
                          x2={rightX + colW}
                          y2={ry + rowH}
                          stroke={palette.rowDivider}
                          strokeWidth={0.65}
                        />
                      </g>
                    );
                  })}
                </g>

                {/* Bottom Big Savings Goal Progress Tracker */}
                <g>
                  <rect
                    x={contentX}
                    y={goalBoxY}
                    width={contentW}
                    height={goalBoxH}
                    rx={6}
                    fill={palette.bankCardBg}
                    stroke={palette.bankCardStroke}
                    strokeWidth={1}
                  />
                  <rect
                    x={contentX}
                    y={goalBoxY}
                    width={contentW}
                    height={28}
                    rx={5}
                    fill={palette.goalHeaderBg}
                  />
                  {/* Square off bottom corners of header band cleanly */}
                  <rect
                    x={contentX}
                    y={goalBoxY + 20}
                    width={contentW}
                    height={8}
                    fill={palette.goalHeaderBg}
                  />
                  <line
                    x1={contentX}
                    y1={goalBoxY + 28}
                    x2={contentX + contentW}
                    y2={goalBoxY + 28}
                    stroke={palette.bankCardStroke}
                    strokeWidth={0.75}
                  />
                  <text
                    x={contentX + 14}
                    y={goalBoxY + 18.5}
                    fill={palette.goalHeaderText}
                    fontFamily={palette.titleFont}
                    fontSize={11}
                    fontWeight={700}
                    dominantBaseline="alphabetic"
                  >
                    My Big Savings Goal
                  </text>
                  <text
                    x={contentX + contentW - 14}
                    y={goalBoxY + 18.5}
                    fill={palette.goalHeaderText}
                    fontFamily={palette.titleFont}
                    fontSize={10.5}
                    fontWeight={700}
                    textAnchor="end"
                    dominantBaseline="alphabetic"
                  >
                    {`Target: ${goalTargetText}`}
                  </text>

                  <text
                    x={contentX + 14}
                    y={goalBoxY + 49}
                    fill={palette.headingFill}
                    fontFamily={palette.bodyFont}
                    fontSize={11}
                    fontWeight={700}
                    dominantBaseline="alphabetic"
                  >
                    {formState.savingsGoalLabel.trim()
                      ? `Saving for: ${clampText(formState.savingsGoalLabel, 48)}`
                      : 'Saving for: __________________________________________________'}
                  </text>

                  {/* 10 color-in milestone segments */}
                  {Array.from({ length: goalSegments }, (_, idx) => {
                    const sx = contentX + segPadX + idx * (segW + segGap);
                    const sy = goalBoxY + 60;
                    const milestoneVal = Math.round(
                      (formState.savingsGoalAmount * (idx + 1)) / goalSegments
                    );
                    return (
                      <g key={idx}>
                        <rect
                          x={sx}
                          y={sy}
                          width={segW}
                          height={22}
                          rx={3}
                          fill="#FFFFFF"
                          stroke={palette.checkStroke}
                          strokeWidth={1}
                        />
                        <text
                          x={sx + segW / 2}
                          y={sy + 35}
                          fill={palette.mutedTextFill}
                          fontFamily={palette.metaFont}
                          fontSize={7.5}
                          textAnchor="middle"
                          dominantBaseline="alphabetic"
                        >
                          {formState.currencySymbol === '$'
                            ? `$${milestoneVal}`
                            : `${milestoneVal}`}
                        </text>
                      </g>
                    );
                  })}
                </g>

                <PageFooter
                  paper={paper}
                  contentX={contentX}
                  contentW={contentW}
                  footerY={footerY}
                  pageNumber={pageNumber}
                  pageCount={pageCount}
                  palette={palette}
                  showFreeWatermark={showFreeWatermark}
                />
              </svg>
            </div>
          );
        }

        // Page kind === 'tracker' (Weekly Chore & Points Tracker)
        const headerBottom = innerY + 86;
        const metaRowY = headerBottom + 22;
        const tableTop = metaRowY + 14;
        const bankH = 84;
        const bankY = footerY - 18 - bankH;
        const tableBottom = bankY - 20;
        const tableHeaderH = 28;
        const tableBodyTop = tableTop + tableHeaderH;
        const tableBodyH = tableBottom - tableBodyTop;

        const days =
          formState.weekStart === 'sun'
            ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
            : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

        const totalRows = Math.max(8, formState.earnItems.length);
        const rowH = Math.min(44, tableBodyH / totalRows);

        const taskColW = contentW * 0.37;
        const valColW = contentW * 0.11;
        const totalColW = contentW * 0.10;
        const dayColW = (contentW - taskColW - valColW - totalColW) / 7;

        const bankLabels = [
          { title: 'Starting Balance', op: '+' },
          { title: 'Earned This Week', op: '−' },
          { title: 'Spent This Week', op: '=' },
          { title: 'New Balance', op: '' },
        ];
        const opGap = 18;
        const cardW = (contentW - opGap * 3) / 4;

        return (
          <div
            key={`${paper.id}-${page.key}`}
            className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
          >
            <svg
              ref={(el) => onRegisterSvg(pageIndex, el)}
              xmlns="http://www.w3.org/2000/svg"
              width={widthPt}
              height={heightPt}
              viewBox={`0 0 ${widthPt} ${heightPt}`}
              preserveAspectRatio="xMidYMid meet"
              className="w-full h-auto block"
              role="img"
              aria-label={`${baseTitle} - Weekly Chore Tracker - Page ${pageNumber} of ${pageCount}`}
            >
              <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

              {/* Outer Safe Frame */}
              <rect
                x={innerX}
                y={innerY}
                width={innerW}
                height={innerH}
                fill="none"
                stroke={palette.frameStroke}
                strokeWidth={palette.frameWidth}
              />
              {palette.innerFrameStroke ? (
                <rect
                  x={innerX + 4}
                  y={innerY + 4}
                  width={innerW - 8}
                  height={innerH - 8}
                  fill="none"
                  stroke={palette.innerFrameStroke}
                  strokeWidth={0.65}
                />
              ) : null}

              {renderChartHeader(
                'Weekly Chore & Points Tracker',
                `Check off or color a circle each day you complete a habit · Tally your ${unitPluralClean} weekly`
              )}

              {/* Name & Week Of write-in row */}
              <text
                x={contentX}
                y={metaRowY}
                fill={palette.headingFill}
                fontFamily={palette.bodyFont}
                fontSize={10.5}
                fontWeight={700}
                dominantBaseline="alphabetic"
              >
                {childClean ? `Name: ${clampText(childClean, 24)}` : 'Name: ____________________________'}
              </text>
              <text
                x={contentX + contentW}
                y={metaRowY}
                fill={palette.headingFill}
                fontFamily={palette.bodyFont}
                fontSize={10.5}
                fontWeight={700}
                textAnchor="end"
                dominantBaseline="alphabetic"
              >
                Week of: _____________________
              </text>

              {/* Table Header */}
              <rect
                x={contentX}
                y={tableTop}
                width={contentW}
                height={tableHeaderH}
                rx={4}
                fill={palette.earnHeaderBg}
                stroke={formState.themeId === 'ink-saver' ? palette.frameStroke : 'none'}
                strokeWidth={formState.themeId === 'ink-saver' ? 0.85 : 0}
              />
              <text
                x={contentX + 10}
                y={tableTop + 18}
                fill={palette.earnHeaderText}
                fontFamily={palette.titleFont}
                fontSize={10.5}
                fontWeight={700}
                dominantBaseline="alphabetic"
              >
                Daily Habit / Chore
              </text>
              <text
                x={contentX + taskColW + valColW / 2}
                y={tableTop + 18}
                fill={palette.earnHeaderText}
                fontFamily={palette.titleFont}
                fontSize={9.5}
                fontWeight={700}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                Value
              </text>
              {days.map((day, dIdx) => {
                const dx = contentX + taskColW + valColW + dIdx * dayColW + dayColW / 2;
                return (
                  <text
                    key={day}
                    x={dx}
                    y={tableTop + 18}
                    fill={palette.earnHeaderText}
                    fontFamily={palette.titleFont}
                    fontSize={9.5}
                    fontWeight={700}
                    textAnchor="middle"
                    dominantBaseline="alphabetic"
                  >
                    {day}
                  </text>
                );
              })}
              <text
                x={contentX + contentW - totalColW / 2}
                y={tableTop + 18}
                fill={palette.earnHeaderText}
                fontFamily={palette.titleFont}
                fontSize={9.5}
                fontWeight={700}
                textAnchor="middle"
                dominantBaseline="alphabetic"
              >
                Total
              </text>

              {/* Table Rows */}
              {Array.from({ length: totalRows }, (_, rowIdx) => {
                const item = formState.earnItems[rowIdx];
                const ry = tableBodyTop + rowIdx * rowH;
                const midY = ry + rowH / 2;
                const checkR = Math.min(9, rowH * 0.27);

                return (
                  <g key={`row-${rowIdx}`}>
                    {rowIdx % 2 === 1 ? (
                      <rect
                        x={contentX}
                        y={ry}
                        width={contentW}
                        height={rowH}
                        fill={palette.rowStripe}
                      />
                    ) : null}

                    {/* Task label or blank bonus line */}
                    {item ? (
                      <>
                        <text
                          x={contentX + 10}
                          y={midY + 3.5}
                          fill={palette.headingFill}
                          fontFamily={palette.bodyFont}
                          fontSize={10}
                          fontWeight={400}
                          dominantBaseline="alphabetic"
                        >
                          {clampText(item.label || `Chore ${rowIdx + 1}`, 29)}
                        </text>
                        <text
                          x={contentX + taskColW + valColW / 2}
                          y={midY + 3.5}
                          fill={palette.earnPillText}
                          fontFamily={palette.titleFont}
                          fontSize={9.5}
                          fontWeight={700}
                          textAnchor="middle"
                          dominantBaseline="alphabetic"
                        >
                          {formatValue(
                            item.amount,
                            formState.currencySymbol,
                            formState.unitSingular,
                            formState.unitPlural
                          )}
                        </text>
                      </>
                    ) : (
                      <text
                        x={contentX + 10}
                        y={midY + 3.5}
                        fill={palette.mutedTextFill}
                        fontFamily={palette.bodyFont}
                        fontSize={9}
                        fontWeight={400}
                        dominantBaseline="alphabetic"
                      >
                        Bonus chore: _______________________
                      </text>
                    )}

                    {/* 7 Daily Check-off Circles */}
                    {days.map((_, dIdx) => {
                      const dcx = contentX + taskColW + valColW + dIdx * dayColW + dayColW / 2;
                      return (
                        <circle
                          key={dIdx}
                          cx={dcx}
                          cy={midY}
                          r={checkR}
                          fill={palette.checkFill}
                          stroke={palette.checkStroke}
                          strokeWidth={1.1}
                        />
                      );
                    })}

                    {/* Total write-in underline */}
                    <line
                      x1={contentX + contentW - totalColW + 8}
                      y1={midY + 6}
                      x2={contentX + contentW - 8}
                      y2={midY + 6}
                      stroke={palette.rowDivider}
                      strokeWidth={0.9}
                    />

                    {/* Horizontal row divider */}
                    <line
                      x1={contentX}
                      y1={ry + rowH}
                      x2={contentX + contentW}
                      y2={ry + rowH}
                      stroke={palette.rowDivider}
                      strokeWidth={0.7}
                    />
                  </g>
                );
              })}

              {/* Subtle vertical dividers for Value & Total columns */}
              <line
                x1={contentX + taskColW}
                y1={tableBodyTop}
                x2={contentX + taskColW}
                y2={tableBodyTop + totalRows * rowH}
                stroke={palette.rowDivider}
                strokeWidth={0.7}
              />
              <line
                x1={contentX + taskColW + valColW}
                y1={tableBodyTop}
                x2={contentX + taskColW + valColW}
                y2={tableBodyTop + totalRows * rowH}
                stroke={palette.rowDivider}
                strokeWidth={0.7}
              />
              <line
                x1={contentX + contentW - totalColW}
                y1={tableBodyTop}
                x2={contentX + contentW - totalColW}
                y2={tableBodyTop + totalRows * rowH}
                stroke={palette.rowDivider}
                strokeWidth={0.7}
              />

              {/* Bottom Reward Bank Summary Strip */}
              <g>
                <text
                  x={contentX}
                  y={bankY - 6}
                  fill={palette.headingFill}
                  fontFamily={palette.titleFont}
                  fontSize={10.5}
                  fontWeight={700}
                  dominantBaseline="alphabetic"
                >
                  {`My ${unitPluralClean} Bank Summary`}
                </text>

                {bankLabels.map((card, idx) => {
                  const cx = contentX + idx * (cardW + opGap);
                  const isFinal = idx === bankLabels.length - 1;
                  return (
                    <g key={card.title}>
                      <rect
                        x={cx}
                        y={bankY + 4}
                        width={cardW}
                        height={bankH - 6}
                        rx={5}
                        fill={isFinal ? palette.goalBarFill : palette.bankCardBg}
                        stroke={palette.bankCardStroke}
                        strokeWidth={isFinal ? 1.25 : 0.9}
                      />
                      <text
                        x={cx + cardW / 2}
                        y={bankY + 21}
                        fill={palette.subtitleFill}
                        fontFamily={palette.bodyFont}
                        fontSize={8.5}
                        fontWeight={700}
                        textAnchor="middle"
                        dominantBaseline="alphabetic"
                      >
                        {card.title}
                      </text>
                      <line
                        x1={cx + 14}
                        y1={bankY + bankH - 18}
                        x2={cx + cardW - 14}
                        y2={bankY + bankH - 18}
                        stroke={palette.rowDivider}
                        strokeWidth={1}
                      />
                      {card.op ? (
                        <text
                          x={cx + cardW + opGap / 2}
                          y={bankY + bankH / 2 + 6}
                          fill={palette.headingFill}
                          fontFamily={palette.titleFont}
                          fontSize={14}
                          fontWeight={700}
                          textAnchor="middle"
                          dominantBaseline="alphabetic"
                        >
                          {card.op}
                        </text>
                      ) : null}
                    </g>
                  );
                })}
              </g>

              <PageFooter
                paper={paper}
                contentX={contentX}
                contentW={contentW}
                footerY={footerY}
                pageNumber={pageNumber}
                pageCount={pageCount}
                palette={palette}
                showFreeWatermark={showFreeWatermark}
              />
            </svg>
          </div>
        );
      })}
    </>
  );
}
