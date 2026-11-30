import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const readSource = (relativePath) => readFile(new URL(relativePath, import.meta.url), 'utf8');

test('scroll manager acts only when the pathname changes', async () => {
  const source = await readSource('../src/components/layout/ScrollManager.jsx');

  assert.match(source, /useLocation\(\)/);
  assert.match(source, /previousPathname\.current\s*===\s*pathname/);
});

test('scroll manager scrolls to the hash target or to the top, and cancels its frame', async () => {
  const source = await readSource('../src/components/layout/ScrollManager.jsx');

  assert.match(source, /getElementById\(decodeURIComponent\(hash\.slice\(1\)\)\)/);
  assert.match(source, /scrollIntoView\(/);
  assert.match(source, /window\.scrollTo\(\{\s*top:\s*0/);
  assert.match(source, /cancelAnimationFrame\(frame\)/);
});

test('app mounts the scroll manager inside the router', async () => {
  const source = await readSource('../src/routes/App.jsx');

  assert.match(source, /<BrowserRouter>\s*<ScrollManager\s*\/>/);
});
