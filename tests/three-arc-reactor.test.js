import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const readSource = (relativePath) => readFile(new URL(relativePath, import.meta.url), 'utf8');

test('3D reactor is lazy-loaded inside the error boundary with the static SVG fallback', async () => {
  const source = await readSource('../src/components/common/ArcReactor.jsx');

  assert.match(source, /lazy\(\(\)\s*=>\s*import\(['"]\.\/ArcReactor3D['"]\)\)/);
  assert.match(source, /<ErrorBoundary fallback=\{staticMark\}>/);
  assert.match(source, /<Suspense fallback=\{staticMark\}>/);
  assert.match(source, /import ArcReactorStatic from '\.\/ArcReactorStatic'/);
});

test('3D is skipped for reduced motion, no WebGL, narrow/low-power and save-data', async () => {
  const source = await readSource('../src/components/common/ArcReactor.jsx');

  assert.match(source, /prefers-reduced-motion: reduce/);
  assert.match(source, /getContext\(['"]webgl2?['"]\)/);
  assert.match(source, /innerWidth\s*<\s*768/);
  assert.match(source, /hardwareConcurrency\s*<=\s*2/);
  assert.match(source, /saveData/);
});

test('3D loading is deferred to idle time after first paint', async () => {
  const source = await readSource('../src/components/common/ArcReactor.jsx');

  assert.match(source, /requestIdleCallback/);
  assert.match(source, /if \(!allowed \|\| !idle\) return staticMark/);
});

test('static fallback is an aria-hidden SVG reactor using design tokens, no RR strings', async () => {
  const source = await readSource('../src/components/common/ArcReactorStatic.jsx');

  assert.match(source, /<svg/);
  assert.match(source, /aria-hidden="true"/);
  assert.match(source, /var\(--color-accent-text\)/);
  assert.match(source, /var\(--color-border-strong\)/);
  assert.doesNotMatch(source, /BrandMark|RRMark|\bRR\b/);
});

test('canvas is aria-hidden, non-interactive, capped DPR, paused when hidden, no shadows, and disposed', async () => {
  const source = await readSource('../src/components/common/ArcReactor3D.jsx');

  assert.match(source, /setAttribute\(['"]aria-hidden['"],\s*['"]true['"]\)/);
  assert.match(source, /aria-hidden="true"[^>]*pointer-events-none/);
  assert.match(source, /Math\.min\(window\.devicePixelRatio \|\| 1,\s*1\.5\)/);
  assert.match(source, /IntersectionObserver/);
  assert.match(source, /visibilitychange/);
  assert.match(source, /renderer\.dispose\(\)/);
  assert.match(source, /renderer\.forceContextLoss\(\)/);
  assert.match(source, /g\.dispose\(\)/);
  assert.match(source, /m\.dispose\(\)/);
  assert.match(source, /MutationObserver/);
  assert.doesNotMatch(source, /shadowMap|castShadow|receiveShadow/);
  assert.doesNotMatch(source, /Bloom|EffectComposer|UnrealBloom/);
  for (const token of ['--color-text', '--color-border-strong', '--color-accent-text', '--color-accent']) {
    assert.ok(source.includes(token), `reads ${token}`);
  }
});

test('three is imported by name only (tree-shakeable), never as a namespace', async () => {
  const source = await readSource('../src/components/common/ArcReactor3D.jsx');

  assert.doesNotMatch(source, /import\s+\*\s+as\s+THREE/);
  assert.match(source, /from 'three'/);
});

test('hero keeps the spec-frame panel and renders ArcReactor, with no RR mark in the hero visual', async () => {
  const hero = await readSource('../src/components/sections/Hero.jsx');

  assert.match(hero, /import ArcReactor from '\.\.\/common\/ArcReactor'/);
  assert.match(hero, /<ArcReactor /);
  assert.match(hero, /<Tick className=/);
  assert.doesNotMatch(hero, /RRMark|BrandMark/);
});

test('only three was added as a dependency for the 3D piece', async () => {
  const pkg = JSON.parse(await readSource('../package.json'));
  const deps = Object.keys(pkg.dependencies);

  assert.ok(deps.includes('three'));
  assert.ok(!deps.includes('@react-three/drei'));
  assert.ok(!deps.includes('@react-three/fiber'));
});
