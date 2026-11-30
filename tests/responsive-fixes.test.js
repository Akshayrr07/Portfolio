import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (p) => readFile(new URL(p, import.meta.url), 'utf8');

test('mobile menu scrolls inside the viewport and locks page scroll while open', async () => {
  const src = await read('../src/components/layout/Navbar.jsx');
  assert.match(src, /max-h-\[calc\(100dvh-5rem\)\]/);
  assert.match(src, /overflow-y-auto/);
  assert.match(src, /overscroll-contain/);
  assert.match(src, /style\.overflow\s*=\s*['"]hidden['"]/);
  assert.match(src, /style\.overflow\s*=\s*previousOverflow/);
});

test('guide dialog keeps the composer inside the panel on short screens', async () => {
  const src = await read('../src/components/assistant/Assistant.jsx');
  assert.match(src, /min-h-0 flex-1 overflow-y-auto/);
  assert.match(src, /h-\[min\(85dvh,640px\)\] min-h-0/);
  assert.match(src, /\[@media\(max-height:480px\)\]:bottom-2/);
  assert.match(src, /env\(safe-area-inset-bottom\)/);
});

test('safe areas: viewport-fit=cover, launcher and navbar use env()', async () => {
  const html = await read('../index.html');
  assert.match(html, /<meta name="viewport"[^>]*viewport-fit=cover/);
  const assistant = await read('../src/components/assistant/Assistant.jsx');
  assert.match(assistant, /bottom-\[max\(1rem,env\(safe-area-inset-bottom\)\)\]/);
  const nav = await read('../src/components/layout/Navbar.jsx');
  assert.match(nav, /env\(safe-area-inset-top\)/);
});

test('full-height wrappers use svh, not 100vh', async () => {
  for (const f of ['../src/components/sections/Hero.jsx', '../src/layouts/MainLayout.jsx', '../src/pages/NotFound.jsx', '../src/components/common/ErrorBoundary.jsx']) {
    const src = await read(f);
    assert.doesNotMatch(src, /min-h-screen/, f);
    assert.match(src, /min-h-svh/, f);
  }
  assert.match(await read('../src/components/sections/Hero.jsx'), /lg:min-h-\[min\(100svh,56rem\)\]/);
});

test('sound toggle stays hidden beside the launcher on touch', async () => {
  const src = await read('../src/components/assistant/Assistant.jsx');
  assert.doesNotMatch(src, /hover:none/);
});

test('brand link is a 44px target', async () => {
  const src = await read('../src/components/layout/Navbar.jsx');
  assert.match(src, /className="flex min-h-11 items-center[^"]*"\s*>\s*\n\s*<BrandMark/);
});

test('--text-meta token is at least 13px, 14px on phones', async () => {
  const css = await read('../src/index.css');
  const base = css.match(/--text-meta:\s*([\d.]+)rem/);
  assert.ok(base && parseFloat(base[1]) >= 0.8125);
  assert.match(css, /@media \(max-width: 639px\)\s*\{\s*:root\s*\{\s*--text-meta:\s*0\.875rem/);
});
