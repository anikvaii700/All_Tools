import React from 'react';
import { getTodayBnDate, onlyDigits, splitIsoDate, toBnDigits } from './helpers';
import type { Ka2Theme } from './types';

interface DraftPageShellProps {
  pageNumber: number;
  totalPages: number;
  theme?: Ka2Theme;
  children: React.ReactNode;
}

const WATERMARK_ITEMS = Array.from({ length: 24 });

/**
 * Non-removable A4 draft sheet wrapper used by every page of Ka-2 and Form-Dha.
 * - Top banner, repeated diagonal watermark, and bottom footer are ALWAYS rendered
 *   (no prop or button can disable them) in preview, print, and PDF export.
 * - Uses plain <div> tags (not <header>/<footer>) so global @media print rules
 *   that hide app headers/footers never hide the draft banners.
 */
export const DraftPageShell: React.FC<DraftPageShellProps> = ({
  pageNumber,
  totalPages,
  theme = 'white',
  children,
}) => {
  const isGreen = theme === 'green';
  const bgHex = isGreen ? '#d8e7be' : '#ffffff';
  const watermarkColor = isGreen ? 'rgba(26, 54, 18, 0.055)' : 'rgba(15, 23, 42, 0.045)';
  const bannerBg = isGreen ? '#eef6de' : '#f1f5f9';
  const bannerBorder = isGreen ? '#65853b' : '#475569';
  const todayBn = getTodayBnDate();

  return (
    <div
      data-page-bg={bgHex}
      className="candidate-draft-page relative mx-auto border border-slate-400 shadow-md print:border-0 print:shadow-none flex flex-col justify-between box-border select-none"
      style={{
        width: '210mm',
        minHeight: '296mm',
        backgroundColor: bgHex,
        color: '#0f172a',
        fontFamily: "'Noto Sans Bengali', 'Hind Siliguri', sans-serif",
      }}
    >
      {/* Non-removable, subtle repeating diagonal watermark cleanly behind form text */}
      <div
        aria-hidden="true"
        className="candidate-draft-watermark pointer-events-none absolute inset-0 overflow-hidden z-0 grid grid-cols-3 place-items-center px-3 py-8"
        style={{ WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}
      >
        {WATERMARK_ITEMS.map((_, idx) => (
          <span
            key={idx}
            className="font-semibold whitespace-nowrap text-center select-none"
            style={{
              color: watermarkColor,
              fontSize: '14.5px',
              letterSpacing: '0.015em',
              transform: 'rotate(-28deg)',
              lineHeight: 1.15,
              WebkitPrintColorAdjust: 'exact',
              printColorAdjust: 'exact',
            }}
          >
            নকল কপি — দাখিলের জন্য নয়
          </span>
        ))}
      </div>

      {/* Mandatory Top Draft Banner */}
      <div
        className="candidate-draft-banner relative z-30 w-full text-center font-bold py-1.5 px-4 text-[11px] border-b shrink-0"
        style={{
          backgroundColor: bannerBg,
          borderColor: bannerBorder,
          color: '#1e293b',
          WebkitPrintColorAdjust: 'exact',
          printColorAdjust: 'exact',
        }}
      >
        সহায়ক খসড়া (নকল কপি) — দেখে দেখে মূল ফরমে হাতে লিখুন
      </div>

      {/* Main A4 Body */}
      <div className="candidate-draft-body relative z-10 flex-1 px-[13mm] py-[7mm] text-[12px] leading-[1.45]">
        {children}
      </div>

      {/* Mandatory Bottom Draft Footer */}
      <div
        className="candidate-draft-footer relative z-30 w-full flex items-center justify-between gap-2 px-[13mm] py-1.5 text-[10px] font-semibold border-t shrink-0"
        style={{
          backgroundColor: bannerBg,
          borderColor: bannerBorder,
          color: '#334155',
          WebkitPrintColorAdjust: 'exact',
          printColorAdjust: 'exact',
        }}
      >
        <span>MoSaFa Tools (tools.mosafabd.com) — সহায়ক খসড়া, মূল ফরম নয়</span>
        <span>প্রিন্ট তারিখ: {todayBn}</span>
        <span>
          পৃষ্ঠা {toBnDigits(pageNumber)} / {toBnDigits(totalPages)}
        </span>
      </div>
    </div>
  );
};

interface DigitBoxesProps {
  value: string;
  count: number;
  boxSize?: 'sm' | 'md';
}

/** Renders official individual digit boxes (accepting Bengali or English digits). */
export const DigitBoxes: React.FC<DigitBoxesProps> = ({ value, count, boxSize = 'md' }) => {
  const digits = onlyDigits(value).slice(0, count);
  const wClass = boxSize === 'sm' ? 'w-[18px] h-[20px] text-[13px]' : 'w-[21px] h-[23px] text-[15px]';
  return (
    <span className="inline-flex items-center border border-slate-900 bg-white/40 align-middle">
      {Array.from({ length: count }).map((_, i) => (
        <span
          key={i}
          className={`${wClass} bn-handwriting inline-flex items-center justify-center border-r border-slate-900 last:border-r-0`}
        >
          {digits[i] ? toBnDigits(digits[i]) : ''}
        </span>
      ))}
    </span>
  );
};

interface DateBoxesProps {
  isoDate: string;
  label?: string;
}

export const DateBoxes: React.FC<DateBoxesProps> = ({ isoDate, label = 'তারিখ :' }) => {
  const { day, month, year } = splitIsoDate(isoDate);
  return (
    <span className="inline-flex items-center gap-1.5 flex-wrap text-[11.5px]">
      <span className="font-semibold">{label}</span>
      <DigitBoxes value={day} count={2} boxSize="sm" />
      <span>দিন</span>
      <DigitBoxes value={month} count={2} boxSize="sm" />
      <span>মাস</span>
      <DigitBoxes value={year} count={4} boxSize="sm" />
      <span>বৎসর</span>
    </span>
  );
};

export const BlankSignatureBox: React.FC<{ label: string }> = ({ label }) => (
  <div className="inline-flex flex-col items-center text-center">
    <div className="w-[175px] h-[44px] border border-slate-900 bg-white/35" />
    <span className="text-[10.5px] font-semibold mt-1">{label}</span>
  </div>
);

export const FieldBox: React.FC<{
  value?: string;
  subLabel?: string;
  className?: string;
  multiline?: boolean;
}> = ({ value, subLabel, className = '', multiline = false }) => (
  <div className={`inline-flex flex-col align-middle ${className}`}>
    <div
      className={`border border-slate-900 bg-white/40 px-2 flex items-center ${
        multiline ? 'min-h-[48px] py-1 items-start whitespace-pre-wrap break-words' : 'min-h-[25px] py-0.5'
      }`}
    >
      <span className="bn-handwriting text-[15px] leading-[1.3]">{value?.trim() || ''}</span>
    </div>
    {subLabel && <span className="text-[10px] text-center mt-0.5 leading-tight">{subLabel}</span>}
  </div>
);

export const DraftFormNoteBanner: React.FC<{ text: string }> = ({ text }) => (
  <div className="bg-amber-50 border-2 border-amber-400 text-amber-950 rounded-2xl p-3.5 text-xs sm:text-sm font-semibold leading-relaxed">
    {text}
  </div>
);
