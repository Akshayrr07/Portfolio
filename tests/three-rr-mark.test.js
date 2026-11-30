import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const readSource = (relativePath) => readFile(new URL(relativePath, import.meta.url), 'utf8');

test('3D mark is lazy-loaded and wrapped in the error boundary with the static fallback', async () => {
  const source = await readSource('../src/components/common/RRMark.jsx');

  assert.match(source, /lazy\(\(\)\s*=>\s*import\(['"]\.\/RRMark3D['"]\)\)/);
  assert.match(source, /<ErrorBoundary fallback=\{staticMark\}>/);
  assert.match(source, /<Suspense fallback=\{staticMark\}>/);
  assert.match(source, /BrandMark/);
});

test('3D is skipped for reduced motion, no WebGL, narrow/low-power and save-data', async () => {
  const source = await readSource('../src/components/common/RRMark.jsx');

  assert.match(source, /prefers-reduced-motion: reduce/);
  assert.match(source, /getContext\(['"]webgl2?['"]\)/);
  assert.match(source, /innerWidth\s*<\s*768/);
  assert.match(source, /hardwareConcurrency\s*<=\s*2/);
  assert.match(source, /saveData/);
});

test('canvas is aria-hidden, non-interactive, capped DPR, paused when hidden, and disposed', async () => {
  const source = await readSource('../src/components/common/RRMark3D.jsx');

  assert.match(source, /setAttribute\(['"]aria-hidden['"],\s*['"]true['"]\)/);
  assert.match(source, /aria-hidden="true"[^>]*pointer-events-none/);
  assert.match(source, /Math\.min\(window\.devicePixelRatio \|\| 1,\s*1\.5\)/);
  assert.match(source, /antialias:\s*true/);
  assert.match(source, /IntersectionObserver/);
  assert.match(source, /visibilitychange/);
  assert.match(source, /renderer\.dispose\(\)/);
  assert.match(source, /g\.dispose\(\)/);
  assert.match(source, /Mat\.dispose\(\)/);
  assert.doesNotMatch(source, /shadowMap/);
  assert.match(source, /--color-text/);
  assert.match(source, /--color-accent-text/);
});

test('three is imported by name only (tree-shakeable), never as a namespace', async () => {
  const source = await readSource('../src/components/common/RRMark3D.jsx');

  assert.doesNotMatch(source, /import\s+\*\s+as\s+THREE/);
  assert.match(source, /from 'three'/);
});

test('hero keeps the spec-frame panel and renders the mark through RRMark with BrandMark fallback', async () => {
  const hero = await readSource('../src/components/sections/Hero.jsx');
  const mark = await readSource('../src/components/common/RRMark.jsx');

  assert.match(hero, /import RRMark from '\.\.\/common\/RRMark'/);
  assert.match(hero, /<RRMark /);
  assert.match(hero, /<Tick className=/);
  assert.match(mark, /import BrandMark from '\.\/BrandMark'/);
});

test('only three was added as a dependency for the 3D mark', async () => {
  const pkg = JSON.parse(await readSource('../package.json'));
  const deps = Object.keys(pkg.dependencies);

  assert.ok(deps.includes('three'));
  assert.ok(!deps.includes('@react-three/drei'));
  assert.ok(!deps.includes('@react-three/fiber'));
});
