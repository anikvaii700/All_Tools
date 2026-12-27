import React from 'react';
import { CheckCircle2, ListOrdered, Users, HelpCircle } from 'lucide-react';
import { TOOLS_RICH_CONTENT } from '../data/seoToolsContent';

interface SeoArticleProps {
  slug: string;
  onNavigateToTool?: (slug: string) => void;
}

/**
 * Visible rendering of the tool's rich article content (intro, features,
 * how-to steps, audience, FAQ, related tools).
 *
 * Growth/SEO fix (2026-11-30): this content previously existed ONLY in the
 * build-time prerendered HTML fallback (see src/utils/seoHtmlRenderer.ts),
 * which React replaces on mount — so crawlers saw it but real visitors
 * never did. Rendering the same TOOLS_RICH_CONTENT data inside the React
 * app makes the content visible to everyone and removes the mismatch.
 */
export const SeoArticle: React.FC<SeoArticleProps> = ({ slug, onNavigateToTool }) => {
  const content = TOOLS_RICH_CONTENT[slug];
  if (!content) return null;

  const related = content.relatedSlugs
    .map((s) => TOOLS_RICH_CONTENT[s])
    .filter(Boolean);

  return (
    <section
      aria-label={`${content.headline} — বিস্তারিত`}
      className="w-full bg-slate-50 border-t border-slate-200 py-8 px-4"
    >
      <div className="max-w-4xl mx-auto text-left">
        <span className="inline-block text-[11px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-100 rounded-full px-2.5 py-1 mb-3">
          {content.categoryBadge}
        </span>
        <h2 className="text-lg sm:text-2xl font-extrabold text-slate-900 leading-snug m-0">
          {content.headline}
        </h2>

        {content.summary.map((para, i) => (
          <p key={i} className="mt-3 text-sm sm:text-[15px] leading-7 text-slate-600">
            {para}
          </p>
        ))}

        {content.features.length > 0 && (
          <>
            <h3 className="mt-6 mb-2.5 text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              প্রধান বৈশিষ্ট্য ও সুবিধাসমূহ
            </h3>
            <ul className="grid sm:grid-cols-2 gap-2 list-none m-0 p-0">
              {content.features.map((f, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm text-slate-700"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <span>{f}</span>
                </li>
              ))}
            </ul>
          </>
        )}

        {content.howToUseSteps.length > 0 && (
          <>
            <h3 className="mt-6 mb-2.5 text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <ListOrdered className="w-5 h-5 text-indigo-600" />
              কীভাবে ব্যবহার করবেন (ধাপে ধাপে)
            </h3>
            <ol className="space-y-2 list-none m-0 p-0">
              {content.howToUseSteps.map((step, i) => (
                <li key={i} className="flex items-start gap-3 text-sm sm:text-[15px] text-slate-700">
                  <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-black flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <span className="leading-6">{step}</span>
                </li>
              ))}
            </ol>
          </>
        )}

        {content.targetAudience.length > 0 && (
          <>
            <h3 className="mt-6 mb-2.5 text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <Users className="w-5 h-5 text-rose-500" />
              কাদের জন্য এই টুলটি
            </h3>
            <p className="text-sm sm:text-[15px] leading-7 text-slate-600">
              {content.targetAudience.join(' • ')}
            </p>
          </>
        )}

        {content.guideSections && content.guideSections.length > 0 && (
          <>
            {content.guideSections.map((section, i) => (
              <div key={i} className="mt-6">
                <h3 className="mb-2.5 text-base sm:text-lg font-bold text-slate-900">
                  {section.heading}
                </h3>
                {section.paragraphs?.map((para, j) => (
                  <p key={j} className="mt-2 text-sm sm:text-[15px] leading-7 text-slate-600">
                    {para}
                  </p>
                ))}
                {section.bullets && section.bullets.length > 0 && (
                  <ul className="space-y-2 list-none m-0 p-0">
                    {section.bullets.map((bullet, j) => (
                      <li
                        key={j}
                        className="flex items-start gap-2 bg-white border border-slate-200 rounded-xl px-3 py-2.5 text-sm leading-6 text-slate-700"
                      >
                        <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </>
        )}

        {content.faqs.length > 0 && (
          <>
            <h3 className="mt-6 mb-2.5 text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <HelpCircle className="w-5 h-5 text-amber-500" />
              সচরাচর জিজ্ঞাসিত প্রশ্ন (FAQ)
            </h3>
            <div className="space-y-2.5">
              {content.faqs.map((faq, i) => (
                <details
                  key={i}
                  className="bg-white border border-slate-200 rounded-xl px-4 py-3 group"
                >
                  <summary className="text-sm sm:text-[15px] font-bold text-slate-800 cursor-pointer">
                    {faq.q}
                  </summary>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{faq.a}</p>
                </details>
              ))}
            </div>
          </>
        )}

        {content.hubLink && (
          <div className="mt-6">
            <a
              href={content.hubLink.href}
              onClick={(e) => {
                if (
                  onNavigateToTool &&
                  content.hubLink!.href.startsWith('/tools/') &&
                  !content.hubLink!.href.includes('?')
                ) {
                  e.preventDefault();
                  onNavigateToTool(content.hubLink!.href.replace('/tools/', ''));
                }
              }}
              className="inline-flex items-center gap-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 text-emerald-900 rounded-xl px-4 py-2.5 text-sm font-bold transition no-underline"
            >
              <span>{content.hubLink.text}</span>
              <span aria-hidden="true">→</span>
            </a>
          </div>
        )}

        {related.length > 0 && (
          <>
            <h3 className="mt-6 mb-2.5 text-base sm:text-lg font-bold text-slate-900">
              আরও জনপ্রিয় টুলস
            </h3>
            <div className="flex flex-wrap gap-2">
              {related.map((rel) => (
                <a
                  key={rel.slug}
                  href={`/tools/${rel.slug}`}
                  onClick={(e) => {
                    if (onNavigateToTool) {
                      e.preventDefault();
                      onNavigateToTool(rel.slug);
                    }
                  }}
                  className="inline-block bg-white border border-slate-200 hover:border-indigo-300 hover:bg-indigo-50 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold text-slate-700 hover:text-indigo-700 transition no-underline"
                >
                  {rel.headline}
                </a>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
};
