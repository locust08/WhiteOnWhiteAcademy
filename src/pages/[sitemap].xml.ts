import { buildSitemapXml, getSitemapEntries } from '../lib/sitemap.mjs';

export const prerender = true;

export function getStaticPaths() {
  return [
    { params: { sitemap: 'sitemap' } },
    { params: { sitemap: 'wp-sitemap' } },
  ];
}

export async function GET() {
  const entries = await getSitemapEntries();

  return new Response(buildSitemapXml(entries), {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  });
}
