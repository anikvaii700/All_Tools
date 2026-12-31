import type {
  CandidateSharedData,
  FormDhaData,
  Ka2FormData,
  ValidationIssue,
} from './types';

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];

/** Converts ASCII digits (0-9) into Bengali digits (০-৯). */
export function toBnDigits(value: string | number): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

/** Converts Bengali digits (০-৯) into ASCII digits (0-9). */
export function toEnDigits(value: string): string {
  return value.replace(/[০-৯]/g, (ch) => {
    const idx = BN_DIGITS.indexOf(ch);
    return idx >= 0 ? String(idx) : ch;
  });
}

/** Strips everything except digits (accepts both Bengali and English digits). */
export function onlyDigits(value: string): string {
  return toEnDigits(value).replace(/\D/g, '');
}

/** Parses a numeric money/count string entered in Bengali or English digits. */
export function parseAmount(raw: string): number {
  if (!raw || !raw.trim()) return 0;
  const normalized = toEnDigits(raw).replace(/[,\s৳]/g, '').replace(/[^0-9.-]/g, '');
  const parsed = Number.parseFloat(normalized);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

/** Formats a numeric amount in Bengali digits (returns empty string if 0 and blankZero). */
export function formatBnMoney(amount: number, blankZero = false): string {
  if (blankZero && amount === 0) return '';
  const rounded = Math.round(amount * 100) / 100;
  const parts = rounded.toString().split('.');
  const intFormatted = Number(parts[0]).toLocaleString('en-IN');
  const combined = parts[1] ? `${intFormatted}.${parts[1]}` : intFormatted;
  return toBnDigits(combined);
}

/** Formats today's date as Bengali DD/MM/YYYY for print footers. */
export function getTodayBnDate(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = String(now.getFullYear());
  return `${toBnDigits(dd)}/${toBnDigits(mm)}/${toBnDigits(yyyy)}`;
}

/** Splits an ISO YYYY-MM-DD date string into { day, month, year } in ASCII digits. */
export function splitIsoDate(iso: string): { day: string; month: string; year: string } {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!match) return { day: '', month: '', year: '' };
  return { year: match[1], month: match[2], day: match[3] };
}

/**
 * Calculates exact age in years, months, and days between `dobIso` and `refIso`
 * (defaults to today if refIso is blank). Returns null for invalid/future dates.
 */
export function calculateExactAge(
  dobIso: string,
  refIso?: string
): { years: number; months: number; days: number } | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dobIso || '')) return null;
  const [dy, dm, dd] = dobIso.split('-').map(Number);
  const dob = new Date(dy, dm - 1, dd);
  if (Number.isNaN(dob.getTime())) return null;

  let ref = new Date();
  if (refIso && /^\d{4}-\d{2}-\d{2}$/.test(refIso)) {
    const [ry, rm, rd] = refIso.split('-').map(Number);
    ref = new Date(ry, rm - 1, rd);
  } else {
    ref = new Date(ref.getFullYear(), ref.getMonth(), ref.getDate());
  }

  if (dob > ref) return null;

  let years = ref.getFullYear() - dob.getFullYear();
  let months = ref.getMonth() - dob.getMonth();
  let days = ref.getDate() - dob.getDate();

  if (days < 0) {
    months -= 1;
    const prevMonthLastDay = new Date(ref.getFullYear(), ref.getMonth(), 0).getDate();
    days += prevMonthLastDay;
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }

  return { years, months, days };
}

export function loadDraftFromStorage<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? { ...fallback, ...parsed } : fallback;
  } catch {
    return fallback;
  }
}

export function saveDraftToStorage<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore quota/private-mode storage errors
  }
}

export function clearCandidateDraftStorage(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem('mosafa_eo_candidate_shared_v1');
    window.localStorage.removeItem('mosafa_eo_ka2_draft_v1');
    window.localStorage.removeItem('mosafa_eo_form_dha_draft_v1');
  } catch {
    // ignore storage access errors
  }
}

function isValidNid(raw: string): boolean {
  const digits = onlyDigits(raw);
  return digits.length === 10 || digits.length === 13 || digits.length === 17;
}

function isValidBdMobile(raw: string): boolean {
  const digits = onlyDigits(raw);
  return /^01[3-9]\d{8}$/.test(digits) || /^8801[3-9]\d{8}$/.test(digits);
}

/** Gentle, non-blocking validation for Ka-2 draft before printing/PDF. */
export function validateKa2Draft(data: Ka2FormData, shared: CandidateSharedData): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const missing: string[] = [];

  if (!shared.unionName.trim()) missing.push('ইউনিয়নের নাম');
  if (!shared.wardNumber.trim()) missing.push('সাধারণ আসনের ওয়ার্ড নম্বর');
  if (!shared.upazilaName.trim()) missing.push('উপজেলার নাম');
  if (!shared.candidateName.trim()) missing.push('প্রার্থীর নাম');
  if (!shared.candidateAddress.trim()) missing.push('প্রার্থীর ঠিকানা');
  if (!data.proposer.name.trim()) missing.push('প্রস্তাবকারীর নাম');
  if (!data.supporter.name.trim()) missing.push('সমর্থনকারীর নাম');
  if (!data.fatherOrHusbandName.trim() && !data.fatherName.trim()) missing.push('পিতা/স্বামীর নাম');
  if (!data.motherName.trim()) missing.push('মাতার নাম');
  if (!data.dob.trim()) missing.push('জন্ম তারিখ');

  if (missing.length > 0) {
    issues.push({
      level: 'warning',
      message: `গুরুত্বপূর্ণ ফাঁকা ঘর: ${missing.join(', ')}।`,
    });
  }

  if (data.proposer.nid.trim() && !isValidNid(data.proposer.nid)) {
    issues.push({
      level: 'warning',
      message: 'প্রস্তাবকারীর NID নম্বর সাধারণত ১০, ১৩ অথবা ১৭ ডিজিটের হয়ে থাকে।',
    });
  }
  if (data.supporter.nid.trim() && !isValidNid(data.supporter.nid)) {
    issues.push({
      level: 'warning',
      message: 'সমর্থনকারীর NID নম্বর সাধারণত ১০, ১৩ অথবা ১৭ ডিজিটের হয়ে থাকে।',
    });
  }
  if (data.candidateNid.trim() && !isValidNid(data.candidateNid)) {
    issues.push({
      level: 'warning',
      message: 'প্রার্থীর NID নম্বর সাধারণত ১০, ১৩ অথবা ১৭ ডিজিটের হয়ে থাকে।',
    });
  }
  if (data.isTaxpayer === 'yes') {
    const tinDigits = onlyDigits(data.tinNumber);
    if (tinDigits.length !== 12) {
      issues.push({
        level: 'warning',
        message: 'আয়কর দাতা নির্বাচন করায় ১২ ডিজিটের টিআইএন (TIN) নম্বর যাচাই করে নিন।',
      });
    }
  }
  if (data.mobile.trim() && !isValidBdMobile(data.mobile)) {
    issues.push({
      level: 'warning',
      message: 'মোবাইল নম্বরটি ১১ ডিজিটের সঠিক বাংলাদেশি ফরম্যাটে (01XXXXXXXXX) আছে কি না যাচাই করুন।',
    });
  }
  if (data.dob.trim() && !calculateExactAge(data.dob, data.filingDate)) {
    issues.push({
      level: 'warning',
      message: 'জন্ম তারিখ ও দাখিলের তারিখ সঠিক নয়—বয়স হিসাব করা যায়নি।',
    });
  }

  return issues;
}

/** Auto-calculated totals for Form-Dha — ONLY sums actual money amounts. */
export interface FormDhaTotals {
  incomeOwn: number;
  incomeOwnManual: number;
  autoOwnIncome: number;
  usingAutoOwnIncome: boolean;
  incomeRelativeLoan: number;
  incomeRelativeGift: number;
  incomeOtherLoan: number;
  incomeOtherGift: number;
  incomeOtherSource: number;
  totalIncome: number;

  expCamp: number;
  expTransport: number;
  expMeeting: number;
  expLeaflet: number;
  expHandbill: number;
  expBanner: number;
  expDigitalBanner: number;
  expStreetMeeting: number;
  expMiking: number;
  expPortrait: number;
  expSymbol: number;
  expOfficeHospitality: number;
  expWorkerHospitality: number;
  expSocialMedia: number;
  expMisc: number;
  totalExpenditure: number;
  exceedsIncome: boolean;
}

export function computeFormDhaTotals(data: FormDhaData): FormDhaTotals {
  const sumAmounts = (rows: Array<{ amount: string }>) =>
    rows.reduce((acc, row) => acc + parseAmount(row.amount), 0);

  const incomeOwnManual = sumAmounts(data.incomeOwn);
  const hasManualOwnAmount = data.incomeOwn.some((row) => parseAmount(row.amount) > 0);
  const incomeRelativeLoan = sumAmounts(data.incomeRelativeLoan);
  const incomeRelativeGift = sumAmounts(data.incomeRelativeGift);
  const incomeOtherLoan = sumAmounts(data.incomeOtherLoan);
  const incomeOtherGift = sumAmounts(data.incomeOtherGift);
  const incomeOtherSource = sumAmounts(data.incomeOtherSource);
  const otherIncomeTotal =
    incomeRelativeLoan +
    incomeRelativeGift +
    incomeOtherLoan +
    incomeOtherGift +
    incomeOtherSource;

  // Consistent official formulas (money columns only)
  const expCamp = parseAmount(data.expCamp.setupCost) + parseAmount(data.expCamp.workerCost);
  const expTransport = parseAmount(data.expTransport.selfOrAgentCost) + parseAmount(data.expTransport.workerCost);
  const expMeeting =
    parseAmount(data.expMeeting.venueRent) +
    parseAmount(data.expMeeting.laborWage) +
    parseAmount(data.expMeeting.furnitureRent);

  // ঘ ও ঙ: PDF prints ৩=(১+২) which adds press name + quantity; we ONLY sum helper money field
  const expLeaflet = parseAmount(data.expLeaflet.estimatedCost);
  const expHandbill = parseAmount(data.expHandbill.estimatedCost);

  const expBanner = parseAmount(data.expBanner.makingCost) + parseAmount(data.expBanner.hangingCost);
  const expDigitalBanner =
    parseAmount(data.expDigitalBanner.makingCost) + parseAmount(data.expDigitalBanner.hangingCost);
  const expStreetMeeting = parseAmount(data.expStreetMeeting.micCost);
  const expMiking =
    parseAmount(data.expMiking.vehicleRent) +
    parseAmount(data.expMiking.operatorWage) +
    parseAmount(data.expMiking.micRent);

  // ঞ: PDF prints ৪=(২+৩) which adds institution name + cost; we ONLY sum money column ৩
  const expPortrait = parseAmount(data.expPortrait.makingCost);
  const expSymbol = parseAmount(data.expSymbol.makingCost);

  // ঠ ও ড: PDF has no explicit days column; use explicit total if provided, else safe money column value
  const expOfficeHospitality = data.expOfficeHospitality.totalOverride.trim()
    ? parseAmount(data.expOfficeHospitality.totalOverride)
    : parseAmount(data.expOfficeHospitality.dailyCost);

  const expWorkerHospitality = data.expWorkerHospitality.totalOverride.trim()
    ? parseAmount(data.expWorkerHospitality.totalOverride)
    : parseAmount(data.expWorkerHospitality.dailyPerPersonCost);

  const expSocialMedia = sumAmounts(data.expSocialMedia);
  const expMisc = sumAmounts(data.expMisc);

  const totalExpenditure =
    expCamp +
    expTransport +
    expMeeting +
    expLeaflet +
    expHandbill +
    expBanner +
    expDigitalBanner +
    expStreetMeeting +
    expMiking +
    expPortrait +
    expSymbol +
    expOfficeHospitality +
    expWorkerHospitality +
    expSocialMedia +
    expMisc;

  // Auto-fill ক অংশ (নিজ আয়) with remaining total expenditure when user hasn't manually typed amounts in ক
  const remainingNeeded = Math.max(0, totalExpenditure - otherIncomeTotal);
  const usingAutoOwnIncome = !hasManualOwnAmount && remainingNeeded > 0;
  const autoOwnIncome = usingAutoOwnIncome ? remainingNeeded : 0;
  const incomeOwn = usingAutoOwnIncome ? autoOwnIncome : incomeOwnManual;
  const totalIncome = incomeOwn + otherIncomeTotal;

  return {
    incomeOwn,
    incomeOwnManual,
    autoOwnIncome,
    usingAutoOwnIncome,
    incomeRelativeLoan,
    incomeRelativeGift,
    incomeOtherLoan,
    incomeOtherGift,
    incomeOtherSource,
    totalIncome,

    expCamp,
    expTransport,
    expMeeting,
    expLeaflet,
    expHandbill,
    expBanner,
    expDigitalBanner,
    expStreetMeeting,
    expMiking,
    expPortrait,
    expSymbol,
    expOfficeHospitality,
    expWorkerHospitality,
    expSocialMedia,
    expMisc,
    totalExpenditure,
    exceedsIncome: totalExpenditure > totalIncome && totalExpenditure > 0,
  };
}

/** Gentle, non-blocking validation for Form-Dha before printing/PDF. */
export function validateFormDhaDraft(
  data: FormDhaData,
  shared: CandidateSharedData,
  totals: FormDhaTotals
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const missing: string[] = [];

  if (!shared.unionName.trim()) missing.push('ইউনিয়নের নাম');
  if (!shared.candidateName.trim()) missing.push('প্রার্থীর নাম');
  if (!shared.candidateAddress.trim()) missing.push('প্রার্থীর ঠিকানা');

  if (missing.length > 0) {
    issues.push({
      level: 'warning',
      message: `গুরুত্বপূর্ণ ফাঁকা ঘর: ${missing.join(', ')}।`,
    });
  }

  if (totals.totalIncome === 0 && totals.totalExpenditure === 0) {
    issues.push({
      level: 'info',
      message: 'আয় ও ব্যয়ের কোনো অঙ্ক এখনো লেখা হয়নি। ফাঁকা খসড়া প্রিন্ট করে হাতেও লিখতে পারেন।',
    });
  }

  if (totals.exceedsIncome) {
    issues.push({
      level: 'warning',
      message: `মোট সম্ভাব্য ব্যয় (${formatBnMoney(totals.totalExpenditure)} টাকা) মোট সম্ভাব্য আয়ের (${formatBnMoney(totals.totalIncome)} টাকা) চেয়ে বেশি।`,
    });
  }

  return issues;
}

/** Triggers clean isolated A4 print of `.candidate-draft-page` nodes. */
export function printCandidateDraftPages(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  document.body.classList.add('printing-candidate-draft');

  let cleaned = false;
  const cleanup = () => {
    if (cleaned) return;
    cleaned = true;
    document.body.classList.remove('printing-candidate-draft');
    window.removeEventListener('afterprint', cleanup);
  };

  window.addEventListener('afterprint', cleanup);

  // Wait two frames so Chromium flushes print-isolation styles before previewing
  window.requestAnimationFrame(() => {
    window.requestAnimationFrame(() => {
      try {
        window.print();
      } finally {
        // Long safety fallback only in case a browser never fires afterprint
        window.setTimeout(cleanup, 120000);
      }
    });
  });
}

/** Exports every `.candidate-draft-page` node directly into a multi-page A4 PDF (watermark baked in). */
export async function exportCandidateDraftToPdf(
  containerEl: HTMLElement | null,
  filename: string
): Promise<boolean> {
  if (!containerEl) return false;
  const pageNodes = Array.from(containerEl.querySelectorAll<HTMLElement>('.candidate-draft-page'));
  if (pageNodes.length === 0) return false;

  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas-pro'),
    import('jspdf'),
  ]);

  if (typeof document !== 'undefined' && document.fonts?.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // proceed with loaded fallback fonts
    }
  }

  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const a4Width = 210;
  const a4Height = 297;

  for (let i = 0; i < pageNodes.length; i++) {
    const node = pageNodes[i];
    const bgColor = node.getAttribute('data-page-bg') || '#ffffff';
    const canvas = await html2canvas(node, {
      scale: 2,
      useCORS: true,
      backgroundColor: bgColor,
      logging: false,
      scrollX: 0,
      scrollY: 0,
    });
    const imgData = canvas.toDataURL('image/png');
    if (i > 0) pdf.addPage('a4', 'portrait');

    const imgHeightMm = (canvas.height * a4Width) / canvas.width;
    if (imgHeightMm <= a4Height + 0.5) {
      pdf.addImage(imgData, 'PNG', 0, 0, a4Width, Math.min(imgHeightMm, a4Height), undefined, 'FAST');
    } else {
      // If a user added extra dynamic rows taller than one A4 sheet, fit cleanly on the sheet without clipping
      const scaledWidth = (canvas.width * a4Height) / canvas.height;
      const offsetX = (a4Width - scaledWidth) / 2;
      pdf.setFillColor(bgColor);
      pdf.rect(0, 0, a4Width, a4Height, 'F');
      pdf.addImage(imgData, 'PNG', offsetX, 0, scaledWidth, a4Height, undefined, 'FAST');
    }
  }

  pdf.save(filename);
  return true;
}
