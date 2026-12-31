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
  DigitBoxes,
  DraftFormNoteBanner,
  DraftPageShell,
  FieldBox,
} from './DraftPageShell';
import {
  calculateExactAge,
  clearCandidateDraftStorage,
  exportCandidateDraftToPdf,
  onlyDigits,
  printCandidateDraftPages,
  toBnDigits,
  validateKa2Draft,
} from './helpers';
import {
  CandidateSharedData,
  createEmptyKa2Data,
  createEmptySharedData,
  Ka2ChildRow,
  Ka2FormData,
  makeRowId,
} from './types';

export interface NominationFormKa2Props {
  onBackToHub: () => void;
  onShowToast?: (msg: string, icon?: string) => void;
  onSwitchToFormDha?: () => void;
}

const STEPS = [
  { id: 0, short: 'ক', title: 'এলাকা তথ্য' },
  { id: 1, short: 'খ', title: 'প্রস্তাবকারী' },
  { id: 2, short: 'গ', title: 'সমর্থনকারী' },
  { id: 3, short: 'ঘ', title: 'প্রার্থীর ঘোষণা' },
  { id: 4, short: 'ঙ', title: 'ব্যক্তিগত তথ্য' },
  { id: 5, short: 'চ', title: 'সন্তানাদির তথ্য' },
] as const;

const INPUT_CLASS =
  'w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-200 transition';
const LABEL_CLASS = 'block text-xs font-bold text-slate-700 mb-1';

export const NominationFormKa2: React.FC<NominationFormKa2Props> = ({
  onBackToHub,
  onShowToast,
  onSwitchToFormDha,
}) => {
  const [shared, setShared] = useState<CandidateSharedData>(() => createEmptySharedData());
  const [data, setData] = useState<Ka2FormData>(() => createEmptyKa2Data());
  const [activeStep, setActiveStep] = useState(0);
  const [mobileTab, setMobileTab] = useState<'edit' | 'preview'>('edit');
  const [isExporting, setIsExporting] = useState(false);
  const [showValidationPanel, setShowValidationPanel] = useState(false);
  const [pendingAction, setPendingAction] = useState<'print' | 'pdf' | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const previewContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    clearCandidateDraftStorage();
  }, []);

  const age = useMemo(
    () => calculateExactAge(data.dob, data.filingDate),
    [data.dob, data.filingDate]
  );

  const validationIssues = useMemo(() => validateKa2Draft(data, shared), [data, shared]);

  const updateShared = <K extends keyof CandidateSharedData>(key: K, value: CandidateSharedData[K]) => {
    setShared((prev) => ({ ...prev, [key]: value }));
  };

  const updateField = <K extends keyof Ka2FormData>(key: K, value: Ka2FormData[K]) => {
    setData((prev) => ({ ...prev, [key]: value }));
  };

  const updateProposer = <K extends keyof Ka2FormData['proposer']>(
    key: K,
    value: Ka2FormData['proposer'][K]
  ) => {
    setData((prev) => ({ ...prev, proposer: { ...prev.proposer, [key]: value } }));
  };

  const updateSupporter = <K extends keyof Ka2FormData['supporter']>(
    key: K,
    value: Ka2FormData['supporter'][K]
  ) => {
    setData((prev) => ({ ...prev, supporter: { ...prev.supporter, [key]: value } }));
  };

  const addChildRow = () => {
    setData((prev) => ({
      ...prev,
      children: [
        ...prev.children,
        { id: makeRowId(), name: '', dob: '', education: '', occupationAndAddress: '', maritalStatus: '' },
      ],
    }));
  };

  const updateChildRow = (id: string, key: keyof Ka2ChildRow, value: string) => {
    setData((prev) => ({
      ...prev,
      children: prev.children.map((row) => (row.id === id ? { ...row, [key]: value } : row)),
    }));
  };

  const removeChildRow = (id: string) => {
    setData((prev) => ({
      ...prev,
      children:
        prev.children.length > 1
          ? prev.children.filter((row) => row.id !== id)
          : [{ id: makeRowId(), name: '', dob: '', education: '', occupationAndAddress: '', maritalStatus: '' }],
    }));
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
        'Mononoyon-Form-Ka-2-Khosra-Draft.pdf'
      );
      if (ok) {
        onShowToast?.('ফরম-ক-২ সহায়ক খসড়া PDF ডাউনলোড হয়েছে (ওয়াটারমার্ক সহ)।', '📄');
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
    if (validationIssues.length > 0) {
      setPendingAction(action);
      setShowValidationPanel(true);
      return;
    }
    void runAction(action);
  };

  const handleClearAll = (clearSharedToo: boolean) => {
    const emptyKa2 = createEmptyKa2Data();
    emptyKa2.theme = data.theme;
    setData(emptyKa2);
    if (clearSharedToo) {
      setShared(createEmptySharedData());
    }
    setConfirmClear(false);
    setActiveStep(0);
    onShowToast?.('খসড়ার তথ্য মুছে ফেলা হয়েছে।', '🗑️');
  };

  const formatChildDob = (raw: string) => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw || '');
    if (m) return `${toBnDigits(m[3])}/${toBnDigits(m[2])}/${toBnDigits(m[1])}`;
    return raw ? toBnDigits(raw) : '';
  };

  const ageYearsStr = age ? String(age.years).padStart(2, '0') : '';
  const ageMonthsStr = age ? String(age.months).padStart(2, '0') : '';
  const ageDaysStr = age ? String(age.days).padStart(2, '0') : '';

  const theme = data.theme;
  const wardPadded = shared.wardNumber ? onlyDigits(shared.wardNumber).padStart(2, '0').slice(-2) : '';
  const proposerWardPadded = data.proposer.voterWardNo
    ? onlyDigits(data.proposer.voterWardNo).padStart(2, '0').slice(-2)
    : '';
  const supporterWardPadded = data.supporter.voterWardNo
    ? onlyDigits(data.supporter.voterWardNo).padStart(2, '0').slice(-2)
    : '';
  const candidateVoterWardPadded = data.candidateVoterWardNo
    ? onlyDigits(data.candidateVoterWardNo).padStart(2, '0').slice(-2)
    : '';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans">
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
            <div className="hidden sm:block">
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-extrabold text-slate-900">
                  মনোনয়ন ফরম-ক-২ সহায়ক (সাধারণ আসনের সদস্য)
                </h2>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-300">
                  খসড়া — দাখিলের জন্য নয়
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Theme Toggle: Green / White (watermark ALWAYS stays ON) */}
            <div
              className="inline-flex rounded-xl border border-slate-300 bg-slate-100 p-0.5 text-xs font-bold"
              role="group"
              aria-label="ফরম থিম নির্বাচন"
            >
              <button
                type="button"
                onClick={() => updateField('theme', 'green')}
                className={`px-2.5 py-1.5 rounded-lg transition cursor-pointer ${
                  theme === 'green'
                    ? 'bg-emerald-700 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                সবুজ থিম
              </button>
              <button
                type="button"
                onClick={() => updateField('theme', 'white')}
                className={`px-2.5 py-1.5 rounded-lg transition cursor-pointer ${
                  theme === 'white'
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-700 hover:bg-white'
                }`}
              >
                সাদা-কালো থিম
              </button>
            </div>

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
          <DraftFormNoteBanner text="এটি মূল ফরম নয় — প্রার্থীদের লেখার সহায়ক খসড়া। মূল ফরম নির্বাচন অফিস থেকে সংগ্রহ করে হাতে পূরণ করে জমা দিতে হবে। (এই সহায়ক খসড়াটি কেবল প্রথম খন্ডের প্রস্তাবকারী/সমর্থনকারী/প্রার্থীর ঘোষণা ও দ্বিতীয় খন্ডের ব্যক্তিগত তথ্যের জন্য—তৃতীয়, চতুর্থ ও পঞ্চম খন্ড রিটার্নিং অফিসারের অংশ হওয়ায় অন্তর্ভুক্ত নয়।)" />

          <div className="flex flex-wrap items-center justify-between gap-2 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2 text-xs text-emerald-900 font-semibold">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>আপনার তথ্য শুধু আপনার ব্রাউজারেই থাকে, কোথাও পাঠানো হয় না। পেজ রিফ্রেশ করলে সব ঘর আবার ফাঁকা হয়ে যাবে।</span>
            </span>
            {onSwitchToFormDha && (
              <button
                type="button"
                onClick={onSwitchToFormDha}
                className="text-emerald-800 underline hover:text-emerald-950 font-bold cursor-pointer"
              >
                নির্বাচনি ব্যয় বিবরণী ফরম-ঢ খুলুন →
              </button>
            )}
          </div>

          {/* Inline Gentle Validation Panel (warns, never blocks) */}
          {showValidationPanel && (
            <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-4 space-y-3">
              <div className="flex items-start gap-2">
                <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
                <div className="space-y-1.5 flex-1">
                  <h3 className="text-sm font-extrabold text-amber-950">
                    প্রিন্ট/PDF করার আগে কয়েকটি তথ্য দেখে নিন (বাধ্যতামূলক নয়)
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

          {/* Inline Clear Confirmation (no window.confirm) */}
          {confirmClear && (
            <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs sm:text-sm font-bold text-rose-900 m-0">
                আপনি কি ফরম-ক-২ এর সব পূরণকৃত তথ্য মুছে ফেলতে চান?
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => handleClearAll(false)}
                  className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                >
                  শুধু ফরম-ক-২ মুছুন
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
              <span>A4 প্রিভিউ (৬ পৃষ্ঠা)</span>
            </button>
          </div>
        </div>

        {/* Two-column Desktop Layout: Wizard + Live Watermarked A4 Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Wizard Column */}
          <div className={`print:hidden lg:col-span-5 space-y-4 ${mobileTab === 'preview' ? 'hidden lg:block' : ''}`}>
            {/* Step Pills */}
            <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-xs">
              <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-3 gap-1.5">
                {STEPS.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveStep(s.id)}
                    className={`px-2 py-2 rounded-xl text-[11px] sm:text-xs font-bold transition text-left cursor-pointer border ${
                      activeStep === s.id
                        ? 'bg-emerald-700 text-white border-emerald-700 shadow-xs'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-emerald-50'
                    }`}
                  >
                    <span className="font-extrabold">({s.short})</span> {s.title}
                  </button>
                ))}
              </div>
            </div>

            {/* Active Step Form Card */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
              {activeStep === 0 && (
                <div className="space-y-3.5">
                  <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-2">
                    (ক) এলাকা ও সাধারণ তথ্য
                  </h3>
                  <p className="text-xs text-slate-500">
                    এখানে দেওয়া ইউনিয়ন, ওয়ার্ড, উপজেলা, প্রার্থীর নাম ও ঠিকানা ফরম-ঢ তেও স্বয়ংক্রিয়ভাবে ব্যবহৃত হবে।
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
                      <label className={LABEL_CLASS}>সাধারণ আসনের ওয়ার্ড নম্বর</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={shared.wardNumber}
                        onChange={(e) => updateShared('wardNumber', e.target.value)}
                        placeholder="যেমন: ০১ বা ১"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>উপজেলার নাম</label>
                      <input
                        type="text"
                        value={shared.upazilaName}
                        onChange={(e) => updateShared('upazilaName', e.target.value)}
                        placeholder="উপজেলার নাম লিখুন"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>ক্রমিক নম্বর (ঐচ্ছিক)</label>
                      <input
                        type="text"
                        value={data.formSerialNo}
                        onChange={(e) => updateField('formSerialNo', e.target.value)}
                        placeholder="মূল ফরমের ক্রমিক নম্বর"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>প্রার্থীর পূর্ণ নাম</label>
                    <input
                      type="text"
                      value={shared.candidateName}
                      onChange={(e) => updateShared('candidateName', e.target.value)}
                      placeholder="জাতীয় পরিচয়পত্র অনুযায়ী প্রার্থীর নাম"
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
                <div className="space-y-3.5">
                  <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-2">
                    (খ) প্রস্তাবকারীর তথ্য (প্রথম খন্ড — প্রথম অংশ)
                  </h3>
                  <div>
                    <label className={LABEL_CLASS}>প্রস্তাবকারীর নাম</label>
                    <input
                      type="text"
                      value={data.proposer.name}
                      onChange={(e) => updateProposer('name', e.target.value)}
                      placeholder="প্রস্তাবকারীর পূর্ণ নাম"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={LABEL_CLASS}>জাতীয় পরিচয়পত্র (NID) নম্বর</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={data.proposer.nid}
                        onChange={(e) => updateProposer('nid', e.target.value)}
                        placeholder="১০, ১৩ বা ১৭ ডিজিট"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>প্রস্তাবকারীর ভোটার নম্বর</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={data.proposer.voterNo}
                        onChange={(e) => updateProposer('voterNo', e.target.value)}
                        placeholder="ভোটার নম্বর"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>ভোটার তালিকায় ক্রমিক নম্বর</label>
                      <input
                        type="text"
                        value={data.proposer.serialNo}
                        onChange={(e) => updateProposer('serialNo', e.target.value)}
                        placeholder="ভোটার তালিকার ক্রমিক নং"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>প্রস্তাবকারীর ভোটার এলাকার নাম</label>
                      <input
                        type="text"
                        value={data.proposer.voterAreaName}
                        onChange={(e) => updateProposer('voterAreaName', e.target.value)}
                        placeholder="ভোটার এলাকার নাম"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>প্রস্তাবকারীর ওয়ার্ড নম্বর</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={data.proposer.voterWardNo}
                        onChange={(e) => updateProposer('voterWardNo', e.target.value)}
                        placeholder="ওয়ার্ড নম্বর"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>তারিখ</label>
                      <input
                        type="date"
                        value={data.proposer.date}
                        onChange={(e) => updateProposer('date', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeStep === 2 && (
                <div className="space-y-3.5">
                  <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-2">
                    (গ) সমর্থনকারীর তথ্য (প্রথম খন্ড — দ্বিতীয় অংশ)
                  </h3>
                  <div>
                    <label className={LABEL_CLASS}>সমর্থনকারীর নাম</label>
                    <input
                      type="text"
                      value={data.supporter.name}
                      onChange={(e) => updateSupporter('name', e.target.value)}
                      placeholder="সমর্থনকারীর পূর্ণ নাম"
                      className={INPUT_CLASS}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={LABEL_CLASS}>জাতীয় পরিচয়পত্র (NID) নম্বর</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={data.supporter.nid}
                        onChange={(e) => updateSupporter('nid', e.target.value)}
                        placeholder="১০, ১৩ বা ১৭ ডিজিট"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>সমর্থনকারীর ভোটার নম্বর</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={data.supporter.voterNo}
                        onChange={(e) => updateSupporter('voterNo', e.target.value)}
                        placeholder="ভোটার নম্বর"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>ভোটার তালিকায় ক্রমিক নম্বর</label>
                      <input
                        type="text"
                        value={data.supporter.serialNo}
                        onChange={(e) => updateSupporter('serialNo', e.target.value)}
                        placeholder="ভোটার তালিকার ক্রমিক নং"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>সমর্থনকারীর ভোটার এলাকার নাম</label>
                      <input
                        type="text"
                        value={data.supporter.voterAreaName}
                        onChange={(e) => updateSupporter('voterAreaName', e.target.value)}
                        placeholder="ভোটার এলাকার নাম"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>সমর্থনকারীর ওয়ার্ড নম্বর</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={data.supporter.voterWardNo}
                        onChange={(e) => updateSupporter('voterWardNo', e.target.value)}
                        placeholder="ওয়ার্ড নম্বর"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>তারিখ</label>
                      <input
                        type="date"
                        value={data.supporter.date}
                        onChange={(e) => updateSupporter('date', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeStep === 3 && (
                <div className="space-y-3.5">
                  <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-2">
                    (ঘ) মনোনীত প্রার্থীর ঘোষণা (প্রথম খন্ড — তৃতীয় অংশ)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={LABEL_CLASS}>পিতা/স্বামীর নাম</label>
                      <input
                        type="text"
                        value={data.fatherOrHusbandName}
                        onChange={(e) => updateField('fatherOrHusbandName', e.target.value)}
                        placeholder="পিতা বা স্বামীর নাম"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>মাতার নাম</label>
                      <input
                        type="text"
                        value={data.motherName}
                        onChange={(e) => updateField('motherName', e.target.value)}
                        placeholder="মাতার নাম"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>প্রার্থীর জাতীয় পরিচয়পত্র (NID) নম্বর</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={data.candidateNid}
                        onChange={(e) => updateField('candidateNid', e.target.value)}
                        placeholder="১০, ১৩ বা ১৭ ডিজিট"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>প্রার্থীর ভোটার নম্বর</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={data.candidateVoterNo}
                        onChange={(e) => updateField('candidateVoterNo', e.target.value)}
                        placeholder="ভোটার নম্বর (১ম, ২য় ও ৩য় অংশে ব্যবহৃত)"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>ভোটার তালিকায় প্রার্থীর ক্রমিক নম্বর</label>
                      <input
                        type="text"
                        value={data.candidateSerialNo}
                        onChange={(e) => updateField('candidateSerialNo', e.target.value)}
                        placeholder="ক্রমিক নম্বর"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>প্রার্থীর ভোটার এলাকার নাম</label>
                      <input
                        type="text"
                        value={data.candidateVoterAreaName}
                        onChange={(e) => updateField('candidateVoterAreaName', e.target.value)}
                        placeholder="ভোটার এলাকার নাম"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>প্রার্থীর ভোটার এলাকার ওয়ার্ড নম্বর</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={data.candidateVoterWardNo}
                        onChange={(e) => updateField('candidateVoterWardNo', e.target.value)}
                        placeholder="ওয়ার্ড নম্বর"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  <div>
                    <label className={LABEL_CLASS}>আপনি কি আয়কর দাতা?</label>
                    <div className="flex flex-wrap gap-3 text-sm font-semibold">
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="taxpayer"
                          checked={data.isTaxpayer === 'no'}
                          onChange={() => updateField('isTaxpayer', 'no')}
                        />
                        <span>(ক) আমি আয়কর দাতা নহি</span>
                      </label>
                      <label className="inline-flex items-center gap-2 cursor-pointer">
                        <input
                          type="radio"
                          name="taxpayer"
                          checked={data.isTaxpayer === 'yes'}
                          onChange={() => updateField('isTaxpayer', 'yes')}
                        />
                        <span>(খ) আমি আয়কর দাতা</span>
                      </label>
                    </div>
                  </div>

                  {data.isTaxpayer === 'yes' && (
                    <div>
                      <label className={LABEL_CLASS}>১২ ডিজিটের টিআইএন (TIN) নম্বর</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        value={data.tinNumber}
                        onChange={(e) => updateField('tinNumber', e.target.value)}
                        placeholder="১২ ডিজিটের টিআইএন নম্বর"
                        className={INPUT_CLASS}
                      />
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={LABEL_CLASS}>পছন্দকৃত প্রতীকের নাম</label>
                      <input
                        type="text"
                        value={data.preferredSymbol}
                        onChange={(e) => updateField('preferredSymbol', e.target.value)}
                        placeholder="পছন্দের নির্বাচনি প্রতীক"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>ঘোষণার তারিখ</label>
                      <input
                        type="date"
                        value={data.declarationDate}
                        onChange={(e) => updateField('declarationDate', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeStep === 4 && (
                <div className="space-y-3.5">
                  <h3 className="text-base font-extrabold text-slate-900 border-b border-slate-100 pb-2">
                    (ঙ) প্রার্থীর ব্যক্তিগত তথ্যাদি (দ্বিতীয় খন্ড)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={LABEL_CLASS}>পিতার নাম</label>
                      <input
                        type="text"
                        value={data.fatherName}
                        onChange={(e) => updateField('fatherName', e.target.value)}
                        placeholder="পিতার পূর্ণ নাম"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>স্বামী/স্ত্রীর নাম (প্রযোজ্য ক্ষেত্রে)</label>
                      <input
                        type="text"
                        value={data.spouseName}
                        onChange={(e) => updateField('spouseName', e.target.value)}
                        placeholder="স্বামী বা স্ত্রীর নাম"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>জন্ম তারিখ</label>
                      <input
                        type="date"
                        value={data.dob}
                        onChange={(e) => updateField('dob', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>মনোনয়নপত্র দাখিলের তারিখ (বয়স হিসাবের জন্য)</label>
                      <input
                        type="date"
                        value={data.filingDate}
                        onChange={(e) => updateField('filingDate', e.target.value)}
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  {age && (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-900">
                      স্বয়ংক্রিয় হিসাবকৃত বয়স: {toBnDigits(age.years)} বৎসর {toBnDigits(age.months)} মাস{' '}
                      {toBnDigits(age.days)} দিন
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={LABEL_CLASS}>জন্মস্থান (জেলার নাম)</label>
                      <input
                        type="text"
                        value={data.birthDistrict}
                        onChange={(e) => updateField('birthDistrict', e.target.value)}
                        placeholder="জেলার নাম লিখুন"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>পেশা</label>
                      <input
                        type="text"
                        value={data.occupation}
                        onChange={(e) => updateField('occupation', e.target.value)}
                        placeholder="বর্তমান পেশা"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>স্থায়ী ঠিকানা</label>
                      <textarea
                        rows={2}
                        value={data.permanentAddress}
                        onChange={(e) => updateField('permanentAddress', e.target.value)}
                        placeholder="স্থায়ী ঠিকানা"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>বর্তমান ঠিকানা</label>
                      <textarea
                        rows={2}
                        value={data.presentAddress}
                        onChange={(e) => updateField('presentAddress', e.target.value)}
                        placeholder="বর্তমান ঠিকানা"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>টেলিফোন নম্বর (যদি থাকে)</label>
                      <input
                        type="text"
                        value={data.telephone}
                        onChange={(e) => updateField('telephone', e.target.value)}
                        placeholder="টেলিফোন নম্বর"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>মোবাইল নম্বর</label>
                      <input
                        type="text"
                        inputMode="tel"
                        value={data.mobile}
                        onChange={(e) => updateField('mobile', e.target.value)}
                        placeholder="01XXXXXXXXX"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>ই-মেইল ঠিকানা (যদি থাকে)</label>
                      <input
                        type="email"
                        value={data.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        placeholder="example@domain.com"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>ফ্যাক্স নম্বর (যদি থাকে)</label>
                      <input
                        type="text"
                        value={data.fax}
                        onChange={(e) => updateField('fax', e.target.value)}
                        placeholder="ফ্যাক্স নম্বর"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={LABEL_CLASS}>লিঙ্গ</label>
                      <select
                        value={data.gender}
                        onChange={(e) => updateField('gender', e.target.value as Ka2FormData['gender'])}
                        className={INPUT_CLASS}
                      >
                        <option value="">নির্বাচন করুন</option>
                        <option value="male">পুরুষ</option>
                        <option value="female">মহিলা</option>
                        <option value="hijra">হিজড়া</option>
                      </select>
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>বৈবাহিক অবস্থা</label>
                      <select
                        value={data.maritalStatus}
                        onChange={(e) =>
                          updateField('maritalStatus', e.target.value as Ka2FormData['maritalStatus'])
                        }
                        className={INPUT_CLASS}
                      >
                        <option value="">নির্বাচন করুন</option>
                        <option value="unmarried">অবিবাহিত</option>
                        <option value="married">বিবাহিত</option>
                        <option value="widower">বিপত্নীক</option>
                        <option value="widow">বিধবা</option>
                        <option value="other">অন্যান্য</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className={LABEL_CLASS}>বর্তমান কর্মস্থলের নাম</label>
                      <input
                        type="text"
                        value={data.workplaceName}
                        onChange={(e) => updateField('workplaceName', e.target.value)}
                        placeholder="কর্মস্থল/প্রতিষ্ঠানের নাম"
                        className={INPUT_CLASS}
                      />
                    </div>
                    <div>
                      <label className={LABEL_CLASS}>স্বামী/স্ত্রীর পেশা</label>
                      <input
                        type="text"
                        value={data.spouseOccupation}
                        onChange={(e) => updateField('spouseOccupation', e.target.value)}
                        placeholder="স্বামী বা স্ত্রীর পেশা"
                        className={INPUT_CLASS}
                      />
                    </div>
                  </div>
                  <div>
                    <label className={LABEL_CLASS}>বর্তমান কর্মস্থলের ঠিকানা</label>
                    <textarea
                      rows={2}
                      value={data.workplaceAddress}
                      onChange={(e) => updateField('workplaceAddress', e.target.value)}
                      placeholder="কর্মস্থলের পূর্ণ ঠিকানা"
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              )}

              {activeStep === 5 && (
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <h3 className="text-base font-extrabold text-slate-900">
                      (চ) সন্তানাদি সংক্রান্ত তথ্য
                    </h3>
                    <button
                      type="button"
                      onClick={addChildRow}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>সারি যোগ করুন</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    {data.children.map((row, idx) => (
                      <div key={row.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2.5">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-extrabold text-slate-700">
                            সন্তান #{toBnDigits(idx + 1)}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeChildRow(row.id)}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 hover:text-rose-800 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>মুছুন</span>
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            value={row.name}
                            onChange={(e) => updateChildRow(row.id, 'name', e.target.value)}
                            placeholder="সন্তানের নাম"
                            className={INPUT_CLASS}
                          />
                          <input
                            type="date"
                            value={row.dob}
                            onChange={(e) => updateChildRow(row.id, 'dob', e.target.value)}
                            className={INPUT_CLASS}
                          />
                          <input
                            type="text"
                            value={row.education}
                            onChange={(e) => updateChildRow(row.id, 'education', e.target.value)}
                            placeholder="শিক্ষাগত যোগ্যতা"
                            className={INPUT_CLASS}
                          />
                          <input
                            type="text"
                            value={row.maritalStatus}
                            onChange={(e) => updateChildRow(row.id, 'maritalStatus', e.target.value)}
                            placeholder="বৈবাহিক অবস্থা"
                            className={INPUT_CLASS}
                          />
                        </div>
                        <input
                          type="text"
                          value={row.occupationAndAddress}
                          onChange={(e) => updateChildRow(row.id, 'occupationAndAddress', e.target.value)}
                          placeholder="পেশা ও কর্মস্থল / প্রতিষ্ঠানের ঠিকানা"
                          className={INPUT_CLASS}
                        />
                      </div>
                    ))}
                  </div>

                  <div>
                    <label className={LABEL_CLASS}>দ্বিতীয় খন্ডের তারিখ</label>
                    <input
                      type="date"
                      value={data.part2Date}
                      onChange={(e) => updateField('part2Date', e.target.value)}
                      className={INPUT_CLASS}
                    />
                  </div>
                </div>
              )}

              {/* Wizard Navigation Footer */}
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

          {/* Live 6-Page Watermarked A4 Preview Column */}
          <div
            className={`lg:col-span-7 overflow-x-auto pb-6 candidate-draft-print-area ${
              mobileTab === 'edit' ? 'hidden lg:block' : ''
            }`}
          >
            <div ref={previewContainerRef} className="candidate-draft-pages-wrapper space-y-6 min-w-fit">
              {/* PAGE 1: নির্দেশিকা */}
              <DraftPageShell pageNumber={1} totalPages={6} theme={theme}>
                <div className="space-y-6 pt-4">
                  <div className="text-center space-y-2">
                    <div className="text-[15px] font-extrabold">
                      <span className="bn-handwriting text-[18px] inline-block min-w-[120px] border-b border-dotted border-slate-900 px-2">
                        {shared.unionName}
                      </span>{' '}
                      ইউনিয়ন পরিষদ{' '}
                      <span className="bn-handwriting text-[18px] inline-block min-w-[44px] border-b border-dotted border-slate-900 px-1">
                        {wardPadded ? toBnDigits(wardPadded) : ''}
                      </span>{' '}
                      নম্বর সাধারণ আসনের সদস্য নির্বাচনের জন্য মনোনয়ন ফরম-ক-২ পূরণের
                    </div>
                    <div className="text-[20px] font-extrabold">নির্দেশিকা</div>
                  </div>

                  <div className="space-y-4 text-[13px] leading-[1.9] pl-2">
                    <div>
                      <div className="font-bold">(১) &nbsp;&nbsp; প্রথম খন্ডঃ মনোনয়ন</div>
                      <div className="pl-10 space-y-1">
                        <div>১.১ &nbsp; প্রথম অংশঃ &nbsp; প্রস্তাবকারী কর্তৃক পূরণ করিতে হইবে।</div>
                        <div>১.২ &nbsp; দ্বিতীয় অংশঃ &nbsp; সমর্থনকারী কর্তৃক পূরণ করিতে হইবে।</div>
                        <div>১.৩ &nbsp; তৃতীয় অংশঃ &nbsp; মনোনীত ব্যক্তি কর্তৃক পূরণ করিতে হইবে।</div>
                      </div>
                    </div>
                    <div className="font-bold">(২) &nbsp;&nbsp; দ্বিতীয় খন্ডঃ প্রার্থীর ব্যক্তিগত তথ্যাদি।</div>
                    <div>(৩) &nbsp;&nbsp; তৃতীয় খন্ডঃ রিটার্নিং অফিসার কর্তৃক পূরণ করিতে হইবে।</div>
                    <div>(৪) &nbsp;&nbsp; চতুর্থ খন্ডঃ রিটার্নিং অফিসার কর্তৃক পূরণ করিতে হইবে।</div>
                    <div>(৫) &nbsp;&nbsp; পঞ্চম খন্ডঃ রিটার্নিং অফিসার কর্তৃক পূরণ করিতে হইবে।</div>
                  </div>

                  <div className="border border-slate-900 px-4 py-2 font-bold text-[13px] inline-block bg-white/35">
                    সংযুক্তি হিসাবে নিম্নোক্ত কাগজপত্র দাখিল করিতে হইবে
                  </div>

                  <ol className="list-decimal pl-8 space-y-3 text-[13px] leading-[1.8]">
                    <li>
                      নির্বাচনি ব্যয় নির্বাহ করিবার জন্য সম্ভাব্য অর্থ প্রাপ্তির উৎস/উৎসসমূহ ও সম্ভাব্য ব্যয়ের বিবরণী।
                    </li>
                    <li>
                      প্রার্থী আয়কর দাতা হলে সম্পদ বিবরণী সম্বলিত সর্বশেষ দাখিলকৃত আয়কর রিটার্নের প্রত্যায়িত
                      অনুলিপি এবং রিটার্ন দাখিলের প্রমাণপত্র।
                    </li>
                    <li>জামানতের অর্থ জমাদানের ব্যাংক ড্রাফট/ট্রেজারি চালান/পে-অর্ডারের কপি।</li>
                  </ol>

                  <div className="mt-8 border border-dashed border-slate-700 bg-white/45 p-3 text-[11px] font-semibold leading-relaxed">
                    দ্রষ্টব্য: এই সহায়ক খসড়ায় কেবল প্রার্থী, প্রস্তাবকারী ও সমর্থনকারীর অংশ (প্রথম খন্ডের তিনটি অংশ
                    এবং দ্বিতীয় খন্ড) অন্তর্ভুক্ত আছে। তৃতীয়, চতুর্থ ও পঞ্চম খন্ড রিটার্নিং অফিসারের দাপ্তরিক অংশ হওয়ায়
                    এখানে অন্তর্ভুক্ত করা হয়নি।
                  </div>
                </div>
              </DraftPageShell>

              {/* PAGE 2: প্রথম খন্ড — প্রথম অংশ (প্রস্তাবকারী) */}
              <DraftPageShell pageNumber={2} totalPages={6} theme={theme}>
                <div className="space-y-2.5 text-[11.5px]">
                  <div className="flex justify-end items-center gap-2">
                    <span className="font-semibold">ক্রমিক নম্বর</span>
                    <FieldBox value={data.formSerialNo} className="w-[150px]" />
                  </div>
                  <div className="text-center space-y-0.5">
                    <div className="text-[14px] font-extrabold">ফরম-ক-২</div>
                    <div className="text-[11.5px] font-semibold">[ বিধি ১২ (৩) দ্রষ্টব্য ]</div>
                    <div className="text-[14px] font-extrabold">সাধারণ আসনের সদস্য নির্বাচনে প্রার্থীর মনোনয়নপত্র</div>
                  </div>
                  <div className="flex items-center justify-center gap-2 pt-1">
                    <FieldBox value={shared.unionName} className="w-[210px]" />
                    <span className="font-semibold">ইউনিয়ন পরিষদ</span>
                  </div>
                  <div className="flex items-center justify-between gap-2 flex-wrap pt-1">
                    <div className="flex items-center gap-1.5">
                      <span>সাধারণ আসনের ওয়ার্ড নম্বর</span>
                      <DigitBoxes value={wardPadded} count={2} boxSize="sm" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      <FieldBox value={shared.upazilaName} className="w-[200px]" />
                      <span>উপজেলা</span>
                    </div>
                  </div>

                  <div className="text-center pt-1">
                    <div className="font-extrabold text-[13px]">প্রথম খন্ডঃ মনোনয়ন</div>
                    <div className="font-extrabold text-[12.5px]">প্রথম অংশ</div>
                    <div className="font-semibold text-[11.5px]">(প্রস্তাবকারী কর্তৃক পূরণ করিতে হইবে)</div>
                  </div>

                  <div className="space-y-2.5 pt-1">
                    <div className="flex items-start gap-2">
                      <span className="pt-1">(১) আমি,</span>
                      <FieldBox value={data.proposer.name} subLabel="(প্রস্তাবকারীর নাম)" className="flex-1" />
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span>জাতীয় পরিচয়পত্র নম্বর</span>
                      <div>
                        <DigitBoxes value={data.proposer.nid} count={17} boxSize="sm" />
                        <div className="text-[9.5px] text-center mt-0.5">(প্রস্তাবকারীর জাতীয় পরিচয়পত্র নম্বর)</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span>ভোটার নম্বর</span>
                      <div>
                        <DigitBoxes value={data.proposer.voterNo} count={13} boxSize="sm" />
                        <div className="text-[9.5px] text-center mt-0.5">(প্রস্তাবকারীর ভোটার নম্বর)</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="pt-1">ক্রমিক নম্বর</span>
                      <FieldBox
                        value={data.proposer.serialNo}
                        subLabel="(ভোটার তালিকায় প্রস্তাবকারীর ক্রমিক নম্বর)"
                        className="w-[340px]"
                      />
                    </div>
                    <div className="flex items-start gap-2 flex-wrap">
                      <span className="pt-1">ভোটার এলাকার নাম</span>
                      <FieldBox
                        value={data.proposer.voterAreaName}
                        subLabel="(প্রস্তাবকারীর ভোটার এলাকার নাম)"
                        className="flex-1 min-w-[200px]"
                      />
                      <span className="pt-1">ওয়ার্ড নম্বর</span>
                      <div className="pt-0.5">
                        <DigitBoxes value={proposerWardPadded} count={2} boxSize="sm" />
                      </div>
                      <span className="pt-1">এতদ্বারা</span>
                    </div>
                    <div className="flex items-start gap-2 flex-wrap">
                      <FieldBox value={shared.unionName} subLabel="(ইউনিয়নের নাম)" className="w-[180px]" />
                      <span className="pt-1">ইউনিয়ন পরিষদের</span>
                      <div className="pt-0.5">
                        <DigitBoxes value={wardPadded} count={2} boxSize="sm" />
                      </div>
                      <span className="pt-1">নম্বর সাধারণ ওয়ার্ডের সদস্য নির্বাচনের জন্য প্রার্থীরূপে</span>
                    </div>
                    <FieldBox value={shared.candidateName} subLabel="(প্রার্থীর নাম)" className="w-full" />
                    <FieldBox value={shared.candidateAddress} subLabel="(প্রার্থীর ঠিকানা)" className="w-full" multiline />
                    <div className="flex items-center gap-2 flex-wrap">
                      <span>ভোটার নম্বর</span>
                      <div>
                        <DigitBoxes value={data.candidateVoterNo} count={13} boxSize="sm" />
                        <div className="text-[9.5px] text-center mt-0.5">(প্রার্থীর ভোটার নম্বর)</div>
                      </div>
                      <span>এর নাম প্রস্তাব করিতেছি।</span>
                    </div>
                    <p className="pt-1">
                      (২) আমি এতদ্বারা প্রত্যয়ন করিতেছি যে, আমি প্রস্তাবকারী বা সমর্থনকারীরূপে অন্য কোনো মনোনয়নপত্রে স্বাক্ষরদান করি নাই।
                    </p>
                  </div>

                  <div className="flex items-end justify-between gap-4 pt-6 flex-wrap">
                    <DateBoxes isoDate={data.proposer.date} />
                    <BlankSignatureBox label="প্রস্তাবকারীর স্বাক্ষর/টিপসহি" />
                  </div>
                </div>
              </DraftPageShell>

              {/* PAGE 3: প্রথম খন্ড — দ্বিতীয় অংশ (সমর্থনকারী) */}
              <DraftPageShell pageNumber={3} totalPages={6} theme={theme}>
                <div className="space-y-3 text-[11.5px] pt-2">
                  <div className="text-center space-y-0.5">
                    <div className="font-extrabold text-[14px]">দ্বিতীয় অংশ</div>
                    <div className="font-semibold text-[12px]">(সমর্থনকারী কর্তৃক পূরণ করিতে হইবে)</div>
                  </div>

                  <div className="space-y-2.5 pt-2">
                    <div className="flex items-start gap-2">
                      <span className="pt-1">(১) আমি,</span>
                      <FieldBox value={data.supporter.name} subLabel="(সমর্থনকারীর নাম)" className="flex-1" />
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span>জাতীয় পরিচয়পত্র নম্বর</span>
                      <div>
                        <DigitBoxes value={data.supporter.nid} count={17} boxSize="sm" />
                        <div className="text-[9.5px] text-center mt-0.5">(সমর্থনকারীর জাতীয় পরিচয়পত্র নম্বর)</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span>ভোটার নম্বর</span>
                      <div>
                        <DigitBoxes value={data.supporter.voterNo} count={13} boxSize="sm" />
                        <div className="text-[9.5px] text-center mt-0.5">(সমর্থনকারীর ভোটার নম্বর)</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="pt-1">ক্রমিক নম্বর</span>
                      <FieldBox
                        value={data.supporter.serialNo}
                        subLabel="(ভোটার তালিকায় সমর্থনকারীর ক্রমিক নম্বর)"
                        className="w-[340px]"
                      />
                    </div>
                    <div className="flex items-start gap-2 flex-wrap">
                      <span className="pt-1">ভোটার এলাকার নাম</span>
                      <FieldBox
                        value={data.supporter.voterAreaName}
                        subLabel="(সমর্থনকারীর ভোটার এলাকার নাম)"
                        className="flex-1 min-w-[200px]"
                      />
                      <span className="pt-1">ওয়ার্ড নম্বর</span>
                      <div className="pt-0.5">
                        <DigitBoxes value={supporterWardPadded} count={2} boxSize="sm" />
                      </div>
                      <span className="pt-1">এতদ্বারা</span>
                    </div>
                    <div className="flex items-start gap-2 flex-wrap">
                      <FieldBox value={shared.unionName} subLabel="(ইউনিয়নের নাম)" className="w-[180px]" />
                      <span className="pt-1">ইউনিয়ন পরিষদের</span>
                      <div className="pt-0.5">
                        <DigitBoxes value={wardPadded} count={2} boxSize="sm" />
                      </div>
                      <span className="pt-1">নম্বর সাধারণ ওয়ার্ডের সদস্য নির্বাচনের জন্য প্রার্থীরূপে</span>
                    </div>
                    <FieldBox value={shared.candidateName} subLabel="(প্রার্থীর নাম)" className="w-full" />
                    <FieldBox value={shared.candidateAddress} subLabel="(প্রার্থীর ঠিকানা)" className="w-full" multiline />
                    <div className="flex items-center gap-2 flex-wrap">
                      <span>ভোটার নম্বর</span>
                      <div>
                        <DigitBoxes value={data.candidateVoterNo} count={13} boxSize="sm" />
                        <div className="text-[9.5px] text-center mt-0.5">(প্রার্থীর ভোটার নম্বর)</div>
                      </div>
                      <span>এর মনোনয়ন সমর্থন করিতেছি।</span>
                    </div>
                    <p className="pt-2">
                      (২) আমি এতদ্বারা প্রত্যয়ন করিতেছি যে, আমি সমর্থনকারী বা প্রস্তাবকারীরূপে অন্য কোনো মনোনয়নপত্রে স্বাক্ষরদান করি নাই।
                    </p>
                  </div>

                  <div className="flex items-end justify-between gap-4 pt-10 flex-wrap">
                    <DateBoxes isoDate={data.supporter.date} />
                    <BlankSignatureBox label="সমর্থনকারীর স্বাক্ষর/টিপসহি" />
                  </div>
                </div>
              </DraftPageShell>

              {/* PAGE 4: প্রথম খন্ড — তৃতীয় অংশ (মনোনীত প্রার্থী কর্তৃক ঘোষণা) */}
              <DraftPageShell pageNumber={4} totalPages={6} theme={theme}>
                <div className="space-y-2.5 text-[11.2px]">
                  <div className="text-center space-y-0.5">
                    <div className="font-extrabold text-[14px]">তৃতীয় অংশ</div>
                    <div className="font-semibold text-[12px]">(মনোনীত প্রার্থী কর্তৃক ঘোষণা)</div>
                  </div>

                  <div className="space-y-2 pt-1">
                    <div className="flex items-start gap-2">
                      <span className="pt-1 w-[80px] shrink-0">আমি,</span>
                      <FieldBox value={shared.candidateName} subLabel="(প্রার্থীর নাম)" className="flex-1" />
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="pt-1 w-[80px] shrink-0">পিতা/স্বামীর নাম</span>
                      <FieldBox value={data.fatherOrHusbandName || data.fatherName} className="flex-1" />
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="pt-1 w-[80px] shrink-0">মাতার নাম</span>
                      <FieldBox value={data.motherName} className="flex-1" />
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="pt-1 w-[80px] shrink-0">ঠিকানা</span>
                      <FieldBox value={shared.candidateAddress} subLabel="(প্রার্থীর ঠিকানা)" className="flex-1" multiline />
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span>জাতীয় পরিচয়পত্র নম্বর</span>
                      <div>
                        <DigitBoxes value={data.candidateNid} count={17} boxSize="sm" />
                        <div className="text-[9.5px] text-center mt-0.5">(প্রার্থীর জাতীয় পরিচয়পত্র নম্বর)</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span>ভোটার নম্বর</span>
                      <div>
                        <DigitBoxes value={data.candidateVoterNo} count={13} boxSize="sm" />
                        <div className="text-[9.5px] text-center mt-0.5">(প্রার্থীর ভোটার নম্বর)</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="pt-1">ক্রমিক নম্বর</span>
                      <FieldBox
                        value={data.candidateSerialNo}
                        subLabel="(ভোটার তালিকায় প্রার্থীর ক্রমিক নম্বর)"
                        className="w-[340px]"
                      />
                    </div>
                    <div className="flex items-start gap-2 flex-wrap">
                      <span className="pt-1">ভোটার এলাকার নাম</span>
                      <FieldBox
                        value={data.candidateVoterAreaName}
                        subLabel="(প্রার্থীর ভোটার এলাকার নাম)"
                        className="flex-1 min-w-[200px]"
                      />
                      <span className="pt-1">ওয়ার্ড নম্বর</span>
                      <div className="pt-0.5">
                        <DigitBoxes value={candidateVoterWardPadded} count={2} boxSize="sm" />
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1 leading-[1.6]">
                    <div className="font-semibold">(১) এতদ্বারা ঘোষণা করিতেছি যে, আমি—</div>
                    <div className="pl-6">(ক) উপরোক্ত মনোনয়নে সম্মতি প্রদান করিয়াছি এবং স্থানীয় সরকার (ইউনিয়ন পরিষদ) আইন, ২০০৯ এর ধারা ২৬(১) অনুযায়ী সাধারণ আসনের সদস্য হিসাবে নির্বাচিত হইবার যোগ্য।</div>
                    <div className="pl-6">(খ) স্থানীয় সরকার (ইউনিয়ন পরিষদ) আইন, ২০০৯ এর ধারা ২৬(২) অনুযায়ী সাধারণ আসনের সদস্যরূপে নির্বাচিত হইবার বা থাকিবার জন্য অযোগ্য নহি।</div>
                    <div className="pl-6">(গ) একাধিক পদে নির্বাচনের জন্য মনোনয়নপত্র দাখিল করি নাই।</div>
                    <div>(২) আমার নির্বাচনি ব্যয় নির্বাহ করিবার জন্য অর্থ প্রাপ্তির সম্ভাব্য উৎস ও সম্ভাব্য ব্যয়ের বিবরণী এতদ্‌সঙ্গে সংযুক্ত করিলাম।</div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span>(৩) (ক) আমি আয়কর দাতা নহি</span>
                        <span className="bn-handwriting text-[16px] inline-flex w-5 h-5 border border-slate-900 bg-white/50 items-center justify-center">
                          {data.isTaxpayer === 'no' ? '✓' : ''}
                        </span>
                        <span>।</span>
                      </div>
                      <div className="pl-6">অথবা</div>
                      <div className="pl-4 flex items-center gap-2">
                        <span>(খ) আমি আয়কর দাতা</span>
                        <span className="bn-handwriting text-[16px] inline-flex w-5 h-5 border border-slate-900 bg-white/50 items-center justify-center">
                          {data.isTaxpayer === 'yes' ? '✓' : ''}
                        </span>
                        <span>।</span>
                      </div>
                      <div className="pl-4 flex items-center gap-2 flex-wrap">
                        <span>আমার ১২ ডিজিটের টিআইএন নম্বর</span>
                        <DigitBoxes value={data.isTaxpayer === 'yes' ? data.tinNumber : ''} count={12} boxSize="sm" />
                      </div>
                      <div className="pl-4">
                        আমার সম্পদ বিবরণী সম্বলিত সর্বশেষ কর বছরের আয়কর রিটার্ন কপি ও আয়কর রিটার্ন দাখিলের প্রমাণ সংক্রান্ত কাগজপত্র এতদ্‌সঙ্গে সংযুক্ত করিলাম।
                      </div>
                    </div>
                    <div className="flex items-center gap-2 pt-1">
                      <span>(৪) আমার পছন্দকৃত প্রতীকের নাম</span>
                      <FieldBox value={data.preferredSymbol} className="w-[240px]" />
                    </div>
                    <div>
                      (৫) বিধি ১৩(১) অনুসারে জমাকৃত অর্থের ব্যাংক ড্রাফট/ট্রেজারি চালান/পে-অর্ডার এতদ্‌সঙ্গে সংযুক্ত করিলাম।
                    </div>
                  </div>

                  <div className="flex items-end justify-between gap-4 pt-5 flex-wrap">
                    <DateBoxes isoDate={data.declarationDate} />
                    <BlankSignatureBox label="মনোনীত প্রার্থীর স্বাক্ষর/টিপসহি" />
                  </div>
                </div>
              </DraftPageShell>

              {/* PAGE 5: দ্বিতীয় খন্ড (১–১২) */}
              <DraftPageShell pageNumber={5} totalPages={6} theme={theme}>
                <div className="space-y-2.5 text-[11.5px]">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 text-center pt-6 font-extrabold text-[15px]">
                      দ্বিতীয় খন্ডঃ প্রার্থীর ব্যক্তিগত তথ্যাদি
                    </div>
                    <div className="w-[105px] shrink-0 text-center">
                      <div className="border border-slate-900 bg-white/40 h-[118px] flex items-center justify-center text-[10.5px] font-semibold">
                        প্রার্থীর ছবি
                      </div>
                      <div className="text-[9px] leading-tight mt-1">
                        (এখানে প্রার্থীর এক কপি রঙিন পাসপোর্ট সাইজের সত্যায়িত ছবি লাগাইতে হইবে)
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="w-[115px] shrink-0">১। প্রার্থীর নামঃ</span>
                      <FieldBox value={shared.candidateName} className="flex-1" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-[115px] shrink-0">২। পিতার নামঃ</span>
                      <FieldBox value={data.fatherName} className="flex-1" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-[115px] shrink-0">৩। মাতার নামঃ</span>
                      <FieldBox value={data.motherName} className="flex-1" />
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-[115px] shrink-0">৪। স্বামী/স্ত্রীর নামঃ</span>
                      <FieldBox value={data.spouseName} className="flex-1" />
                    </div>
                    <div className="pt-1">
                      <DateBoxes isoDate={data.dob} label="৫। জন্ম তারিখঃ" />
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span>৬। বয়স (মনোনয়নপত্র দাখিলের তারিখে)</span>
                      <DigitBoxes value={ageYearsStr} count={2} boxSize="sm" />
                      <span>বৎসর</span>
                      <DigitBoxes value={ageMonthsStr} count={2} boxSize="sm" />
                      <span>মাস</span>
                      <DigitBoxes value={ageDaysStr} count={2} boxSize="sm" />
                      <span>দিন</span>
                    </div>
                    <div className="flex items-start gap-2">
                      <span className="pt-1">৭। জন্মস্থানঃ</span>
                      <FieldBox value={data.birthDistrict} subLabel="(জেলার নাম)" className="w-[240px]" />
                    </div>
                    <div className="space-y-1">
                      <div>৮। ঠিকানাঃ</div>
                      <table className="w-full border-collapse border border-slate-900 bg-white/35">
                        <thead>
                          <tr>
                            <th className="border border-slate-900 py-1 px-2 text-center w-1/2 font-bold">স্থায়ী</th>
                            <th className="border border-slate-900 py-1 px-2 text-center w-1/2 font-bold">বর্তমান</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td className="border border-slate-900 p-2 align-top h-[62px] whitespace-pre-wrap bn-handwriting text-[14.5px]">
                              {data.permanentAddress}
                            </td>
                            <td className="border border-slate-900 p-2 align-top h-[62px] whitespace-pre-wrap bn-handwriting text-[14.5px]">
                              {data.presentAddress}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="space-y-1">
                      <div>৯। তাৎক্ষণিক যোগাযোগঃ</div>
                      <table className="w-full border-collapse border border-slate-900 bg-white/35 text-[11px]">
                        <tbody>
                          <tr>
                            <td className="border border-slate-900 px-2 py-1 w-[40%]">টেলিফোন নম্বর</td>
                            <td className="border border-slate-900 px-2 py-1 bn-handwriting text-[14.5px]">{toBnDigits(data.telephone)}</td>
                          </tr>
                          <tr>
                            <td className="border border-slate-900 px-2 py-1">মোবাইল নম্বর</td>
                            <td className="border border-slate-900 px-2 py-1 bn-handwriting text-[14.5px]">{toBnDigits(data.mobile)}</td>
                          </tr>
                          <tr>
                            <td className="border border-slate-900 px-2 py-1">ই-মেইল ঠিকানা (যদি থাকে)</td>
                            <td className="border border-slate-900 px-2 py-1 bn-handwriting text-[14.5px]">{data.email}</td>
                          </tr>
                          <tr>
                            <td className="border border-slate-900 px-2 py-1">ফ্যাক্স নম্বর (যদি থাকে)</td>
                            <td className="border border-slate-900 px-2 py-1 bn-handwriting text-[14.5px]">{toBnDigits(data.fax)}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    <div className="flex items-center gap-3 flex-wrap pt-1">
                      <span>১০। লিঙ্গ (টিক ✓ চিহ্ন দিন):</span>
                      {[
                        { key: 'male', label: 'পুরুষ' },
                        { key: 'female', label: 'মহিলা' },
                        { key: 'hijra', label: 'হিজড়া' },
                      ].map((g) => (
                        <span key={g.key} className="inline-flex items-center gap-1">
                          <span>{g.label}</span>
                          <span className="bn-handwriting text-[16px] inline-flex w-5 h-5 border border-slate-900 bg-white/50 items-center justify-center">
                            {data.gender === g.key ? '✓' : ''}
                          </span>
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span>১১। বৈবাহিক অবস্থা (টিক ✓ চিহ্ন দিন):</span>
                      {[
                        { key: 'unmarried', label: 'অবিবাহিত' },
                        { key: 'married', label: 'বিবাহিত' },
                        { key: 'widower', label: 'বিপত্নীক' },
                        { key: 'widow', label: 'বিধবা' },
                        { key: 'other', label: 'অন্যান্য' },
                      ].map((m) => (
                        <span key={m.key} className="inline-flex items-center gap-1">
                          <span>{m.label}</span>
                          <span className="bn-handwriting text-[16px] inline-flex w-5 h-5 border border-slate-900 bg-white/50 items-center justify-center">
                            {data.maritalStatus === m.key ? '✓' : ''}
                          </span>
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center gap-2 pt-1">
                      <span className="shrink-0">১২। পেশাঃ</span>
                      <FieldBox value={data.occupation} className="flex-1 max-w-[380px]" />
                    </div>
                  </div>
                </div>
              </DraftPageShell>

              {/* PAGE 6: দ্বিতীয় খন্ড (১৩–১৫) */}
              <DraftPageShell pageNumber={6} totalPages={6} theme={theme}>
                <div className="space-y-4 text-[11.5px] pt-2">
                  <div className="space-y-2">
                    <div className="font-semibold">১৩। বর্তমান কর্মস্থলের নাম ও ঠিকানাঃ</div>
                    <div className="flex items-center gap-2 pl-6">
                      <span className="w-[50px] shrink-0">নামঃ</span>
                      <FieldBox value={data.workplaceName} className="flex-1" />
                    </div>
                    <div className="flex items-start gap-2 pl-6">
                      <span className="w-[50px] shrink-0 pt-1">ঠিকানাঃ</span>
                      <FieldBox value={data.workplaceAddress} className="flex-1" multiline />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="shrink-0">১৪। স্বামী/স্ত্রীর পেশাঃ</span>
                    <FieldBox value={data.spouseOccupation} className="w-[280px]" />
                  </div>

                  <div className="space-y-2">
                    <div className="font-semibold">১৫। সন্তানাদি সংক্রান্ত তথ্যঃ</div>
                    <div className="text-center text-[11px]">
                      (সন্তানাদির সংখ্যা ও তাহাদের তথ্যাদি নিম্নোক্ত ছকে পূরণ করিতে হইবে)
                    </div>
                    <table className="w-full border-collapse border border-slate-900 bg-white/35 text-[10.8px] bn-handwriting-table">
                      <thead>
                        <tr>
                          <th className="border border-slate-900 p-1.5 w-[8%]">ক্রমিক নম্বর</th>
                          <th className="border border-slate-900 p-1.5 w-[20%]">সন্তানের নাম</th>
                          <th className="border border-slate-900 p-1.5 w-[13%]">জন্ম তারিখ</th>
                          <th className="border border-slate-900 p-1.5 w-[15%]">শিক্ষাগত যোগ্যতা</th>
                          <th className="border border-slate-900 p-1.5 w-[31%]">পেশা ও কর্মস্থল / প্রতিষ্ঠানের ঠিকানা</th>
                          <th className="border border-slate-900 p-1.5 w-[13%]">বৈবাহিক অবস্থা</th>
                        </tr>
                        <tr className="text-center font-normal">
                          <th className="border border-slate-900 py-0.5">১</th>
                          <th className="border border-slate-900 py-0.5">২</th>
                          <th className="border border-slate-900 py-0.5">৩</th>
                          <th className="border border-slate-900 py-0.5">৪</th>
                          <th className="border border-slate-900 py-0.5">৫</th>
                          <th className="border border-slate-900 py-0.5">৬</th>
                        </tr>
                      </thead>
                      <tbody>
                        {Array.from({ length: Math.max(8, data.children.length) }).map((_, idx) => {
                          const row = data.children[idx];
                          const hasContent =
                            row &&
                            (row.name || row.dob || row.education || row.occupationAndAddress || row.maritalStatus);
                          return (
                            <tr key={row?.id || `empty_${idx}`}>
                              <td className="border border-slate-900 p-1.5 text-center h-[28px]">
                                {hasContent ? toBnDigits(idx + 1) : ''}
                              </td>
                              <td className="border border-slate-900 p-1.5">{row?.name || ''}</td>
                              <td className="border border-slate-900 p-1.5 text-center">
                                {row?.dob ? formatChildDob(row.dob) : ''}
                              </td>
                              <td className="border border-slate-900 p-1.5">{row?.education || ''}</td>
                              <td className="border border-slate-900 p-1.5">{row?.occupationAndAddress || ''}</td>
                              <td className="border border-slate-900 p-1.5 text-center">{row?.maritalStatus || ''}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                    <div className="text-[10.5px]">(বিঃ দ্রঃ প্রয়োজনে অতিরিক্ত কাগজ সংযুক্ত করা যাইবে)</div>
                  </div>

                  <div className="flex items-end justify-between gap-4 pt-12 flex-wrap">
                    <DateBoxes isoDate={data.part2Date} label="তারিখঃ" />
                    <BlankSignatureBox label="প্রার্থীর স্বাক্ষর/টিপসহি" />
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
