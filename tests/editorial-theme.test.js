import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

const read = (path) => readFile(new URL(`../${path}`, import.meta.url), 'utf8');

test('index.html loads Plus Jakarta Sans and Instrument Serif with preconnect and display=swap', async () => {
  const html = await read('index.html');
  assert.match(html, /<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com"/);
  assert.match(html, /<link rel="preconnect" href="https:\/\/fonts\.gstatic\.com" crossorigin/);
  const stylesheet = html.match(/<link rel="stylesheet" href="(https:\/\/fonts\.googleapis\.com\/css2\?[^"]+)"/);
  assert.ok(stylesheet, 'Google Fonts stylesheet link is missing');
  const url = stylesheet[1].replaceAll('&amp;', '&');
  assert.match(url, /family=Plus\+Jakarta\+Sans:wght@400;500;600;700/);
  assert.match(url, /family=Instrument\+Serif:ital,wght@0,400;1,400/);
  assert.match(url, /display=swap/);
});

test('index.html theme-color uses the warm paper and slate ink surfaces', async () => {
  const html = await read('index.html');
  assert.match(html, /<meta name="theme-color" content="#FAF9F7" media="\(prefers-color-scheme: light\)"/i);
  assert.match(html, /<meta name="theme-color" content="#0B1120" media="\(prefers-color-scheme: dark\)"/i);
});

test('index.css defines font tokens and the editorial light and dark palettes', async () => {
  const css = await read('src/index.css');
  const [lightScope, darkScope] = [css.slice(0, css.indexOf('.dark {')), css.slice(css.indexOf('.dark {'))];
  assert.match(lightScope, /--font-sans:\s*'Plus Jakarta Sans'/);
  assert.match(lightScope, /--font-serif:\s*'Instrument Serif'/);
  assert.match(css, /body \{[^}]*font-family:\s*var\(--font-sans\)/);

  const expectToken = (scope, name, value) => assert.match(scope, new RegExp(`--${name}:\\s*${value}\\b`, 'i'));
  expectToken(lightScope, 'color-bg', '#FAF9F7');
  expectToken(lightScope, 'color-surface', '#FFFFFF');
  expectToken(lightScope, 'color-text', '#142534');
  expectToken(darkScope, 'color-bg', '#0B1120');
  expectToken(darkScope, 'color-surface', '#111A2E');
  expectToken(darkScope, 'color-text', '#E2E8F0');
});
