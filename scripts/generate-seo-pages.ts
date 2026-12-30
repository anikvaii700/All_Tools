import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getAllSeoTools, HOMEPAGE_SEO } from '../src/data/seoToolsData.ts';
import { injectSeoTagsIntoHtml } from '../src/utils/seoHtmlRenderer.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');
const indexHtmlPath = path.resolve(distDir, 'index.html');

async function generateSeoPages() {
  console.log('[SEO Generator] Starting static HTML generation for all 28 tools...');

  if (!fs.existsSync(indexHtmlPath)) {
    console.error('[SEO Generator] dist/index.html not found! Run vite build first.');
    process.exit(1);
  }

  const baseHtml = fs.readFileSync(indexHtmlPath, 'utf-8');
  const tools = getAllSeoTools();

  // Ensure dist/tools directory exists
  const toolsDir = path.resolve(distDir, 'tools');
  if (!fs.existsSync(toolsDir)) {
    fs.mkdirSync(toolsDir, { recursive: true });
  }

  let generatedCount = 0;

  for (const tool of tools) {
    const toolHtml = injectSeoTagsIntoHtml(baseHtml, tool);
    const isLegal = ['about', 'contact', 'privacy', 'terms'].includes(tool.slug);

    if (isLegal) {
      // Legal pages live ONLY at root (/contact). Previously they were
      // also written under dist/tools/<slug>, creating duplicate URLs
      // (/tools/contact) that Search Console reported as
      // alternate-canonical. Server now 301-redirects those to root.
      const rootLegalDir = path.resolve(distDir, tool.slug);
      if (!fs.existsSync(rootLegalDir)) {
        fs.mkdirSync(rootLegalDir, { recursive: true });
      }
      fs.writeFileSync(path.resolve(rootLegalDir, 'index.html'), toolHtml, 'utf-8');
    } else {
      // Tool pages: dist/tools/[slug]/index.html only. Flat
      // dist/tools/[slug].html duplicates were dropped for the same
      // alternate-canonical reason; the server serves the folder file
      // for the canonical /tools/[slug] URL.
      const toolSubDir = path.resolve(toolsDir, tool.slug);
      if (!fs.existsSync(toolSubDir)) {
        fs.mkdirSync(toolSubDir, { recursive: true });
      }
      fs.writeFileSync(path.resolve(toolSubDir, 'index.html'), toolHtml, 'utf-8');
    }

    generatedCount++;
    console.log(`  ✓ Generated: ${tool.path} -> "${tool.title}"`);
  }

  // Homepage: inject crawlable semantic HTML (static links to all tools)
  // into dist/index.html itself — previously the homepage was written by
  // Vite only, so its static HTML linked to just 8 tools (noscript block).
  const homeHtml = injectSeoTagsIntoHtml(baseHtml, HOMEPAGE_SEO);
  fs.writeFileSync(indexHtmlPath, homeHtml, 'utf-8');
  console.log('  ✓ Generated: / (homepage with static links to all tools)');

  // Generate sitemap.xml from the SEO registry so it always lists exactly
  // the canonical public URLs: homepage + 28 tools + 4 legal pages = 33.
  // id-card-joiner is intentionally excluded (folded into Ultra Digital
  // Studio, not a sitemap URL). lastmod is honest per page: update
  // CHANGED_LASTMOD below only for pages whose content actually changed.
  const CHANGED_LASTMOD: Record<string, string> = {
    // Phase 1 guide/internal-link update, 2026-12-26
    'election-office': '2026-12-27',
    'all-form-fillup': '2026-12-26',
    'about': '2026-12-26',
    'cv-maker': '2026-12-26',
    'pdf-toolkit': '2026-12-26',
    'typing-test': '2026-12-26',
    'bd-online-portal': '2026-12-26',
    'name-reveal': '2026-12-26',
    'golpo-ghor': '2026-12-26',
    'bangla-text-converter': '2026-12-26',
    'application-writer': '2026-12-26',
    // Tier 2 guides + honest-claim fixes, 2026-12-30
    'life-receipt': '2026-12-30',
    'random-picker': '2026-12-30',
    'ultra-digital-studio': '2026-12-30',
    'poster-studio': '2026-12-30',
    'voter-transfer-form': '2026-12-30',
    'bangla-status': '2026-12-30',
    'age-calc': '2026-12-30',
    'job-photo-signature-resizer': '2026-12-30',
    home: '2026-12-30',
  };
  const PREVIOUS_LASTMOD_2026_11_29 = new Set([
    'studymate-bd', 'all-form-fillup', 'bangla-quiz', 'prepaid-meter',
    'voter-transfer-form', 'invoice-maker',
  ]);
  const TIER1_SLUGS = new Set([
    'pdf-toolkit', 'cv-maker', 'job-photo-signature-resizer',
    'age-calc', 'bangla-status', 'bd-online-portal',
  ]);
  const sitemapEntries = [
    { slug: 'home', loc: HOMEPAGE_SEO.canonicalUrl, priority: '1.0', changefreq: 'daily' },
    ...tools
      .filter((t) => t.slug !== 'id-card-joiner')
      .map((t) => ({
        slug: t.slug,
        loc: t.canonicalUrl,
        priority: TIER1_SLUGS.has(t.slug)
          ? '0.9'
          : ['about', 'contact', 'privacy', 'terms'].includes(t.slug)
            ? '0.5'
            : '0.8',
        changefreq: 'weekly',
      })),
  ];
  const sitemapXml =
    '<?xml version="1.0" encoding="UTF-8"?>\n' +
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
    sitemapEntries
      .map((e) => {
        const lastmod =
          CHANGED_LASTMOD[e.slug] ||
          (PREVIOUS_LASTMOD_2026_11_29.has(e.slug) ? '2026-11-29' : '2026-11-16');
        return `  <url>\n    <loc>${e.loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`;
      })
      .join('\n') +
    '\n</urlset>\n';
  fs.writeFileSync(path.resolve(distDir, 'sitemap.xml'), sitemapXml, 'utf-8');
  console.log(`  ✓ Generated: sitemap.xml (${sitemapEntries.length} URLs) in dist/`);

  const publicRobots = path.resolve(rootDir, 'public', 'robots.txt');
  const distRobots = path.resolve(distDir, 'robots.txt');
  if (fs.existsSync(publicRobots)) {
    fs.copyFileSync(publicRobots, distRobots);
    console.log('  ✓ Copied: robots.txt to dist/');
  }

  console.log(`[SEO Generator] Successfully generated ${generatedCount} tool pages + homepage + sitemap.xml!`);
}

generateSeoPages().catch((err) => {
  console.error('[SEO Generator] Error:', err);
  process.exit(1);
});
