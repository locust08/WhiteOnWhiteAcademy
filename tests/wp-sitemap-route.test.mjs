import assert from 'node:assert/strict';
import test from 'node:test';

test('wp-sitemap.xml route returns the public URL sitemap XML', async () => {
  const { GET, getStaticPaths } = await import('../src/pages/[sitemap].xml.ts');
  const response = await GET();
  const xml = await response.text();

  assert.deepEqual(getStaticPaths(), [
    { params: { sitemap: 'sitemap' } },
    { params: { sitemap: 'wp-sitemap' } },
  ]);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /application\/xml/);
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(xml, /<loc>https:\/\/whiteonwhite\.co\/golden-floral-academy\/<\/loc>/);
  assert.match(xml, /<loc>https:\/\/whiteonwhite\.co\/beginner-florist-course\/<\/loc>/);
  assert.doesNotMatch(xml, /wp-sitemap-posts|wp-sitemap-users|taxonomy/i);
});
