import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ExternalLink,
  FileText,
  Fingerprint,
  Home,
  IdCard,
  Landmark,
  Search,
  ShieldAlert,
  ShieldCheck,
  X,
  ArrowRight,
  Building2,
  Camera,
  Layers,
  PenTool,
  Server,
  Calculator,
  FileSpreadsheet,
} from 'lucide-react';
import { GovOfficeLogo } from '../gov-offices/GovOfficeLogo';
import { NidSimpleFormat } from '../gov-offices/nid-assistant/NidSimpleFormat';
import {
  ELECTION_OFFICE_FORM_LINKS,
  ELECTION_OFFICE_OFFICIAL_LINKS,
  ELECTION_OFFICE_RELATED_LINKS,
  ElectionHubLinkItem,
} from '../../data/seoToolsData';
import { clearCandidateDraftStorage } from './candidate-forms/helpers';

const NominationFormKa2 = React.lazy(() =>
  import('./candidate-forms/NominationFormKa2').then((m) => ({ default: m.NominationFormKa2 }))
);
const ElectionExpenseFormDha = React.lazy(() =>
  import('./candidate-forms/ElectionExpenseFormDha').then((m) => ({
    default: m.ElectionExpenseFormDha,
  }))
);

type CandidateFormQuery = 'ka-2' | 'form-dha' | null;

function readCandidateFormFromUrl(): CandidateFormQuery {
  if (typeof window === 'undefined') return null;
  const val = new URLSearchParams(window.location.search).get('form');
  if (val === 'ka-2' || val === 'form-dha') return val;
  return null;
}

export interface ElectionOfficeProps {
  onBackToHub: () => void;
  onShowToast?: (msg: string, icon?: string) => void;
  onNavigateToTool?: (toolId: string) => void;
}

const renderCardIcon = (iconKey: string) => {
  switch (iconKey) {
    case 'transfer':
      return <FileText className="w-5 h-5 text-emerald-700" />;
    case 'edit':
      return <ShieldCheck className="w-5 h-5 text-indigo-700" />;
    case 'fingerprint':
      return <Fingerprint className="w-5 h-5 text-amber-700" />;
    case 'home':
      return <Home className="w-5 h-5 text-cyan-700" />;
    case 'pen':
      return <PenTool className="w-5 h-5 text-rose-700" />;
    case 'server':
      return <Server className="w-5 h-5 text-purple-700" />;
    case 'portal':
      return <Building2 className="w-5 h-5 text-emerald-700" />;
    case 'resizer':
      return <Camera className="w-5 h-5 text-blue-700" />;
    case 'studio':
      return <Layers className="w-5 h-5 text-cyan-700" />;
    case 'nid':
      return <IdCard className="w-5 h-5 text-emerald-700" />;
    case 'ecs':
      return <Landmark className="w-5 h-5 text-teal-700" />;
    default:
      return <FileText className="w-5 h-5 text-slate-700" />;
  }
};

export const ElectionOffice: React.FC<ElectionOfficeProps> = ({
  onBackToHub,
  onShowToast,
  onNavigateToTool,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCandidateForm, setActiveCandidateForm] = useState<CandidateFormQuery>(() =>
    readCandidateFormFromUrl()
  );

  React.useEffect(() => {
    clearCandidateDraftStorage();
    const onPopState = () => {
      setActiveCandidateForm(readCandidateFormFromUrl());
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const openCandidateForm = (form: CandidateFormQuery) => {
    setActiveCandidateForm(form);
    if (typeof window !== 'undefined') {
      const targetUrl = form ? `/tools/election-office?form=${form}` : '/tools/election-office';
      if (window.location.pathname + window.location.search !== targetUrl) {
        window.history.pushState(null, '', targetUrl);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const matchesSearch = (item: ElectionHubLinkItem) => {
    if (!normalizedQuery) return true;
    return (
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.description.toLowerCase().includes(normalizedQuery) ||
      item.badge.toLowerCase().includes(normalizedQuery) ||
      item.keywords.some((kw) => kw.toLowerCase().includes(normalizedQuery))
    );
  };

  const filteredForms = useMemo(
    () => ELECTION_OFFICE_FORM_LINKS.filter(matchesSearch),
    [normalizedQuery]
  );

  const filteredOfficial = useMemo(
    () => ELECTION_OFFICE_OFFICIAL_LINKS.filter(matchesSearch),
    [normalizedQuery]
  );

  const filteredRelated = useMemo(
    () => ELECTION_OFFICE_RELATED_LINKS.filter(matchesSearch),
    [normalizedQuery]
  );

  const totalMatches = filteredForms.length + filteredOfficial.length + filteredRelated.length;

  if (activeCandidateForm === 'ka-2') {
    return (
      <React.Suspense
        fallback={
          <div className="min-h-[60vh] flex items-center justify-center p-8 text-sm font-bold text-slate-600">
            মনোনয়ন ফরম-ক-২ সহায়ক খসড়া লোড হচ্ছে...
          </div>
        }
      >
        <NominationFormKa2
          onBackToHub={() => openCandidateForm(null)}
          onShowToast={onShowToast}
          onSwitchToFormDha={() => openCandidateForm('form-dha')}
        />
      </React.Suspense>
    );
  }

  if (activeCandidateForm === 'form-dha') {
    return (
      <React.Suspense
        fallback={
          <div className="min-h-[60vh] flex items-center justify-center p-8 text-sm font-bold text-slate-600">
            নির্বাচনি ব্যয় বিবরণী ফরম-ঢ সহায়ক খসড়া লোড হচ্ছে...
          </div>
        }
      >
        <ElectionExpenseFormDha
          onBackToHub={() => openCandidateForm(null)}
          onShowToast={onShowToast}
          onSwitchToKa2={() => openCandidateForm('ka-2')}
        />
      </React.Suspense>
    );
  }

  const handleInternalCardClick = (e: React.MouseEvent<HTMLAnchorElement>, item: ElectionHubLinkItem) => {
    // Deep links with query parameters (e.g. /tools/all-form-fillup?template=...)
    // must perform a real navigation so AllFormFillup mounts and pre-selects the template.
    if (item.href.includes('?') || !onNavigateToTool) {
      return;
    }
    const match = item.href.match(/^\/tools\/([a-z0-9-]+)$/);
    if (match && match[1]) {
      e.preventDefault();
      onNavigateToTool(match[1]);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      {/* Hub Hero Header */}
      <header className="bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-900 text-white border-b border-emerald-800/60 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-5">
          {/* Top Action Row: Back + Home */}
          <div className="flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onBackToHub}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs sm:text-sm font-bold transition cursor-pointer active:scale-95"
                aria-label="পিছনে যান"
              >
                <ArrowLeft className="w-4 h-4 text-emerald-300" />
                <span>পিছনে যান</span>
              </button>
              <a
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  onBackToHub();
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-bold transition active:scale-95 no-underline"
                aria-label="হোমে ফিরে যান"
              >
                <Home className="w-4 h-4" />
                <span>হোম</span>
              </a>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-[11px] font-bold text-emerald-100">
              <Landmark className="w-3.5 h-3.5 text-emerald-300" />
              <span>১০০% ফ্রি সহায়ক টুল হাব • বেসরকারি উদ্যোগ</span>
            </span>
          </div>

          {/* Title & Intro */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white p-1.5 shadow-lg shrink-0 flex items-center justify-center">
              <GovOfficeLogo officeId="election-commission" size="md" alt="নির্বাচন অফিস সহায়ক প্রতীক" />
            </div>
            <div className="space-y-1.5">
              {/* Visual hero title (page-level single semantic H1 is rendered in top navbar) */}
              <h2 className="text-xl sm:text-3xl font-extrabold text-white tracking-tight leading-snug">
                Election Office – নির্বাচন অফিস ও NID সেবা
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100/90 max-w-3xl leading-relaxed">
                ভোটার স্থানান্তর, এনআইডি (NID) সংশোধনের তথ্য-সহকারী, প্রত্যয়নপত্র এবং বাংলাদেশ নির্বাচন কমিশন সংক্রান্ত প্রয়োজনীয় ফরম ও অফিসিয়াল ওয়েবসাইটের লিংক—সবকিছু এক জায়গায় সাজানো।
              </p>
            </div>
          </div>

          {/* Search Input */}
          <div className="max-w-2xl relative">
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="ফরম বা সেবা খুঁজুন (যেমন: ফরম-১৩, NID সংশোধন, voter transfer, প্রত্যয়ন, সার্ভার কপি)..."
              aria-label="নির্বাচন অফিস সেবা ও ফরম সার্চ করুন"
              className="w-full pl-12 pr-10 py-3 rounded-2xl bg-white text-slate-900 placeholder:text-slate-500 text-sm sm:text-base font-medium shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer"
                aria-label="সার্চ মুছুন"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Section Quick Navigation */}
          <nav aria-label="নির্বাচন অফিস বিভাগ" className="flex flex-wrap gap-2 text-xs font-bold">
            <a
              href="#candidate-helper-forms"
              className="px-3 py-1.5 rounded-xl bg-amber-500/25 hover:bg-amber-500/35 text-amber-100 border border-amber-300/40 no-underline transition"
            >
              প্রার্থী সহায়ক ফরম (খসড়া)
            </a>
            <a
              href="#nid-assistant"
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 no-underline transition"
            >
              NID সংশোধন সহকারী
            </a>
            <a
              href="#voter-forms"
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 no-underline transition"
            >
              ভোটার সেবা ও ফরম ({ELECTION_OFFICE_FORM_LINKS.length})
            </a>
            <a
              href="#official-links"
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 no-underline transition"
            >
              অফিসিয়াল ওয়েবসাইট
            </a>
            <a
              href="#related-tools"
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/15 no-underline transition"
            >
              সম্পর্কিত টুল
            </a>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-10 flex-1">
        {/* Trust & Official Disclaimer Box */}
        <aside
          aria-label="গুরুত্বপূর্ণ সতর্কতা"
          className="bg-amber-50 border-2 border-amber-300 rounded-2xl p-4 sm:p-5 flex items-start gap-3 shadow-xs"
        >
          <ShieldAlert className="w-6 h-6 text-amber-700 shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-amber-950 font-semibold leading-relaxed m-0">
            সতর্কতা: MoSaFa Tools কোনো সরকারি ওয়েবসাইট নয়। এটি শুধু ফরম তৈরি ও তথ্য জানার সহায়ক টুল। NID সংশোধন, ভোটার স্থানান্তরসহ সব মূল আবেদন নির্বাচন কমিশনের অফিসিয়াল ওয়েবসাইট ও উপজেলা নির্বাচন অফিসের মাধ্যমে করতে হবে। কারো কাছে OTP, পাসওয়ার্ড বা টাকা দেবেন না।
          </p>
        </aside>

        {/* Featured Active-Election Section: Candidate Helper Forms (Draft) */}
        <section
          id="candidate-helper-forms"
          aria-labelledby="candidate-helper-forms-heading"
          className="scroll-mt-20"
        >
          <div className="rounded-3xl border-[3px] border-emerald-600 bg-white shadow-2xl shadow-emerald-950/15 overflow-hidden ring-4 ring-emerald-500/15">
            {/* High-Contrast Featured Header Band */}
            <div className="bg-gradient-to-r from-emerald-900 via-teal-800 to-emerald-950 px-5 sm:px-7 py-5 sm:py-6 text-white">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold px-3 py-1 rounded-full bg-amber-400 text-slate-950 shadow-sm">
                      <span className="w-2 h-2 rounded-full bg-rose-600 animate-pulse" aria-hidden="true" />
                      <span>চলমান নির্বাচন — বিশেষ সহায়ক সেকশন</span>
                    </span>
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-white/15 text-amber-200 border border-amber-300/40">
                      খসড়া — দাখিলের জন্য নয়
                    </span>
                  </div>
                  <h2
                    id="candidate-helper-forms-heading"
                    className="text-xl sm:text-2xl lg:text-[26px] font-black text-white flex items-center gap-2.5 tracking-tight"
                  >
                    <FileSpreadsheet className="w-6 h-6 sm:w-7 sm:h-7 text-amber-300 shrink-0" />
                    <span>প্রার্থী সহায়ক ফরম (খসড়া)</span>
                  </h2>
                  <p className="text-xs sm:text-sm text-emerald-50 font-medium leading-relaxed max-w-3xl">
                    এটি মূল ফরম নয় — প্রার্থীদের লেখার সহায়ক খসড়া। মূল ফরম নির্বাচন অফিস থেকে সংগ্রহ করে হাতে পূরণ করে জমা দিতে হবে।
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 self-start lg:self-center shrink-0">
                  <span className="text-xs font-extrabold text-emerald-950 bg-emerald-100 border border-emerald-200 px-3.5 py-1.5 rounded-full shadow-xs">
                    ২টি খসড়া ফরম • ১০০% ফ্রি
                  </span>
                </div>
              </div>
            </div>

            {/* Highlighted Action Cards */}
            <div className="p-5 sm:p-6 bg-gradient-to-b from-emerald-50/70 via-white to-amber-50/40 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                <a
                  href="/tools/election-office?form=ka-2"
                  onClick={(e) => {
                    e.preventDefault();
                    openCandidateForm('ka-2');
                  }}
                  className="group bg-emerald-50/80 hover:bg-white rounded-2xl border-2 border-emerald-500/70 hover:border-emerald-600 p-5 sm:p-6 shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-5 no-underline text-inherit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-700 text-white shadow-md shadow-emerald-900/20 flex items-center justify-center shrink-0">
                        <FileText className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-400">
                        খসড়া — দাখিলের জন্য নয়
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-black text-slate-900 group-hover:text-emerald-800 transition-colors leading-snug">
                        মনোনয়ন ফরম-ক-২ সহায়ক — সাধারণ আসনের সদস্য
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-700 mt-1.5 leading-relaxed">
                        প্রস্তাবকারী, সমর্থনকারী, প্রার্থীর ঘোষণা, বয়স অটো-হিসাব, সন্তানাদির ডায়নামিক ছক এবং সবুজ/সাদা-কালো থিম সহ ৬ পৃষ্ঠার ওয়াটারমার্কযুক্ত খসড়া।
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 group-hover:bg-emerald-800 text-white text-xs sm:text-sm font-extrabold shadow-sm transition-colors">
                    <span>খসড়া ফরম পূরণ করুন</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </a>

                <a
                  href="/tools/election-office?form=form-dha"
                  onClick={(e) => {
                    e.preventDefault();
                    openCandidateForm('form-dha');
                  }}
                  className="group bg-indigo-50/80 hover:bg-white rounded-2xl border-2 border-indigo-500/70 hover:border-indigo-600 p-5 sm:p-6 shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all flex flex-col justify-between gap-5 no-underline text-inherit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-600"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2 flex-wrap">
                      <div className="w-12 h-12 rounded-2xl bg-indigo-700 text-white shadow-md shadow-indigo-900/20 flex items-center justify-center shrink-0">
                        <Calculator className="w-6 h-6" />
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-100 text-amber-950 border border-amber-400">
                        খসড়া — দাখিলের জন্য নয়
                      </span>
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-black text-slate-900 group-hover:text-indigo-800 transition-colors leading-snug">
                        নির্বাচনি ব্যয় বিবরণী ফরম-ঢ সহায়ক
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-700 mt-1.5 leading-relaxed">
                        সম্ভাব্য আয়ের উৎস (ক–চ) ও ব্যয়ের খাত (ক–ণ), স্বয়ংক্রিয় যোগফল, ব্যয়&gt;আয় সতর্কতা এবং ৫ পৃষ্ঠার ওয়াটারমার্কযুক্ত খসড়া প্রিন্ট/PDF।
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-2 px-4 py-2.5 rounded-xl bg-indigo-700 group-hover:bg-indigo-800 text-white text-xs sm:text-sm font-extrabold shadow-sm transition-colors">
                    <span>খসড়া ফরম পূরণ করুন</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </a>
              </div>
              <p className="text-[11px] sm:text-xs font-semibold text-emerald-950 bg-emerald-100/70 border border-emerald-200 rounded-xl px-3.5 py-2 text-center m-0">
                কোনো ডেমো ডাটা নেই — প্রতিবার পেজ রিফ্রেশ করলে সব ঘর সম্পূর্ণ ফাঁকা হয়ে যাবে এবং কোনো তথ্য সার্ভারে পাঠানো হয় না।
              </p>
            </div>
          </div>
        </section>

        {/* Empty Search State */}
        {normalizedQuery && totalMatches === 0 && (
          <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center max-w-lg mx-auto space-y-3 shadow-xs">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900">
              "{searchQuery}" এর জন্য কোনো ফরম বা লিংক পাওয়া যায়নি
            </h3>
            <p className="text-xs text-slate-500">
              বাংলা বা ইংরেজি কিওয়ার্ড দিয়ে চেষ্টা করুন। যেমন: ফরম-১৩, ফরম-২, NID, প্রত্যয়ন, সার্ভার কপি বা passport।
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-bold transition cursor-pointer"
            >
              সব সেবা দেখুন
            </button>
          </div>
        )}

        {/* Section 2: Voter Services & Forms */}
        {filteredForms.length > 0 && (
          <section id="voter-forms" aria-labelledby="voter-forms-heading" className="space-y-4 scroll-mt-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-slate-200 pb-3">
              <div>
                <h2 id="voter-forms-heading" className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-emerald-700" />
                  <span>ভোটার সেবা ও ফরম</span>
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                  নির্ধারিত ফরম ও প্রত্যয়নপত্র সরাসরি খুলে তথ্য পূরণ, A4 প্রিভিউ ও প্রিন্ট করুন
                </p>
              </div>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full self-start sm:self-auto">
                {filteredForms.length}টি ফরম
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredForms.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleInternalCardClick(e, item)}
                  className="group bg-white rounded-2xl border border-slate-200 hover:border-emerald-400 p-5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-4 no-underline text-inherit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="w-11 h-11 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                        {renderCardIcon(item.iconKey)}
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {item.badge}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-emerald-700 transition-colors leading-snug">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-bold text-emerald-700">
                    <span>ফরম খুলুন</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Section 1: NID Correction Assistant (Reused from NidSimpleFormat) */}
        <section id="nid-assistant" aria-labelledby="nid-assistant-heading" className="space-y-4 scroll-mt-20">
          <div className="bg-white rounded-3xl border border-slate-200 p-4 sm:p-6 shadow-xs space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-6 h-6 text-emerald-700" />
                </div>
                <div>
                  <h2 id="nid-assistant-heading" className="text-lg sm:text-xl font-extrabold text-slate-900">
                    NID সংশোধন সহকারী
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-600 mt-0.5 leading-relaxed">
                    নাম, পিতা-মাতার নাম, জন্মতারিখ, ঠিকানা বা অন্যান্য তথ্য সংশোধনে কোন কাগজপত্র ও আনুমানিক ফি প্রয়োজন—নিচের সহায়ক ছক থেকে দেখে নিন।
                  </p>
                </div>
              </div>
              <a
                href="https://services.nidw.gov.bd/"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition self-start md:self-center no-underline shrink-0"
              >
                <span>services.nidw.gov.bd</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs text-slate-700 font-medium">
              নোট: নিচে দেখানো ফি ও নিয়মাবলী পূর্বের তথ্য অনুযায়ী দেওয়া হয়েছে। সর্বশেষ তথ্য অফিসিয়াল ওয়েবসাইটে যাচাই করুন।
            </div>

            <NidSimpleFormat onShowToast={onShowToast || (() => {})} />
          </div>
        </section>

        {/* Section 3: Official Websites */}
        {filteredOfficial.length > 0 && (
          <section id="official-links" aria-labelledby="official-links-heading" className="space-y-4 scroll-mt-20">
            <div className="border-b border-slate-200 pb-3">
              <h2 id="official-links-heading" className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <Landmark className="w-5 h-5 text-teal-700" />
                <span>অফিসিয়াল ওয়েবসাইট</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                চূড়ান্ত আবেদন, ফি পরিশোধ ও সর্বশেষ বিজ্ঞপ্তির জন্য সরাসরি সরকারি পোর্টালে যান
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredOfficial.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group bg-white rounded-2xl border-2 border-teal-200 hover:border-teal-500 p-5 shadow-xs hover:shadow-md transition-all flex items-start justify-between gap-4 no-underline text-inherit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center shrink-0">
                      {renderCardIcon(item.iconKey)}
                    </div>
                    <div className="space-y-1">
                      <span className="inline-block text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200">
                        {item.badge}
                      </span>
                      <h3 className="text-sm sm:text-base font-extrabold text-slate-900 group-hover:text-teal-700 transition-colors">
                        {item.title}
                      </h3>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {item.description}
                      </p>
                      <span className="block text-[11px] font-mono text-teal-700 break-all pt-1">
                        {item.href}
                      </span>
                    </div>
                  </div>
                  <ExternalLink className="w-4 h-4 text-teal-600 shrink-0 mt-1" />
                </a>
              ))}
            </div>
          </section>
        )}

        {/* Section 4: Related Tools */}
        {filteredRelated.length > 0 && (
          <section id="related-tools" aria-labelledby="related-tools-heading" className="space-y-4 scroll-mt-20">
            <div className="border-b border-slate-200 pb-3">
              <h2 id="related-tools-heading" className="text-lg sm:text-xl font-extrabold text-slate-900 flex items-center gap-2">
                <Layers className="w-5 h-5 text-indigo-700" />
                <span>সম্পর্কিত টুল</span>
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                আবেদনের আগে ছবি-স্বাক্ষর সাইজ, আইডি কার্ড এক পেজে প্রিন্ট বা অন্যান্য সরকারি ফরমের জন্য সহায়ক টুল
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {filteredRelated.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handleInternalCardClick(e, item)}
                  className="group bg-white rounded-2xl border border-slate-200 hover:border-indigo-400 p-4 shadow-xs hover:shadow-md transition-all flex flex-col justify-between gap-3 no-underline text-inherit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
                        {renderCardIcon(item.iconKey)}
                      </div>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
                        {item.badge}
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-slate-900 group-hover:text-indigo-700 transition-colors leading-snug">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-xs font-bold text-indigo-700">
                    <span>টুল খুলুন</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </a>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
