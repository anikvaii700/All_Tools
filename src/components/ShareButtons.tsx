import React, { useState } from 'react';
import { Share2, MessageCircle, Link2, Check } from 'lucide-react';
import { getPublicBaseUrl, getToolUrl } from '../utils/urlHelper';

interface ShareButtonsProps {
  /** Tool slug when sharing a single tool page; omit/null for the homepage. */
  toolId?: string | null;
  /** Tool/page title used in the share text. */
  title?: string;
  onShowToast?: (message: string, icon?: string) => void;
  className?: string;
}

/**
 * Compact inline share row (WhatsApp / Facebook / Copy Link).
 * Growth fix (2026-11-30): the site previously only had share actions
 * hidden inside the SharePortalModal on the homepage; tool pages had no
 * visible share option at all. This component is intentionally small and
 * dependency-free so it can sit under every tool and on the homepage.
 */
export const ShareButtons: React.FC<ShareButtonsProps> = ({
  toolId,
  title,
  onShowToast,
  className = '',
}) => {
  const [copied, setCopied] = useState(false);

  const url = toolId ? getToolUrl(toolId) : getPublicBaseUrl();
  const shareText = title
    ? `আমি MoSaFa Tools ব্যবহার করলাম — ${title} একদম ফ্রি! তুমিও ব্যবহার করো: ${url}`
    : `MoSaFa Tools — ২৭টি ফ্রি বাংলা অনলাইন টুল এক জায়গায়! ব্যবহার করে দেখো: ${url}`;

  const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(shareText)}`;
  const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = url;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    setCopied(true);
    onShowToast?.('লিংক কপি হয়েছে! এখন যেকোনো জায়গায় শেয়ার করুন।', '📋');
    setTimeout(() => setCopied(false), 2500);
  };

  const btnBase =
    'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition active:scale-95 cursor-pointer no-underline';

  return (
    <div className={`flex flex-wrap items-center justify-center gap-2 ${className}`}>
      <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-600">
        <Share2 className="w-3.5 h-3.5" />
        বন্ধুদের সাথে শেয়ার করুন:
      </span>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`${btnBase} bg-emerald-500 hover:bg-emerald-600 text-white shadow-sm`}
      >
        <MessageCircle className="w-3.5 h-3.5" />
        WhatsApp
      </a>
      <a
        href={facebookUrl}
        target="_blank"
        rel="noopener noreferrer"
        className={`${btnBase} bg-blue-600 hover:bg-blue-700 text-white shadow-sm`}
      >
        <Share2 className="w-3.5 h-3.5" />
        Facebook
      </a>
      <button
        type="button"
        onClick={handleCopy}
        className={`${btnBase} bg-white border border-slate-300 hover:border-indigo-300 hover:bg-indigo-50 text-slate-700`}
      >
        {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Link2 className="w-3.5 h-3.5" />}
        {copied ? 'কপি হয়েছে!' : 'লিংক কপি'}
      </button>
    </div>
  );
};
