import React, { useState, useEffect } from 'react';
import {
  Heart,
  Keyboard,
  Calendar,
  FileText,
  Coins,
  Sparkles,
  MessageSquareHeart,
  Search,
  CheckCircle,
  Zap,
  Lock,
  Smartphone,
  Palette,
  Compass,
  Users,
  RotateCw,
  Brain,
  Wallet,
  Receipt,
  UserCheck,
  BookOpen,
  Bus,
  QrCode,
  GraduationCap,
  Shuffle,
  Share2,
  ArrowLeft,
  Languages,
  PenTool,
  Laptop,
  Globe,
  Radio,
  RefreshCw,
  Files,
  Hand,
  Building2,
  Video,
  Camera,
  Home,
  Briefcase,
  Layers,
  Store,
  Landmark,
} from 'lucide-react';
import { usePWAInstall } from './hooks/usePWAInstall';
import { useAppUpdateSync } from './hooks/useAppUpdateSync';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { FloatingParticles } from './components/FloatingParticles';
import { MobileInstallModal } from './components/MobileInstallModal';
import { SharePortalModal } from './components/SharePortalModal';
import { LiveUpdateModal } from './components/LiveUpdateModal';
import { DailySpinModal } from './components/DailySpinModal';
import { AuthModal } from './components/AuthModal';
import { LOGIN_ENABLED } from './config';
import { WelcomeAuthScreen } from './components/auth/WelcomeAuthScreen';
import { FloatingSpinInvitation } from './components/FloatingSpinInvitation';
import { WalletModal } from './components/WalletModal';
import { DeveloperContactModal } from './components/DeveloperContactModal';
import { AdminPanelModal } from './components/AdminPanelModal';
import { ToolsNoticeBanner } from './components/ToolsNoticeBanner';
import { UserReviewsMarquee } from './components/UserReviewsMarquee';
import { ShareButtons } from './components/ShareButtons';
import { SeoArticle } from './components/SeoArticle';
import { ToolVisualLogo } from './components/ToolVisualLogo';
import { useAuth } from './context/AuthContext';
import { isCurrentAdminUser } from './services/adminUserService';
import { APP_VERSION_CONFIG } from './versionConfig';
import { trackPageView, trackEvent } from './utils/analytics';
import { getToolSeoData, HOMEPAGE_SEO, generateSchemaJsonLd } from './data/seoToolsData';

// Resilient React.lazy wrapper that retries transient dynamic import failures
// (e.g. Vite dep re-optimization when HMR is disabled or stale chunk after deploy)
function lazyWithRetry<T extends React.ComponentType<any>>(
  factory: () => Promise<{ default: T }>,
  moduleKey: string
): React.LazyExoticComponent<T> {
  return React.lazy(async () => {
    try {
      const mod = await factory();
      try {
        sessionStorage.removeItem(`mosafa_chunk_retry_${moduleKey}`);
      } catch {}
      return mod;
    } catch (firstErr) {
      // Wait briefly and retry once in case Vite just finished optimizing a dep
      await new Promise((r) => setTimeout(r, 350));
      try {
        const mod = await factory();
        try {
          sessionStorage.removeItem(`mosafa_chunk_retry_${moduleKey}`);
        } catch {}
        return mod;
      } catch (secondErr) {
        const msg = secondErr instanceof Error ? secondErr.message : String(secondErr);
        const isChunkFetchError =
          /Failed to fetch dynamically imported module|Importing a module script failed|Loading chunk|Outdated Optimize Dep/i.test(
            msg
          );
        if (isChunkFetchError && typeof window !== 'undefined') {
          const retryKey = `mosafa_chunk_retry_${moduleKey}`;
          let alreadyReloaded = false;
          try {
            alreadyReloaded = sessionStorage.getItem(retryKey) === '1';
          } catch {}
          if (!alreadyReloaded) {
            try {
              sessionStorage.setItem(retryKey, '1');
            } catch {}
            window.location.reload();
            return new Promise<{ default: T }>(() => {});
          }
        }
        throw secondErr;
      }
    }
  });
}

// Lazy-loaded 28 Tools for optimal bundle performance & lightning-fast initial page load
const TypingTest = lazyWithRetry(() => import('./components/TypingTest').then((m) => ({ default: m.TypingTest })), 'TypingTest');
const AgeCalculator = lazyWithRetry(() => import('./components/AgeCalculator').then((m) => ({ default: m.AgeCalculator })), 'AgeCalculator');
const BanglaStatusHub = lazyWithRetry(() => import('./components/BanglaStatusHub').then((m) => ({ default: m.BanglaStatusHub })), 'BanglaStatusHub');

const PosterStudio = lazyWithRetry(() => import('./components/PosterStudio').then((m) => ({ default: m.PosterStudio })), 'PosterStudio');
const RandomPickerWheel = lazyWithRetry(() => import('./components/RandomPickerWheel').then((m) => ({ default: m.RandomPickerWheel })), 'RandomPickerWheel');
const BanglaQuiz = lazyWithRetry(() => import('./components/BanglaQuiz').then((m) => ({ default: m.BanglaQuiz })), 'BanglaQuiz');
const DailyHishab = lazyWithRetry(() => import('./components/DailyHishab').then((m) => ({ default: m.DailyHishab })), 'DailyHishab');
const LifeReceipt = lazyWithRetry(() => import('./components/LifeReceipt').then((m) => ({ default: m.LifeReceipt })), 'LifeReceipt');
const NameReveal = lazyWithRetry(() => import('./components/NameReveal').then((m) => ({ default: m.NameReveal })), 'NameReveal');
const GolpoGhor = lazyWithRetry(() => import('./components/GolpoGhor').then((m) => ({ default: m.GolpoGhor })), 'GolpoGhor');
const PrepaidMeterHelper = lazyWithRetry(() => import('./components/PrepaidMeterHelper').then((m) => ({ default: m.PrepaidMeterHelper })), 'PrepaidMeterHelper');
const BangladeshMap = lazyWithRetry(() => import('./components/BangladeshMap').then((m) => ({ default: m.BangladeshMap })), 'BangladeshMap');
const VoterTransferForm = lazyWithRetry(() => import('./components/VoterTransferForm').then((m) => ({ default: m.VoterTransferForm })), 'VoterTransferForm');
const CVMaker = lazyWithRetry(() => import('./components/CVMaker').then((m) => ({ default: m.CVMaker })), 'CVMaker');
const StudyMateBD = lazyWithRetry(() => import('./components/StudyMateBD').then((m) => ({ default: m.StudyMateBD })), 'StudyMateBD');
const InvoiceMaker = lazyWithRetry(() => import('./components/InvoiceMaker').then((m) => ({ default: m.InvoiceMaker })), 'InvoiceMaker');
const BanglaTextConverter = lazyWithRetry(() => import('./components/bangla-converter/BanglaTextConverter').then((m) => ({ default: m.BanglaTextConverter })), 'BanglaTextConverter');
const ApplicationWriter = lazyWithRetry(() => import('./components/application-writer/ApplicationWriter').then((m) => ({ default: m.ApplicationWriter })), 'ApplicationWriter');
const PDFToolkit = lazyWithRetry(() => import('./components/pdf-toolkit/PDFToolkit').then((m) => ({ default: m.PDFToolkit })), 'PDFToolkit');
const PalmistryAI = lazyWithRetry(() => import('./components/PalmistryAI').then((m) => ({ default: m.PalmistryAI })), 'PalmistryAI');
const BdOnlinePortal = lazyWithRetry(() => import('./components/BdOnlinePortal').then((m) => ({ default: m.BdOnlinePortal })), 'BdOnlinePortal');
const ContentCreatorStudio = lazyWithRetry(() => import('./components/ContentCreatorStudio').then((m) => ({ default: m.ContentCreatorStudio })), 'ContentCreatorStudio');
const EntrepreneurJourney = lazyWithRetry(() => import('./components/EntrepreneurJourney').then((m) => ({ default: m.EntrepreneurJourney })), 'EntrepreneurJourney');
const AllFormFillup = lazyWithRetry(() => import('./components/all-form-fillup/AllFormFillup').then((m) => ({ default: m.AllFormFillup })), 'AllFormFillup');
const JobPhotoSignatureResizer = lazyWithRetry(() => import('./components/job-resizer/JobPhotoSignatureResizer').then((m) => ({ default: m.JobPhotoSignatureResizer })), 'JobPhotoSignatureResizer');
const UltraDigitalStudio = lazyWithRetry(() => import('./components/ultra-studio/UltraDigitalStudio').then((m) => ({ default: m.UltraDigitalStudio })), 'UltraDigitalStudio');
const LegalPagesModal = lazyWithRetry(() => import('./components/legal/LegalPagesModal').then((m) => ({ default: m.LegalPagesModal })), 'LegalPagesModal');
const LegalPageBody = lazyWithRetry(() => import('./components/legal/LegalPagesModal').then((m) => ({ default: m.LegalPageBody })), 'LegalPageBody');
const MyDigitalShopApp = lazyWithRetry(() => import('./shop/MyDigitalShopApp').then((m) => ({ default: m.MyDigitalShopApp })), 'MyDigitalShopApp');
const ElectionOffice = lazyWithRetry(() => import('./components/election-office/ElectionOffice').then((m) => ({ default: m.ElectionOffice })), 'ElectionOffice');

export type LegalPageId = 'about' | 'contact' | 'privacy' | 'terms' | null;

export type ToolId =
  | 'ultra-digital-studio'
  | 'id-card-joiner'
  | 'job-photo-signature-resizer'
  | 'studymate-bd'
  | 'all-form-fillup'
  | 'entrepreneur-journey'
  | 'typing-test'
  | 'age-calc'
  | 'bangla-status'
  | 'poster-studio'
  | 'random-picker'
  | 'bangla-quiz'
  | 'daily-hishab'
  | 'life-receipt'
  | 'name-reveal'
  | 'golpo-ghor'
  | 'prepaid-meter'
  | 'bangladesh-map'
  | 'voter-transfer-form'
  | 'cv-maker'
  | 'invoice-maker'
  | 'bangla-text-converter'
  | 'application-writer'
  | 'pdf-toolkit'
  | 'palmistry-ai'
  | 'bd-online-portal'
  | 'election-office'
  | 'content-creator-studio'
  | 'my-digital-shop'
  | null;

export const VALID_TOOL_IDS: readonly ToolId[] = [
  'ultra-digital-studio',
  'id-card-joiner',
  'job-photo-signature-resizer',
  'studymate-bd',
  'all-form-fillup',
  'typing-test',
  'age-calc',
  'bangla-status',
  'poster-studio',
  'random-picker',
  'bangla-quiz',
  'daily-hishab',
  'life-receipt',
  'name-reveal',
  'golpo-ghor',
  'prepaid-meter',
  'bangladesh-map',
  'voter-transfer-form',
  'cv-maker',
  'invoice-maker',
  'bangla-text-converter',
  'application-writer',
  'pdf-toolkit',
  'palmistry-ai',
  'bd-online-portal',
  'election-office',
  'content-creator-studio',
  'entrepreneur-journey',
  'my-digital-shop',
];

export const getInitialToolFromUrl = (): ToolId => {
  if (typeof window === 'undefined') return null;
  try {
    // 1. Path-based modern SEO URL: /tools/:slug
    const pathname = window.location.pathname;
    const pathMatch = pathname.match(/^\/tools\/([a-zA-Z0-9_-]+)\/?$/);
    if (pathMatch && pathMatch[1]) {
      const slug = pathMatch[1].toLowerCase();
      if (slug === 'ai-id-card-maker' || slug === 'id-card-joiner') {
        return 'ultra-digital-studio';
      }
      if (VALID_TOOL_IDS.includes(slug as ToolId)) {
        return slug as ToolId;
      }
    }

    // 2. Query-based legacy URL fallback: ?tool=:slug
    const params = new URLSearchParams(window.location.search);
    const toolParam = params.get('tool');
    if (toolParam) {
      const lower = toolParam.toLowerCase();
      if (lower === 'ai-id-card-maker' || lower === 'id-card-joiner') {
        try {
          window.history.replaceState({ tool: 'ultra-digital-studio' }, '', `/tools/ultra-digital-studio`);
        } catch {}
        return 'ultra-digital-studio';
      }
      if (VALID_TOOL_IDS.includes(toolParam as ToolId)) {
        // Migrate browser URL to the modern SEO route cleanly without full reload
        try {
          window.history.replaceState({ tool: toolParam }, '', `/tools/${toolParam}`);
        } catch {}
        return toolParam as ToolId;
      }
    }
  } catch {
    // fallback
  }
  return null;
};

export const getInitialLegalPageFromUrl = (): LegalPageId => {
  if (typeof window === 'undefined') return null;
  try {
    const pathname = window.location.pathname;
    const legalMatch = pathname.match(/^\/(about|contact|privacy|terms)\/?$/i);
    if (legalMatch && legalMatch[1]) {
      return legalMatch[1].toLowerCase() as LegalPageId;
    }
  } catch {
    // fallback
  }
  return null;
};

export type DeviceSector = 'all' | 'desktop' | 'mobile';

export type ToolCategory =
  | 'all'
  | 'government'
  | 'office'
  | 'business'
  | 'education'
  | 'creative'
  | 'lifestyle';

export interface CategoryInfo {
  id: ToolCategory;
  name: string;
  banglaName: string;
  icon: string;
  description: string;
}

export const TOOL_CATEGORIES: CategoryInfo[] = [
  {
    id: 'all',
    name: 'All Tools',
    banglaName: 'সকল টুলস',
    icon: '🌐',
    description: 'মোসাফার সকল ২৮টি ডিজিটাল টুলস',
  },
  {
    id: 'government',
    name: 'Government & Citizen Services',
    banglaName: 'সরকারি সেবা ও ফরম',
    icon: '🏛️',
    description: 'বাংলাদেশ সরকারি ডিরেক্টরি, এনআইডি, ফরম ফিলআপ ও বিদ্যুৎ মিটার সেবা',
  },
  {
    id: 'office',
    name: 'Office & Career Builder',
    banglaName: 'অফিস ও ক্যারিয়ার',
    icon: '💼',
    description: 'প্রফেশনাল সিভি, চাকরির ছবি ও স্বাক্ষর সাইজার, আবেদনপত্র ও পিডিএফ টুলকিট',
  },
  {
    id: 'business',
    name: 'Business, Finance & Entrepreneur',
    banglaName: 'ব্যবসা ও হিসাব',
    icon: '📊',
    description: 'ক্যাশ মেমো ও ইনভয়েস, দৈনিক আয়-ব্যয় ট্র্যাকার, উদ্যোক্তা গাইড ও ইউনিকোড কনভার্টার',
  },
  {
    id: 'education',
    name: 'Education, Learning & Skills',
    banglaName: 'শিক্ষা ও দক্ষতা',
    icon: '🎓',
    description: 'এআই টিউটর, লিপি টাইপিং স্পিড টেস্ট, বাংলা কুইজ ও ৬৪ জেলা ভ্রমণ মানচিত্র',
  },
  {
    id: 'creative',
    name: 'Creative & Social Studio',
    banglaName: 'ক্রিয়েটিভ স্টুডিও',
    icon: '🎨',
    description: 'বাংলা ক্যাপশন হাব, এআই ফটো স্ট্যাটাস ও ফ্রেম, কনটেন্ট ক্রিয়েটর স্টুডিও ও গল্পের ঘর',
  },
  {
    id: 'lifestyle',
    name: 'Lifestyle, Travel & Entertainment',
    banglaName: 'লাইফস্টাইল ও বিনোদন',
    icon: '✨',
    description: 'নিখুঁত বয়স ক্যালকুলেটর, লাকি হুইল, জীবন হিসাব, নামের গোপন গল্প ও এআই হস্তরেখা',
  },
];

export interface ToolCardInfo {
  id: ToolId;
  title: string;
  badge: string;
  badgeColor: string;
  category: ToolCategory;
  iconBg: string;
  icon: React.ReactNode;
  description: string;
  deviceTarget: 'desktop' | 'mobile' | 'both';
  deviceTag?: string;
  keywords: string[];
}

export default function App() {
  const [activeTool, setActiveTool] = useState<ToolId>(getInitialToolFromUrl);
  const [activeLegalPage, setActiveLegalPage] = useState<LegalPageId>(getInitialLegalPageFromUrl);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeCategory, setActiveCategory] = useState<ToolCategory>('all');
  const [deviceSector, setDeviceSector] = useState<DeviceSector>('all');
  const [isMobileInstallOpen, setIsMobileInstallOpen] = useState<boolean>(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [isLiveUpdateModalOpen, setIsLiveUpdateModalOpen] = useState<boolean>(false);
  const [isSpinModalOpen, setIsSpinModalOpen] = useState<boolean>(false);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [isWalletModalOpen, setIsWalletModalOpen] = useState<boolean>(false);
  const [authBonusPrompt, setAuthBonusPrompt] = useState<number | null>(null);
  const [isDeveloperModalOpen, setIsDeveloperModalOpen] = useState<boolean>(false);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState<boolean>(false);
  const [isLegalModalOpen, setIsLegalModalOpen] = useState<boolean>(false);
  const [legalModalTab, setLegalModalTab] = useState<'about' | 'contact' | 'privacy' | 'terms'>('about');

  const { user, isLoggedIn, canSpinToday } = useAuth();

  // Secret 5-click Easter Egg on "The MoSaFa Tools" brand text
  const navSecretClicksRef = React.useRef(0);
  const navSecretTimerRef = React.useRef<any>(null);

  const openAdminPanelSafely = (withToast = false) => {
    if (!isLoggedIn || !user || !isCurrentAdminUser()) {
      return;
    }
    setIsAdminModalOpen(true);
    if (withToast) {
      showToast('কন্ট্রোল প্যানেল খোলা হয়েছে 🔓', '⚙️');
    }
  };

  const handleNavSecretAdmin = () => {
    navSecretClicksRef.current += 1;
    if (navSecretTimerRef.current) {
      clearTimeout(navSecretTimerRef.current);
    }
    if (navSecretClicksRef.current >= 5) {
      navSecretClicksRef.current = 0;
      openAdminPanelSafely(false);
      return;
    }
    navSecretTimerRef.current = setTimeout(() => {
      navSecretClicksRef.current = 0;
    }, 1600);
  };

  useEffect(() => {
    if (isAdminModalOpen && (!isLoggedIn || !user || !isCurrentAdminUser())) {
      setIsAdminModalOpen(false);
    }
  }, [isAdminModalOpen, user, isLoggedIn]);
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const updateSync = useAppUpdateSync();

  // Guest entry state: tracks if visitor skipped initial auth screen OR entered directly via a tool or legal URL
  const [hasGuestEntered, setHasGuestEntered] = useState<boolean>(() => {
    // LOGIN_ENABLED=false: everyone counts as a guest — the welcome/login
    // gate and the delayed login popup never appear.
    if (!LOGIN_ENABLED) return true;
    try {
      if (sessionStorage.getItem('mosafa_guest_entered') === 'true') {
        return true;
      }
      // If visitor opens any direct Tool or Legal URL, activate guest access immediately
      if (getInitialToolFromUrl() !== null || getInitialLegalPageFromUrl() !== null) {
        sessionStorage.setItem('mosafa_guest_entered', 'true');
        return true;
      }
      return false;
    } catch {
      return false;
    }
  });

  // Guarantee guest access is marked as active whenever any tool or legal page is loaded
  useEffect(() => {
    if (activeTool || activeLegalPage) {
      try {
        sessionStorage.setItem('mosafa_guest_entered', 'true');
      } catch {}
      setHasGuestEntered(true);
    }
  }, [activeTool, activeLegalPage]);

  // Delayed Welcome Login Popup (appears after 2.5s on Homepage for first-time unauthenticated visitors)
  const [isDelayedAuthOpen, setIsDelayedAuthOpen] = useState<boolean>(false);

  useEffect(() => {
    // Only schedule if on Homepage, not logged in, and hasn't entered/skipped yet
    if (!activeTool && !activeLegalPage && !user && !hasGuestEntered) {
      const timer = setTimeout(() => {
        setIsDelayedAuthOpen(true);
      }, 2500);
      return () => clearTimeout(timer);
    } else {
      setIsDelayedAuthOpen(false);
    }
  }, [activeTool, activeLegalPage, user, hasGuestEntered]);

  // Hidden owner entry while login is off: opening the site with
  // #admin-login in the URL still opens the login modal for the admin.
  useEffect(() => {
    if (!LOGIN_ENABLED && window.location.hash === '#admin-login') {
      setIsAuthModalOpen(true);
    }
  }, []);

  const handleSkipAuth = () => {
    try {
      sessionStorage.setItem('mosafa_guest_entered', 'true');
    } catch {}
    setHasGuestEntered(true);
    setIsDelayedAuthOpen(false);
  };

  // Toast notification state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastIcon, setToastIcon] = useState<string>('📋');

  // Read URL on popstate (browser back/forward navigation)
  useEffect(() => {
    const handleLocationChange = () => {
      const tool = getInitialToolFromUrl();
      const legal = getInitialLegalPageFromUrl();
      setActiveTool(tool);
      setActiveLegalPage(legal);
      window.scrollTo(0, 0);
    };

    window.addEventListener('popstate', handleLocationChange);
    return () => window.removeEventListener('popstate', handleLocationChange);
  }, []);

  const navigateToTool = (tool: ToolId) => {
    try {
      sessionStorage.setItem('mosafa_guest_entered', 'true');
    } catch {}
    setHasGuestEntered(true);
    const newUrl = tool ? `/tools/${tool}` : '/';
    window.history.pushState({ tool }, '', newUrl);
    setActiveLegalPage(null);
    setActiveTool(tool);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToLegalPage = (page: LegalPageId) => {
    try {
      sessionStorage.setItem('mosafa_guest_entered', 'true');
    } catch {}
    setHasGuestEntered(true);
    const newUrl = page ? `/${page}` : '/';
    window.history.pushState({ legal: page }, '', newUrl);
    setActiveTool(null);
    setActiveLegalPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const showToast = (message: string, icon = '📋') => {
    setToastMessage(message);
    setToastIcon(icon);
    setTimeout(() => {
      setToastMessage(null);
    }, 2800);
  };

  // Complete 28 Tools Registry organized by 6 approved categories
  const tools: ToolCardInfo[] = [
    // =========================================================================
    // 1. Government & Citizen Services (সরকারি সেবা ও ফরম - ৫টি টুল)
    // =========================================================================
    {
      id: 'election-office',
      title: 'Election Office (নির্বাচন অফিস ও NID সেবা)',
      badge: '🏛️ NID সংশোধন, ফরম-২, ফরম-১৩ ও ভোটার সেবা',
      badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      category: 'government',
      iconBg: 'from-emerald-600 via-teal-600 to-green-700',
      icon: <Landmark className="w-6 h-6 text-white" />,
      description:
        'NID সংশোধন সহকারী, ভোটার স্থানান্তর ফরম-১৩, ফরম-২, বায়োমেট্রিক ফরম-১, নতুন ভোটার প্রত্যয়নপত্র ও নির্বাচন অফিসের সকল সহায়ক সেবা এক জায়গায়, সম্পূর্ণ ফ্রি।',
      deviceTarget: 'both',
      deviceTag: '📱💻 কম্পিউটার ও মোবাইল ফ্রেন্ডলি',
      keywords: [
        'election office',
        'নির্বাচন অফিস',
        'nid সংশোধন',
        'ভোটার স্থানান্তর',
        'ফরম ১৩',
        'ফরম ২',
        'voter transfer',
        'nid correction',
        'নির্বাচন কমিশন',
        'নতুন ভোটার',
        'স্মার্ট কার্ড',
      ],
    },
    {
      id: 'bd-online-portal',
      title: 'MoSaFa BD Online Portal (বাংলাদেশ ডিরেক্টরি)',
      badge: '🏛️ সার্ভিস, জব পোর্টাল ও সরকারি সেবা',
      badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      category: 'government',
      iconBg: 'from-emerald-600 via-teal-600 to-indigo-700',
      icon: <Building2 className="w-6 h-6 text-white" />,
      description:
        'বাংলাদেশ সরকার ও বেসরকারি গুরুত্বপূর্ণ অনলাইন সেবা, চাকরির পোর্টাল, নির্বাচন কমিশন এনআইডি সহকারী এবং টেলিটক চাকরির ছবি ও স্বাক্ষর সাইজার এক ঠিকানায়!',
      deviceTarget: 'both',
      deviceTag: '📱💻 কম্পিউটার ও মোবাইল ফ্রেন্ডলি',
      keywords: [
        'bd online portal',
        'mosafa bd online portal',
        'বাংলাদেশ সার্ভিস পোর্টাল',
        'সরকারি সেবা',
        'jobs portal',
        'online jobs portal',
        'চাকরি পোর্টাল',
        'bdjobs',
        'mygov',
        'nid',
        'পাসপোর্ট',
        'bsp',
        'ড্রাইভিং লাইসেন্স',
        'খতিয়ান',
        'নামজারি',
        'রেলওয়ে টিকিট',
        'টেলিটক ছবি',
        'চাকরির ছবি ও স্বাক্ষর',
        'job photo resizer',
      ],
    },
    {
      id: 'all-form-fillup',
      title: 'MoSaFa All Form Fillup (সকল ফরম ফিলআপ ও রসিদ)',
      badge: '🔥 ফরম-২, ফরম-১৩, ভাড়ার রসিদ ও সকল ফরম',
      badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
      category: 'government',
      iconBg: 'from-rose-500 via-pink-600 to-indigo-600',
      icon: <FileText className="w-6 h-6 text-white" />,
      description:
        'এনআইডি সংশোধন ফরম-২, ভোটার স্থানান্তর ফরম-১৩, বাসা ভাড়ার রসিদ, বাড়ি ভাড়ার চুক্তিপত্র, ক্যাশ মেমো, ভর্তি ফরম ও কাস্টম ফরম তৈরি—তথ্য দিন, অটো ফরম তৈরি করুন। A4 PDF ও প্রিন্ট ডাউনলোড সুবিধা সহ!',
      deviceTarget: 'both',
      deviceTag: '📱💻 কম্পিউটার ও মোবাইল ফ্রেন্ডলি',
      keywords: [
        'all form fillup',
        'mosafa all form fillup',
        'ফরম ২',
        'ফরম-২',
        'এনআইডি সংশোধন',
        'জাতীয় পরিচয়পত্র সংশোধন',
        'ভোটার স্থানান্তর ফরম',
        'ফরম ১৩',
        'ফরম-১৩',
        'voter transfer form',
        'form 13',
        'form 2',
        'ভোটার এলাকা স্থানান্তর',
        'নির্বাচন কমিশন',
        'বাসা ভাড়ার রসিদ',
        'ভাড়ার রসিদ',
        'বাড়ি ভাড়ার চুক্তিপত্র',
        'চুক্তিপত্র',
        'বাসা ছাড়ার নোটিশ',
        'ভাড়াটিয়ার তথ্য ফরম',
        'ক্যাশ মেমো',
        'মানি রিসিট',
        'ভর্তি ফরম',
        'ছুটির আবেদন',
        'ফরম ফিলআপ',
        'form maker',
        'house rent receipt',
        'receipt',
      ],
    },
    {
      id: 'voter-transfer-form',
      title: 'ভোটার এলাকা স্থানান্তর ফরম-১৩ (Voter Transfer Form)',
      badge: '🏛️ নির্বাচন কমিশন ফরম-১৩',
      badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      category: 'government',
      iconBg: 'from-emerald-600 via-teal-600 to-cyan-700',
      icon: <FileText className="w-6 h-6 text-white" />,
      description:
        'বাংলাদেশ নির্বাচন কমিশনের ফরম-১৩ অনুযায়ী এক নির্বাচনী এলাকা থেকে অন্য এলাকায় ভোটার ঠিকানা ও এলাকা স্থানান্তর আবেদন ফরম সহজে তৈরি করুন। A4 সাইজে প্রিন্ট ও PDF ডাউনলোড!',
      deviceTarget: 'desktop',
      deviceTag: '💻 কম্পিউটার/ল্যাপটপে সেরা (ফরম-১৩ ও A4 প্রিন্ট)',
      keywords: [
        'voter transfer form',
        'form 13',
        'ফরম ১৩',
        'ফরম-১৩',
        'ভোটার স্থানান্তর ফরম',
        'ভোটার এলাকা স্থানান্তর',
        'ভোটার ঠিকানা পরিবর্তন',
        'নির্বাচন কমিশন',
        'nid স্থানান্তর',
        'voter form 13',
        'নির্বাচনী এলাকা পরিবর্তন',
      ],
    },
    {
      id: 'prepaid-meter',
      title: 'MoSaFa Prepaid Meter Helper (প্রিপেইড মিটার সহকারী)',
      badge: '⚡ মিটার কোড ও রিচার্জ',
      badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      category: 'government',
      iconBg: 'from-emerald-500 via-teal-600 to-cyan-700',
      icon: <Zap className="w-6 h-6 text-white" />,
      description:
        'বাংলাদেশের সকল বিতরণ কোম্পানি (DPDC, DESCO, BPDB, BREB, WZPDCL, NESCO) প্রিপেইড মিটারের শর্ট কোড, রিচার্জ হিসাব, ব্যালেন্স রানওয়ে ও সমস্যার সমাধান।',
      deviceTarget: 'mobile',
      deviceTag: '📱 মোবাইলে সেরা (মিটার বক্স কোড ও রিচার্জ)',
      keywords: [
        'প্রিপেইড মিটার',
        'prepaid meter',
        'মিটার কোড',
        'ডেসকো',
        'ডিপিডিসি',
        'পল্লী বিদ্যুৎ',
        'নেসকো',
        'ওজোপাডিকো',
        'পিডিবি',
        'রিচার্জ হিসাব',
        'বিদ্যুৎ মিটার',
      ],
    },

    // =========================================================================
    // 2. Office & Career Builder (অফিস ও ক্যারিয়ার)
    // =========================================================================
    {
      id: 'ultra-digital-studio',
      title: 'Ultra Digital Studio (আল্ট্রা ডিজিটাল স্টুডিও)',
      badge: '📸 অল-ইন-ওয়ান ডিজিটাল স্টুডিও',
      badgeColor: 'bg-cyan-50 text-cyan-800 border-cyan-200',
      category: 'office',
      iconBg: 'from-cyan-600 via-teal-600 to-indigo-700',
      icon: <Layers className="w-6 h-6 text-white" />,
      description:
        'স্মার্ট ডকুমেন্ট স্ক্যানার ও অটো A4 মেকার (মোবাইল ছবি সোজা ও ছায়ামুক্ত প্রিন্ট), আইডি কার্ড জয়নার (উভয় পাশ এক পেজে), পাসপোর্ট ও স্ট্যাম্প ফটো প্রিন্ট স্টুডিও!',
      deviceTarget: 'both',
      deviceTag: '📱💻 কম্পিউটার ও মোবাইল ফ্রেন্ডলি',
      keywords: [
        'ultra digital studio',
        'smart document scanner',
        'document scanner a4',
        'ডকুমেন্ট স্ক্যানার',
        'অটো a4 মেকার',
        'আল্ট্রা ডিজিটাল স্টুডিও',
        'ai id card maker',
        'id card joiner',
        'front and back to one page',
        'nid card print',
        'স্মার্ট কার্ড প্রিন্ট এক পেজে',
        'আইডি কার্ড জয়নার',
        'digital photo studio',
        'camscanner online',
        'job photo signature resizer',
        'job photo resizer',
        'signature resizer',
        'teletalk photo resizer',
        'টেলিটক ছবি সাইজ',
        'চাকরির ছবি সাইজ',
        '৩০০ গুণ ৩০০ ছবি',
        '৩০০ গুণ ৮০ স্বাক্ষর',
        'ছবি ও স্বাক্ষর সাইজার',
        'পোস্টার',
        'poster studio',
        'ai photo status',
        'frame studio',
        'ফটো স্ট্যাটাস',
        'ফ্রেম স্টুডিও',
        'ছবি দিয়ে স্ট্যাটাস',
      ],
    },
    {
      id: 'cv-maker',
      title: 'The MoSaFa CV Maker (প্রফেশনাল CV ও রেজিউম বিল্ডার)',
      badge: '📄 ১০০টি প্রফেশনাল টেমপ্লেট',
      badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
      category: 'office',
      iconBg: 'from-rose-500 via-pink-600 to-indigo-600',
      icon: <FileText className="w-6 h-6 text-white" />,
      description:
        '১০০টি প্রফেশনাল CV ও রেজিউম টেমপ্লেট থেকে পছন্দ করুন, তথ্য এডিট করুন এবং ওয়াটারমার্ক ছাড়া প্রফেশনাল PDF ডাউনলোড ও প্রিন্ট করুন! ATS-ফ্রেন্ডলি ও ইউরোপাস স্টাইল সহ।',
      deviceTarget: 'desktop',
      deviceTag: '💻 কম্পিউটার/ল্যাপটপে সেরা (প্রফেশনাল সিভি ও A4 প্রিন্ট)',
      keywords: [
        'cv maker',
        'the mosafa cv maker',
        'রেজিউম বিল্ডার',
        'resume builder',
        'প্রফেশনাল cv ও রেজিউম বিল্ডার',
        'সিভি তৈরি',
        'রেজিউম',
        'biodata',
        'the mosafa cv maker',
        'ats cv',
        'europass',
        'চাকরির সিভি',
      ],
    },
    {
      id: 'job-photo-signature-resizer',
      title: 'Job Photo Resizer – চাকরির ছবি ও স্বাক্ষর সাইজ',
      badge: '📸 ৩০০×৩০০ ও ৩০০×৮০ টেলিটক সাইজার',
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      category: 'office',
      iconBg: 'from-blue-600 via-indigo-600 to-violet-700',
      icon: <Camera className="w-6 h-6 text-white" />,
      description:
        'চাকরির আবেদন ও সরকারি ফরমের জন্য ছবি ৩০০×৩০০ ও স্বাক্ষর ৩০০×৮০ পিক্সেলে এক ক্লিকে রিসাইজ করুন।',
      deviceTarget: 'both',
      deviceTag: '📱💻 কম্পিউটার ও মোবাইল ফ্রেন্ডলি',
      keywords: [
        'job photo signature resizer',
        'job photo resizer',
        'signature resizer',
        'teletalk photo resizer',
        'টেলিটক ছবি সাইজ',
        'চাকরির ছবি সাইজ',
        '৩০০ গুণ ৩০০ ছবি',
        '৩০০ গুণ ৮০ স্বাক্ষর',
        'ছবি ও স্বাক্ষর সাইজার',
        'photo resizer',
        'teletalk jobs',
        'ছবি রিসাইজ',
      ],
    },
    {
      id: 'application-writer',
      title: 'MoSaFa Application Writer',
      badge: '📝 অফিসিয়াল ডকুমেন্ট',
      badgeColor: 'bg-blue-50 text-blue-700 border-blue-200',
      category: 'office',
      iconBg: 'from-blue-600 via-indigo-600 to-violet-600',
      icon: <FileText className="w-6 h-6 text-white" />,
      description:
        'বাংলা ও ইংরেজিতে ছুটির আবেদন, অফিসিয়াল চিঠি, অভিযোগপত্র, চাকরির আবেদন ও প্রয়োজনীয় দরখাস্ত তৈরি করুন। সম্পাদনা, PDF/Word ডাউনলোড ও প্রিন্ট সুবিধা।',
      deviceTarget: 'desktop',
      deviceTag: '💻 কম্পিউটার/ল্যাপটপে সেরা (দরখাস্ত ও প্রমিত প্রিন্ট)',
      keywords: [
        'application writer',
        'mosafa application writer',
        'দরখাস্ত',
        'দরখাস্ত লেখার সহকারী',
        'অফিসিয়াল চিঠি',
        'ছুটির আবেদন',
        'অভিযোগপত্র',
        'চাকরির আবেদন',
        'প্রত্যয়নপত্র',
        'রেজিগনেশন লেটার',
        'লেটার',
        'দাপ্তরিক চিঠি',
        'চিঠি',
        'tc আবেদন',
        'leave application',
        'official letter',
      ],
    },
    {
      id: 'pdf-toolkit',
      title: 'MoSaFa PDF Toolkit (PDF টুলবক্স)',
      badge: '📄 PDF ইউটিলিটি',
      badgeColor: 'bg-rose-50 text-rose-700 border-rose-200',
      category: 'office',
      iconBg: 'from-rose-500 via-pink-600 to-indigo-600',
      icon: <Files className="w-6 h-6 text-white" />,
      description:
        'PDF Merge, Split, Compress, Rotate, Image to PDF, PDF থেকে ছবি তৈরি, পৃষ্ঠা সাজানো ও সরাসরি টেক্সট এডিটর টুল ব্যবহার করুন সহজেই।',
      deviceTarget: 'both',
      deviceTag: '📱💻 কম্পিউটার ও মোবাইল ফ্রেন্ডলি',
      keywords: [
        'pdf toolkit',
        'pdf টুলবক্স',
        'pdf merge',
        'pdf split',
        'pdf compress',
        'image to pdf',
        'pdf to image',
        'pdf editor',
        'pdf এডিটর',
        'পিডিএফ',
      ],
    },

    // =========================================================================
    // 3. Business, Finance & Entrepreneur (ব্যবসা ও হিসাব - ৫টি টুল)
    // =========================================================================
    {
      id: 'my-digital-shop',
      title: 'My Digital Shop Management — ডিজিটাল দোকান ম্যানেজমেন্ট',
      badge: '🏪 মাল্টি-শপ পস ও অ্যাকাউন্ট',
      badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      category: 'business',
      iconBg: 'from-emerald-600 via-teal-600 to-slate-800',
      icon: <Store className="w-6 h-6 text-white" />,
      description:
        'স্বতন্ত্র অ্যাকাউন্টসহ ১২ ধরনের দোকানের পূর্ণাঙ্গ ডিজিটাল ব্যবস্থাপনা — ৭ ধাপে রেজিস্ট্রেশন, লোগো ও ভিজিটিং কার্ড স্টুডিও, মোবাইল শপ ক্যাশ মেমো, স্টক, বাকি খাতা ও রিপোর্ট।',
      deviceTarget: 'both',
      deviceTag: '📱💻 মোবাইল ও কম্পিউটারে ব্যবহারযোগ্য (PWA)',
      keywords: [
        'my digital shop management',
        'digital shop',
        'দোকান ম্যানেজমেন্ট',
        'mobile shop software',
        'ক্যাশ মেমো',
        'দোকানের হিসাব',
        'ভিজিটিং কার্ড',
        'inventory',
        'pos bangladesh',
      ],
    },
    {
      id: 'invoice-maker',
      title: 'MoSaFa Invoice Maker — ইনভয়েস ও রিসিট মেকার',
      badge: '🧾 ব্যবসার হিসাব',
      badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      category: 'business',
      iconBg: 'from-emerald-600 via-teal-600 to-indigo-600',
      icon: <Receipt className="w-6 h-6 text-white" />,
      description:
        'সহজেই তৈরি করুন প্রফেশনাল ইনভয়েস, মানি রিসিট ও ব্যবসার বিল। স্বয়ংক্রিয় হিসাব, PDF ডাউনলোড এবং প্রিন্ট সুবিধা।',
      deviceTarget: 'desktop',
      deviceTag: '💻 কম্পিউটার/ল্যাপটপে সেরা (ক্যাশ মেমো ও প্রিন্ট)',
      keywords: [
        'invoice',
        'invoice maker',
        'mosafa invoice maker',
        'বিল',
        'ইনভয়েস',
        'ক্যাশ মেমো',
        'মানি রিসিট',
        'receipt',
        'টাকা রসিদ',
        'ব্যবসার হিসাব',
        'চালান',
      ],
    },
    {
      id: 'daily-hishab',
      title: 'Daily Hishab & To-Do (হিসাব ও করণীয় ট্র্যাকার)',
      badge: '💼 অল-ইন-ওয়ান লাইফ ম্যানেজার',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      category: 'business',
      iconBg: 'from-emerald-600 to-green-700',
      icon: <Wallet className="w-6 h-6 text-white" />,
      description:
        'সাইটের ইউজার একাউন্টে আপনার দৈনন্দিন আয়-ব্যয়, সম্পূর্ণ To-Do List, প্রতিদিনের নোটস ও অভ্যাস ক্লাউড সিঙ্কসহ সংরক্ষণ করুন।',
      deviceTarget: 'both',
      deviceTag: '📱💻 কম্পিউটার ও মোবাইল ফ্রেন্ডলি',
      keywords: ['daily hishab', 'to do list', 'টু ডু লিস্ট', 'টাস্ক ম্যানেজার', 'হিসাব', 'আয় ব্যয়', 'নোটস', 'বাজেট', 'ব্যালেন্স', 'খরচ'],
    },
    {
      id: 'entrepreneur-journey',
      title: 'MoSaFa Entrepreneur Journey (উদ্যোক্তা গাইড)',
      badge: '🚀 জিরো টু বিজনেস',
      badgeColor: 'bg-amber-50 text-amber-900 border-amber-300',
      category: 'business',
      iconBg: 'from-amber-500 via-rose-600 to-indigo-700',
      icon: <Compass className="w-6 h-6 text-white" />,
      description:
        'Zero to Entrepreneur — শূন্য থেকে নিজের ব্যবসা গড়ার পূর্ণাঙ্গ গাইড। জিরো ক্যাপিটাল ফাইন্ডার, আইডিয়া ভ্যালিডেটর, অফার বিল্ডার, বিজনেস প্ল্যান A4 প্রিন্ট, ফাইন্যান্স ল্যাব, কাস্টমার খাতা ও সরকারি গাইডবুক।',
      deviceTarget: 'both',
      deviceTag: '📱💻 কম্পিউটার ও মোবাইল ফ্রেন্ডলি',
      keywords: [
        'entrepreneur journey',
        'mosafa entrepreneur',
        'উদ্যোক্তা',
        'ব্যবসা',
        'business plan',
        'zero capital',
        'বিনা পুঁজিতে ব্যবসা',
        'ট্রেড লাইসেন্স',
        'ফাইন্যান্স',
        'কাস্টমার',
        'crm',
        'হিসাব',
        'ব্যবসা শুরু',
      ],
    },
    {
      id: 'bangla-text-converter',
      title: 'MoSaFa Bangla Text Converter',
      badge: '✍️ বাংলা টেক্সট টুল',
      badgeColor: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      category: 'business',
      iconBg: 'from-emerald-600 via-teal-600 to-cyan-600',
      icon: <Languages className="w-6 h-6 text-white" />,
      description:
        'বাংলা ও ইংরেজি সংখ্যা কনভার্ট করুন, বাংলা লেখা পরিষ্কার ও সাজান, Unicode ও সমর্থিত Bijoy টেক্সট কনভার্ট করুন এবং প্রয়োজনীয় লেখা সহজেই কপি বা ডাউনলোড করুন।',
      deviceTarget: 'desktop',
      deviceTag: '💻 কম্পিউটার/ল্যাপটপে সেরা (বিজয়-ইউনিকোড ও ডিটিপি)',
      keywords: [
        'bangla text converter',
        'বাংলা টেক্সট কনভার্টার',
        'বাংলা লেখার সহকারী',
        'unicode to bijoy',
        'bijoy to unicode',
        'ইউনিকোড টু বিজয়',
        'বিজয় টু ইউনিকোড',
        'text cleaner',
        'text formatter',
        'নাম্বার কনভার্টার',
        'number converter',
        'sutonnymj',
      ],
    },

    // =========================================================================
    // 4. Education, Learning & Skills (শিক্ষা ও দক্ষতা - ৪টি টুল)
    // =========================================================================
    {
      id: 'studymate-bd',
      title: 'The MoSaFa StudyMate BD 🎓 (AI পার্সোনাল টিউটর)',
      badge: '🔥 নতুন AI টিউটর',
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      category: 'education',
      iconBg: 'from-indigo-600 via-purple-600 to-rose-600',
      icon: <GraduationCap className="w-6 h-6 text-white" />,
      description:
        'বাংলাদেশের ৬ষ্ঠ-১২শ শ্রেণি, SSC, HSC, বিশ্ববিদ্যালয়/মেডিকেল ভর্তি ও BCS শিক্ষার্থীদের অল-ইন-ওয়ান AI প্রাইভেট টিউটর। ছবি তুলে বা লিখে যেকোনো অঙ্ক ও জটিল প্রশ্নের সহজ সমাধান, লাইভ MCQ কুইজ ও পড়ার রুটিন!',
      deviceTarget: 'both',
      deviceTag: '📱💻 কম্পিউটার ও মোবাইল ফ্রেন্ডলি',
      keywords: [
        'studymate',
        'studymate bd',
        'the mosafa studymate bd',
        'ai tutor',
        'ai প্রাইভেট টিউটর',
        'অঙ্ক সমাধান',
        'ssc',
        'hsc',
        'bcs',
        'admission',
        'কুইজ',
        'রুটিন',
        'পড়াশোনা',
        'study mate',
        'পড়াশুনা',
        'শিক্ষক',
      ],
    },
    {
      id: 'typing-test',
      title: 'লিপি টাইপিং টেস্ট (Typing Speed)',
      badge: '⚡ স্পিড টেস্ট',
      badgeColor: 'bg-indigo-50 text-indigo-600 border-indigo-200',
      category: 'education',
      iconBg: 'from-indigo-600 to-blue-600',
      icon: <Keyboard className="w-6 h-6 text-white" />,
      description:
        '১ মিনিটে বাংলা টাইপিংয়ের গতি ও নির্ভুলতা পরীক্ষা করুন। লাইভ WPM, CPM ও সঠিকতার হিসাবসহ তাৎক্ষণিক ফলাফল ও অ্যানালিটিক্স।',
      deviceTarget: 'desktop',
      deviceTag: '💻 শুধু কম্পিউটার / ল্যাপটপ (কীবোর্ড স্পিড)',
      keywords: ['টাইপিং টেস্ট', 'typing speed test', 'বাংলা টাইপিং', 'wpm', 'cpm', 'লিপি টাইপিং'],
    },
    {
      id: 'bangla-quiz',
      title: 'Bangla Riddles & Quiz (ধাঁধা ও কুইজ)',
      badge: '🧩 বুদ্ধিদীপ্ত কুইজ',
      badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
      category: 'education',
      iconBg: 'from-amber-500 to-orange-600',
      icon: <Brain className="w-6 h-6 text-white" />,
      description:
        'মজার বাংলা ধাঁধা, সাধারণ জ্ঞান, সাহিত্য ও বিজ্ঞানের কুইজ চ্যালেঞ্জ। তাৎক্ষণিক ব্যাখ্যা ও স্কোর শেয়ার সুবিধা।',
      deviceTarget: 'mobile',
      deviceTag: '📱 মোবাইলে সেরা (স্মার্টফোন কুইজ ও ধাঁধা)',
      keywords: ['ধাঁধা', 'quiz', 'কুইজ', 'সাধারণ জ্ঞান', 'আইকিউ', 'বাংলা কুইজ', 'সাহিত্য'],
    },
    {
      id: 'bangladesh-map',
      title: 'MoSaFa My Bangladesh Map (বাংলাদেশ ভ্রমণ ম্যাপ)',
      badge: '🇧🇩 নতুন টুল',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      category: 'education',
      iconBg: 'from-emerald-600 via-teal-600 to-indigo-600',
      icon: <Compass className="w-6 h-6 text-white" />,
      description: 'বাংলাদেশের ৬৪টি জেলার সীমানাসহ ইন্টারেক্টিভ মানচিত্র। নিজের জেলা, ঘুরে দেখা জেলা ও ভ্রমণের ইচ্ছা নির্বাচন করে সোশ্যাল মিডিয়ার জন্য আকর্ষণীয় এইচডি পোস্টার কার্ড তৈরি ও ডাউনলোড করুন!',
      deviceTarget: 'desktop',
      deviceTag: '💻 কম্পিউটার/ল্যাপটপে সেরা (৬৪ জেলা বড় ম্যাপ)',
      keywords: [
        'বাংলাদেশ ম্যাপ',
        'bangladesh map',
        'my bangladesh map',
        '৬৪ জেলা',
        'ভ্রমণ মানচিত্র',
        'জেলা ম্যাপ',
        'travel map',
        'পোস্টার',
      ],
    },

    // =========================================================================
    // 5. Creative & Social Studio (ক্রিয়েটিভ স্টুডিও - ৪টি টুল)
    // =========================================================================
    {
      id: 'bangla-status',
      title: 'বাংলা স্ট্যাটাস ও ক্যাপশন হাব',
      badge: '💬 ১০০০ স্ট্যাটাস',
      badgeColor: 'bg-violet-50 text-violet-700 border-violet-200',
      category: 'creative',
      iconBg: 'from-violet-600 to-purple-600',
      icon: <MessageSquareHeart className="w-6 h-6 text-white" />,
      description:
        'ভালোবাসা, কষ্ট, ইসলামিক, বন্ধুত্ব, এটিটিউড, মোটিভেশন ও ফানি সহ ১০টি ক্যাটাগরির ১০০০টি বাংলা ক্যাপশন কালেকশন ও ফটো কার্ড মেকার।',
      deviceTarget: 'mobile',
      deviceTag: '📱 মোবাইলে সেরা (১-ক্লিক কপি ও সোশ্যাল শেয়ার)',
      keywords: ['বাংলা স্ট্যাটাস', 'ক্যাপশন', 'bangla status', 'quotes', 'caption', 'ভালোবাসা', 'কষ্ট'],
    },
    {
      id: 'poster-studio',
      title: 'AI Poster Maker – পোস্টার তৈরি',
      badge: '🔥 AI ফটো স্ট্যাটাস ও ৩২+ ফ্রেম',
      badgeColor: 'bg-rose-50 text-rose-600 border-rose-200',
      category: 'creative',
      iconBg: 'from-rose-500 via-pink-600 to-amber-500',
      icon: <Palette className="w-6 h-6 text-white" />,
      description:
        'নিজের ছবি ও নাম দিয়ে ঈদ, রমজান, জন্মদিন ও সোশ্যাল মিডিয়া পোস্টার তৈরি করুন কয়েক ক্লিকেই।',
      deviceTarget: 'both',
      deviceTag: '📱💻 কম্পিউটার ও মোবাইল ফ্রেন্ডলি',
      keywords: [
        'পোস্টার',
        'poster studio',
        'ai photo status',
        'frame studio',
        'ফটো স্ট্যাটাস',
        'ফ্রেম স্টুডিও',
        'ছবি দিয়ে স্ট্যাটাস',
        'গোল্ডেন ফ্রেম',
        'ইসলামিক ফ্রেম',
        'হোয়াইটবোর্ড',
        'মিম',
        'কোটেশন',
        'ছবি',
      ],
    },
    {
      id: 'content-creator-studio',
      title: 'MoSaFa Content Creator Studio',
      badge: '🎥 অল-ইন-ওয়ান স্টুডিও',
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      category: 'creative',
      iconBg: 'from-indigo-600 via-purple-600 to-pink-600',
      icon: <Video className="w-6 h-6 text-white" />,
      description:
        'আইডিয়া থেকে প্রকাশনা—ব্লগার, ইউটিউবার ও ফেসবুক ক্রিয়েটরদের জন্য নিশ ফাইন্ডার, টপিক ল্যাব, স্ক্রিপ্ট রাইটিং, ব্রাউজার ভিডিও এডিটর, থাম্বনেইল স্টুডিও ও শিডিউলার।',
      deviceTarget: 'both',
      deviceTag: '📱💻 কম্পিউটার ও মোবাইল ফ্রেন্ডলি',
      keywords: [
        'content creator studio',
        'mosafa creator studio',
        'ইউটিউব স্ক্রিপ্ট',
        'ভিডিও এডিটর',
        'ব্লগ রাইটার',
        'থাম্বনেইল স্টুডিও',
        'নিশ ফাইন্ডার',
        'এসইও',
        'video editor',
        'script writer',
        'thumbnail maker',
        'facebook reels',
      ],
    },
    {
      id: 'golpo-ghor',
      title: 'গল্পের ঘর (MoSaFa Golpo Ghor)',
      badge: '📚 ডিজিটাল পাঠাগার',
      badgeColor: 'bg-amber-50 text-amber-800 border-amber-200',
      category: 'creative',
      iconBg: 'from-amber-600 via-rose-600 to-indigo-700',
      icon: <BookOpen className="w-6 h-6 text-white" />,
      description:
        'বাংলা ডিজিটাল গল্পের লাইব্রেরি। রবীন্দ্রনাথ ও শরৎচন্দ্রের অমর ক্লাসিক সাহিত্য এবং নতুন মৌলিক থ্রিলার, রোমান্টিক ও রহস্য গল্প পড়ার আধুনিক পাঠকক্ষ।',
      deviceTarget: 'mobile',
      deviceTag: '📱 মোবাইলে সেরা (পকেট ডিজিটাল পাঠকক্ষ)',
      keywords: ['গল্পের ঘর', 'golpo ghor', 'বাংলা গল্প', 'রবীন্দ্রনাথ', 'শরৎচন্দ্র', 'উপন্যাস', 'ছোটগল্প', 'বই', 'লাইব্রেরি', 'story'],
    },

    // =========================================================================
    // 6. Lifestyle, Travel & Entertainment (লাইফস্টাইল ও বিনোদন - ৬টি টুল)
    // =========================================================================
    {
      id: 'age-calc',
      title: 'বয়স ক্যালকুলেটর (Age Calculator)',
      badge: '📅 নিখুঁত হিসাব',
      badgeColor: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      category: 'lifestyle',
      iconBg: 'from-emerald-500 to-teal-600',
      icon: <Calendar className="w-6 h-6 text-white" />,
      description:
        'জন্মতারিখ নির্বাচন করে এক ক্লিকে বের করুন আপনার বর্তমান বয়স — বছর, মাস, দিন, মোট সপ্তাহ, এবং আগামী জন্মদিনের কাউন্টডাউন।',
      deviceTarget: 'both',
      deviceTag: '📱💻 কম্পিউটার ও মোবাইল ফ্রেন্ডলি',
      keywords: ['বয়স ক্যালকুলেটর', 'age calculator', 'জন্ম তারিখ', 'হিসাব', 'দিন', 'মাস', 'বছর'],
    },
    {
      id: 'random-picker',
      title: 'Random Picker Wheel (সিদ্ধান্ত চাকা)',
      badge: '🎡 লাকি হুইল',
      badgeColor: 'bg-purple-50 text-purple-600 border-purple-200',
      category: 'lifestyle',
      iconBg: 'from-purple-600 to-pink-600',
      icon: <RotateCw className="w-6 h-6 text-white" />,
      description:
        'খাবার পছন্দ, ভ্রমণ বা যেকোনো দ্বিধাদ্বন্দ্বে কাস্টমাইজড চাকা ঘুরিয়ে র‍্যান্ডম পদ্ধতিতে সিদ্ধান্ত নিন।',
      deviceTarget: 'mobile',
      deviceTag: '📱 মোবাইলে সেরা (টাচ স্ক্রিন চাকা স্পিন)',
      keywords: ['random picker', 'wheel', 'চাকা', 'র‍্যান্ডম', 'সিদ্ধান্ত', 'হুইল', 'স্পিন'],
    },
    {
      id: 'life-receipt',
      title: 'MoSaFa Life Receipt (জীবন হিসাব রশিদ)',
      badge: '🧾 সময় রিসিট',
      badgeColor: 'bg-indigo-50 text-indigo-700 border-indigo-200',
      category: 'lifestyle',
      iconBg: 'from-slate-700 to-indigo-800',
      icon: <Receipt className="w-6 h-6 text-white" />,
      description:
        'ঘুম, মোবাইল ব্যবহার, কাজ ও অবসরে জীবনের কত বছর পার করেছেন? তৈরি করুন ডিজিটাল মেমো ও রিসিট কার্ড।',
      deviceTarget: 'mobile',
      deviceTag: '📱 মোবাইলে সেরা (থার্মাল রিসিট ও কার্ড)',
      keywords: ['life receipt', 'রশিদ', 'জীবন হিসাব', 'মেমো', 'সময় ব্যয়', 'বয়স হিসাব'],
    },
    {
      id: 'name-reveal',
      title: 'MoSaFa Name Reveal (নামের গোপন গল্প)',
      badge: '🔮 নাম ও ব্যক্তিত্ব',
      badgeColor: 'bg-purple-50 text-purple-700 border-purple-200',
      category: 'lifestyle',
      iconBg: 'from-blue-600 via-indigo-600 to-purple-600',
      icon: <Sparkles className="w-6 h-6 text-white" />,
      description:
        'নিজের নামের অর্থ, উৎস, রাশি, ব্যক্তিত্ব ও ভবিষ্যৎ সম্ভাবনা জানুন ৪টি সহজ অধ্যায়ে। আকর্ষণীয় ফলাফল কার্ড তৈরি ও শেয়ার করুন।',
      deviceTarget: 'mobile',
      deviceTag: '📱 মোবাইলে সেরা (নামের গল্প ও স্ট্যাটাস)',
      keywords: ['name reveal', 'নামের গোপন গল্প', 'নামের অর্থ', 'রাশি', 'নাম', 'ব্যক্তিত্ব', 'ভবিষ্যৎ'],
    },
    {
      id: 'palmistry-ai',
      title: 'MoSaFa Palmistry AI (হস্তরেখা বিশ্লেষণ)',
      badge: '🖐️ এআই হস্তরেখা',
      badgeColor: 'bg-amber-50 text-amber-700 border-amber-200',
      category: 'lifestyle',
      iconBg: 'from-amber-500 via-orange-600 to-rose-600',
      icon: <Hand className="w-6 h-6 text-white" />,
      description:
        'আপনার হাতের রেখায় লুকানো গল্প! লাইভ ক্যামেরা বা ছবি আপলোড করে জেনে নিন হৃদয় রেখা, মস্তিষ্ক রেখা, জীবন রেখা ও ভাগ্য রেখার এআই বিশ্লেষণ ও ব্যক্তিত্বের উপাখ্যান।',
      deviceTarget: 'both',
      deviceTag: '📱💻 ক্যামেরা ও ছবি আপলোড',
      keywords: [
        'palmistry',
        'mosafa palmistry ai',
        'palmistry ai',
        'হস্তরেখা',
        'হাতের রেখা',
        'হস্তরেখা বিশ্লেষণ',
        'palm reading',
        'হাত দেখা',
        'ভাগ্য',
        'ভাগ্যরেখা',
        'জীবন রেখা',
        'হৃদয় রেখা',
      ],
    },
  ];

  // Growth fix (2026-11-30): all 28 tools now appear in the homepage grid,
  // including Job Photo Resizer and Poster Studio (previously hidden as
  // "consolidated" into Ultra Digital Studio, which made them undiscoverable).
  const homepageTools = tools;

  // Master Short Prompt Flag: 'Random ON' / 'Random OFF'
  // Currently set to: 'Random OFF' (Tools positions fixed in canonical catalog order)
  const IS_RANDOM_MODE = false;

  // Fisher-Yates shuffle algorithm: randomizes tools positions on every page reload
  const shuffleTools = (list: ToolCardInfo[]): ToolCardInfo[] => {
    const shuffled = [...list];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  // Tool list for homepage grid (all 28 tools)
  const [activeToolsList, setActiveToolsList] = useState<ToolCardInfo[]>(() =>
    IS_RANDOM_MODE ? shuffleTools(homepageTools) : homepageTools
  );

  // Manual shuffle handler
  const handleShuffle = () => {
    setActiveToolsList(shuffleTools(homepageTools));
    showToast('টুলসগুলোর জায়গা পরিবর্তন (Shuffle) করা হয়েছে! 🔀', '🎲');
  };

  // Master Reset Handler: clears search query, resets category to 'all', and resets device sector to 'all'
  const handleResetAllFilters = () => {
    setSearchQuery('');
    setActiveCategory('all');
    setDeviceSector('all');
  };

  // Filter tools by device sector, category, and search query from active tools list
  const filteredTools = activeToolsList.filter((tool) => {
    const matchesSector =
      deviceSector === 'all' ||
      tool.deviceTarget === deviceSector ||
      tool.deviceTarget === 'both';
    const matchesCat = activeCategory === 'all' || tool.category === activeCategory;
    const matchesQuery =
      !searchQuery.trim() ||
      tool.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tool.keywords.some((kw) => kw.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesSector && matchesCat && matchesQuery;
  });

  // Helper to find the active tool metadata
  const currentActiveToolInfo = tools.find((t) => t.id === activeTool);

  // Google Analytics 4 (GA4) SPA Navigation Tracking
  // Guarantees:
  // 1. Exactly one page_view event on initial load (with accurate tool or homepage title and URL)
  // 2. Exactly one page_view event on every SPA navigation (tool switch or back to home)
  // 3. No duplicate page_view events on state re-renders
  // 4. select_tool event receives tool_id, tool_name, and full tool_url
  const lastTrackedPathRef = React.useRef<string | null>(null);

  useEffect(() => {
    const activeSeoKey = activeTool || activeLegalPage;
    const seo = getToolSeoData(activeSeoKey);
    const path = activeTool ? `/tools/${activeTool}` : activeLegalPage ? `/${activeLegalPage}` : '/';

    // 1. Dynamic Page Title
    document.title = seo.title;

    // 2. Dynamic Meta Description
    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', seo.description);

    // 3. Dynamic Canonical URL
    let canonical = document.querySelector('link[rel="canonical"]');
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      document.head.appendChild(canonical);
    }
    canonical.setAttribute('href', seo.canonicalUrl);

    // 4. OpenGraph and Twitter Metadata
    const setMetaContent = (selector: string, attr: string, key: string, content: string) => {
      let tag = document.querySelector(selector);
      if (!tag) {
        tag = document.createElement('meta');
        tag.setAttribute(attr, key);
        document.head.appendChild(tag);
      }
      tag.setAttribute('content', content);
    };

    setMetaContent('meta[property="og:title"]', 'property', 'og:title', seo.title);
    setMetaContent('meta[property="og:description"]', 'property', 'og:description', seo.description);
    setMetaContent('meta[property="og:url"]', 'property', 'og:url', seo.canonicalUrl);
    setMetaContent('meta[name="twitter:title"]', 'name', 'twitter:title', seo.title);
    setMetaContent('meta[name="twitter:description"]', 'name', 'twitter:description', seo.description);

    // 5. Dynamic JSON-LD Structured Data
    let jsonLdEl = document.querySelector('script[type="application/ld+json"]');
    if (!jsonLdEl) {
      jsonLdEl = document.createElement('script');
      jsonLdEl.setAttribute('type', 'application/ld+json');
      document.head.appendChild(jsonLdEl);
    }
    jsonLdEl.textContent = JSON.stringify(generateSchemaJsonLd(seo), null, 2);

    // 6. Prevent duplicate page_view tracking if path hasn't changed
    if (lastTrackedPathRef.current === path) {
      return;
    }
    lastTrackedPathRef.current = path;

    // Send SPA Page View (exactly 1 on initial load, and exactly 1 on each subsequent navigation)
    trackPageView(path, seo.title);

    // If a tool is active, send select_tool event with tool ID, correct name, and full URL
    if (activeTool && currentActiveToolInfo) {
      trackEvent('select_tool', {
        tool_id: activeTool,
        tool_name: currentActiveToolInfo.title,
        tool_title: seo.title,
        tool_url: seo.canonicalUrl,
        page_location: seo.canonicalUrl,
        page_path: path,
      });
    }
  }, [activeTool, activeLegalPage, currentActiveToolInfo]);

  const toBanglaNum = (n: number | string): string => {
    const bnDigits = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
    return String(n).replace(/\d/g, (d) => bnDigits[Number(d)]);
  };

  const ToolLoadingFallback = () => (
    <div className="min-h-[50vh] flex flex-col items-center justify-center p-8 text-center animate-in fade-in duration-200">
      <div className="w-14 h-14 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center mb-3 shadow-xs">
        <RefreshCw className="w-6 h-6 text-indigo-600 animate-spin" />
      </div>
      <p className="text-sm font-bold text-slate-800">টুল লোড হচ্ছে...</p>
      <p className="text-xs text-slate-500 mt-1">অনুগ্রহ করে কয়েক সেকেন্ড অপেক্ষা করুন</p>
    </div>
  );

  const wrapWithNavbar = (component: React.ReactNode) => {
    const currentTool = tools.find((t) => t.id === activeTool);
    const currentSeo = getToolSeoData(activeTool);
    return (
      <div className="flex flex-col min-h-screen relative text-slate-800">
        {/* Universal Top Hub Navigation Bar — বামদিকে “পিছনে যান”, মাঝে শুধু “টুলের নাম”, ডানদিকে “হোমে ফিরে যান” */}
        <nav className="w-full bg-slate-900 text-white border-b border-slate-800 px-2 sm:px-6 py-2 sm:py-2.5 items-center flex justify-between sticky top-0 z-50 shadow-md">
          {/* Left: পিছনে যান */}
          <button
            type="button"
            onClick={() => {
              if (window.history.state && window.history.state.tool) {
                window.history.back();
              } else {
                navigateToTool(null);
              }
            }}
            className="flex items-center gap-1 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-slate-800 hover:bg-slate-700 active:scale-95 text-white font-bold transition shadow-xs cursor-pointer text-xs sm:text-sm border border-slate-700 shrink-0"
            title="পিছনে যান"
          >
            <ArrowLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-rose-400" />
            <span className="hidden xs:inline">পিছনে যান</span>
          </button>

          {/* Center: শুধু টুলের নাম (Semantic H1 heading for Technical SEO) */}
          <div className="flex-1 px-2 text-center truncate min-w-0">
            <h1 className="text-xs sm:text-base font-black text-white truncate inline-block max-w-[170px] sm:max-w-md m-0 leading-normal">
              {currentSeo?.h1 || currentTool?.title || 'অনলাইন টুল'}
            </h1>
          </div>

          {/* Right: হোমে ফিরে যান - Crawlable semantic link */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateToTool(null);
            }}
            className="flex items-center gap-1 sm:gap-2 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 active:scale-95 text-white font-bold transition shadow-md shadow-rose-950/20 cursor-pointer text-xs sm:text-sm shrink-0 no-underline"
            title="হোমে ফিরে যান"
          >
            <Home className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
            <span className="hidden xs:inline">হোমে ফিরে যান</span>
          </a>
        </nav>

        {/* The Selected Tool Content (Lazy-loaded with Suspense fallback) */}
        <div className="flex-1 flex flex-col">
          <React.Suspense fallback={<ToolLoadingFallback />}>
            {component}
          </React.Suspense>
        </div>

        {/* Growth fix (2026-11-30): visible share row + the tool's rich
            article content, rendered in-app for real visitors (Fix 5 + 7) */}
        {activeTool && (
          <>
            <div className="w-full bg-white border-t border-slate-200 py-4 px-4">
              <ShareButtons
                toolId={activeTool}
                title={currentTool?.title}
                onShowToast={showToast}
              />
            </div>
            <SeoArticle
              slug={activeTool === 'id-card-joiner' ? 'ultra-digital-studio' : activeTool}
              onNavigateToTool={(slug) => navigateToTool(slug as ToolId)}
            />
          </>
        )}

        {/* Crawlable Compact Tool Footer Strip with Internal Links */}
        <footer className="w-full bg-white border-t border-slate-200 py-4 px-4 mt-auto">
          <nav
            aria-label="Tool Footer Navigation"
            className="max-w-5xl mx-auto flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-slate-600"
          >
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigateToTool(null);
              }}
              className="hover:text-indigo-600 transition no-underline text-inherit"
            >
              সকল টুলস (হোম)
            </a>
            <span className="text-slate-300" aria-hidden="true">•</span>
            <a
              href="/about"
              onClick={(e) => {
                e.preventDefault();
                navigateToLegalPage('about');
              }}
              className="hover:text-indigo-600 transition no-underline text-inherit"
            >
              আমাদের সম্পর্কে (About)
            </a>
            <span className="text-slate-300" aria-hidden="true">•</span>
            <a
              href="/contact"
              onClick={(e) => {
                e.preventDefault();
                navigateToLegalPage('contact');
              }}
              className="hover:text-emerald-600 transition no-underline text-inherit"
            >
              যোগাযোগ (Contact)
            </a>
            <span className="text-slate-300" aria-hidden="true">•</span>
            <a
              href="/privacy"
              onClick={(e) => {
                e.preventDefault();
                navigateToLegalPage('privacy');
              }}
              className="hover:text-rose-600 transition no-underline text-inherit"
            >
              গোপনীয়তা নীতি (Privacy)
            </a>
            <span className="text-slate-300" aria-hidden="true">•</span>
            <a
              href="/terms"
              onClick={(e) => {
                e.preventDefault();
                navigateToLegalPage('terms');
              }}
              className="hover:text-amber-600 transition no-underline text-inherit"
            >
              শর্তাবলী (Terms)
            </a>
          </nav>
        </footer>

        {/* Legal Pages Modal in Tool View */}
        <React.Suspense fallback={null}>
          <LegalPagesModal
            isOpen={isLegalModalOpen}
            initialTab={legalModalTab}
            onClose={() => setIsLegalModalOpen(false)}
            onOpenDeveloperModal={() => setIsDeveloperModalOpen(true)}
          />
        </React.Suspense>

      {/* Daily Lucky Spin Modal */}
      <DailySpinModal
        isOpen={LOGIN_ENABLED && isSpinModalOpen}
        onClose={() => setIsSpinModalOpen(false)}
        onOpenAuthWithBonus={(bonus) => {
          setAuthBonusPrompt(bonus);
          setIsAuthModalOpen(true);
        }}
      />

      {/* User Auth Modal */}
      {isAuthModalOpen && (LOGIN_ENABLED || window.location.hash === '#admin-login') && (
        <WelcomeAuthScreen
          isModal={true}
          onClose={() => {
            setIsAuthModalOpen(false);
            setAuthBonusPrompt(null);
          }}
          onSkip={() => {
            setIsAuthModalOpen(false);
            setAuthBonusPrompt(null);
          }}
          onSuccess={() => {
            setIsAuthModalOpen(false);
            setAuthBonusPrompt(null);
            showToast('অ্যাকাউন্টে সফলভাবে প্রবেশ করেছেন! 🎉', '👤');
          }}
        />
      )}

      {/* User Coin Wallet Modal */}
      <WalletModal
        isOpen={isWalletModalOpen}
        onClose={() => setIsWalletModalOpen(false)}
        onOpenSpinner={() => setIsSpinModalOpen(true)}
        onOpenAuth={() => {
          setAuthBonusPrompt(null);
          setIsAuthModalOpen(true);
        }}
        onOpenCvProfile={() => navigateToTool('cv-maker')}
      />

      {/* Share Modal */}
      <SharePortalModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        activeToolId={activeTool}
        activeToolTitle={currentActiveToolInfo?.title || ''}
        totalToolsCount={tools.length}
        onShowToast={showToast}
      />

      {/* Live Update Modal */}
      <LiveUpdateModal
        isOpen={isLiveUpdateModalOpen}
        onClose={() => setIsLiveUpdateModalOpen(false)}
        updateSync={updateSync}
      />

      {/* Floating Auto-Update Banner for Online/Offline Sync */}
      {updateSync.updateAvailable && !updateSync.isBannerDismissed && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-4 rounded-3xl shadow-2xl border border-rose-500/40 animate-in slide-in-from-bottom duration-300">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 border border-rose-500/30">
              <Sparkles className="w-5 h-5 animate-spin" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-bold text-white">
                  নতুন সংস্করণ প্রস্তুত! (v{updateSync.latestVersion})
                </h4>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.2 rounded-full font-mono">
                  লাইভ সিঙ্ক
                </span>
              </div>
              <p className="text-[11px] text-slate-300 mt-1 leading-snug">
                The MoSaFa Tools-এ নতুন পরিবর্তন এসেছে। নতুন সংস্করণ পেতে এখনই রিলোড করুন।
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={updateSync.applyUpdateNow}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 text-white text-xs font-bold shadow-xs transition cursor-pointer flex items-center gap-1 active:scale-95"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>এখনই আপডেট করুন</span>
                </button>
                <button
                  type="button"
                  onClick={updateSync.dismissUpdateBanner}
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 text-xs font-medium transition cursor-pointer"
                >
                  পরে
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
    );
  };

  // Render standalone view if tool is selected
  // Original 7 tools:
  if (activeTool === 'typing-test') {
    return wrapWithNavbar(<TypingTest onBackToHub={() => navigateToTool(null)} onShowToast={showToast} />);
  }
  if (activeTool === 'age-calc') {
    return wrapWithNavbar(<AgeCalculator onBackToHub={() => navigateToTool(null)} onShowToast={showToast} />);
  }
  if (activeTool === 'bangla-status') {
    return wrapWithNavbar(<BanglaStatusHub onBackToHub={() => navigateToTool(null)} onShowToast={showToast} />);
  }

  // 8 New tools:
  if (activeTool === 'poster-studio') {
    return wrapWithNavbar(
      <div className="flex flex-col min-h-screen">
        <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 text-xs">
          <a
            href="/tools/ultra-digital-studio"
            onClick={(e) => {
              e.preventDefault();
              navigateToTool('ultra-digital-studio');
            }}
            className="inline-flex items-center gap-1.5 text-indigo-700 hover:text-indigo-900 font-bold no-underline transition-colors"
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span>← আল্ট্রা ডিজিটাল স্টুডিওতে ফিরুন (Ultra Digital Studio)</span>
          </a>
          <span className="text-slate-500 hidden sm:inline truncate">
            Ultra Digital Studio / MoSaFa AI Photo Status &amp; Frame Studio
          </span>
        </div>
        <PosterStudio
          onBackToHub={() => navigateToTool('ultra-digital-studio')}
          onShowToast={showToast}
        />
      </div>
    );
  }
  if (activeTool === 'random-picker') {
    return wrapWithNavbar(<RandomPickerWheel onBackToHub={() => navigateToTool(null)} onShowToast={showToast} />);
  }
  if (activeTool === 'bangla-quiz') {
    return wrapWithNavbar(<BanglaQuiz onBackToHub={() => navigateToTool(null)} onShowToast={showToast} />);
  }
  if (activeTool === 'daily-hishab') {
    return wrapWithNavbar(
      <DailyHishab
        onBackToHub={() => navigateToTool(null)}
        onShowToast={showToast}
        onOpenAuthModal={() => setIsAuthModalOpen(true)}
      />
    );
  }
  if (activeTool === 'life-receipt') {
    return wrapWithNavbar(<LifeReceipt onBackToHub={() => navigateToTool(null)} onShowToast={showToast} />);
  }
  if (activeTool === 'name-reveal') {
    return wrapWithNavbar(<NameReveal onBackToHub={() => navigateToTool(null)} onShowToast={showToast} />);
  }
  if (activeTool === 'golpo-ghor') {
    return wrapWithNavbar(<GolpoGhor onBackToHub={() => navigateToTool(null)} onShowToast={showToast} />);
  }
  if (activeTool === 'prepaid-meter') {
    return wrapWithNavbar(<PrepaidMeterHelper onBackToHub={() => navigateToTool(null)} onShowToast={showToast} />);
  }
  if (activeTool === 'bangladesh-map') {
    return wrapWithNavbar(<BangladeshMap onBackToHub={() => navigateToTool(null)} onShowToast={showToast} />);
  }
  if (activeTool === 'voter-transfer-form') {
    return wrapWithNavbar(
      <AllFormFillup
        onBackToHub={() => navigateToTool(null)}
        onShowToast={showToast}
        initialTemplateId="voter-form-13"
        onNavigateToTool={(t) => navigateToTool(t)}
      />
    );
  }
  if (activeTool === 'cv-maker') {
    return wrapWithNavbar(<CVMaker onBackToHub={() => navigateToTool(null)} onShowToast={showToast} />);
  }
  if (activeTool === 'my-digital-shop') {
    return wrapWithNavbar(<MyDigitalShopApp onBackToHub={() => navigateToTool(null)} onShowToast={showToast} />);
  }
  if (activeTool === 'invoice-maker') {
    return wrapWithNavbar(<InvoiceMaker onBackToHub={() => navigateToTool(null)} onShowToast={showToast} />);
  }
  if (activeTool === 'bangla-text-converter') {
    return wrapWithNavbar(<BanglaTextConverter onBackToHub={() => navigateToTool(null)} onShowToast={showToast} />);
  }
  if (activeTool === 'application-writer') {
    return wrapWithNavbar(<ApplicationWriter onBackToHub={() => navigateToTool(null)} onShowToast={showToast} />);
  }
  if (activeTool === 'pdf-toolkit') {
    return wrapWithNavbar(<PDFToolkit onBackToHub={() => navigateToTool(null)} onShowToast={showToast} />);
  }
  if (activeTool === 'palmistry-ai') {
    return wrapWithNavbar(<PalmistryAI onBackToHub={() => navigateToTool(null)} onShowToast={showToast} />);
  }
  if (activeTool === 'election-office') {
    return wrapWithNavbar(
      <ElectionOffice
        onBackToHub={() => navigateToTool(null)}
        onShowToast={showToast}
        onNavigateToTool={(t) => navigateToTool(t as ToolId)}
      />
    );
  }
  if (activeTool === 'bd-online-portal') {
    return wrapWithNavbar(
      <BdOnlinePortal
        onBackToHub={() => navigateToTool(null)}
        onShowToast={showToast}
        onNavigateToTool={(t) => navigateToTool(t as ToolId)}
      />
    );
  }
  if (activeTool === 'content-creator-studio') {
    return wrapWithNavbar(<ContentCreatorStudio onBackToHub={() => navigateToTool(null)} onShowToast={showToast} />);
  }
  if (activeTool === 'entrepreneur-journey') {
    return wrapWithNavbar(<EntrepreneurJourney onBackToHub={() => navigateToTool(null)} onShowToast={showToast} />);
  }
  if (activeTool === 'ultra-digital-studio' || activeTool === 'id-card-joiner') {
    return wrapWithNavbar(
      <UltraDigitalStudio
        onBackToHub={() => navigateToTool(null)}
        onNavigateToTool={(toolId) => navigateToTool(toolId)}
        onShowToast={showToast}
      />
    );
  }
  if (activeTool === 'job-photo-signature-resizer') {
    return wrapWithNavbar(
      <div className="flex flex-col min-h-screen">
        <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 text-xs">
          <a
            href="/tools/ultra-digital-studio"
            onClick={(e) => {
              e.preventDefault();
              navigateToTool('ultra-digital-studio');
            }}
            className="inline-flex items-center gap-1.5 text-indigo-700 hover:text-indigo-900 font-bold no-underline transition-colors"
          >
            <Layers className="w-4 h-4 shrink-0" />
            <span>← আল্ট্রা ডিজিটাল স্টুডিওতে ফিরুন (Ultra Digital Studio)</span>
          </a>
          <span className="text-slate-500 hidden sm:inline truncate">
            Ultra Digital Studio / Job Photo &amp; Signature Resizer
          </span>
        </div>
        <JobPhotoSignatureResizer
          onBackToHub={() => navigateToTool('ultra-digital-studio')}
          onShowToast={showToast}
        />
      </div>
    );
  }
  if (activeTool === 'all-form-fillup') {
    return wrapWithNavbar(
      <AllFormFillup
        onBackToHub={() => navigateToTool(null)}
        onShowToast={showToast}
        onNavigateToTool={(t) => navigateToTool(t)}
      />
    );
  }
  if (activeTool === 'studymate-bd') {
    return wrapWithNavbar(
      <>
        <StudyMateBD
          onBackToHub={() => navigateToTool(null)}
          onShowToast={showToast}
          onOpenMobileInstall={() => setIsMobileInstallOpen(true)}
        />
        <MobileInstallModal
          isOpen={isMobileInstallOpen}
          onClose={() => setIsMobileInstallOpen(false)}
          onShowToast={showToast}
        />
      </>
    );
  }

  if (activeLegalPage) {
    const legalSeo = getToolSeoData(activeLegalPage);
    const legalTabs: Array<{ id: Exclude<LegalPageId, null>; label: string }> = [
      { id: 'about', label: 'আমাদের সম্পর্কে (About Us)' },
      { id: 'contact', label: 'যোগাযোগ (Contact Us)' },
      { id: 'privacy', label: 'গোপনীয়তা নীতি (Privacy Policy)' },
      { id: 'terms', label: 'শর্তাবলী (Terms & Conditions)' },
    ];
    const quickToolLinks: Array<{ id: Exclude<ToolId, null>; label: string }> = [
      { id: 'age-calc', label: 'বয়স ক্যালকুলেটর (Age Calculator)' },
      { id: 'bangladesh-map', label: 'বাংলাদেশ ভ্রমণ ম্যাপ (Bangladesh Map)' },
      { id: 'pdf-toolkit', label: 'PDF Toolkit (Merge, Split ও Compress)' },
      { id: 'cv-maker', label: 'CV Maker (বাংলা ও ইংরেজি সিভি)' },
      { id: 'studymate-bd', label: 'StudyMate BD (AI পড়াশোনা সহকারী)' },
      { id: 'bd-online-portal', label: 'BD Online Portal (সরকারি ও নাগরিক সেবা)' },
    ];

    return (
      <div className="flex flex-col min-h-screen bg-slate-50 text-slate-800">
        <nav className="w-full bg-slate-900 text-white border-b border-slate-800 px-3 sm:px-6 py-2.5 flex items-center justify-between sticky top-0 z-50 shadow-md">
          <button
            type="button"
            onClick={() => navigateToLegalPage(null)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold transition text-xs sm:text-sm border border-slate-700 cursor-pointer shrink-0"
          >
            <ArrowLeft className="w-4 h-4 text-rose-400" />
            <span className="hidden xs:inline">পিছনে যান</span>
          </button>

          <div className="flex-1 px-3 text-center min-w-0">
            <span className="text-xs sm:text-base font-black text-white truncate block">
              MoSaFa Tools • তথ্য ও নীতিমালা
            </span>
          </div>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateToLegalPage(null);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 hover:to-indigo-500 text-white font-bold transition text-xs sm:text-sm shrink-0 no-underline"
          >
            <Home className="w-4 h-4 text-white" />
            <span className="hidden xs:inline">হোমে ফিরে যান</span>
          </a>
        </nav>

        <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10 space-y-6">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-500 flex items-center gap-2">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigateToLegalPage(null);
              }}
              className="hover:text-indigo-600 no-underline text-inherit font-medium"
            >
              হোম
            </a>
            <span>/</span>
            <span className="text-slate-900 font-bold">{legalSeo.title.split('–')[0].trim()}</span>
          </nav>

          <div className="flex flex-wrap gap-2">
            {legalTabs.map((tab) => {
              const isSelected = activeLegalPage === tab.id;
              return (
                <a
                  key={tab.id}
                  href={`/${tab.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToLegalPage(tab.id);
                  }}
                  className={`px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold border transition no-underline ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:text-indigo-700'
                  }`}
                >
                  {tab.label}
                </a>
              );
            })}
          </div>

          <article className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-8 shadow-sm space-y-5">
            <h1 className="text-xl sm:text-3xl font-black text-slate-900 leading-snug">
              {legalSeo.h1}
            </h1>
            <React.Suspense fallback={<ToolLoadingFallback />}>
              <LegalPageBody
                activeTab={activeLegalPage}
                onOpenDeveloperModal={() => setIsDeveloperModalOpen(true)}
              />
            </React.Suspense>
          </article>

          <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-xs">
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 mb-3">
              MoSaFa Tools-এর জনপ্রিয় অনলাইন টুলস
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm font-semibold">
              {quickToolLinks.map((item) => (
                <a
                  key={item.id}
                  href={`/tools/${item.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateToTool(item.id);
                  }}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-200 text-indigo-700 transition no-underline block"
                >
                  ➔ {item.label}
                </a>
              ))}
            </div>
          </section>
        </main>

        <Footer
          onNavigateTool={(tool) => navigateToTool(tool)}
          onOpenDeveloperModal={() => setIsDeveloperModalOpen(true)}
          onNavigateLegal={(tab) => navigateToLegalPage(tab)}
        />

        <DeveloperContactModal
          isOpen={isDeveloperModalOpen}
          onClose={() => setIsDeveloperModalOpen(false)}
        />
      </div>
    );
  }

  // Check if background homepage should be blurred due to delayed auth popup
  const isDelayedPopupActive = isDelayedAuthOpen && !user && !hasGuestEntered && !activeTool && !activeLegalPage;

  // Render Main Tools Hub View
  return (
    <>
      <div
        className={`flex flex-col min-h-screen relative text-slate-800 transition-[filter] duration-300 ${
          isDelayedPopupActive ? 'blur-[6px] pointer-events-none select-none' : ''
        }`}
      >
      <FloatingParticles />

      <Header
        onNavigateHome={() => navigateToTool(null)}
        onNavigateTool={(tool) => navigateToTool(tool)}
        onOpenMobileInstall={() => setIsMobileInstallOpen(true)}
        onDirectInstall={async () => {
          if (isInstallable) {
            const ok = await install();
            if (ok) showToast('The MoSaFa অ্যাপ সফলভাবে ফোনে ইনস্টল হয়েছে! 📲', '✅');
          } else {
            setIsMobileInstallOpen(true);
          }
        }}
        onOpenShare={() => setIsShareModalOpen(true)}
        deviceSector={deviceSector}
        onSelectDeviceSector={(sector) => setDeviceSector(sector)}
        onOpenLiveUpdate={() => setIsLiveUpdateModalOpen(true)}
        isUpdateOn={updateSync.isUpdateOn}
        currentVersion={updateSync.currentVersion}
        updateAvailable={updateSync.updateAvailable}
        onOpenSpinModal={() => setIsSpinModalOpen(true)}
        onOpenAuthModal={() => {
          setAuthBonusPrompt(null);
          setIsAuthModalOpen(true);
        }}
        onOpenWalletModal={() => setIsWalletModalOpen(true)}
        onOpenDeveloperContact={() => {
          setIsDeveloperModalOpen(true);
        }}
        onOpenAdminPanel={() => openAdminPanelSafely(true)}
        onShowToast={showToast}
      />

      {/* Homepage Hero — clear value proposition, responsive typography and quick access */}
      <section className="max-w-7xl 2xl:max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 pt-7 pb-5 sm:pt-10 sm:pb-7 text-center w-full relative z-10">
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/90 px-3.5 py-1.5 text-[11px] sm:text-xs font-bold text-indigo-700 shadow-sm mb-4">
          <Sparkles className="w-3.5 h-3.5 text-amber-500" />
          বাংলাদেশের দৈনন্দিন কাজের স্মার্ট অনলাইন টুলস
        </div>
        <h1 className="max-w-4xl text-[clamp(1.5rem,4vw,2.75rem)] font-extrabold text-slate-900 tracking-tight leading-[1.25] mx-auto">
          আপনার প্রয়োজনীয় সকল{' '}
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 via-pink-600 to-indigo-600">
            অনলাইন টুলস
          </span>{' '}
          এক জায়গায়
        </h1>
        <p className="max-w-2xl mx-auto mt-3 text-xs sm:text-sm leading-6 text-slate-600">
          CV তৈরি, ছবি রিসাইজ, PDF সম্পাদনা, বাংলা টাইপিংসহ প্রয়োজনীয় কাজ করুন সহজে—একটি প্ল্যাটফর্ম থেকেই।
        </p>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mt-5 sm:mt-6 relative">
          <div className="relative">
            <input
              type="search"
              aria-label="অনলাইন টুলস খুঁজুন"
              value={searchQuery}
              onChange={(e) => {
                const val = e.target.value;
                setSearchQuery(val);
                if (val.trim().toUpperCase() === 'ALL_OK_15') {
                  navigateToTool('golpo-ghor');
                  showToast('🔐 সিক্রেট কোড অ্যাক্টিভেটেড (ALL_OK_15): গল্পের ঘরে আপনাকে সরাসরি নিয়ে আসা হয়েছে!', '📚');
                }
              }}
              placeholder="কোন টুলটি খুঁজছেন? যেমন: CV Maker, ছবি রিসাইজ, PDF..."
              className="w-full pl-12 pr-11 py-4 rounded-2xl bg-white border border-slate-200 shadow-lg shadow-slate-200/60 text-sm sm:text-base text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-400 transition"
            />
            <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-full w-7 h-7 flex items-center justify-center text-xs font-bold transition cursor-pointer"
                title="সার্চ লেখা মুছুন"
              >
                ✕
              </button>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] sm:text-xs">
            <span className="font-semibold text-slate-500">জনপ্রিয়:</span>
            {[
              { id: 'cv-maker' as ToolId, label: 'CV Maker' },
              { id: 'ultra-digital-studio' as ToolId, label: 'Photo Tools' },
              { id: 'pdf-toolkit' as ToolId, label: 'PDF Tools' },
              { id: 'typing-test' as ToolId, label: 'Bangla Typing Test' },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateToTool(item.id)}
                className="rounded-full border border-slate-200 bg-white px-3 py-1.5 font-semibold text-slate-700 hover:border-indigo-300 hover:bg-indigo-50 hover:text-indigo-700 transition"
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Tools Grid Section */}
      <main className="max-w-7xl 2xl:max-w-[1560px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 w-full flex-1 relative z-10">
        {/* Tools Notice & Announcement Banner (Editable from Secret Admin Panel) */}
        <ToolsNoticeBanner onOpenAdmin={() => openAdminPanelSafely(false)} />

        {/* 6 Category Filter Tabs Bar */}
        <div className="mb-4 bg-white/95 backdrop-blur-sm p-2 sm:p-2.5 rounded-3xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar scroll-smooth py-1 px-1">
            {TOOL_CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat.id;
              const count =
                cat.id === 'all'
                  ? homepageTools.length
                  : homepageTools.filter((t) => t.category === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    if (cat.id === 'all') {
                      handleResetAllFilters();
                    } else {
                      setActiveCategory(cat.id);
                    }
                  }}
                  aria-selected={isActive}
                  role="tab"
                  className={`group shrink-0 inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-2xl text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer active:scale-95 select-none ${
                    isActive
                      ? 'bg-slate-900 text-white shadow-md shadow-slate-900/25 ring-2 ring-slate-900/10'
                      : 'bg-slate-50/90 hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200/80'
                  }`}
                  title={`${cat.banglaName} (${cat.name}) — ${cat.description}`}
                >
                  <span className="text-sm sm:text-base">{cat.icon}</span>
                  <span className="whitespace-nowrap">{cat.banglaName}</span>
                  <span
                    className={`text-[10px] sm:text-xs font-black px-1.5 py-0.5 rounded-full transition ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : 'bg-white text-slate-600 border border-slate-200 group-hover:bg-slate-200 group-hover:text-slate-900'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Active Category Contextual Banner */}
        {activeCategory !== 'all' && (
          <div className="mb-4 p-3.5 sm:p-4 rounded-2xl bg-gradient-to-r from-rose-50/90 via-purple-50/90 to-indigo-50/90 border border-rose-200/80 text-slate-800 flex items-center justify-between gap-3 text-xs sm:text-sm shadow-2xs animate-in fade-in duration-200">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="text-2xl shrink-0">
                {TOOL_CATEGORIES.find((c) => c.id === activeCategory)?.icon}
              </span>
              <div className="min-w-0">
                <p className="font-extrabold text-slate-900 truncate">
                  {TOOL_CATEGORIES.find((c) => c.id === activeCategory)?.banglaName}{' '}
                  <span className="text-slate-500 font-normal hidden sm:inline">
                    ({TOOL_CATEGORIES.find((c) => c.id === activeCategory)?.name})
                  </span>
                </p>
                <p className="text-slate-600 text-[11px] sm:text-xs mt-0.5 truncate">
                  {TOOL_CATEGORIES.find((c) => c.id === activeCategory)?.description}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleResetAllFilters}
              className="text-rose-700 hover:text-rose-950 font-bold shrink-0 text-xs px-2.5 sm:px-3 py-1.5 rounded-xl bg-white/90 border border-rose-200 shadow-2xs hover:bg-white transition cursor-pointer flex items-center gap-1"
              title="সকল ফিল্টার রিসেট করে ২৮টি টুলস দেখুন"
            >
              <span>✕</span>
              <span className="hidden sm:inline">সব ফিল্টার মুছুন</span>
            </button>
          </div>
        )}

        {/* Sector Control Bar & Corner Switcher */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-5 bg-white/95 backdrop-blur-sm p-3.5 sm:p-4 rounded-3xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className="text-xs sm:text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
              {deviceSector === 'all' && (
                <>
                  <Globe className="w-4 h-4 text-slate-700" />
                  <span>
                    {activeCategory === 'all' && !searchQuery.trim()
                      ? `সকল অনলাইন টুলস (${homepageTools.length}টি)`
                      : `প্রদর্শিত টুলস (${filteredTools.length}টি)`}
                  </span>
                </>
              )}
              {deviceSector === 'desktop' && (
                <>
                  <Laptop className="w-4 h-4 text-indigo-600" />
                  <span>কম্পিউটার/ল্যাপটপ টুলস ({filteredTools.length}টি)</span>
                </>
              )}
              {deviceSector === 'mobile' && (
                <>
                  <Smartphone className="w-4 h-4 text-rose-600" />
                  <span>মোবাইল টুলস ({filteredTools.length}টি)</span>
                </>
              )}
            </span>

            {(deviceSector !== 'all' || activeCategory !== 'all' || searchQuery.trim()) && (
              <button
                type="button"
                onClick={handleResetAllFilters}
                className="inline-flex items-center gap-1 text-[11px] bg-rose-50 text-rose-700 hover:bg-rose-100 font-bold px-2.5 py-0.5 rounded-full border border-rose-200 transition cursor-pointer"
                title="সবগুলো ফিল্টার রিসেট করে ২৮টি টুলস দেখুন"
              >
                <span>✕ সব ফিল্টার মুছুন</span>
              </button>
            )}

            {IS_RANDOM_MODE ? (
              <span className="inline-flex items-center gap-1.5 text-[10px] bg-rose-50 text-rose-700 font-bold px-2 py-0.5 rounded-full border border-rose-200">
                <span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />
                <span>র‍্যান্ডম মোড</span>
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[10px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-full border border-slate-200">
                <span>📌 ধারাবাহিক ক্রম</span>
              </span>
            )}
          </div>

          {/* Corner Switcher: কম্পিউটার/ল্যাপটপ ও মোবাইল */}
          <div className="flex items-center gap-2 self-end md:self-auto flex-wrap">
            <div className="inline-flex items-center p-1 bg-slate-100/90 rounded-2xl border border-slate-200/90 shadow-2xs">
              <button
                type="button"
                onClick={handleResetAllFilters}
                className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer active:scale-95 ${
                  deviceSector === 'all'
                    ? 'bg-white text-slate-900 shadow-xs border border-slate-200/80'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
                title={`সকল ${homepageTools.length}টি টুলস একসাথে দেখুন`}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>সবগুলো ({homepageTools.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setDeviceSector('desktop')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer active:scale-95 ${
                  deviceSector === 'desktop'
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-indigo-600 hover:bg-white/60'
                }`}
                title="কম্পিউটার ও ল্যাপটপে সেরা ফলাফল দেওয়া টুলস"
              >
                <Laptop className="w-3.5 h-3.5" />
                <span>কম্পিউটার/ল্যাপটপ</span>
              </button>
              <button
                type="button"
                onClick={() => setDeviceSector('mobile')}
                className={`px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer active:scale-95 ${
                  deviceSector === 'mobile'
                    ? 'bg-rose-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-rose-600 hover:bg-white/60'
                }`}
                title="মোবাইলে দ্রুত ও সহজ ব্যবহারের সেরা টুলস"
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>মোবাইল</span>
              </button>
            </div>

            <button
              type="button"
              onClick={handleShuffle}
              className="p-2 sm:px-2.5 sm:py-1.5 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 hover:text-rose-600 text-xs font-bold transition shadow-2xs active:scale-95 cursor-pointer flex items-center gap-1"
              title="টুলসের জায়গা পরিবর্তন (শাফল) করুন"
            >
              <Shuffle className="w-3.5 h-3.5 text-rose-500" />
              <span className="hidden sm:inline">শাফল</span>
            </button>
          </div>
        </div>

        {/* Sector Explanatory Banner when filtered */}
        {deviceSector === 'desktop' && (
          <div className="mb-5 p-3.5 rounded-2xl bg-indigo-50/90 border border-indigo-200 text-indigo-900 flex items-center justify-between gap-3 text-xs shadow-2xs animate-in fade-in duration-200">
            <div className="flex items-center gap-2.5">
              <span className="text-xl">💻</span>
              <p className="leading-snug">
                <span className="font-bold">কম্পিউটার/ল্যাপটপ সেক্টর:</span> ফিজিক্যাল কীবোর্ড টাইপিং, প্রফেশনাল CV মেকার, অফিশিয়াল দরখাস্ত A4 প্রিন্ট, ফরম-১৩ ও বড় ক্যানভাস ডিজাইনে সেরা ফলাফল পাওয়া টুলসগুলো দেখানো হচ্ছে।
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetAllFilters}
              className="text-indigo-700 hover:text-indigo-950 font-bold shrink-0 underline cursor-pointer"
            >
              সবগুলো দেখুন
            </button>
          </div>
        )}

        {deviceSector === 'mobile' && (
          <div className="mb-5 p-3.5 rounded-2xl bg-rose-50/90 border border-rose-200 text-rose-900 flex items-center justify-between gap-3 text-xs shadow-2xs animate-in fade-in duration-200">
            <div className="flex items-center gap-2.5">
              <span className="text-xl">📱</span>
              <p className="leading-snug">
                <span className="font-bold">মোবাইল সেক্টর:</span> টাচ স্ক্রিন কুইজ, ১-ক্লিক হোয়াটসঅ্যাপ/ফেসবুক স্ট্যাটাস, বাসের ভাড়া, প্রিপেইড মিটার শর্ট কোড ও পকেট রিডারের সেরা অভিজ্ঞতার টুলসগুলো দেখানো হচ্ছে।
              </p>
            </div>
            <button
              type="button"
              onClick={handleResetAllFilters}
              className="text-rose-700 hover:text-rose-950 font-bold shrink-0 underline cursor-pointer"
            >
              সবগুলো দেখুন
            </button>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3.5 sm:gap-5">
          {filteredTools.map((tool) => (
            <a
              key={tool.id}
              href={`/tools/${tool.id}`}
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                navigateToTool(tool.id);
              }}
              className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/90 hover:border-rose-400 hover:shadow-lg hover:-translate-y-1 transition-all duration-200 flex flex-col items-center justify-center text-center group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 no-underline"
            >
              <div className="mb-3 sm:mb-3.5 flex items-center justify-center">
                <ToolVisualLogo
                  toolId={tool.id}
                  className="w-24 h-24 sm:w-28 sm:h-28 drop-shadow-sm group-hover:scale-105 transition-transform duration-200"
                />
              </div>

              <h3 className="text-xs sm:text-sm md:text-[15px] font-extrabold text-slate-900 group-hover:text-rose-600 transition-colors leading-snug line-clamp-2">
                {tool.title}
              </h3>
              <p className="mt-1.5 text-[10px] sm:text-[11px] leading-relaxed text-slate-500 line-clamp-2">
                {tool.description}
              </p>
            </a>
          ))}
        </div>

        {/* Empty Search Result State */}
        {filteredTools.length === 0 && (
          <div className="text-center py-16 bg-white rounded-3xl border border-slate-200">
            <span className="text-4xl block mb-2">🔍</span>
            <h4 className="text-base font-bold text-slate-800">কোনো টুল পাওয়া যায়নি!</h4>
            <p className="text-xs text-slate-500 mt-1">
              অন্য কোনো নাম দিয়ে সার্চ করুন অথবা ক্যাটাগরি ও ফিল্টার পরিবর্তন করুন
            </p>
            {(activeCategory !== 'all' || deviceSector !== 'all' || searchQuery.trim()) && (
              <button
                type="button"
                onClick={handleResetAllFilters}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-600 text-white font-bold text-xs hover:bg-rose-700 transition shadow-xs cursor-pointer active:scale-95"
              >
                <span>✕ সব ফিল্টার মুছুন ও সকল ২৮টি টুল দেখুন</span>
              </button>
            )}
          </div>
        )}

        {/* Feature Highlights — clear, non-absolute service promises */}
        <section aria-label="MoSaFa Tools-এর সুবিধা" className="mt-10 sm:mt-12 bg-white rounded-3xl p-5 sm:p-8 border border-slate-200/90 shadow-sm grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-6 text-center">
          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-rose-500 mb-1 flex items-center justify-center gap-1">
              <CheckCircle className="w-6 h-6 text-rose-500" />
              <span>সহজ</span>
            </div>
            <div className="text-xs font-bold text-slate-800">ব্যবহারবান্ধব টুলস</div>
            <p className="text-[11px] text-slate-500 mt-1">সহজ ইন্টারফেসে প্রয়োজনীয় কাজ</p>
          </div>

          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-indigo-500 mb-1 flex items-center justify-center gap-1">
              <Zap className="w-6 h-6 text-indigo-500" />
              <span>দ্রুত</span>
            </div>
            <div className="text-xs font-bold text-slate-800">ঝামেলাহীন ব্যবহার</div>
            <p className="text-[11px] text-slate-500 mt-1">কাজের ধাপ যতটা সম্ভব সংক্ষিপ্ত</p>
          </div>

          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-500 mb-1 flex items-center justify-center gap-1">
              <Lock className="w-6 h-6 text-emerald-500" />
              <span>গোপনীয়তা</span>
            </div>
            <div className="text-xs font-bold text-slate-800">ডেটা ব্যবহারে স্বচ্ছতা</div>
            <p className="text-[11px] text-slate-500 mt-1">টুলভেদে ডেটা প্রসেসিং পদ্ধতি ভিন্ন হতে পারে</p>
          </div>

          <div>
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-500 mb-1 flex items-center justify-center gap-1">
              <Smartphone className="w-6 h-6 text-amber-500" />
              <span>রেসপনসিভ</span>
            </div>
            <div className="text-xs font-bold text-slate-800">মোবাইল ও কম্পিউটার</div>
            <p className="text-[11px] text-slate-500 mt-1">বিভিন্ন স্ক্রিনে ব্যবহার উপযোগী</p>
          </div>
        </section>

        {/* User Reviews Section - Bounded strictly within tools boundary like Notice Board */}
        <div className="mt-8 sm:mt-10">
          <UserReviewsMarquee />
        </div>

        {/* Growth fix (2026-11-30): homepage share row (Fix 5) */}
        <div className="mt-8 sm:mt-10 bg-white/95 border border-slate-200/90 rounded-3xl py-4 px-4 shadow-xs">
          <ShareButtons onShowToast={showToast} />
        </div>
      </main>

      <Footer
        onNavigateTool={(tool) => navigateToTool(tool)}
        onOpenDeveloperModal={() => {
          setIsDeveloperModalOpen(true);
        }}
        onNavigateLegal={(tab) => navigateToLegalPage(tab)}
        onOpenLegalModal={(tab) => {
          setLegalModalTab(tab);
          setIsLegalModalOpen(true);
        }}
      />

      {/* Legal & Trust Pages Modal (About Us, Contact Us, Privacy Policy, Terms) */}
      <React.Suspense fallback={null}>
        <LegalPagesModal
          isOpen={isLegalModalOpen}
          initialTab={legalModalTab}
          onClose={() => setIsLegalModalOpen(false)}
          onOpenDeveloperModal={() => setIsDeveloperModalOpen(true)}
        />
      </React.Suspense>

      {/* Developer Contact & Inquiry Modal (Clean User View) */}
      <DeveloperContactModal
        isOpen={isDeveloperModalOpen}
        onClose={() => setIsDeveloperModalOpen(false)}
      />

      {/* Secret Admin Control Panel Modal (Triggered by 5 clicks on "The MoSaFa") */}
      <AdminPanelModal
        isOpen={isAdminModalOpen && isLoggedIn && Boolean(user) && isCurrentAdminUser()}
        onClose={() => setIsAdminModalOpen(false)}
        onShowToast={showToast}
      />

      {/* Mobile App Install & QR Modal */}
      <MobileInstallModal
        isOpen={isMobileInstallOpen}
        onClose={() => setIsMobileInstallOpen(false)}
        onShowToast={showToast}
      />

      {/* Share Portal & All Tools Link Modal */}
      <SharePortalModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        activeToolId={null}
        activeToolTitle=""
        totalToolsCount={tools.length}
        onShowToast={showToast}
      />

      {/* Live Update Modal */}
      <LiveUpdateModal
        isOpen={isLiveUpdateModalOpen}
        onClose={() => setIsLiveUpdateModalOpen(false)}
        updateSync={updateSync}
      />

      {/* Daily Lucky Spin Modal */}
      <DailySpinModal
        isOpen={LOGIN_ENABLED && isSpinModalOpen}
        onClose={() => setIsSpinModalOpen(false)}
        onOpenAuthWithBonus={(bonus) => {
          setAuthBonusPrompt(bonus);
          setIsAuthModalOpen(true);
        }}
      />

      {/* User Auth Modal */}
      {isAuthModalOpen && (LOGIN_ENABLED || window.location.hash === '#admin-login') && (
        <WelcomeAuthScreen
          isModal={true}
          onClose={() => {
            setIsAuthModalOpen(false);
            setAuthBonusPrompt(null);
          }}
          onSkip={() => {
            setIsAuthModalOpen(false);
            setAuthBonusPrompt(null);
          }}
          onSuccess={() => {
            setIsAuthModalOpen(false);
            setAuthBonusPrompt(null);
            showToast('অ্যাকাউন্টে সফলভাবে প্রবেশ করেছেন! 🎉', '👤');
          }}
        />
      )}

      {/* User Coin Wallet Modal */}
      <WalletModal
        isOpen={isWalletModalOpen}
        onClose={() => setIsWalletModalOpen(false)}
        onOpenSpinner={() => setIsSpinModalOpen(true)}
        onOpenAuth={() => {
          setAuthBonusPrompt(null);
          setIsAuthModalOpen(true);
        }}
        onOpenCvProfile={() => navigateToTool('cv-maker')}
      />

      {/* Floating Auto-Update Banner for Hub View */}
      {updateSync.updateAvailable && !updateSync.isBannerDismissed && (
        <div className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-4 rounded-3xl shadow-2xl border border-rose-500/40 animate-in slide-in-from-bottom duration-300">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-2xl bg-rose-500/20 text-rose-400 flex items-center justify-center shrink-0 border border-rose-500/30">
              <Sparkles className="w-5 h-5 animate-spin" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-bold text-white">
                  নতুন সংস্করণ প্রস্তুত! (v{updateSync.latestVersion})
                </h4>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 px-1.5 py-0.2 rounded-full font-mono">
                  লাইভ সিঙ্ক
                </span>
              </div>
              <p className="text-[11px] text-slate-300 mt-1 leading-snug">
                The MoSaFa Tools-এ নতুন পরিবর্তন এসেছে। নতুন সংস্করণ পেতে এখনই রিলোড করুন।
              </p>
              <div className="mt-2.5 flex items-center gap-2">
                <button
                  type="button"
                  onClick={updateSync.applyUpdateNow}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-500 text-white text-xs font-bold shadow-xs transition cursor-pointer flex items-center gap-1 active:scale-95"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>এখনই আপডেট করুন</span>
                </button>
                <button
                  type="button"
                  onClick={updateSync.dismissUpdateBanner}
                  className="px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-300 text-xs font-medium transition cursor-pointer"
                >
                  পরে
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Lucky Spin Wheel Invitation Button: Only shown if not spun today */}
      {LOGIN_ENABLED && canSpinToday() && (
        <FloatingSpinInvitation
          onOpenSpin={() => setIsSpinModalOpen(true)}
          canSpin={true}
        />
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-slate-900 text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 animate-in slide-in-from-bottom duration-300 pointer-events-none">
          <span>{toastIcon}</span>
          <span>{toastMessage}</span>
        </div>
      )}
    </div>

    {/* 2.5s Delayed Login / Welcome Popup on Homepage */}
    {isDelayedPopupActive && (
      <WelcomeAuthScreen
        isModal={true}
        onSkip={handleSkipAuth}
        onSuccess={() => {
          handleSkipAuth();
          showToast('স্বাগতম! আপনার অ্যাকাউন্ট সফলভাবে চালু হয়েছে। 🎉', '👤');
        }}
      />
    )}
  </>
  );
}
