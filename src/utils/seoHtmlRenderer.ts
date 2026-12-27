import {
  ToolSeoInfo,
  generateSchemaJsonLd,
  TOOLS_SEO_REGISTRY,
  SITE_BASE_URL,
  ELECTION_OFFICE_FORM_LINKS,
  ELECTION_OFFICE_OFFICIAL_LINKS,
  ELECTION_OFFICE_RELATED_LINKS,
} from '../data/seoToolsData.ts';
import { TOOLS_RICH_CONTENT, ToolArticleContent } from '../data/seoToolsContent.ts';
import { LEGAL_PAGES_DATA, VERIFIED_PLATFORM_INFO, LegalTab } from '../data/legalPagesContent.ts';

const LEGAL_SLUGS: readonly LegalTab[] = ['about', 'contact', 'privacy', 'terms'];

/**
 * Injects tool-specific SEO tags into the base index.html template,
 * generating a full, crawlable semantic article inside #root for search engine crawlers.
 */
export function injectSeoTagsIntoHtml(rawHtml: string, tool: ToolSeoInfo): string {
  let html = rawHtml;
  const isHome = tool.id === 'home';

  // 1. Replace <title>
  html = html.replace(
    /<title>.*?<\/title>/i,
    `<title>${escapeHtml(tool.title)}</title>`
  );

  // 2. Replace meta description
  html = html.replace(
    /<meta\s+name="description"\s+content=".*?"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(tool.description)}" />`
  );

  // 3. Ensure robots meta tag with full indexing directives
  if (!html.includes('name="robots"')) {
    html = html.replace(
      /<\/head>/i,
      `    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />\n  </head>`
    );
  }

  // 4. Replace Canonical URL (Must strictly match tool.canonicalUrl without trailing slash)
  html = html.replace(
    /<link\s+rel="canonical"\s+href=".*?"\s*\/?>/i,
    `<link rel="canonical" href="${tool.canonicalUrl}" />`
  );

  // 5. Replace Open Graph tags
  html = html.replace(
    /<meta\s+property="og:title"\s+content=".*?"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(tool.title)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content=".*?"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(tool.description)}" />`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content=".*?"\s*\/?>/i,
    `<meta property="og:url" content="${tool.canonicalUrl}" />`
  );

  // 6. Replace Twitter tags
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content=".*?"\s*\/?>/i,
    `<meta name="twitter:title" content="${escapeHtml(tool.title)}" />`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content=".*?"\s*\/?>/i,
    `<meta name="twitter:description" content="${escapeHtml(tool.description)}" />`
  );

  // 7. Inject structured data (JSON-LD)
  const schemaJson = JSON.stringify(generateSchemaJsonLd(tool), null, 2);
  html = html.replace(
    /<script\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
    `<script type="application/ld+json">\n${schemaJson}\n    </script>`
  );

  // 8. Inject real, meaningful, crawlable semantic HTML inside #root
  // Indexing fix (2026-12-04): the homepage previously got NO semantic
  // injection, so its static HTML linked to only 8 tools (the <noscript>
  // block in index.html). It now receives a full crawlable tool index.
  const isLegalPage = !isHome && LEGAL_SLUGS.includes(tool.slug as LegalTab);
  const semanticHtml = isHome
    ? renderCrawlableHomePage(tool)
    : isLegalPage
      ? renderCrawlableLegalPage(tool, tool.slug as LegalTab)
      : renderCrawlableToolPage(tool, TOOLS_RICH_CONTENT[tool.slug] || getDefaultRichContent(tool));

  if (html.includes('<!-- ROOT_FALLBACK_START -->') && html.includes('<!-- ROOT_FALLBACK_END -->')) {
    html = html.replace(
      /<!-- ROOT_FALLBACK_START -->[\s\S]*?<!-- ROOT_FALLBACK_END -->/i,
      semanticHtml
    );
  } else {
    html = html.replace(
      /<div id="root">[\s\S]*?<\/div>\s*<\/div>/i,
      `<div id="root">\n${semanticHtml}\n    </div>`
    );
  }

  return html;
}

/**
 * Builds crawlable semantic HTML for the homepage: intro plus static links
 * to every tool route in the sitemap (all 28 tools), so search engines can
 * discover every tool from the homepage without executing JavaScript.
 * (id-card-joiner is intentionally excluded — it is not in the sitemap and
 * is folded into Ultra Digital Studio.)
 */
function renderCrawlableHomePage(tool: ToolSeoInfo): string {
  const allTools = Object.values(TOOLS_SEO_REGISTRY).filter(
    (t) => t.path.startsWith('/tools/') && t.slug !== 'id-card-joiner'
  );

  const toolLinksHtml = allTools
    .map(
      (t) => `
        <li style="margin-bottom: 10px;">
          <a href="${t.path}" style="color: #4338ca; text-decoration: none; font-weight: 600;">➔ ${escapeHtml(t.title)}</a>
          <span style="display: block; font-size: 13px; color: #64748b; line-height: 1.6;">${escapeHtml(t.description)}</span>
        </li>`
    )
    .join('');

  // Tier 1 tools (indexing fix Phase 1, 2026-12-26): featured first so
  // internal-link weight from the homepage points at the pages we most
  // need Google to index.
  const tier1Slugs = [
    'pdf-toolkit', 'cv-maker', 'job-photo-signature-resizer',
    'age-calc', 'bangla-status', 'bd-online-portal',
  ];
  const tier1LinksHtml = tier1Slugs
    .map((slug) => TOOLS_SEO_REGISTRY[slug])
    .filter(Boolean)
    .map(
      (t) => `
        <li style="margin-bottom: 10px;">
          <a href="${t.path}" style="color: #4338ca; text-decoration: none; font-weight: 700;">➔ ${escapeHtml(t.title)}</a>
          <span style="display: block; font-size: 13px; color: #64748b; line-height: 1.6;">${escapeHtml(t.description)}</span>
        </li>`
    )
    .join('');

  return `
      <!-- Crawlable Semantic Homepage -->
      <div style="min-height: 100vh; background-color: #f8fafc; font-family: 'Hind Siliguri', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a;">
        <header style="background-color: #ffffff; border-bottom: 1px solid #e2e8f0; padding: 12px 20px; position: sticky; top: 0; z-index: 40; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
          <div style="max-width: 1024px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
            <a href="/" style="display: flex; align-items: center; gap: 10px; text-decoration: none; color: inherit;">
              <img src="/logo.png" alt="MoSaFa Tools Logo" style="width: 40px; height: 40px; object-fit: contain; border-radius: 10px;" />
              <div>
                <span style="font-size: 18px; font-weight: 800; color: #0f172a; display: block; line-height: 1.2;">MoSaFa Tools</span>
                <span style="font-size: 11px; color: #64748b; font-weight: 500;">অনলাইন সেবার দারুণ প্ল্যাটফর্ম</span>
              </div>
            </a>
            <nav aria-label="Main Navigation" style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap;">
              <a href="/about" style="font-size: 14px; font-weight: 600; color: #4338ca; text-decoration: none;">আমাদের সম্পর্কে</a>
              <a href="/contact" style="font-size: 14px; font-weight: 600; color: #4338ca; text-decoration: none;">যোগাযোগ</a>
            </nav>
          </div>
        </header>

        <main style="max-width: 1024px; margin: 20px auto 40px; padding: 0 20px;">
          <article style="background-color: #ffffff; border-radius: 20px; border: 1px solid #e2e8f0; padding: 28px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); margin-bottom: 28px;">
            <div style="display: inline-block; background-color: #e0e7ff; color: #4338ca; font-size: 12px; font-weight: 700; padding: 4px 12px; border-radius: 9999px; margin-bottom: 12px;">
              ১০০% ফ্রি বাংলা অনলাইন টুলস
            </div>
            <h1 style="font-size: 26px; font-weight: 800; color: #0f172a; margin: 0 0 10px 0; line-height: 1.35;">
              ${escapeHtml(tool.h1)}
            </h1>
            <p style="font-size: 15px; color: #475569; line-height: 1.7; margin: 0;">
              ${escapeHtml(tool.description)}
            </p>
          </article>

          <section style="background-color: #ffffff; border-radius: 18px; border: 1px solid #e2e8f0; padding: 22px 24px; margin-bottom: 28px;">
            <h2 style="font-size: 17px; font-weight: 700; color: #0f172a; margin: 0 0 14px 0;">
              ⭐ সবচেয়ে কাজের টুলস
            </h2>
            <ul style="list-style: none; padding: 0; margin: 0;">
              ${tier1LinksHtml}
            </ul>
          </section>

          <section style="background-color: #ffffff; border-radius: 18px; border: 1px solid #e2e8f0; padding: 22px 24px;">
            <h2 style="font-size: 17px; font-weight: 700; color: #0f172a; margin: 0 0 14px 0;">
              🔗 MoSaFa Tools-এর সকল অনলাইন টুলস
            </h2>
            <ul style="list-style: none; padding: 0; margin: 0;">
              ${toolLinksHtml}
            </ul>
          </section>
        </main>
        ${renderPrerenderedFooter()}
      </div>`;
}

function renderPrerenderedFooter(): string {
  return `
        <!-- Footer -->
        <footer style="background-color: #ffffff; border-top: 1px solid #e2e8f0; padding: 24px 20px; text-align: center; font-size: 13px; color: #64748b;">
          <nav aria-label="Footer Links" style="display: flex; flex-wrap: wrap; justify-content: center; gap: 16px; margin-bottom: 12px; font-weight: 600;">
            <a href="/" style="color: #334155; text-decoration: none;">হোম</a>
            <a href="/about" style="color: #4338ca; text-decoration: none;">আমাদের সম্পর্কে (About)</a>
            <a href="/contact" style="color: #047857; text-decoration: none;">যোগাযোগ (Contact)</a>
            <a href="/privacy" style="color: #be123c; text-decoration: none;">গোপনীয়তা নীতি (Privacy Policy)</a>
            <a href="/terms" style="color: #b45309; text-decoration: none;">শর্তাবলী (Terms)</a>
          </nav>
          <p style="margin: 0 0 6px 0;">© 2026 <strong>MoSaFa Tools</strong>. সকল অধিকার সংরক্ষিত।</p>
          <p style="margin: 0;">পরিচালক: ${escapeHtml(VERIFIED_PLATFORM_INFO.operatorName)} • <a href="mailto:${escapeHtml(VERIFIED_PLATFORM_INFO.email)}" style="color: #4338ca; text-decoration: underline;">${escapeHtml(VERIFIED_PLATFORM_INFO.email)}</a> • <a href="${SITE_BASE_URL}/" style="color: #4338ca; text-decoration: underline;">tools.mosafabd.com</a></p>
        </footer>`;
}

/**
 * Builds clean, factual semantic HTML for Legal & Trust pages (/about, /contact, /privacy, /terms)
 */
function renderCrawlableLegalPage(tool: ToolSeoInfo, tab: LegalTab): string {
  const data = LEGAL_PAGES_DATA[tab];

  const sectionsHtml = data.sections
    .map((sec) => {
      const bulletsHtml =
        sec.bullets && sec.bullets.length > 0
          ? `<ul style="padding-left: 20px; margin: 10px 0 0 0; color: #334155; line-height: 1.75;">${sec.bullets
              .map((b) => `<li style="margin-bottom: 6px;">${escapeHtml(b)}</li>`)
              .join('')}</ul>`
          : '';
      return `
            <section style="margin-bottom: 22px; padding-bottom: 18px; border-bottom: 1px solid #f1f5f9;">
              <h2 style="font-size: 18px; font-weight: 700; color: #0f172a; margin: 0 0 8px 0;">${escapeHtml(sec.heading)}</h2>
              <p style="font-size: 15px; color: #334155; line-height: 1.75; margin: 0;">${escapeHtml(sec.body)}</p>
              ${bulletsHtml}
            </section>`;
    })
    .join('');

  const contactHighlightHtml =
    tab === 'contact'
      ? `
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr)); gap: 14px; margin: 20px 0 24px 0;">
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px 16px;">
              <div style="font-size: 11px; font-weight: 700; color: #64748b;">অফিসিয়াল ইমেইল</div>
              <a href="mailto:${escapeHtml(VERIFIED_PLATFORM_INFO.email)}" style="font-size: 15px; font-weight: 700; color: #be123c; text-decoration: none; word-break: break-all;">${escapeHtml(VERIFIED_PLATFORM_INFO.email)}</a>
            </div>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px 16px;">
              <div style="font-size: 11px; font-weight: 700; color: #64748b;">হোয়াটসঅ্যাপ ও ফোন</div>
              <a href="tel:${escapeHtml(VERIFIED_PLATFORM_INFO.phoneDisplay.replace(/\s+/g, ''))}" style="font-size: 15px; font-weight: 700; color: #047857; text-decoration: none;">${escapeHtml(VERIFIED_PLATFORM_INFO.phoneDisplay)}</a>
            </div>
            <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 14px; padding: 14px 16px;">
              <div style="font-size: 11px; font-weight: 700; color: #64748b;">পরিচালক ও ডেভেলপার</div>
              <div style="font-size: 15px; font-weight: 700; color: #0f172a;">${escapeHtml(VERIFIED_PLATFORM_INFO.operatorName)}</div>
            </div>
          </div>`
      : '';

  const disclaimerHtml = data.disclaimer
    ? `<div style="background-color: #fffbeb; border: 1px solid #fde68a; border-radius: 14px; padding: 16px 18px; font-size: 14px; color: #78350f; line-height: 1.7; margin-top: 10px;">${escapeHtml(data.disclaimer)}</div>`
    : '';

  const legalLinks: Array<{ slug: LegalTab; label: string }> = [
    { slug: 'about', label: 'আমাদের সম্পর্কে (About)' },
    { slug: 'contact', label: 'যোগাযোগ (Contact)' },
    { slug: 'privacy', label: 'গোপনীয়তা নীতি (Privacy)' },
    { slug: 'terms', label: 'শর্তাবলী (Terms)' },
  ];

  const popularToolSlugs = ['age-calc', 'bangladesh-map', 'pdf-toolkit', 'cv-maker', 'studymate-bd', 'bd-online-portal'];
  const popularLinksHtml = popularToolSlugs
    .map((slug) => {
      const t = TOOLS_SEO_REGISTRY[slug];
      if (!t) return '';
      return `<li style="margin-bottom: 8px;"><a href="/tools/${slug}" style="color: #4338ca; text-decoration: none; font-weight: 600;">➔ ${escapeHtml(t.title)}</a></li>`;
    })
    .join('');

  return `
      <!-- Crawlable Semantic Legal Page -->
      <div style="min-height: 100vh; background-color: #f8fafc; font-family: 'Hind Siliguri', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a;">
        <header style="background-color: #ffffff; border-bottom: 1px solid #e2e8f0; padding: 12px 20px; position: sticky; top: 0; z-index: 40; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
          <div style="max-width: 1024px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
            <a href="/" style="display: flex; align-items: center; gap: 10px; text-decoration: none; color: inherit;">
              <img src="/logo.png" alt="MoSaFa Tools Logo" style="width: 40px; height: 40px; object-fit: contain; border-radius: 10px;" />
              <div>
                <span style="font-size: 18px; font-weight: 800; color: #0f172a; display: block; line-height: 1.2;">MoSaFa Tools</span>
                <span style="font-size: 11px; color: #64748b; font-weight: 500;">অনলাইন সেবার দারুণ প্ল্যাটফর্ম</span>
              </div>
            </a>
            <nav aria-label="Main Navigation" style="display: flex; align-items: center; gap: 14px; flex-wrap: wrap;">
              <a href="/" style="font-size: 14px; font-weight: 600; color: #4338ca; text-decoration: none;">← সকল টুলস দেখুন</a>
            </nav>
          </div>
        </header>

        <nav aria-label="Breadcrumb" style="max-width: 1024px; margin: 16px auto 0; padding: 0 20px; font-size: 13px; color: #64748b;">
          <a href="/" style="color: #64748b; text-decoration: none;">হোম</a>
          <span style="margin: 0 6px;">/</span>
          <span style="color: #0f172a; font-weight: 600;">${escapeHtml(tool.title.split('–')[0].trim())}</span>
        </nav>

        <main style="max-width: 1024px; margin: 20px auto 40px; padding: 0 20px;">
          <div style="display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 18px;">
            ${legalLinks
              .map(
                (item) =>
                  `<a href="/${item.slug}" style="padding: 8px 14px; border-radius: 10px; font-size: 13px; font-weight: 700; text-decoration: none; border: 1px solid ${
                    item.slug === tab ? '#4f46e5' : '#e2e8f0'
                  }; background-color: ${item.slug === tab ? '#eef2ff' : '#ffffff'}; color: ${
                    item.slug === tab ? '#3730a3' : '#334155'
                  };">${escapeHtml(item.label)}</a>`
              )
              .join('')}
          </div>

          <article style="background-color: #ffffff; border-radius: 20px; border: 1px solid #e2e8f0; padding: 28px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); margin-bottom: 28px;">
            <div style="display: inline-block; background-color: #e0e7ff; color: #4338ca; font-size: 12px; font-weight: 700; padding: 4px 12px; border-radius: 9999px; margin-bottom: 12px;">
              ${escapeHtml(data.badge)}
            </div>
            <h1 style="font-size: 26px; font-weight: 800; color: #0f172a; margin: 0 0 10px 0; line-height: 1.35;">
              ${escapeHtml(tool.h1)}
            </h1>
            <p style="font-size: 15px; color: #475569; line-height: 1.7; margin: 0 0 22px 0;">
              ${escapeHtml(data.subtitle)}
            </p>
            ${contactHighlightHtml}
            ${sectionsHtml}
            ${disclaimerHtml}
          </article>

          <section style="background-color: #ffffff; border-radius: 18px; border: 1px solid #e2e8f0; padding: 22px 24px;">
            <h2 style="font-size: 17px; font-weight: 700; color: #0f172a; margin: 0 0 14px 0;">
              🔗 MoSaFa Tools-এর জনপ্রিয় অনলাইন টুলস
            </h2>
            <ul style="list-style: none; padding: 0; margin: 0;">
              ${popularLinksHtml}
            </ul>
          </section>
        </main>
        ${renderPrerenderedFooter()}
      </div>`;
}

/**
 * Builds rich, semantic HTML containing actual tool content, instructions, features, FAQs, and links
 */
function renderCrawlableToolPage(tool: ToolSeoInfo, rich: ToolArticleContent): string {
  const relatedToolsHtml = rich.relatedSlugs
    .map((rSlug) => {
      const rTool = TOOLS_SEO_REGISTRY[rSlug];
      if (!rTool) return '';
      return `
        <li style="margin-bottom: 8px;">
          <a href="/tools/${rSlug}" style="color: #4338ca; text-decoration: none; font-weight: 600; display: inline-flex; align-items: center; gap: 6px;">
            <span style="color: #6366f1;">➔</span> ${escapeHtml(rTool.title)}
          </a>
        </li>`;
    })
    .join('');

  const featuresListHtml = rich.features
    .map(
      (f) =>
        `<li style="margin-bottom: 8px; line-height: 1.6; color: #334155; display: flex; align-items: flex-start; gap: 8px;"><span style="color: #10b981; font-weight: bold;">✓</span> <span>${escapeHtml(f)}</span></li>`
    )
    .join('');

  const howToStepsHtml = rich.howToUseSteps
    .map(
      (s, idx) =>
        `<li style="margin-bottom: 10px; line-height: 1.6; color: #334155;"><strong>ধাপ ${idx + 1}:</strong> ${escapeHtml(s)}</li>`
    )
    .join('');

  const audienceHtml = rich.targetAudience
    .map(
      (a) =>
        `<span style="display: inline-block; background-color: #f1f5f9; color: #475569; font-size: 13px; font-weight: 600; padding: 4px 12px; border-radius: 9999px; margin: 4px 6px 4px 0; border: 1px solid #e2e8f0;">${escapeHtml(a)}</span>`
    )
    .join('');

  const guideSectionsHtml = (rich.guideSections || [])
    .map((section) => {
      const paragraphsHtml = (section.paragraphs || [])
        .map(
          (para) =>
            `<p style="font-size: 15px; color: #475569; line-height: 1.7; margin: 0 0 12px 0;">${escapeHtml(para)}</p>`
        )
        .join('');
      const bulletsHtml =
        section.bullets && section.bullets.length > 0
          ? `<ul style="list-style: none; padding: 0; margin: 0;">${section.bullets
              .map(
                (b) =>
                  `<li style="margin-bottom: 8px; line-height: 1.6; color: #334155; display: flex; align-items: flex-start; gap: 8px;"><span style="color: #6366f1; font-weight: bold;">✓</span> <span>${escapeHtml(b)}</span></li>`
              )
              .join('')}</ul>`
          : '';
      return `
          <section style="background-color: #ffffff; border-radius: 18px; border: 1px solid #e2e8f0; padding: 22px 24px; margin-bottom: 28px;">
            <h2 style="font-size: 18px; font-weight: 700; color: #0f172a; margin: 0 0 14px 0;">${escapeHtml(section.heading)}</h2>
            ${paragraphsHtml}
            ${bulletsHtml}
          </section>`;
    })
    .join('');

  const faqsHtml = rich.faqs
    .map(
      (faq) => `
      <div style="background-color: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px 20px; margin-bottom: 12px;">
        <h3 style="font-size: 16px; font-weight: 700; color: #0f172a; margin: 0 0 6px 0;">Q: ${escapeHtml(faq.q)}</h3>
        <p style="font-size: 14px; color: #475569; margin: 0; line-height: 1.6;">A: ${escapeHtml(faq.a)}</p>
      </div>`
    )
    .join('');

  const isElectionHub = tool.slug === 'election-office';

  const breadcrumbHtml = isElectionHub
    ? `
        <!-- Breadcrumb Navigation -->
        <nav aria-label="Breadcrumb" style="max-width: 1024px; margin: 16px auto 0; padding: 0 20px; font-size: 13px; color: #64748b;">
          <a href="/" style="color: #64748b; text-decoration: none;">হোম</a>
          <span style="margin: 0 6px;">/</span>
          <span style="color: #0f172a; font-weight: 600;">Election Office</span>
        </nav>`
    : `
        <!-- Breadcrumb Navigation -->
        <nav aria-label="Breadcrumb" style="max-width: 1024px; margin: 16px auto 0; padding: 0 20px; font-size: 13px; color: #64748b;">
          <a href="/" style="color: #64748b; text-decoration: none;">হোম</a>
          <span style="margin: 0 6px;">/</span>
          <a href="/" style="color: #64748b; text-decoration: none;">টুলস</a>
          <span style="margin: 0 6px;">/</span>
          <span style="color: #0f172a; font-weight: 600;">${escapeHtml(tool.title.split('–')[0].trim())}</span>
        </nav>`;

  const electionHubSectionsHtml = isElectionHub
    ? `
          <!-- Election Office Hub Disclaimer -->
          <aside style="background-color: #fffbeb; border: 1px solid #f59e0b; border-radius: 16px; padding: 18px 20px; margin-bottom: 28px; color: #78350f; font-size: 14px; line-height: 1.7;">
            <strong>সতর্কতা:</strong> এটি বাংলাদেশ নির্বাচন কমিশনের অফিসিয়াল ওয়েবসাইট নয় এবং আমরা কোনো সরকারি সংস্থা নই। এটি একটি ফ্রি সহায়ক টুল। আসল আবেদন ও ফি পরিশোধের জন্য সবসময় অফিসিয়াল পোর্টাল (<a href="https://services.nidw.gov.bd/" target="_blank" rel="noopener noreferrer" style="color: #92400e; font-weight: 700; text-decoration: underline;">services.nidw.gov.bd</a>) অথবা সংশ্লিষ্ট উপজেলা/থানা নির্বাচন অফিসে যোগাযোগ করুন। সর্বশেষ নিয়ম ও ফি অফিসিয়াল ওয়েবসাইটে যাচাই করুন।
          </aside>

          <!-- Candidate Helper Forms (Draft) -->
          <section style="background-color: #ecfdf5; border-radius: 18px; border: 1px solid #6ee7b7; padding: 24px; margin-bottom: 28px;">
            <h2 style="font-size: 19px; font-weight: 800; color: #0f172a; margin: 0 0 8px 0;">
              প্রার্থী সহায়ক ফরম (খসড়া)
            </h2>
            <p style="font-size: 13.5px; color: #78350f; margin: 0 0 14px 0; line-height: 1.65;">
              এটি মূল ফরম নয় — প্রার্থীদের লেখার সহায়ক খসড়া। মূল ফরম নির্বাচন অফিস থেকে সংগ্রহ করে হাতে পূরণ করে জমা দিতে হবে।
            </p>
            <ul style="list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 12px;">
              <li style="border: 1px solid #a7f3d0; border-radius: 12px; padding: 14px 16px; background-color: #ffffff;">
                <a href="/tools/election-office?form=ka-2" style="color: #047857; font-size: 15px; font-weight: 700; text-decoration: none; display: block; margin-bottom: 4px;">মনোনয়ন ফরম-ক-২ সহায়ক — সাধারণ আসনের সদস্য</a>
                <span style="display: block; font-size: 12.5px; color: #475569; line-height: 1.55;">খসড়া — দাখিলের জন্য নয়। প্রস্তাবকারী, সমর্থনকারী, প্রার্থীর ঘোষণা ও ব্যক্তিগত তথ্যাদি (সবুজ ও সাদা-কালো থিম)।</span>
              </li>
              <li style="border: 1px solid #c7d2fe; border-radius: 12px; padding: 14px 16px; background-color: #ffffff;">
                <a href="/tools/election-office?form=form-dha" style="color: #4338ca; font-size: 15px; font-weight: 700; text-decoration: none; display: block; margin-bottom: 4px;">নির্বাচনি ব্যয় বিবরণী ফরম-ঢ সহায়ক</a>
                <span style="display: block; font-size: 12.5px; color: #475569; line-height: 1.55;">খসড়া — দাখিলের জন্য নয়। সম্ভাব্য আয়ের উৎস (ক–চ) ও ব্যয়ের খাতসমূহের (ক–ণ) স্বয়ংক্রিয় হিসাবসহ খসড়া।</span>
              </li>
            </ul>
          </section>

          <!-- Voter & NID Forms Directory -->
          <section style="background-color: #ffffff; border-radius: 18px; border: 1px solid #e2e8f0; padding: 24px; margin-bottom: 28px;">
            <h2 style="font-size: 19px; font-weight: 800; color: #0f172a; margin: 0 0 14px 0;">
              ভোটার ও NID ফরমসমূহ (পূরণ ও প্রিন্ট)
            </h2>
            <ul style="list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 12px;">
              ${ELECTION_OFFICE_FORM_LINKS.map(
                (item) => `
              <li style="border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 16px; background-color: #f8fafc;">
                <a href="${escapeHtml(item.href)}" style="color: #047857; font-size: 15px; font-weight: 700; text-decoration: none; display: block; margin-bottom: 4px;">${escapeHtml(item.title)}</a>
                <span style="display: block; font-size: 13px; color: #475569; line-height: 1.55;">${escapeHtml(item.description)}</span>
              </li>`
              ).join('')}
            </ul>
          </section>

          <!-- Official Election Commission Links -->
          <section style="background-color: #ffffff; border-radius: 18px; border: 1px solid #e2e8f0; padding: 24px; margin-bottom: 28px;">
            <h2 style="font-size: 19px; font-weight: 800; color: #0f172a; margin: 0 0 14px 0;">
              অফিসিয়াল ওয়েবসাইট লিংক
            </h2>
            <ul style="list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 12px;">
              ${ELECTION_OFFICE_OFFICIAL_LINKS.map(
                (item) => `
              <li style="border: 1px solid #bfdbfe; border-radius: 12px; padding: 14px 16px; background-color: #eff6ff;">
                <a href="${escapeHtml(item.href)}" target="_blank" rel="noopener noreferrer" style="color: #1d4ed8; font-size: 15px; font-weight: 700; text-decoration: none; display: block; margin-bottom: 4px;">${escapeHtml(item.title)} ↗</a>
                <span style="display: block; font-size: 13px; color: #475569; line-height: 1.55;">${escapeHtml(item.description)}</span>
              </li>`
              ).join('')}
            </ul>
          </section>

          <!-- Related Helper Tools -->
          <section style="background-color: #ffffff; border-radius: 18px; border: 1px solid #e2e8f0; padding: 24px; margin-bottom: 28px;">
            <h2 style="font-size: 19px; font-weight: 800; color: #0f172a; margin: 0 0 14px 0;">
              সম্পর্কিত সহায়ক টুলস
            </h2>
            <ul style="list-style: none; padding: 0; margin: 0; display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 12px;">
              ${ELECTION_OFFICE_RELATED_LINKS.map(
                (item) => `
              <li style="border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 16px; background-color: #f8fafc;">
                <a href="${escapeHtml(item.href)}" style="color: #4338ca; font-size: 15px; font-weight: 700; text-decoration: none; display: block; margin-bottom: 4px;">${escapeHtml(item.title)}</a>
                <span style="display: block; font-size: 13px; color: #475569; line-height: 1.55;">${escapeHtml(item.description)}</span>
              </li>`
              ).join('')}
            </ul>
          </section>`
    : '';

  const hubLinkHtml = rich.hubLink
    ? `
          <div style="margin-bottom: 24px;">
            <a href="${escapeHtml(rich.hubLink.href)}" style="display: inline-flex; align-items: center; gap: 8px; background-color: #ecfdf5; border: 1px solid #6ee7b7; color: #065f46; font-size: 14px; font-weight: 700; padding: 10px 18px; border-radius: 12px; text-decoration: none;">
              ${escapeHtml(rich.hubLink.text)} →
            </a>
          </div>`
    : '';

  return `
      <!-- Crawlable Semantic Tool Page (Rendered for Googlebot, users & screen readers; hydrated by React) -->
      <div style="min-height: 100vh; background-color: #f8fafc; font-family: 'Hind Siliguri', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; color: #0f172a;">
        <!-- Top Navigation Bar -->
        <header style="background-color: #ffffff; border-bottom: 1px solid #e2e8f0; padding: 12px 20px; position: sticky; top: 0; z-index: 40; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
          <div style="max-width: 1024px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px;">
            <a href="/" style="display: flex; align-items: center; gap: 10px; text-decoration: none; color: inherit;">
              <img src="/logo.png" alt="MoSaFa Tools Logo" style="width: 40px; height: 40px; object-fit: contain; border-radius: 10px;" />
              <div>
                <span style="font-size: 18px; font-weight: 800; color: #0f172a; display: block; line-height: 1.2;">MoSaFa Tools</span>
                <span style="font-size: 11px; color: #64748b; font-weight: 500;">অনলাইন সেবার দারুণ প্ল্যাটফর্ম</span>
              </div>
            </a>
            <nav style="display: flex; align-items: center; gap: 16px;">
              <a href="/" style="font-size: 14px; font-weight: 600; color: #4338ca; text-decoration: none; display: flex; align-items: center; gap: 4px;">
                <span>←</span> সকল টুলস দেখুন
              </a>
            </nav>
          </div>
        </header>

        ${breadcrumbHtml}

        <!-- Main Content Area -->
        <main style="max-width: 1024px; margin: 20px auto 40px; padding: 0 20px;">
          <!-- Hero Section -->
          <article style="background-color: #ffffff; border-radius: 20px; border: 1px solid #e2e8f0; padding: 28px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); margin-bottom: 28px;">
            <div style="display: inline-block; background-color: #e0e7ff; color: #4338ca; font-size: 12px; font-weight: 700; padding: 4px 12px; border-radius: 9999px; text-transform: uppercase; margin-bottom: 12px;">
              ${escapeHtml(rich.categoryBadge || tool.category)}
            </div>

            <h1 style="font-size: 26px; font-weight: 800; color: #0f172a; margin: 0 0 14px 0; line-height: 1.35;">
              ${escapeHtml(tool.h1)}
            </h1>

            <p style="font-size: 16px; color: #334155; line-height: 1.7; margin: 0 0 16px 0; font-weight: 400;">
              ${escapeHtml(tool.description)}
            </p>

            ${rich.summary.map((para) => `<p style="font-size: 15px; color: #475569; line-height: 1.7; margin: 0 0 14px 0;">${escapeHtml(para)}</p>`).join('')}

            <!-- Direct Action Button -->
            <div style="margin: 24px 0 12px 0; padding: 18px 20px; background: linear-gradient(135deg, #eef2ff 0%, #faf5ff 100%); border: 1px solid #c7d2fe; border-radius: 14px; display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 14px;">
              <div>
                <strong style="display: block; font-size: 16px; color: #1e1b4b;">অনলাইনে এখনই সরাসরি ব্যবহার করুন</strong>
                <span style="font-size: 13px; color: #4338ca;">কোনো ইনস্টলেশন ছাড়াই, সরাসরি ব্রাউজারেই ১০০% ফ্রি</span>
              </div>
              <a href="${tool.path}" style="background: linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%); color: #ffffff; font-size: 15px; font-weight: 700; padding: 10px 24px; border-radius: 10px; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; box-shadow: 0 4px 12px rgba(79, 70, 229, 0.35);">
                ⚡ টুল শুরু করুন
              </a>
            </div>
          </article>

          ${electionHubSectionsHtml}

          <!-- Grid: Features & Instructions -->
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 24px; margin-bottom: 28px;">
            <!-- Key Features -->
            <section style="background-color: #ffffff; border-radius: 18px; border: 1px solid #e2e8f0; padding: 24px; box-shadow: 0 2px 4px rgba(0,0,0,0.03);">
              <h2 style="font-size: 18px; font-weight: 700; color: #0f172a; margin: 0 0 16px 0; border-bottom: 2px solid #f1f5f9; padding-bottom: 10px; display: flex; align-items: center; gap: 8px;">
                <span>✨</span> প্রধান বৈশিষ্ট্য ও সুবিধাসমূহ
              </h2>
              <ul style="list-style: none; padding: 0; margin: 0;">
                ${featuresListHtml}
              </ul>
            </section>

            <!-- How to Use -->
            <section style="background-color: #ffffff; border-radius: 18px; border: 1px solid #e2e8f0; padding: 24px; box-shadow: 0 2px 4px rgba(0,0,0,0.03);">
              <h2 style="font-size: 18px; font-weight: 700; color: #0f172a; margin: 0 0 16px 0; border-bottom: 2px solid #f1f5f9; padding-bottom: 10px; display: flex; align-items: center; gap: 8px;">
                <span>📋</span> কীভাবে ব্যবহার করবেন (ধাপে ধাপে গাইড)
              </h2>
              <ol style="padding-left: 20px; margin: 0;">
                ${howToStepsHtml}
              </ol>
            </section>
          </div>

          <!-- Target Audience -->
          <section style="background-color: #ffffff; border-radius: 18px; border: 1px solid #e2e8f0; padding: 22px 24px; margin-bottom: 28px;">
            <h2 style="font-size: 17px; font-weight: 700; color: #0f172a; margin: 0 0 12px 0;">
              👥 কাদের জন্য এই টুলটি প্রযোজ্য ও উপকারী
            </h2>
            <div>${audienceHtml}</div>
          </section>

          ${guideSectionsHtml}

          <!-- FAQs Section -->
          <section style="margin-bottom: 28px;">
            <h2 style="font-size: 20px; font-weight: 800; color: #0f172a; margin: 0 0 16px 0;">
              ❓ সচরাচর জিজ্ঞাসিত প্রশ্নাবলী (FAQ)
            </h2>
            ${faqsHtml}
          </section>

          ${hubLinkHtml}

          <!-- Related Tools Cross Linking -->
          <section style="background-color: #ffffff; border-radius: 18px; border: 1px solid #e2e8f0; padding: 22px 24px;">
            <h2 style="font-size: 17px; font-weight: 700; color: #0f172a; margin: 0 0 14px 0;">
              🔗 MoSaFa Tools-এর অন্যান্য জনপ্রিয় টুলস
            </h2>
            <ul style="list-style: none; padding: 0; margin: 0;">
              ${relatedToolsHtml}
            </ul>
          </section>
        </main>
        ${renderPrerenderedFooter()}
      </div>`;
}

function getDefaultRichContent(tool: ToolSeoInfo): ToolArticleContent {
  return {
    slug: tool.slug,
    headline: tool.title,
    summary: [tool.description],
    categoryBadge: tool.category,
    features: [
      '১০০% বিনামূল্যে অনলাইনে ব্যবহারের সুবিধা',
      'কম্পিউটার ও মোবাইল উভয় ডিভাইসে উপযোগী',
      'কোনো সফটওয়্যার ইনস্টল ছাড়াই সরাসরি ব্রাউজারে ব্যবহার্য',
      'তাত্ক্ষণিক ও নির্ভরযোগ্য ফলাফল',
    ],
    howToUseSteps: [
      'টুল পেজে প্রবেশ করুন।',
      'প্রয়োজনীয় তথ্য ইনপুট বক্সে প্রদান করুন।',
      'অ্যাকশন বাটনে ক্লিক করে ফলাফল দেখুন ও ডাউনলোড করুন।',
    ],
    targetAudience: ['শিক্ষার্থী', 'পেশাজীবী', 'সাধারণ নাগরিক', 'অনলাইন ব্যবহারকারী'],
    faqs: [
      {
        q: 'এই টুলটি কি সম্পূর্ণ বিনামূল্যে ব্যবহার করা যায়?',
        a: 'হ্যাঁ, MoSaFa Tools-এর সকল সেবা ব্যবহারকারীদের জন্য সম্পূর্ণ ফ্রি।',
      },
    ],
    relatedSlugs: ['studymate-bd', 'bd-online-portal', 'typing-test', 'all-form-fillup'],
  };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
