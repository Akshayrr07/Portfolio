import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const readSource = (relativePath) => readFile(new URL(relativePath, import.meta.url), 'utf8');
const SITE_URL = 'https://akshayrr.techwizards.workers.dev/';

test('index.html has a title, description and canonical URL', async () => {
  const html = await readSource('../index.html');

  assert.match(html, /<title>[^<]{10,}<\/title>/);
  assert.match(html, /<meta name="description" content="[^"]{50,}"/);
  assert.match(html, new RegExp(`<link rel="canonical" href="${SITE_URL}"`));
});

test('index.html has Open Graph and Twitter share metadata', async () => {
  const html = await readSource('../index.html');

  for (const property of ['og:type', 'og:site_name', 'og:title', 'og:description', 'og:url']) {
    assert.match(html, new RegExp(`<meta property="${property}" content="[^"]+"`), property);
  }
  for (const name of ['twitter:card', 'twitter:title', 'twitter:description']) {
    assert.match(html, new RegExp(`<meta name="${name}" content="[^"]+"`), name);
  }
});

test('index.html declares theme colors and an SVG favicon with a raster fallback', async () => {
  const html = await readSource('../index.html');

  assert.match(html, /<meta name="theme-color"[^>]*prefers-color-scheme: light/);
  assert.match(html, /<meta name="theme-color"[^>]*prefers-color-scheme: dark/);
  assert.match(html, /<link rel="icon" type="image\/svg\+xml" href="\/favicon\.svg"/);
  assert.match(html, /<link rel="icon" type="image\/jpeg" href="\/favicon\.jpg"/);
});

test('structured data is valid JSON describing a Person', async () => {
  const html = await readSource('../index.html');
  const match = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);

  assert.ok(match, 'JSON-LD script is missing');
  const data = JSON.parse(match[1]);
  assert.equal(data['@type'], 'Person');
  assert.equal(data.url, SITE_URL);
  data.sameAs.forEach((url) => assert.ok(url.startsWith('https://'), url));
});

test('robots.txt allows crawling and points to the sitemap, which lists the site URL', async () => {
  const [robots, sitemap] = await Promise.all([
    readSource('../public/robots.txt'),
    readSource('../public/sitemap.xml'),
  ]);

  assert.match(robots, /User-agent: \*/);
  assert.match(robots, new RegExp(`Sitemap: ${SITE_URL}sitemap\\.xml`));
  assert.match(sitemap, new RegExp(`<loc>${SITE_URL}</loc>`));
});
