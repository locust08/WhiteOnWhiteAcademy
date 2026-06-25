import assert from 'node:assert/strict';
import { mkdtemp, writeFile, mkdir, utimes } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';

import {
  buildSitemapXml,
  getSitemapEntries,
} from '../src/lib/sitemap.mjs';

test('getSitemapEntries returns the public academy URLs in logical order with file-derived lastmod dates', async () => {
  const fixtureRoot = await mkdtemp(path.join(os.tmpdir(), 'wow-sitemap-'));
  const academyPage = path.join(fixtureRoot, 'src/pages/golden-floral-academy.astro');
  const academyRef = path.join(fixtureRoot, 'public/reference/golden-floral-academy/index.html');
  const academyHead = path.join(fixtureRoot, 'public/reference/golden-floral-academy/head.json');
  const coursePage = path.join(fixtureRoot, 'src/pages/beginner-florist-course.astro');
  const courseRef = path.join(fixtureRoot, 'public/reference/beginner-florist-course/index.html');
  const courseHead = path.join(fixtureRoot, 'public/reference/beginner-florist-course/head.json');

  for (const file of [academyPage, academyRef, academyHead, coursePage, courseRef, courseHead]) {
    await mkdir(path.dirname(file), { recursive: true });
    await writeFile(file, file);
  }

  await utimes(academyPage, new Date('2026-01-01T00:00:00Z'), new Date('2026-01-01T00:00:00Z'));
  await utimes(academyRef, new Date('2026-02-03T04:05:06Z'), new Date('2026-02-03T04:05:06Z'));
  await utimes(academyHead, new Date('2026-01-02T00:00:00Z'), new Date('2026-01-02T00:00:00Z'));
  await utimes(coursePage, new Date('2026-03-04T00:00:00Z'), new Date('2026-03-04T00:00:00Z'));
  await utimes(courseRef, new Date('2026-01-04T00:00:00Z'), new Date('2026-01-04T00:00:00Z'));
  await utimes(courseHead, new Date('2026-02-04T00:00:00Z'), new Date('2026-02-04T00:00:00Z'));

  const entries = await getSitemapEntries(fixtureRoot);

  assert.deepEqual(entries, [
    {
      loc: 'https://whiteonwhite.co/golden-floral-academy/',
      lastmod: '2026-02-03',
      priority: '1.0',
    },
    {
      loc: 'https://whiteonwhite.co/beginner-florist-course/',
      lastmod: '2026-03-04',
      priority: '0.8',
    },
  ]);
});

test('buildSitemapXml renders valid sitemap XML', () => {
  const xml = buildSitemapXml([
    {
      loc: 'https://whiteonwhite.co/golden-floral-academy/',
      lastmod: '2026-02-03',
      priority: '1.0',
    },
  ]);

  assert.match(xml, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(xml, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.match(xml, /<loc>https:\/\/whiteonwhite\.co\/golden-floral-academy\/<\/loc>/);
  assert.match(xml, /<lastmod>2026-02-03<\/lastmod>/);
  assert.match(xml, /<priority>1\.0<\/priority>/);
});
