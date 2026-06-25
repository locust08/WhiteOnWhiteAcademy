import { stat } from 'node:fs/promises';
import path from 'node:path';

const SITE_URL = 'https://whiteonwhite.co';

const SITEMAP_PAGES = [
  {
    path: '/golden-floral-academy/',
    priority: '1.0',
    sources: [
      'src/pages/golden-floral-academy.astro',
      'public/reference/golden-floral-academy/index.html',
      'public/reference/golden-floral-academy/head.json',
    ],
  },
  {
    path: '/beginner-florist-course/',
    priority: '0.8',
    sources: [
      'src/pages/beginner-florist-course.astro',
      'public/reference/beginner-florist-course/index.html',
      'public/reference/beginner-florist-course/head.json',
    ],
  },
];

const toDateOnly = (date) => date.toISOString().slice(0, 10);

const getLatestMtime = async (rootDir, sources) => {
  const stats = await Promise.all(
    sources.map((source) => stat(path.join(rootDir, source))),
  );

  return new Date(Math.max(...stats.map((fileStat) => fileStat.mtimeMs)));
};

const escapeXml = (value) => String(value)
  .replaceAll('&', '&amp;')
  .replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;')
  .replaceAll('"', '&quot;')
  .replaceAll("'", '&apos;');

export const getSitemapEntries = async (rootDir = process.cwd()) => Promise.all(
  SITEMAP_PAGES.map(async (page) => ({
    loc: `${SITE_URL}${page.path}`,
    lastmod: toDateOnly(await getLatestMtime(rootDir, page.sources)),
    priority: page.priority,
  })),
);

export const buildSitemapXml = (entries) => `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((entry) => `  <url>
    <loc>${escapeXml(entry.loc)}</loc>
    <lastmod>${escapeXml(entry.lastmod)}</lastmod>
    <priority>${escapeXml(entry.priority)}</priority>
  </url>`).join('\n')}
</urlset>
`;
