import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Download,
  Eye,
  FileEdit,
  Plus,
  Printer,
  RotateCcw,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import {
  BlankSignatureBox,
  DateBoxes,
  DraftFormNoteBanner,
  DraftPageShell,
  FieldBox,
} from './DraftPageShell';
import {
  clearCandidateDraftStorage,
  computeFormDhaTotals,
  exportCandidateDraftToPdf,
  formatBnMoney,
  onlyDigits,
  parseAmount,
  printCandidateDraftPages,
  toBnDigits,
  validateFormDhaDraft,
} from './helpers';
import {
  CandidatePostType,
  CandidateSharedData,
  createEmptyFormDhaData,
  createEmptySharedData,
  ExpenseSimpleRow,
  FormDhaData,
  makeRowId,
} from './types';

export interface ElectionExpenseFormDhaProps {
  onBackToHub: () => void;
  onShowToast?: (msg: string, icon?: string) => void;
  onSwitchToKa2?: () => void;
}

const STEPS = [
  { id: 0, title: 'প্রার্থীর তথ্য' },
  { id: 1, title: 'প্রথম ভাগ (আয় ক–চ)' },
  { id: 2, title: 'দ্বিতীয় ভাগ (ব্যয় ক–ছ)' },
  { id: 3, title: 'দ্বিতীয় ভাগ (ব্যয় জ–ণ)' },
  { id: 4, title: 'সারসংক্ষেপ' },
] as const;

const INPUT_CLASS =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200 transition';
const LABEL_CLASS = 'block text-xs font-bold text-slate-700 mb-1';

export const ElectionExpenseFormDha: React.FC<ElectionExpenseFormDhaProps> = ({
  onBackToHub,
  onShowToast,
  onSwitchToKa2,
}) => {
  const [shared, setShared] = useState<CandidateSharedData>(() => createEmptySharedData());
  const [data, setData] = useState<FormDhaData>(() => createEmptyFormDhaData());

  const [activeStep, setActiveStep] = useState(0);
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [isExporting, setIsExporting] = useState(false);
  const [showValidationPanel, setShowValidationPanel] = useState(false);
  const [pendingAction, setPendingAction] = useState<'print' | 'pdf' | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [showMissingSourceModal, setShowMissingSourceModal] = useState(false);
  const [highlightMissingSource, setHighlightMissingSource] = useState(false);
  const previewContainerRef = useRef<HTMLDivElement | null>(null);
  const missingSourceInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    clearCandidateDraftStorage();
  }, []);

  const totals = useMemo(() => computeFormDhaTotals(data), [data]);
  const validationIssues = useMemo(
    () => validateFormDhaDraft(data, shared, totals),
    [data, shared, totals]
  );

  // Required check: if ক অংশ has an amount (auto-filled or manual), আয়ের উৎস/খাত must be typed before Print/PDF
  const firstMissingSourceIndex = useMemo(() => {
    if (totals.usingAutoOwnIncome) {
      return data.incomeOwn[0]?.source?.trim() ? -1 : 0;
    }
    return data.incomeOwn.findIndex((r) => parseAmount(r.amount) > 0 && !r.source.trim());
  }, [data.incomeOwn, totals.usingAutoOwnIncome]);
  const missingIncomeOwnSource = firstMissingSourceIndex !== -1;

  useEffect(() => {
    if (!missingIncomeOwnSource && highlightMissingSource) {
      setHighlightMissingSource(false);
    }
  }, [missingIncomeOwnSource, highlightMissingSource]);

  const updateShared = <K extends keyof CandidateSharedData>(key: K, value: CandidateSharedData[K]) => {
    setShared((prev) => ({ ...prev, [key]: value }));
  };

  const updateSection = <K extends keyof FormDhaData>(key: K, value: FormDhaData[K]) => {
    setData((prev) => ({ ...prev, [key]: value }));
  };

  const focusMissingIncomeSource = () => {
    setShowMissingSourceModal(false);
    setActiveStep(1);
    setMobileTab('edit');
    setHighlightMissingSource(true);
    window.setTimeout(() => {
      const el = missingSourceInputRef.current;
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.focus();
      }
    }, 120);
  };

  const runAction = async (action: 'print' | 'pdf') => {
    setShowValidationPanel(false);
    setPendingAction(null);
    if (action === 'print') {
      printCandidateDraftPages();
      return;
    }
    setIsExporting(true);
    try {
      const ok = await exportCandidateDraftToPdf(
        previewContainerRef.current,
        'Nirbachoni-Bay-Form-Dha-Khosra-Draft.pdf'
      );
      if (ok) {
        onShowToast?.('ফরম-ঢ সহায়ক খসড়া PDF ডাউনলোড হয়েছে (ওয়াটারমার্ক সহ)।', '📄');
      } else {
        onShowToast?.('PDF তৈরি করা যায়নি—অনুগ্রহ করে প্রিন্ট অপশন ব্যবহার করুন।', '⚠️');
      }
    } catch {
      onShowToast?.('PDF তৈরি করতে সমস্যা হয়েছে—অনুগ্রহ করে প্রিন্ট অপশন ব্যবহার করুন।', '⚠️');
    } finally {
      setIsExporting(false);
    }
  };

  const handleRequestAction = (action: 'print' | 'pdf') => {
    // Hard block Print / PDF when ক অংশ আয়ের খাত (source) is left empty
    if (missingIncomeOwnSource) {
      setPendingAction(action);
      setShowMissingSourceModal(true);
      setHighlightMissingSource(true);
      return;
    }
    if (validationIssues.length > 0) {
      setPendingAction(action);
      setShowValidationPanel(true);
      return;
    }
    void runAction(action);
  };

  const handleClearAll = (clearSharedToo: boolean) => {
    setData(createEmptyFormDhaData());
    if (clearSharedToo) setShared(createEmptySharedData());
    setConfirmClear(false);
    setActiveStep(0);
    onShowToast?.('ফরম-ঢ এর খসড়া তথ্য মুছে ফেলা হয়েছে।', '🗑️');
  };

  const updateSimpleExpenseList = (
    listKey: 'expSocialMedia' | 'expMisc',
    id: string,
    field: keyof ExpenseSimpleRow,
    val: string
  ) => {
    setData((prev) => ({
      ...prev,
      [listKey]: prev[listKey].map((r) => (r.id === id ? { ...r, [field]: val } : r)),
    }));
  };

  const summaryRows: Array<{ label: string; amount: number }> = [
    { label: 'ক. নির্বাচনি ক্যাম্প/অফিস খরচ', amount: totals.expCamp },
    { label: 'খ. প্রার্থীর যাতায়াত খরচ', amount: totals.expTransport },
    { label: 'গ. ঘরোয়া বৈঠক/সভা খরচ', amount: totals.expMeeting },
    { label: 'ঘ. লিফলেট খরচ', amount: totals.expLeaflet },
    { label: 'ঙ. হ্যান্ডবিল খরচ', amount: totals.expHandbill },
    { label: 'চ. ব্যানার খরচ', amount: totals.expBanner },
    { label: 'ছ. ডিজিটাল ব্যানার খরচ', amount: totals.expDigitalBanner },
    { label: 'জ. পথসভা খরচ', amount: totals.expStreetMeeting },
    { label: 'ঝ. মাইকিং খরচ', amount: totals.expMiking },
    { label: 'ঞ. পোর্ট্রেট খরচ', amount: totals.expPortrait },
    { label: 'ট. প্রতিদ্বন্দ্বী প্রার্থীর নির্বাচনি প্রতীক খরচ', amount: totals.expSymbol },
    { label: 'ঠ. প্রতিদ্বন্দ্বী প্রার্থীর অফিস আপ্যায়ন খরচ', amount: totals.expOfficeHospitality },
    { label: 'ড. প্রতিদ্বন্দ্বী প্রার্থীর কর্মী বাবদ খরচ', amount: totals.expWorkerHospitality },
    { label: '(ঢ) সামাজিক যোগাযোগ মাধ্যমে প্রচারণা খরচ', amount: totals.expSocialMedia },
    { label: 'ণ. বিবিধ খরচ', amount: totals.expMisc },
  ];

  const reservedWardDisplay =
    shared.postType === 'reserved_member' && shared.reservedWardNumber
      ? toBnDigits(onlyDigits(shared.reservedWardNumber))
      : '-';
  const generalWardDisplay =
    shared.postType === 'general_member' && shared.wardNumber
      ? toBnDigits(onlyDigits(shared.wardNumber))
      : '';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
      {/* Large Centered Blocking Error Modal when ক অংশ আয়ের খাত / উৎস is empty */}
      {showMissingSourceModal && (
        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="missing-source-modal-title"
          className="print:hidden fixed inset-0 z-[100] bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg rounded-3xl bg-white border-[3px] border-rose-500 shadow-2xl p-6 sm:p-8 text-center space-y-5">
            <div className="w-20 h-20 rounded-full bg-rose-100 border-4 border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-10 h-10" />
            </div>
            <div className="space-y-2.5">
              <h3
                id="missing-source-modal-title"
                className="text-xl sm:text-2xl font-black text-rose-700 leading-snug"
              >
                “আয়ের উৎস / খাত” অংশটি ফাঁকা রয়েছে!
              </h3>
              <p className="text-sm sm:text-base font-semibold text-slate-700 leading-relaxed">
                প্রথম ভাগের <strong>ক অংশঃ নিজ আয় হইতে প্রাপ্য সম্ভাব্য অর্থ</strong>-এ মোট{' '}
                <strong className="text-slate-950">{formatBnMoney(totals.incomeOwn)} টাকা</strong> রয়েছে, কিন্তু{' '}
                <strong className="text-rose-700">আয়ের উৎস / খাত</strong> ঘরটি এখনো পূরণ করা হয়নি।
              </p>
              <p className="text-xs sm:text-sm font-bold text-rose-800 bg-rose-50 border border-rose-200 rounded-2xl px-4 py-3">
                অনুগ্রহ করে আয়ের খাত (যেমন: কৃষিখাত, ব্যবসা, চাকরি, সঞ্চয়) হাতে টাইপ করে পূরণ করুন—পূরণ করার পরই{' '}
                {pendingAction === 'pdf' ? 'PDF ডাউনলোড' : 'প্রিন্ট'} করা যাবে।
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 justify-center pt-1">
              <button
                type="button"
                onClick={focusMissingIncomeSource}
                className="flex-1 px-5 py-3 rounded-2xl bg-rose-600 hover:bg-rose-700 text-white text-sm font-extrabold shadow-md cursor-pointer transition"
              >
                এখনই আয়ের খাত লিখুন →
              </button>
              <button
                type="button"
                onClick={() => setShowMissingSourceModal(false)}
                className="px-5 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold cursor-pointer transition"
              >
                বন্ধ করুন
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Action Bar (hidden in print) */}
      <div className="print:hidden bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-[1600px] mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBackToHub}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs sm:text-sm font-bold transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>নির্বাচন অফিসে ফিরুন</span>
            </button>
            <div className="hidden sm:flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                নির্বাচনি ব্যয় বিবরণী ফরম-ঢ সহায়ক
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                খসড়া — দাখিলের জন্য নয়
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => handleRequestAction('print')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>প্রিন্ট</span>
            </button>
            <button
              type="button"
              disabled={isExporting}
              onClick={() => handleRequestAction('pdf')}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-indigo-700 hover:bg-indigo-800 disabled:opacity-60 text-white text-xs font-bold transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{isExporting ? 'তৈরি হচ্ছে...' : 'PDF ডাউনলোড'}</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmClear(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-bold transition cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>সব তথ্য মুছে ফেলুন</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-[1600px] mx-auto px-4 py-5 space-y-4">
        <div className="print:hidden space-y-3">
          <DraftFormNoteBanner text="এটি মূল ফরম নয় — প্রার্থীদের লেখার সহায়ক খসড়া। মূল ফরম নির্বাচন অফিস থেকে সংগ্রহ করে হাতে পূরণ করে জমা দিতে হবে।" />

          <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2 text-xs text-emerald-900 font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>আপনার তথ্য শুধু আপনার ব্রাউজারেই থাকে, কোথাও পাঠানো হয় না। পেজ রিফ্রেশ করলে সব ঘর আবার ফাঁকা হয়ে যাবে।</span>
            </span>
            {onSwitchToKa2 && (
              <button
                type="button"
                onClick={onSwitchToKa2}
                className="text-emerald-800 underline hover:text-emerald-950 font-bold cursor-pointer"
              >
                মনোনয়ন ফরম-ক-২ খুলুন →
              </button>
            )}
          </div>

          {totals.exceedsIncome && (
            <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-3.5 flex items-start gap-2 text-xs sm:text-sm font-bold text-rose-900">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <span>
                সতর্কতা: আপনার মোট সম্ভাব্য ব্যয় ({formatBnMoney(totals.totalExpenditure)} টাকা) মোট সম্ভাব্য আয়ের (
                {formatBnMoney(totals.totalIncome)} টাকা) চেয়ে{' '}
                {formatBnMoney(totals.totalExpenditure - totals.totalIncome)} টাকা বেশি!
              </span>
            </div>
          )}

          {showValidationPanel && (
            <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-4 space-y-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div className="space-y-1.5 flex-1">
                  <h3 className="text-sm font-extrabold text-amber-950">
                    প্রিন্ট/PDF করার আগে কয়েকটি বিষয় দেখে নিন (বাধ্যতামূলক নয়)
                  </h3>
                  <ul className="list-disc pl-5 text-xs text-amber-900 space-y-1">
                    {validationIssues.map((issue, idx) => (
                      <li key={idx}>{issue.message}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => pendingAction && void runAction(pendingAction)}
                  className="px-3.5 py-2 rounded-xl bg-amber-700 hover:bg-amber-800 text-white text-xs font-bold cursor-pointer"
                >
                  তবুও {pendingAction === 'pdf' ? 'PDF ডাউনলোড' : 'প্রিন্ট'} করুন
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowValidationPanel(false);
                    setPendingAction(null);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-white border border-amber-300 text-amber-900 text-xs font-bold cursor-pointer"
                >
                  ফিরে গিয়ে ঠিক করুন
                </button>
              </div>
            </div>
          )}

          {confirmClear && (
            <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs sm:text-sm font-bold text-rose-900 m-0">
                আপনি কি ফরম-ঢ এর সব পূরণকৃত তথ্য মুছে ফেলতে চান?
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleClearAll(false)}
                  className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                >
                  শুধু ফরম-ঢ মুছুন
                </button>
                <button
                  type="button"
                  onClick={() => handleClearAll(true)}
                  className="px-3 py-1.5 rounded-xl bg-rose-900 hover:bg-slate-900 text-white text-xs font-bold cursor-pointer"
                >
                  দুই ফরমের সব তথ্য মুছুন
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-bold cursor-pointer"
                >
                  বাতিল
                </button>
              </div>
            </div>
          )}

          {/* Mobile Tab Switcher */}
          <div className="lg:hidden flex rounded-2xl bg-slate-200 p-1 text-xs font-bold">
            <button
              type="button"
              onClick={() => setMobileTab('edit')}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl transition cursor-pointer ${
                mobileTab === 'edit' ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-600'
              }`}
            >
              <FileEdit className="w-4 h-4" />
              <span>ফরম পূরণ</span>
            </button>
            <button
              type="button"
              onClick={() => setMobileTab('preview')}
              className={`flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl transition cursor-pointer ${
                mobileTab === 'preview' ? 'bg-white text-emerald-800 shadow-xs' : 'text-slate-600'
              }`}
            >
              <Eye className="w-4 h-4" />
              <span>A4 প্রিভিউ (৫ পৃষ্ঠা)</span>
            </button>
          </div>
        </div>

        {/* Two-column Desktop Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Wizard Column */}
          <div className={`print:hidden lg:col-span-5 space-y-4 ${mobileTab === 'preview' ? 'hidden lg:block' : ''}`}>
            <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-xs">
              <div className="flex flex-wrap gap-1.5">
                {STEPS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveStep(s.id)}
                    className={`px-2.5 py-2 rounded-xl text-[11px] sm:text-xs font-bold transition cursor-pointer border ${
                      activeStep === s.id
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50'
                    }`}
                  >
                    {toBnDigits(s.id + 1)}. {s.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
              {activeStep === 0 && (
                <div className="space-y-3.5">
                  <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-2">
                    ১. প্রার্থীর নাম, ঠিকানা ও পদের তথ্য
                  </h3>
                  <p className="text-xs text-slate-500">
                    এখানে দেওয়া ইউনিয়ন, ওয়ার্ড, প্রার্থীর নাম ও ঠিকানা ফরম-ক-২ তেও স্বয়ংক্রিয়ভাবে যুক্ত থাকে।
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={LABEL_CLASS}>ইউনিয়ন পরিষদের নাম</label>
                      <input
                        type="text"
                        value={shared.unionName}
                        onChange={(e) => updateShared('unionName', e.target.value)}
                        placeholder="ইউনিয়নের নাম লিখুন"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>নির্বাচনের পদ</label>
                      <select
                        value={shared.postType}
                        onChange={(e) => updateShared('postType', e.target.value as CandidatePostType)}
                        className={INPUT_CLASS}
                      >
                        <option value="general_member">সাধারণ আসনের সদস্য</option>
                        <option value="reserved_member">সংরক্ষিত ওয়ার্ডের সদস্য</option>
                        <option value="chairman">চেয়ারম্যান</option>
                      </select>
                    </div>
                    {shared.postType === 'general_member' && (
                      <div>
                        <label className={LABEL_CLASS}>সাধারণ আসনের ওয়ার্ড নম্বর</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={shared.wardNumber}
                          onChange={(e) => updateShared('wardNumber', e.target.value)}
                          placeholder="যেমন: ০১"
                          className={INPUT_CLASS}
                        />
                      </div>
                    )}
                    {shared.postType === 'reserved_member' && (
                      <div>
                        <label className={LABEL_CLASS}>সংরক্ষিত ওয়ার্ড নম্বর</label>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={shared.reservedWardNumber}
                          onChange={(e) => updateShared('reservedWardNumber', e.target.value)}
                          placeholder="সংরক্ষিত ওয়ার্ড নম্বর"
                          className={INPUT_CLASS}
                        />
                      </div>
                    )}
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>প্রার্থীর নাম</label>
                    <input
                      type="text"
                      value={shared.candidateName}
                      onChange={(e) => updateShared('candidateName', e.target.value)}
                      placeholder="প্রার্থীর পূর্ণ নাম"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>প্রার্থীর ঠিকানা</label>
                    <textarea
                      rows={2}
                      value={shared.candidateAddress}
                      onChange={(e) => updateShared('candidateAddress', e.target.value)}
                      placeholder="গ্রাম/মহল্লা, ডাকঘর, উপজেলা, জেলা"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              )}

              {activeStep === 1 && (
                <div className="space-y-4">
                  <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-2">
                    ২. প্রথম ভাগঃ অর্থ প্রাপ্তির সম্ভাব্য উৎসসমূহ (ক–চ)
                  </h3>

                  {/* ক */}
                  <div
                    className={`space-y-2 rounded-xl border-2 p-3 transition ${
                      highlightMissingSource && missingIncomeOwnSource
                        ? 'border-rose-500 bg-rose-50/70'
                        : 'border-emerald-200 bg-emerald-50/40'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-xs font-extrabold text-slate-900">
                        ক অংশঃ নিজ আয় হইতে প্রাপ্য সম্ভাব্য অর্থ (মোট: {formatBnMoney(totals.incomeOwn)} ৳)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateSection('incomeOwn', [...data.incomeOwn, { id: makeRowId(), amount: '', source: '' }])
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> যোগ করুন
                      </button>
                    </div>
                    {totals.usingAutoOwnIncome ? (
                      <p className="text-[11px] font-bold text-emerald-900 bg-emerald-100 border border-emerald-200 rounded-lg px-2.5 py-1.5 m-0">
                        মোট ব্যয়ের হিসাব থেকে {formatBnMoney(totals.autoOwnIncome)} টাকা স্বয়ংক্রিয়ভাবে বসেছে — শুধু আয়ের খাত / উৎস লিখুন (চাইলে নিজেও অংক বদলাতে পারবেন)।
                      </p>
                    ) : (
                      <p className="text-[11px] font-semibold text-slate-600 m-0">
                        সব টাকার অংক বসানোর পর সর্বশেষ মোট টাকা নিচে ও ফরমে স্বয়ংক্রিয়ভাবে বসে যাবে — শুধু আয়ের খাত / উৎস হাতে টাইপ করুন।
                      </p>
                    )}
                    {highlightMissingSource && missingIncomeOwnSource && (
                      <p className="text-[11px] font-extrabold text-rose-700 bg-white border border-rose-300 rounded-lg px-2.5 py-1.5 m-0">
                        PDF বা প্রিন্ট করার আগে নিচের লাল চিহ্নিত “আয়ের উৎস / খাত” ঘরটি পূরণ করুন।
                      </p>
                    )}
                    {data.incomeOwn.map((row, idx) => {
                      const isRowMissingSource =
                        highlightMissingSource &&
                        ((totals.usingAutoOwnIncome && idx === 0 && !row.source.trim()) ||
                          (parseAmount(row.amount) > 0 && !row.source.trim()));
                      return (
                        <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
                          <input
                            type="text"
                            inputMode="decimal"
                            value={row.amount}
                            onChange={(e) =>
                              updateSection(
                                'incomeOwn',
                                data.incomeOwn.map((r) => (r.id === row.id ? { ...r, amount: e.target.value } : r))
                              )
                            }
                            placeholder={
                              idx === 0 && totals.usingAutoOwnIncome
                                ? `${formatBnMoney(totals.autoOwnIncome)} (অটো)`
                                : 'টাকা'
                            }
                            className={`${INPUT_CLASS} col-span-4 ${
                              idx === 0 && totals.usingAutoOwnIncome ? 'border-emerald-400 bg-emerald-50/70 placeholder:text-emerald-800 placeholder:font-bold' : ''
                            }`}
                          />
                          <input
                            ref={idx === firstMissingSourceIndex ? missingSourceInputRef : undefined}
                            type="text"
                            value={row.source}
                            onChange={(e) =>
                              updateSection(
                                'incomeOwn',
                                data.incomeOwn.map((r) => (r.id === row.id ? { ...r, source: e.target.value } : r))
                              )
                            }
                            placeholder="আয়ের উৎস / খাত লিখুন (বাধ্যতামূলক)"
                            className={`${INPUT_CLASS} col-span-7 ${
                              isRowMissingSource
                                ? 'border-rose-500 bg-rose-50 ring-2 ring-rose-300 placeholder:text-rose-600'
                                : ''
                            }`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateSection(
                                'incomeOwn',
                                data.incomeOwn.length > 1
                                  ? data.incomeOwn.filter((r) => r.id !== row.id)
                                  : [{ id: makeRowId(), amount: '', source: '' }]
                              )
                            }
                            className="col-span-1 text-rose-500 hover:text-rose-700 flex justify-center cursor-pointer"
                            aria-label="সারি মুছুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* খ ও গ */}
                  {(
                    [
                      {
                        key: 'incomeRelativeLoan' as const,
                        title: 'খ অংশঃ আত্মীয়-স্বজন হইতে ধার বা কর্জ',
                        total: totals.incomeRelativeLoan,
                      },
                      {
                        key: 'incomeRelativeGift' as const,
                        title: 'গ অংশঃ আত্মীয়-স্বজনের নিকট হইতে স্বেচ্ছাপ্রণোদিত দান',
                        total: totals.incomeRelativeGift,
                      },
                    ] as const
                  ).map((sec) => (
                    <div key={sec.key} className="space-y-2 rounded-xl border border-slate-200 p-3 bg-slate-50">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-800">
                          {sec.title} (মোট: {formatBnMoney(sec.total)} ৳)
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateSection(sec.key, [
                              ...data[sec.key],
                              { id: makeRowId(), amount: '', name: '', address: '', relation: '', incomeSource: '' },
                            ])
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" /> যোগ করুন
                        </button>
                      </div>
                      {data[sec.key].map((row) => (
                        <div key={row.id} className="rounded-lg border border-slate-200 bg-white p-2 space-y-2">
                          <div className="grid grid-cols-12 gap-2">
                            <input
                              type="text"
                              inputMode="decimal"
                              value={row.amount}
                              onChange={(e) =>
                                updateSection(
                                  sec.key,
                                  data[sec.key].map((r) => (r.id === row.id ? { ...r, amount: e.target.value } : r))
                                )
                              }
                              placeholder="অর্থের পরিমাণ"
                              className={`${INPUT_CLASS} col-span-5 ${row.amount.trim() === '-' ? 'text-center' : ''}`}
                            />
                            <input
                              type="text"
                              value={row.name}
                              onChange={(e) =>
                                updateSection(
                                  sec.key,
                                  data[sec.key].map((r) => (r.id === row.id ? { ...r, name: e.target.value } : r))
                                )
                              }
                              placeholder="আত্মীয়ের নাম"
                              className={`${INPUT_CLASS} col-span-6 ${row.name.trim() === '-' ? 'text-center' : ''}`}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                updateSection(
                                  sec.key,
                                  data[sec.key].length > 1
                                    ? data[sec.key].filter((r) => r.id !== row.id)
                                    : [{ id: makeRowId(), amount: '', name: '', address: '', relation: '', incomeSource: '' }]
                                )
                              }
                              className="col-span-1 text-rose-500 flex items-center justify-center cursor-pointer"
                              aria-label="সারি মুছুন"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <input
                              type="text"
                              value={row.address}
                              onChange={(e) =>
                                updateSection(
                                  sec.key,
                                  data[sec.key].map((r) => (r.id === row.id ? { ...r, address: e.target.value } : r))
                                )
                              }
                              placeholder="ঠিকানা"
                              className={`${INPUT_CLASS} ${row.address.trim() === '-' ? 'text-center' : ''}`}
                            />
                            <input
                              type="text"
                              value={row.relation}
                              onChange={(e) =>
                                updateSection(
                                  sec.key,
                                  data[sec.key].map((r) => (r.id === row.id ? { ...r, relation: e.target.value } : r))
                                )
                              }
                              placeholder="সম্পর্ক"
                              className={`${INPUT_CLASS} ${row.relation.trim() === '-' ? 'text-center' : ''}`}
                            />
                            <input
                              type="text"
                              value={row.incomeSource}
                              onChange={(e) =>
                                updateSection(
                                  sec.key,
                                  data[sec.key].map((r) => (r.id === row.id ? { ...r, incomeSource: e.target.value } : r))
                                )
                              }
                              placeholder="আয়ের উৎস"
                              className={`${INPUT_CLASS} ${row.incomeSource.trim() === '-' ? 'text-center' : ''}`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  ))}

                  {/* ঘ ও ঙ */}
                  {(
                    [
                      {
                        key: 'incomeOtherLoan' as const,
                        title: 'ঘ অংশঃ অন্য ব্যক্তির নিকট হইতে ধার বা কর্জ',
                        total: totals.incomeOtherLoan,
                      },
                      {
                        key: 'incomeOtherGift' as const,
                        title: 'ঙ অংশঃ অন্য ব্যক্তির নিকট হইতে স্বেচ্ছাপ্রণোদিত দান',
                        total: totals.incomeOtherGift,
                      },
                    ] as const
                  ).map((sec) => (
                    <div key={sec.key} className="space-y-2 rounded-xl border border-slate-200 p-3 bg-slate-50">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-800">
                          {sec.title} (মোট: {formatBnMoney(sec.total)} ৳)
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateSection(sec.key, [...data[sec.key], { id: makeRowId(), amount: '', name: '', address: '' }])
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" /> যোগ করুন
                        </button>
                      </div>
                      {data[sec.key].map((row) => (
                        <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
                          <input
                            type="text"
                            inputMode="decimal"
                            value={row.amount}
                            onChange={(e) =>
                              updateSection(
                                sec.key,
                                data[sec.key].map((r) => (r.id === row.id ? { ...r, amount: e.target.value } : r))
                              )
                            }
                            placeholder="টাকা"
                            className={`${INPUT_CLASS} col-span-3 ${row.amount.trim() === '-' ? 'text-center' : ''}`}
                          />
                          <input
                            type="text"
                            value={row.name}
                            onChange={(e) =>
                              updateSection(
                                sec.key,
                                data[sec.key].map((r) => (r.id === row.id ? { ...r, name: e.target.value } : r))
                              )
                            }
                            placeholder="ব্যক্তির নাম"
                            className={`${INPUT_CLASS} col-span-4 ${row.name.trim() === '-' ? 'text-center' : ''}`}
                          />
                          <input
                            type="text"
                            value={row.address}
                            onChange={(e) =>
                              updateSection(
                                sec.key,
                                data[sec.key].map((r) => (r.id === row.id ? { ...r, address: e.target.value } : r))
                              )
                            }
                            placeholder="ঠিকানা"
                            className={`${INPUT_CLASS} col-span-4 ${row.address.trim() === '-' ? 'text-center' : ''}`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateSection(
                                sec.key,
                                data[sec.key].length > 1
                                  ? data[sec.key].filter((r) => r.id !== row.id)
                                  : [{ id: makeRowId(), amount: '', name: '', address: '' }]
                              )
                            }
                            className="col-span-1 text-rose-500 flex justify-center cursor-pointer"
                            aria-label="সারি মুছুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ))}

                  {/* চ */}
                  <div className="space-y-2 rounded-xl border border-slate-200 p-3 bg-slate-50">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-slate-800">
                        চ অংশঃ অন্য কোনো উৎস (মোট: {formatBnMoney(totals.incomeOtherSource)} ৳)
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateSection('incomeOtherSource', [
                            ...data.incomeOtherSource,
                            { id: makeRowId(), amount: '', nameAndAddress: '', source: '' },
                          ])
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> যোগ করুন
                      </button>
                    </div>
                    {data.incomeOtherSource.map((row) => (
                      <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
                        <input
                          type="text"
                          inputMode="decimal"
                          value={row.amount}
                          onChange={(e) =>
                            updateSection(
                              'incomeOtherSource',
                              data.incomeOtherSource.map((r) =>
                                r.id === row.id ? { ...r, amount: e.target.value } : r
                              )
                            )
                          }
                          placeholder="টাকা"
                          className={`${INPUT_CLASS} col-span-3 ${row.amount.trim() === '-' ? 'text-center' : ''}`}
                        />
                        <input
                          type="text"
                          value={row.nameAndAddress}
                          onChange={(e) =>
                            updateSection(
                              'incomeOtherSource',
                              data.incomeOtherSource.map((r) =>
                                r.id === row.id ? { ...r, nameAndAddress: e.target.value } : r
                              )
                            )
                          }
                          placeholder="ব্যক্তি/প্রতিষ্ঠানের নাম ও ঠিকানা"
                          className={`${INPUT_CLASS} col-span-5 ${row.nameAndAddress.trim() === '-' ? 'text-center' : ''}`}
                        />
                        <input
                          type="text"
                          value={row.source}
                          onChange={(e) =>
                            updateSection(
                              'incomeOtherSource',
                              data.incomeOtherSource.map((r) =>
                                r.id === row.id ? { ...r, source: e.target.value } : r
                              )
                            )
                          }
                          placeholder="উৎস"
                          className={`${INPUT_CLASS} col-span-3 ${row.source.trim() === '-' ? 'text-center' : ''}`}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            updateSection(
                              'incomeOtherSource',
                              data.incomeOtherSource.length > 1
                                ? data.incomeOtherSource.filter((r) => r.id !== row.id)
                                : [{ id: makeRowId(), amount: '', nameAndAddress: '', source: '' }]
                            )
                          }
                          className="col-span-1 text-rose-500 flex justify-center cursor-pointer"
                          aria-label="সারি মুছুন"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeStep === 2 && (
                <div className="space-y-3.5">
                  <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-2">
                    ৩. দ্বিতীয় ভাগঃ সম্ভাব্য ব্যয়ের খাতসমূহ (ক–ছ)
                  </h3>

                  {/* ক */}
                  <div className="rounded-xl border border-slate-200 p-3 bg-slate-50 space-y-2">
                    <div className="flex justify-between text-xs font-extrabold">
                      <span>ক. নির্বাচনি ক্যাম্প/অফিস খরচ</span>
                      <span className="text-emerald-800">মোট: {formatBnMoney(totals.expCamp)} ৳</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input type="text" inputMode="numeric" value={data.expCamp.count} onChange={(e) => updateSection('expCamp', { ...data.expCamp, count: e.target.value })} placeholder="সংখ্যা" className={INPUT_CLASS} />
                      <input type="text" inputMode="decimal" value={data.expCamp.setupCost} onChange={(e) => updateSection('expCamp', { ...data.expCamp, setupCost: e.target.value })} placeholder="স্থাপন খরচ" className={INPUT_CLASS} />
                      <input type="text" inputMode="decimal" value={data.expCamp.workerCost} onChange={(e) => updateSection('expCamp', { ...data.expCamp, workerCost: e.target.value })} placeholder="কর্মী খরচ" className={INPUT_CLASS} />
                    </div>
                  </div>

                  {/* খ */}
                  <div className="rounded-xl border border-slate-200 p-3 bg-slate-50 space-y-2">
                    <div className="flex justify-between text-xs font-extrabold">
                      <span>খ. প্রার্থীর যাতায়াত খরচ</span>
                      <span className="text-emerald-800">মোট: {formatBnMoney(totals.expTransport)} ৳</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" inputMode="decimal" value={data.expTransport.selfOrAgentCost} onChange={(e) => updateSection('expTransport', { ...data.expTransport, selfOrAgentCost: e.target.value })} placeholder="নিজ/এজেন্টের খরচ" className={INPUT_CLASS} />
                      <input type="text" inputMode="decimal" value={data.expTransport.workerCost} onChange={(e) => updateSection('expTransport', { ...data.expTransport, workerCost: e.target.value })} placeholder="কর্মীদের খরচ" className={INPUT_CLASS} />
                    </div>
                  </div>

                  {/* গ */}
                  <div className="rounded-xl border border-slate-200 p-3 bg-slate-50 space-y-2">
                    <div className="flex justify-between text-xs font-extrabold">
                      <span>গ. ঘরোয়া বৈঠক/সভা খরচ</span>
                      <span className="text-emerald-800">মোট: {formatBnMoney(totals.expMeeting)} ৳</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input type="text" inputMode="decimal" value={data.expMeeting.venueRent} onChange={(e) => updateSection('expMeeting', { ...data.expMeeting, venueRent: e.target.value })} placeholder="ভেন্যু ভাড়া" className={INPUT_CLASS} />
                      <input type="text" inputMode="decimal" value={data.expMeeting.laborWage} onChange={(e) => updateSection('expMeeting', { ...data.expMeeting, laborWage: e.target.value })} placeholder="জনবল পারিশ্রমিক" className={INPUT_CLASS} />
                      <input type="text" inputMode="decimal" value={data.expMeeting.furnitureRent} onChange={(e) => updateSection('expMeeting', { ...data.expMeeting, furnitureRent: e.target.value })} placeholder="আসবাবপত্র ভাড়া" className={INPUT_CLASS} />
                    </div>
                  </div>

                  {/* ঘ */}
                  <div className="rounded-xl border border-amber-200 p-3 bg-amber-50/50 space-y-2">
                    <div className="flex justify-between text-xs font-extrabold">
                      <span>ঘ. লিফলেট খরচ</span>
                      <span className="text-emerald-800">মোট: {formatBnMoney(totals.expLeaflet)} ৳</span>
                    </div>
                    <p className="text-[11px] text-amber-900">
                      নোট: মূল ফরমে ৩=(১+২) লেখা থাকলেও ১নং কলামে প্রেসের নাম এবং ২নং কলামে সংখ্যা থাকায় এখানে কেবল নিচের সম্ভাব্য মোট খরচের টাকা যোগ করা হয়েছে।
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      <input type="text" value={data.expLeaflet.pressName} onChange={(e) => updateSection('expLeaflet', { ...data.expLeaflet, pressName: e.target.value })} placeholder="প্রেসের নাম" className={INPUT_CLASS} />
                      <input type="text" inputMode="numeric" value={data.expLeaflet.count} onChange={(e) => updateSection('expLeaflet', { ...data.expLeaflet, count: e.target.value })} placeholder="সংখ্যা" className={INPUT_CLASS} />
                      <input type="text" inputMode="decimal" value={data.expLeaflet.estimatedCost} onChange={(e) => updateSection('expLeaflet', { ...data.expLeaflet, estimatedCost: e.target.value })} placeholder="মোট খরচ (টাকা)" className={INPUT_CLASS} />
                    </div>
                  </div>

                  {/* ঙ */}
                  <div className="rounded-xl border border-amber-200 p-3 bg-amber-50/50 space-y-2">
                    <div className="flex justify-between text-xs font-extrabold">
                      <span>ঙ. হ্যান্ডবিল খরচ</span>
                      <span className="text-emerald-800">মোট: {formatBnMoney(totals.expHandbill)} ৳</span>
                    </div>
                    <p className="text-[11px] text-amber-900">
                      নোট: মূল ফরমে ৩=(১+২) লেখা থাকলেও ১নং কলামে প্রেসের নাম এবং ২নং কলামে সংখ্যা থাকায় এখানে কেবল সম্ভাব্য মোট খরচের টাকা যোগ করা হয়েছে।
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      <input type="text" value={data.expHandbill.pressName} onChange={(e) => updateSection('expHandbill', { ...data.expHandbill, pressName: e.target.value })} placeholder="প্রেসের নাম" className={INPUT_CLASS} />
                      <input type="text" inputMode="numeric" value={data.expHandbill.count} onChange={(e) => updateSection('expHandbill', { ...data.expHandbill, count: e.target.value })} placeholder="সংখ্যা" className={INPUT_CLASS} />
                      <input type="text" inputMode="decimal" value={data.expHandbill.estimatedCost} onChange={(e) => updateSection('expHandbill', { ...data.expHandbill, estimatedCost: e.target.value })} placeholder="মোট খরচ (টাকা)" className={INPUT_CLASS} />
                    </div>
                  </div>

                  {/* চ */}
                  <div className="rounded-xl border border-slate-200 p-3 bg-slate-50 space-y-2">
                    <div className="flex justify-between text-xs font-extrabold">
                      <span>চ. ব্যানার খরচ</span>
                      <span className="text-emerald-800">মোট: {formatBnMoney(totals.expBanner)} ৳</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input type="text" inputMode="numeric" value={data.expBanner.count} onChange={(e) => updateSection('expBanner', { ...data.expBanner, count: e.target.value })} placeholder="সংখ্যা" className={INPUT_CLASS} />
                      <input type="text" inputMode="decimal" value={data.expBanner.makingCost} onChange={(e) => updateSection('expBanner', { ...data.expBanner, makingCost: e.target.value })} placeholder="তৈরি খরচ" className={INPUT_CLASS} />
                      <input type="text" inputMode="decimal" value={data.expBanner.hangingCost} onChange={(e) => updateSection('expBanner', { ...data.expBanner, hangingCost: e.target.value })} placeholder="টাঙ্গানো খরচ" className={INPUT_CLASS} />
                    </div>
                  </div>

                  {/* ছ */}
                  <div className="rounded-xl border border-slate-200 p-3 bg-slate-50 space-y-2">
                    <div className="flex justify-between text-xs font-extrabold">
                      <span>ছ. ডিজিটাল ব্যানার খরচ (প্রযোজ্য ক্ষেত্রে)</span>
                      <span className="text-emerald-800">মোট: {formatBnMoney(totals.expDigitalBanner)} ৳</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input type="text" inputMode="numeric" value={data.expDigitalBanner.count} onChange={(e) => updateSection('expDigitalBanner', { ...data.expDigitalBanner, count: e.target.value })} placeholder="সংখ্যা" className={INPUT_CLASS} />
                      <input type="text" inputMode="decimal" value={data.expDigitalBanner.makingCost} onChange={(e) => updateSection('expDigitalBanner', { ...data.expDigitalBanner, makingCost: e.target.value })} placeholder="তৈরি খরচ" className={INPUT_CLASS} />
                      <input type="text" inputMode="decimal" value={data.expDigitalBanner.hangingCost} onChange={(e) => updateSection('expDigitalBanner', { ...data.expDigitalBanner, hangingCost: e.target.value })} placeholder="টাঙ্গানো খরচ" className={INPUT_CLASS} />
                    </div>
                  </div>
                </div>
              )}

              {activeStep === 3 && (
                <div className="space-y-3.5">
                  <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-2">
                    ৪. দ্বিতীয় ভাগঃ সম্ভাব্য ব্যয়ের খাতসমূহ (জ–ণ)
                  </h3>

                  {/* জ */}
                  <div className="rounded-xl border border-slate-200 p-3 bg-slate-50 space-y-2">
                    <div className="flex justify-between text-xs font-extrabold">
                      <span>জ. পথসভা খরচ</span>
                      <span className="text-emerald-800">মোট: {formatBnMoney(totals.expStreetMeeting)} ৳</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" inputMode="numeric" value={data.expStreetMeeting.count} onChange={(e) => updateSection('expStreetMeeting', { ...data.expStreetMeeting, count: e.target.value })} placeholder="পথ সভার সংখ্যা" className={INPUT_CLASS} />
                      <input type="text" inputMode="decimal" value={data.expStreetMeeting.micCost} onChange={(e) => updateSection('expStreetMeeting', { ...data.expStreetMeeting, micCost: e.target.value })} placeholder="মাইক বাবদ মোট খরচ" className={INPUT_CLASS} />
                    </div>
                  </div>

                  {/* ঝ */}
                  <div className="rounded-xl border border-slate-200 p-3 bg-slate-50 space-y-2">
                    <div className="flex justify-between text-xs font-extrabold">
                      <span>ঝ. মাইকিং খরচ</span>
                      <span className="text-emerald-800">মোট: {formatBnMoney(totals.expMiking)} ৳</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input type="text" inputMode="decimal" value={data.expMiking.vehicleRent} onChange={(e) => updateSection('expMiking', { ...data.expMiking, vehicleRent: e.target.value })} placeholder="যানবাহন ভাড়া" className={INPUT_CLASS} />
                      <input type="text" inputMode="decimal" value={data.expMiking.operatorWage} onChange={(e) => updateSection('expMiking', { ...data.expMiking, operatorWage: e.target.value })} placeholder="পারিশ্রমিক" className={INPUT_CLASS} />
                      <input type="text" inputMode="decimal" value={data.expMiking.micRent} onChange={(e) => updateSection('expMiking', { ...data.expMiking, micRent: e.target.value })} placeholder="মাইক ভাড়া" className={INPUT_CLASS} />
                    </div>
                  </div>

                  {/* ঞ */}
                  <div className="rounded-xl border border-amber-200 p-3 bg-amber-50/50 space-y-2">
                    <div className="flex justify-between text-xs font-extrabold">
                      <span>ঞ. পোর্ট্রেট খরচ</span>
                      <span className="text-emerald-800">মোট: {formatBnMoney(totals.expPortrait)} ৳</span>
                    </div>
                    <p className="text-[11px] text-amber-900">
                      নোট: মূল ফরমে ৪=(২+৩) লেখা থাকলেও ২নং কলামে প্রতিষ্ঠানের নাম থাকায় কেবল ৩নং কলামের (তৈরি বাবদ খরচ) টাকা যোগ করা হয়েছে।
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      <input type="text" inputMode="numeric" value={data.expPortrait.count} onChange={(e) => updateSection('expPortrait', { ...data.expPortrait, count: e.target.value })} placeholder="সংখ্যা" className={INPUT_CLASS} />
                      <input type="text" value={data.expPortrait.pressName} onChange={(e) => updateSection('expPortrait', { ...data.expPortrait, pressName: e.target.value })} placeholder="প্রতিষ্ঠানের নাম" className={INPUT_CLASS} />
                      <input type="text" inputMode="decimal" value={data.expPortrait.makingCost} onChange={(e) => updateSection('expPortrait', { ...data.expPortrait, makingCost: e.target.value })} placeholder="তৈরি খরচ" className={INPUT_CLASS} />
                    </div>
                  </div>

                  {/* ট */}
                  <div className="rounded-xl border border-slate-200 p-3 bg-slate-50 space-y-2">
                    <div className="flex justify-between text-xs font-extrabold">
                      <span>ট. প্রতিদ্বন্দ্বী প্রার্থীর নির্বাচনি প্রতীক খরচ</span>
                      <span className="text-emerald-800">মোট: {formatBnMoney(totals.expSymbol)} ৳</span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <input type="text" inputMode="numeric" value={data.expSymbol.count} onChange={(e) => updateSection('expSymbol', { ...data.expSymbol, count: e.target.value })} placeholder="প্রতীকের সংখ্যা" className={INPUT_CLASS} />
                      <input type="text" inputMode="decimal" value={data.expSymbol.makingCost} onChange={(e) => updateSection('expSymbol', { ...data.expSymbol, makingCost: e.target.value })} placeholder="তৈরি বাবদ খরচ" className={INPUT_CLASS} />
                    </div>
                  </div>

                  {/* ঠ */}
                  <div className="rounded-xl border border-slate-200 p-3 bg-slate-50 space-y-2">
                    <div className="flex justify-between text-xs font-extrabold">
                      <span>ঠ. প্রতিদ্বন্দ্বী প্রার্থীর অফিস আপ্যায়ন খরচ (প্রযোজ্য ক্ষেত্রে)</span>
                      <span className="text-emerald-800">মোট: {formatBnMoney(totals.expOfficeHospitality)} ৳</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input type="text" inputMode="numeric" value={data.expOfficeHospitality.officeCount} onChange={(e) => updateSection('expOfficeHospitality', { ...data.expOfficeHospitality, officeCount: e.target.value })} placeholder="অফিসের সংখ্যা" className={INPUT_CLASS} />
                      <input type="text" inputMode="decimal" value={data.expOfficeHospitality.dailyCost} onChange={(e) => updateSection('expOfficeHospitality', { ...data.expOfficeHospitality, dailyCost: e.target.value })} placeholder="দৈনিক খরচ" className={INPUT_CLASS} />
                      <input type="text" inputMode="decimal" value={data.expOfficeHospitality.totalOverride} onChange={(e) => updateSection('expOfficeHospitality', { ...data.expOfficeHospitality, totalOverride: e.target.value })} placeholder="সর্বমোট (ঐচ্ছিক)" className={INPUT_CLASS} />
                    </div>
                  </div>

                  {/* ড */}
                  <div className="rounded-xl border border-slate-200 p-3 bg-slate-50 space-y-2">
                    <div className="flex justify-between text-xs font-extrabold">
                      <span>ড. প্রতিদ্বন্দ্বী প্রার্থীর কর্মী বাবদ খরচ</span>
                      <span className="text-emerald-800">মোট: {formatBnMoney(totals.expWorkerHospitality)} ৳</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <input type="text" inputMode="numeric" value={data.expWorkerHospitality.workerCount} onChange={(e) => updateSection('expWorkerHospitality', { ...data.expWorkerHospitality, workerCount: e.target.value })} placeholder="কর্মীর সংখ্যা" className={INPUT_CLASS} />
                      <input type="text" inputMode="decimal" value={data.expWorkerHospitality.dailyPerPersonCost} onChange={(e) => updateSection('expWorkerHospitality', { ...data.expWorkerHospitality, dailyPerPersonCost: e.target.value })} placeholder="জনপ্রতি দৈনিক" className={INPUT_CLASS} />
                      <input type="text" inputMode="decimal" value={data.expWorkerHospitality.totalOverride} onChange={(e) => updateSection('expWorkerHospitality', { ...data.expWorkerHospitality, totalOverride: e.target.value })} placeholder="সর্বমোট (ঐচ্ছিক)" className={INPUT_CLASS} />
                    </div>
                  </div>

                  {/* (ঢ) ও ণ */}
                  {(
                    [
                      {
                        key: 'expSocialMedia' as const,
                        title: '(ঢ) সামাজিক যোগাযোগ মাধ্যমে নির্বাচনি প্রচারণা',
                        labelPlaceholder: 'ব্যয়ের খাত (যেমন: বুস্ট, গ্রাফিক্স)',
                        total: totals.expSocialMedia,
                      },
                      {
                        key: 'expMisc' as const,
                        title: 'ণ. বিবিধ খরচ',
                        labelPlaceholder: 'খাতের নাম',
                        total: totals.expMisc,
                      },
                    ] as const
                  ).map((sec) => (
                    <div key={sec.key} className="rounded-xl border border-slate-200 p-3 bg-slate-50 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold text-slate-800">
                          {sec.title} (মোট: {formatBnMoney(sec.total)} ৳)
                        </span>
                        <button
                          type="button"
                          onClick={() => updateSection(sec.key, [...data[sec.key], { id: makeRowId(), label: '', amount: '' }])}
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" /> যোগ করুন
                        </button>
                      </div>
                      {data[sec.key].map((row) => (
                        <div key={row.id} className="grid grid-cols-12 gap-2 items-center">
                          <input
                            type="text"
                            value={row.label}
                            onChange={(e) => updateSimpleExpenseList(sec.key, row.id, 'label', e.target.value)}
                            placeholder={sec.labelPlaceholder}
                            className={`${INPUT_CLASS} col-span-7`}
                          />
                          <input
                            type="text"
                            inputMode="decimal"
                            value={row.amount}
                            onChange={(e) => updateSimpleExpenseList(sec.key, row.id, 'amount', e.target.value)}
                            placeholder="টাকা"
                            className={`${INPUT_CLASS} col-span-4`}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateSection(
                                sec.key,
                                data[sec.key].length > 1
                                  ? data[sec.key].filter((r) => r.id !== row.id)
                                  : [{ id: makeRowId(), label: '', amount: '' }]
                              )
                            }
                            className="col-span-1 text-rose-500 flex justify-center cursor-pointer"
                            aria-label="সারি মুছুন"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  ))}

                  <div>
                    <label className={LABEL_CLASS}>বিবরণীর তারিখ</label>
                    <input
                      type="date"
                      value={data.submissionDate}
                      onChange={(e) => updateSection('submissionDate', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              )}

              {activeStep === 4 && (
                <div className="space-y-4">
                  <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-2">
                    ৫. আয় ও ব্যয়ের সারসংক্ষেপ
                  </h3>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3">
                      <div className="text-[11px] font-bold text-emerald-700">মোট সম্ভাব্য আয় (ক–চ)</div>
                      <div className="text-lg font-extrabold text-emerald-950">
                        {formatBnMoney(totals.totalIncome)} টাকা
                      </div>
                    </div>
                    <div
                      className={`rounded-xl border p-3 ${
                        totals.exceedsIncome
                          ? 'bg-rose-50 border-rose-300 text-rose-950'
                          : 'bg-indigo-50 border-indigo-200 text-indigo-950'
                      }`}
                    >
                      <div className="text-[11px] font-bold">মোট সম্ভাব্য ব্যয় (ক–ণ)</div>
                      <div className="text-lg font-extrabold">
                        {formatBnMoney(totals.totalExpenditure)} টাকা
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    {summaryRows.map((row) => (
                      <div
                        key={row.label}
                        className="flex justify-between items-center py-1.5 border-b border-slate-100"
                      >
                        <span className="text-slate-700">{row.label}</span>
                        <span className="font-bold text-slate-900">{formatBnMoney(row.amount)} ৳</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Wizard Footer */}
              <div className="flex items-center justify-between gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  disabled={activeStep === 0}
                  onClick={() => setActiveStep((s) => Math.max(0, s - 1))}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-800 text-xs font-bold cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>পূর্ববর্তী ধাপ</span>
                </button>
                <span className="text-[11px] font-bold text-slate-500">
                  ধাপ {toBnDigits(activeStep + 1)} / {toBnDigits(STEPS.length)}
                </span>
                {activeStep < STEPS.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => setActiveStep((s) => Math.min(STEPS.length - 1, s + 1))}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
                  >
                    <span>পরবর্তী ধাপ</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleRequestAction('print')}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" />
                    <span>প্রিন্ট করুন</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Live 5-Page Watermarked A4 Preview Column */}
          <div
            className={`lg:col-span-7 overflow-x-auto pb-6 candidate-draft-print-area ${
              mobileTab === 'edit' ? 'hidden lg:block' : ''
            }`}
          >
            <div ref={previewContainerRef} className="candidate-draft-pages-wrapper form-dha-preview bn-handwriting-table space-y-6 min-w-fit">
              {/* PAGE 1: Header + Income ক–ঘ */}
              <DraftPageShell pageNumber={1} totalPages={5} theme="white">
                <div className="space-y-3 text-[11px]">
                  <div className="text-center space-y-0.5">
                    <div className="text-[15px] font-extrabold">ফরম-ঢ</div>
                    <div className="text-[11.5px] font-semibold">[ বিধি ৪৮ (১) দ্রষ্টব্য ]</div>
                  </div>
                  <div className="leading-[1.9] text-[11.2px]">
                    <span className="bn-handwriting text-[15.5px] inline-block min-w-[120px] border border-slate-900 px-2 py-0.5 text-center bg-white/50">
                      {shared.unionName}
                    </span>{' '}
                    ইউনিয়ন পরিষদের চেয়ারম্যান/{' '}
                    <span className="bn-handwriting text-[15.5px] inline-block min-w-[38px] border border-slate-900 px-2 py-0.5 text-center bg-white/50">
                      {reservedWardDisplay}
                    </span>{' '}
                    নম্বর সংরক্ষিত ওয়ার্ডের সদস্য/{' '}
                    <span className="bn-handwriting text-[15.5px] inline-block min-w-[38px] border border-slate-900 px-2 py-0.5 text-center bg-white/50">
                      {generalWardDisplay}
                    </span>{' '}
                    নম্বর সাধারণ আসনের সদস্য পদে নির্বাচনের নিমিত্ত নির্বাচনি ব্যয় নির্বাহের জন্য অর্থ প্রাপ্তির সম্ভাব্য উৎস ও ব্যয়ের সম্ভাব্য খাতসমূহের বিবরণী
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="w-[82px] shrink-0">প্রার্থীর নাম</span>
                      <FieldBox value={shared.candidateName} className="flex-1" />
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="w-[82px] shrink-0 pt-1">প্রার্থীর ঠিকানা</span>
                      <FieldBox value={shared.candidateAddress} className="flex-1" multiline />
                    </div>
                  </div>

                  <div className="text-center font-extrabold text-[13px] pt-1">
                    ১. প্রথম ভাগঃ অর্থ প্রাপ্তির সম্ভাব্য উৎসসমূহ
                  </div>

                  {/* ক */}
                  <div className="space-y-1">
                    <div className="text-center font-bold">ক অংশঃ নিজ আয় হইতে প্রাপ্য সম্ভাব্য অর্থ</div>
                    <table className="w-full border-collapse border border-slate-900 text-[10.5px]">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1 w-[38%]">সম্ভাব্য অর্থের পরিমাণ</th>
                          <th className="border border-slate-900 p-1">আয়ের উৎস</th>
                        </tr>
                        <tr className="text-center"><th className="border border-slate-900">১</th><th className="border border-slate-900">২</th></tr>
                      </thead>
                      <tbody>
                        {Array.from({ length: Math.max(2, data.incomeOwn.length) }).map((_, i) => {
                          const r = data.incomeOwn[i];
                          const manualVal = r?.amount ? parseAmount(r.amount) : 0;
                          const displayAmount = r?.amount
                            ? manualVal > 0
                              ? formatBnMoney(manualVal)
                              : toBnDigits(r.amount)
                            : i === 0 && totals.usingAutoOwnIncome
                              ? formatBnMoney(totals.autoOwnIncome)
                              : '';
                          return (
                            <tr key={r?.id || `own_${i}`}>
                              <td className="border border-slate-900 p-1 text-center align-middle h-[26px]">{displayAmount}</td>
                              <td className="border border-slate-900 p-1 text-center align-middle">{r?.source || ''}</td>
                            </tr>
                          );
                        })}
                        <tr className="font-bold bg-slate-100/60">
                          <td className="border border-slate-900 p-1 text-center align-middle">{totals.incomeOwn ? `মোট: ${formatBnMoney(totals.incomeOwn)} ৳` : ''}</td>
                          <td className="border border-slate-900 p-1 text-center align-middle bn-printed-label">ক অংশ মোট</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* খ */}
                  <div className="space-y-1">
                    <div className="text-center font-bold">খ অংশঃ আত্মীয়-স্বজন হইতে ধার বা কর্জ বাবদ প্রাপ্য সম্ভাব্য অর্থ</div>
                    <table className="w-full border-collapse border border-slate-900 text-[10px]">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1 w-[17%]">সম্ভাব্য অর্থের পরিমাণ</th>
                          <th className="border border-slate-900 p-1 w-[21%]">আত্মীয়-স্বজনের নাম</th>
                          <th className="border border-slate-900 p-1 w-[25%]">আত্মীয়-স্বজনের ঠিকানা</th>
                          <th className="border border-slate-900 p-1 w-[14%]">সম্পর্ক</th>
                          <th className="border border-slate-900 p-1">আত্মীয়-স্বজনের আয়ের উৎস</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Array.from({ length: Math.max(2, data.incomeRelativeLoan.length) }).map((_, i) => {
                          const r = data.incomeRelativeLoan[i];
                          return (
                            <tr key={r?.id || `rl_${i}`}>
                              <td className="border border-slate-900 p-1 text-center align-middle h-[24px]">{r?.amount ? toBnDigits(r.amount) : ''}</td>
                              <td className="border border-slate-900 p-1 text-center align-middle">{r?.name || ''}</td>
                              <td className="border border-slate-900 p-1 text-center align-middle">{r?.address || ''}</td>
                              <td className="border border-slate-900 p-1 text-center align-middle">{r?.relation || ''}</td>
                              <td className="border border-slate-900 p-1 text-center align-middle">{r?.incomeSource || ''}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* গ */}
                  <div className="space-y-1">
                    <div className="text-center font-bold">গ অংশঃ আত্মীয়-স্বজনের নিকট হইতে স্বেচ্ছাপ্রণোদিত প্রদত্ত দান হিসাবে প্রাপ্য সম্ভাব্য অর্থ</div>
                    <table className="w-full border-collapse border border-slate-900 text-[10px]">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1 w-[17%]">সম্ভাব্য অর্থের পরিমাণ</th>
                          <th className="border border-slate-900 p-1 w-[21%]">আত্মীয়-স্বজনের নাম</th>
                          <th className="border border-slate-900 p-1 w-[25%]">আত্মীয়-স্বজনের ঠিকানা</th>
                          <th className="border border-slate-900 p-1 w-[14%]">সম্পর্ক</th>
                          <th className="border border-slate-900 p-1">আত্মীয়-স্বজনের আয়ের উৎস</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Array.from({ length: Math.max(2, data.incomeRelativeGift.length) }).map((_, i) => {
                          const r = data.incomeRelativeGift[i];
                          return (
                            <tr key={r?.id || `rg_${i}`}>
                              <td className="border border-slate-900 p-1 text-center align-middle h-[24px]">{r?.amount ? toBnDigits(r.amount) : ''}</td>
                              <td className="border border-slate-900 p-1 text-center align-middle">{r?.name || ''}</td>
                              <td className="border border-slate-900 p-1 text-center align-middle">{r?.address || ''}</td>
                              <td className="border border-slate-900 p-1 text-center align-middle">{r?.relation || ''}</td>
                              <td className="border border-slate-900 p-1 text-center align-middle">{r?.incomeSource || ''}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* ঘ */}
                  <div className="space-y-1">
                    <div className="text-center font-bold">ঘ অংশঃ আত্মীয়-স্বজন ব্যতীত অন্য কোন ব্যক্তির নিকট হইতে ধার বা কর্জ বাবদ প্রাপ্য সম্ভাব্য অর্থ</div>
                    <table className="w-full border-collapse border border-slate-900 text-[10px]">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1 w-[24%]">সম্ভাব্য অর্থের পরিমাণ</th>
                          <th className="border border-slate-900 p-1 w-[32%]">ব্যক্তির নাম</th>
                          <th className="border border-slate-900 p-1">ব্যক্তির ঠিকানা</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Array.from({ length: Math.max(2, data.incomeOtherLoan.length) }).map((_, i) => {
                          const r = data.incomeOtherLoan[i];
                          return (
                            <tr key={r?.id || `ol_${i}`}>
                              <td className="border border-slate-900 p-1 text-center align-middle h-[24px]">{r?.amount ? toBnDigits(r.amount) : ''}</td>
                              <td className="border border-slate-900 p-1 text-center align-middle">{r?.name || ''}</td>
                              <td className="border border-slate-900 p-1 text-center align-middle">{r?.address || ''}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </DraftPageShell>

              {/* PAGE 2: Income ঙ–চ + Expense ক–গ */}
              <DraftPageShell pageNumber={2} totalPages={5} theme="white">
                <div className="space-y-3 text-[11px]">
                  <div className="space-y-1">
                    <div className="text-center font-bold">ঙ অংশঃ আত্মীয়-স্বজন ব্যতীত অন্যান্য ব্যক্তির নিকট হইতে স্বেচ্ছাপ্রণোদিত দান হিসাবে প্রাপ্য সম্ভাব্য অর্থ</div>
                    <table className="w-full border-collapse border border-slate-900 text-[10.5px]">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1 w-[24%]">সম্ভাব্য অর্থের পরিমাণ</th>
                          <th className="border border-slate-900 p-1 w-[32%]">ব্যক্তির নাম</th>
                          <th className="border border-slate-900 p-1">ব্যক্তির ঠিকানা</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Array.from({ length: Math.max(2, data.incomeOtherGift.length) }).map((_, i) => {
                          const r = data.incomeOtherGift[i];
                          return (
                            <tr key={r?.id || `og_${i}`}>
                              <td className="border border-slate-900 p-1 text-center align-middle h-[24px]">{r?.amount ? toBnDigits(r.amount) : ''}</td>
                              <td className="border border-slate-900 p-1 text-center align-middle">{r?.name || ''}</td>
                              <td className="border border-slate-900 p-1 text-center align-middle">{r?.address || ''}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="space-y-1">
                    <div className="text-center font-bold">চ অংশঃ ক, খ, গ, ঘ এবং ঙ অংশে উল্লিখিত উৎস ব্যতীত অন্য কোন উৎস হইতে প্রাপ্য সম্ভাব্য অর্থ</div>
                    <table className="w-full border-collapse border border-slate-900 text-[10.5px]">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1 w-[22%]">সম্ভাব্য অর্থের পরিমাণ</th>
                          <th className="border border-slate-900 p-1 w-[46%]">ব্যক্তি/প্রতিষ্ঠানের নাম ও ঠিকানা</th>
                          <th className="border border-slate-900 p-1">আয়ের উৎস</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Array.from({ length: Math.max(2, data.incomeOtherSource.length) }).map((_, i) => {
                          const r = data.incomeOtherSource[i];
                          return (
                            <tr key={r?.id || `os_${i}`}>
                              <td className="border border-slate-900 p-1 text-center align-middle h-[24px]">{r?.amount ? toBnDigits(r.amount) : ''}</td>
                              <td className="border border-slate-900 p-1 text-center align-middle">{r?.nameAndAddress || ''}</td>
                              <td className="border border-slate-900 p-1 text-center align-middle">{r?.source || ''}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    <div className="text-right font-extrabold text-[11px] pt-1">
                      মোট সম্ভাব্য আয় (ক–চ): {formatBnMoney(totals.totalIncome)} টাকা
                    </div>
                  </div>

                  <div className="text-center font-extrabold text-[13px] pt-2">২. দ্বিতীয় ভাগঃ সম্ভাব্য ব্যয়ের খাতসমূহ</div>

                  {/* ক */}
                  <div className="space-y-1">
                    <div className="text-center font-bold">ক. নির্বাচনি ক্যাম্প/অফিস খরচ</div>
                    <table className="w-full border-collapse border border-slate-900 text-[10.5px]">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1 w-[22%]">নির্বাচনি ক্যাম্প/অফিসের সম্ভাব্য সংখ্যা</th>
                          <th className="border border-slate-900 p-1 w-[26%]">ক্যাম্প/অফিস স্থাপনে সম্ভাব্য মোট খরচ</th>
                          <th className="border border-slate-900 p-1 w-[28%]">ক্যাম্প/অফিসে কর্মীদের জন্য সম্ভাব্য মোট খরচ</th>
                          <th className="border border-slate-900 p-1">সম্ভাব্য সর্বমোট খরচ</th>
                        </tr>
                        <tr className="text-center"><th className="border border-slate-900">১</th><th className="border border-slate-900">২</th><th className="border border-slate-900">৩</th><th className="border border-slate-900">৪=(২+৩)</th></tr>
                      </thead>
                      <tbody>
                        <tr className="text-center h-[36px]">
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expCamp.count)}</td>
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expCamp.setupCost)}</td>
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expCamp.workerCost)}</td>
                          <td className="border border-slate-900 p-1 font-bold">{formatBnMoney(totals.expCamp, true)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* খ */}
                  <div className="space-y-1">
                    <div className="text-center font-bold">খ. প্রার্থীর যাতায়াত খরচ</div>
                    <table className="w-full border-collapse border border-slate-900 text-[10.5px]">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1 w-[38%]">নিজের বা নির্বাচনি এজেন্টের সম্ভাব্য মোট খরচ</th>
                          <th className="border border-slate-900 p-1 w-[32%]">কর্মীদের সম্ভাব্য মোট খরচ</th>
                          <th className="border border-slate-900 p-1">সম্ভাব্য সর্বমোট খরচ</th>
                        </tr>
                        <tr className="text-center"><th className="border border-slate-900">১</th><th className="border border-slate-900">২</th><th className="border border-slate-900">৩=(১+২)</th></tr>
                      </thead>
                      <tbody>
                        <tr className="text-center h-[36px]">
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expTransport.selfOrAgentCost)}</td>
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expTransport.workerCost)}</td>
                          <td className="border border-slate-900 p-1 font-bold">{formatBnMoney(totals.expTransport, true)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* গ */}
                  <div className="space-y-1">
                    <div className="text-center font-bold">গ. ঘরোয়া বৈঠক/সভা খরচ</div>
                    <table className="w-full border-collapse border border-slate-900 text-[10.5px]">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1 w-[20%]">ভেন্যুর সম্ভাব্য ভাড়া</th>
                          <th className="border border-slate-900 p-1 w-[32%]">সভা আয়োজনের জন্য জনবল/শ্রমিকের সম্ভাব্য মোট পারিশ্রমিক</th>
                          <th className="border border-slate-900 p-1 w-[24%]">আসবাবপত্রের সম্ভাব্য মোট ভাড়া</th>
                          <th className="border border-slate-900 p-1">সম্ভাব্য সর্বমোট খরচ</th>
                        </tr>
                        <tr className="text-center"><th className="border border-slate-900">১</th><th className="border border-slate-900">২</th><th className="border border-slate-900">৩</th><th className="border border-slate-900">৪=(১+২+৩)</th></tr>
                      </thead>
                      <tbody>
                        <tr className="text-center h-[36px]">
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expMeeting.venueRent)}</td>
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expMeeting.laborWage)}</td>
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expMeeting.furnitureRent)}</td>
                          <td className="border border-slate-900 p-1 font-bold">{formatBnMoney(totals.expMeeting, true)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </DraftPageShell>

              {/* PAGE 3: Expense ঘ–জ */}
              <DraftPageShell pageNumber={3} totalPages={5} theme="white">
                <div className="space-y-3.5 text-[11px] pt-2">
                  {/* ঘ */}
                  <div className="space-y-1">
                    <div className="text-center font-bold">ঘ. লিফলেট খরচ</div>
                    <table className="w-full border-collapse border border-slate-900 text-[10.5px]">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1 w-[38%]">মুদ্রণকারী প্রেসের নাম</th>
                          <th className="border border-slate-900 p-1 w-[32%]">লিফলেটের সম্ভাব্য সংখ্যা</th>
                          <th className="border border-slate-900 p-1">সম্ভাব্য সর্বমোট খরচ*</th>
                        </tr>
                        <tr className="text-center"><th className="border border-slate-900">১</th><th className="border border-slate-900">২</th><th className="border border-slate-900">৩=(১+২)*</th></tr>
                      </thead>
                      <tbody>
                        <tr className="text-center h-[42px]">
                          <td className="border border-slate-900 p-1">{data.expLeaflet.pressName}</td>
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expLeaflet.count)}</td>
                          <td className="border border-slate-900 p-1 font-bold">{formatBnMoney(totals.expLeaflet, true)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* ঙ */}
                  <div className="space-y-1">
                    <div className="text-center font-bold">ঙ. হ্যান্ডবিল খরচ</div>
                    <table className="w-full border-collapse border border-slate-900 text-[10.5px]">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1 w-[38%]">মুদ্রণকারী প্রেসের নাম</th>
                          <th className="border border-slate-900 p-1 w-[32%]">হ্যান্ডবিলের সম্ভাব্য সংখ্যা</th>
                          <th className="border border-slate-900 p-1">সম্ভাব্য সর্বমোট খরচ*</th>
                        </tr>
                        <tr className="text-center"><th className="border border-slate-900">১</th><th className="border border-slate-900">২</th><th className="border border-slate-900">৩=(১+২)*</th></tr>
                      </thead>
                      <tbody>
                        <tr className="text-center h-[42px]">
                          <td className="border border-slate-900 p-1">{data.expHandbill.pressName}</td>
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expHandbill.count)}</td>
                          <td className="border border-slate-900 p-1 font-bold">{formatBnMoney(totals.expHandbill, true)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* চ */}
                  <div className="space-y-1">
                    <div className="text-center font-bold">চ. ব্যানার খরচ</div>
                    <table className="w-full border-collapse border border-slate-900 text-[10.5px]">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1 w-[20%]">ব্যানারের সম্ভাব্য সংখ্যা</th>
                          <th className="border border-slate-900 p-1 w-[28%]">ব্যানার তৈরি বাবদ সম্ভাব্য খরচ</th>
                          <th className="border border-slate-900 p-1 w-[28%]">ব্যানার টাঙ্গানো বাবদ সম্ভাব্য খরচ</th>
                          <th className="border border-slate-900 p-1">সম্ভাব্য সর্বমোট খরচ</th>
                        </tr>
                        <tr className="text-center"><th className="border border-slate-900">১</th><th className="border border-slate-900">২</th><th className="border border-slate-900">৩</th><th className="border border-slate-900">৪=(২+৩)</th></tr>
                      </thead>
                      <tbody>
                        <tr className="text-center h-[42px]">
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expBanner.count)}</td>
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expBanner.makingCost)}</td>
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expBanner.hangingCost)}</td>
                          <td className="border border-slate-900 p-1 font-bold">{formatBnMoney(totals.expBanner, true)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* ছ */}
                  <div className="space-y-1">
                    <div className="text-center font-bold">ছ. ডিজিটাল ব্যানার খরচ (প্রযোজ্য ক্ষেত্রে)</div>
                    <table className="w-full border-collapse border border-slate-900 text-[10.5px]">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1 w-[20%]">ডিজিটাল ব্যানারের সম্ভাব্য সংখ্যা</th>
                          <th className="border border-slate-900 p-1 w-[28%]">ডিজিটাল ব্যানার তৈরি বাবদ সম্ভাব্য খরচ</th>
                          <th className="border border-slate-900 p-1 w-[28%]">ডিজিটাল ব্যানার টাঙ্গানো বাবদ সম্ভাব্য খরচ</th>
                          <th className="border border-slate-900 p-1">সম্ভাব্য সর্বমোট খরচ</th>
                        </tr>
                        <tr className="text-center"><th className="border border-slate-900">১</th><th className="border border-slate-900">২</th><th className="border border-slate-900">৩</th><th className="border border-slate-900">৪=(২+৩)</th></tr>
                      </thead>
                      <tbody>
                        <tr className="text-center h-[42px]">
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expDigitalBanner.count)}</td>
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expDigitalBanner.makingCost)}</td>
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expDigitalBanner.hangingCost)}</td>
                          <td className="border border-slate-900 p-1 font-bold">{formatBnMoney(totals.expDigitalBanner, true)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* জ */}
                  <div className="space-y-1">
                    <div className="text-center font-bold">জ. পথসভা খরচ</div>
                    <table className="w-full border-collapse border border-slate-900 text-[10.5px]">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1 w-[26%]">পথ সভার সম্ভাব্য সংখ্যা</th>
                          <th className="border border-slate-900 p-1 w-[46%]">মাইক/হ্যান্ড মাইক বাবদ সম্ভাব্য খরচ</th>
                          <th className="border border-slate-900 p-1">সম্ভাব্য সর্বমোট খরচ</th>
                        </tr>
                        <tr className="text-center"><th className="border border-slate-900">১</th><th className="border border-slate-900">২</th><th className="border border-slate-900">৩</th></tr>
                      </thead>
                      <tbody>
                        <tr className="text-center h-[42px]">
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expStreetMeeting.count)}</td>
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expStreetMeeting.micCost)}</td>
                          <td className="border border-slate-900 p-1 font-bold">{formatBnMoney(totals.expStreetMeeting, true)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <p className="text-[9.5px] text-slate-700 pt-1">
                    *সহায়ক নোট: মূল ফরম-ঢ এর ঘ ও ঙ অংশে ৩=(১+২) মুদ্রিত থাকলেও কলাম ১-এ প্রেসের নাম ও কলাম ২-এ সংখ্যা থাকে; তাই এখানে কেবল প্রকৃত টাকার অঙ্ক হিসাব করা হয়েছে।
                  </p>
                </div>
              </DraftPageShell>

              {/* PAGE 4: Expense ঝ–ড */}
              <DraftPageShell pageNumber={4} totalPages={5} theme="white">
                <div className="space-y-3.5 text-[11px] pt-2">
                  {/* ঝ */}
                  <div className="space-y-1">
                    <div className="text-center font-bold">ঝ. মাইকিং খরচ</div>
                    <table className="w-full border-collapse border border-slate-900 text-[10.5px]">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1 w-[24%]">ব্যবহৃতব্য যানবাহনের সম্ভাব্য ভাড়া</th>
                          <th className="border border-slate-900 p-1 w-[28%]">মাইকিং-এর কাজে নিয়োজিত ব্যক্তির সম্ভাব্য পারিশ্রমিক</th>
                          <th className="border border-slate-900 p-1 w-[26%]">মাইকিং-এর ভাড়া বাবদ সম্ভাব্য খরচ</th>
                          <th className="border border-slate-900 p-1">সম্ভাব্য সর্বমোট খরচ</th>
                        </tr>
                        <tr className="text-center"><th className="border border-slate-900">১</th><th className="border border-slate-900">২</th><th className="border border-slate-900">৩</th><th className="border border-slate-900">৪=(১+২+৩)</th></tr>
                      </thead>
                      <tbody>
                        <tr className="text-center h-[42px]">
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expMiking.vehicleRent)}</td>
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expMiking.operatorWage)}</td>
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expMiking.micRent)}</td>
                          <td className="border border-slate-900 p-1 font-bold">{formatBnMoney(totals.expMiking, true)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* ঞ */}
                  <div className="space-y-1">
                    <div className="text-center font-bold">ঞ. পোর্ট্রেট খরচ</div>
                    <table className="w-full border-collapse border border-slate-900 text-[10.5px]">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1 w-[22%]">পোর্ট্রেট এর সম্ভাব্য সংখ্যা</th>
                          <th className="border border-slate-900 p-1 w-[32%]">পোর্ট্রেট মুদ্রণকারী প্রতিষ্ঠানের নাম</th>
                          <th className="border border-slate-900 p-1 w-[24%]">পোর্ট্রেট তৈরি বাবদ সম্ভাব্য খরচ</th>
                          <th className="border border-slate-900 p-1">সম্ভাব্য সর্বমোট খরচ*</th>
                        </tr>
                        <tr className="text-center"><th className="border border-slate-900">১</th><th className="border border-slate-900">২</th><th className="border border-slate-900">৩</th><th className="border border-slate-900">৪=(২+৩)*</th></tr>
                      </thead>
                      <tbody>
                        <tr className="text-center h-[42px]">
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expPortrait.count)}</td>
                          <td className="border border-slate-900 p-1">{data.expPortrait.pressName}</td>
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expPortrait.makingCost)}</td>
                          <td className="border border-slate-900 p-1 font-bold">{formatBnMoney(totals.expPortrait, true)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* ট */}
                  <div className="space-y-1">
                    <div className="text-center font-bold">ট. প্রতিদ্বন্দ্বী প্রার্থীর নির্বাচনি প্রতীক খরচ</div>
                    <table className="w-full border-collapse border border-slate-900 text-[10.5px]">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1 w-[28%]">প্রতীকের সম্ভাব্য সংখ্যা</th>
                          <th className="border border-slate-900 p-1 w-[44%]">ছবি বা প্রতীক তৈরি বাবদ সম্ভাব্য খরচ</th>
                          <th className="border border-slate-900 p-1">সম্ভাব্য সর্বমোট খরচ</th>
                        </tr>
                        <tr className="text-center"><th className="border border-slate-900">১</th><th className="border border-slate-900">২</th><th className="border border-slate-900">৩</th></tr>
                      </thead>
                      <tbody>
                        <tr className="text-center h-[42px]">
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expSymbol.count)}</td>
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expSymbol.makingCost)}</td>
                          <td className="border border-slate-900 p-1 font-bold">{formatBnMoney(totals.expSymbol, true)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* ঠ */}
                  <div className="space-y-1">
                    <div className="text-center font-bold">ঠ. প্রতিদ্বন্দ্বী প্রার্থীর অফিস আপ্যায়ন খরচ (প্রযোজ্য ক্ষেত্রে)</div>
                    <table className="w-full border-collapse border border-slate-900 text-[10.5px]">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1 w-[28%]">অফিসের সম্ভাব্য সংখ্যা</th>
                          <th className="border border-slate-900 p-1 w-[44%]">দৈনিক আপ্যায়ন বাবদ সম্ভাব্য খরচ</th>
                          <th className="border border-slate-900 p-1">সম্ভাব্য সর্বমোট খরচ</th>
                        </tr>
                        <tr className="text-center"><th className="border border-slate-900">১</th><th className="border border-slate-900">২</th><th className="border border-slate-900">৩</th></tr>
                      </thead>
                      <tbody>
                        <tr className="text-center h-[42px]">
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expOfficeHospitality.officeCount)}</td>
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expOfficeHospitality.dailyCost)}</td>
                          <td className="border border-slate-900 p-1 font-bold">{formatBnMoney(totals.expOfficeHospitality, true)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* ড */}
                  <div className="space-y-1">
                    <div className="text-center font-bold">ড. প্রতিদ্বন্দ্বী প্রার্থীর কর্মী বাবদ খরচ</div>
                    <table className="w-full border-collapse border border-slate-900 text-[10.5px]">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1 w-[28%]">কর্মীর সম্ভাব্য সংখ্যা</th>
                          <th className="border border-slate-900 p-1 w-[44%]">জনপ্রতি দৈনিক আপ্যায়ন বাবদ সম্ভাব্য খরচ</th>
                          <th className="border border-slate-900 p-1">সম্ভাব্য সর্বমোট খরচ</th>
                        </tr>
                        <tr className="text-center"><th className="border border-slate-900">১</th><th className="border border-slate-900">২</th><th className="border border-slate-900">৩</th></tr>
                      </thead>
                      <tbody>
                        <tr className="text-center h-[42px]">
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expWorkerHospitality.workerCount)}</td>
                          <td className="border border-slate-900 p-1">{toBnDigits(data.expWorkerHospitality.dailyPerPersonCost)}</td>
                          <td className="border border-slate-900 p-1 font-bold">{formatBnMoney(totals.expWorkerHospitality, true)}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <p className="text-[9.5px] text-slate-700 pt-1">
                    *সহায়ক নোট: মূল ফরম-ঢ এর ঞ অংশে ৪=(২+৩) মুদ্রিত থাকলেও কলাম ২-এ প্রতিষ্ঠানের নাম থাকে; তাই এখানে কেবল কলাম ৩-এর টাকার অঙ্ক হিসাব করা হয়েছে।
                  </p>
                </div>
              </DraftPageShell>

              {/* PAGE 5: (ঢ), ণ, Totals, Date & BLANK Signature */}
              <DraftPageShell pageNumber={5} totalPages={5} theme="white">
                <div className="space-y-5 text-[11px] pt-3">
                  {/* (ঢ) */}
                  <div className="space-y-1.5">
                    <div className="text-center font-bold text-[12px]">
                      (ঢ) সামাজিক যোগাযোগ মাধ্যমে নির্বাচনি প্রচারণা বাবদ খরচঃ
                    </div>
                    <table className="w-full border-collapse border border-slate-900 text-[10.5px]">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1.5 w-[38%]">সামাজিক যোগাযোগ মাধ্যমে ব্যয়ের খাতসমূহ</th>
                          <th className="border border-slate-900 p-1.5 w-[34%]">খাত ভিত্তিক খরচের সম্ভাব্য পরিমাণ</th>
                          <th className="border border-slate-900 p-1.5">সম্ভাব্য মোট খরচ<br />৩ = (২নং কলামের সমষ্টি)</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Array.from({ length: Math.max(2, data.expSocialMedia.length) }).map((_, i) => {
                          const r = data.expSocialMedia[i];
                          return (
                            <tr key={r?.id || `sm_${i}`}>
                              <td className="border border-slate-900 p-1.5 h-[28px]">{r?.label || ''}</td>
                              <td className="border border-slate-900 p-1.5 text-center align-middle">{r?.amount ? toBnDigits(r.amount) : ''}</td>
                              {i === 0 && (
                                <td
                                  rowSpan={Math.max(2, data.expSocialMedia.length)}
                                  className="border border-slate-900 p-1.5 text-center font-bold align-middle"
                                >
                                  {formatBnMoney(totals.expSocialMedia, true)}
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* ণ */}
                  <div className="space-y-1.5">
                    <div className="text-center font-bold text-[12px]">ণ. বিবিধ খরচ</div>
                    <table className="w-full border-collapse border border-slate-900 text-[10.5px]">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1.5 w-[38%]">খাতের নাম</th>
                          <th className="border border-slate-900 p-1.5 w-[34%]">খরচের সম্ভাব্য পরিমাণ</th>
                          <th className="border border-slate-900 p-1.5">সম্ভাব্য সর্বমোট খরচ</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Array.from({ length: Math.max(2, data.expMisc.length) }).map((_, i) => {
                          const r = data.expMisc[i];
                          return (
                            <tr key={r?.id || `misc_${i}`}>
                              <td className="border border-slate-900 p-1.5 h-[28px] text-center align-middle">{r?.label || ''}</td>
                              <td className="border border-slate-900 p-1.5 text-center align-middle">{r?.amount ? toBnDigits(r.amount) : ''}</td>
                              {i === 0 && (
                                <td
                                  rowSpan={Math.max(2, data.expMisc.length)}
                                  className="border border-slate-900 p-1.5 text-center font-bold align-middle"
                                >
                                  {formatBnMoney(totals.expMisc, true)}
                                </td>
                              )}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  <div className="flex items-end justify-between gap-4 pt-10 flex-wrap">
                    <DateBoxes isoDate={data.submissionDate} label="তারিখঃ" />
                    <BlankSignatureBox label="প্রার্থীর নাম ও স্বাক্ষর" />
                  </div>
                </div>
              </DraftPageShell>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
