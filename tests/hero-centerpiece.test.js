import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const readSource = (relativePath) => readFile(new URL(relativePath, import.meta.url), 'utf8');
const WRAPPER = '../src/components/common/HeroCenterpiece.jsx';
const SCENE = '../src/components/common/HeroCenterpiece3D.jsx';
const STATIC = '../src/components/common/HeroCenterpieceStatic.jsx';

test('3D centerpiece is lazy-loaded inside the error boundary with the static SVG fallback', async () => {
  const source = await readSource(WRAPPER);

  assert.match(source, /lazy\(\(\)\s*=>\s*import\(['"]\.\/HeroCenterpiece3D['"]\)\)/);
  assert.match(source, /<ErrorBoundary fallback=\{staticMark\}>/);
  assert.match(source, /<Suspense fallback=\{staticMark\}>/);
  assert.match(source, /import HeroCenterpieceStatic from '\.\/HeroCenterpieceStatic'/);
});

test('canUse3D skips reduced motion, no WebGL, narrow/low-power and save-data, and waits for idle', async () => {
  const source = await readSource(WRAPPER);

  assert.match(source, /canUse3D/);
  assert.match(source, /prefers-reduced-motion: reduce/);
  assert.match(source, /getContext\(['"]webgl2?['"]\)/);
  assert.match(source, /innerWidth\s*<\s*768/);
  assert.match(source, /hardwareConcurrency\s*<=\s*2/);
  assert.match(source, /saveData/);
  assert.match(source, /requestIdleCallback/);
  assert.match(source, /if \(!allowed \|\| !idle\) return staticMark/);
});

test('static fallback is an aria-hidden SVG using design tokens', async () => {
  const source = await readSource(STATIC);

  assert.match(source, /<svg/);
  assert.match(source, /aria-hidden="true"/);
  assert.match(source, /var\(--color-accent-text\)/);
  assert.match(source, /var\(--color-border-strong\)/);
});

test('canvas is aria-hidden, capped DPR, paused off-screen/hidden, theme-synced, no shadows or bloom, and fully disposed', async () => {
  const source = await readSource(SCENE);

  assert.match(source, /setAttribute\(['"]aria-hidden['"],\s*['"]true['"]\)/);
  assert.match(source, /aria-hidden="true"[^>]*pointer-events-none/);
  assert.match(source, /Math\.min\(window\.devicePixelRatio \|\| 1,\s*1\.5\)/);
  assert.match(source, /IntersectionObserver/);
  assert.match(source, /visibilitychange/);
  assert.match(source, /MutationObserver/);
  assert.match(source, /renderer\.dispose\(\)/);
  assert.match(source, /renderer\.forceContextLoss\(\)/);
  assert.match(source, /g\.dispose\(\)/);
  assert.match(source, /m\.dispose\(\)/);
  assert.doesNotMatch(source, /shadowMap|castShadow|receiveShadow/);
  assert.doesNotMatch(source, /Bloom|EffectComposer|UnrealBloom/);
  for (const token of ['--color-text', '--color-border-strong', '--color-accent-text', '--color-accent']) {
    assert.ok(source.includes(token), `reads ${token}`);
  }
});

test('three is imported by name only (tree-shakeable)', async () => {
  const source = await readSource(SCENE);

  assert.doesNotMatch(source, /import\s+\*\s+as\s+THREE/);
  assert.match(source, /from 'three'/);
});

test('hero renders the centerpiece without the spec-frame ticks, and the reactor is gone', async () => {
  const hero = await readSource('../src/components/sections/Hero.jsx');

  assert.match(hero, /import HeroCenterpiece from '\.\.\/common\/HeroCenterpiece'/);
  assert.match(hero, /<HeroCenterpiece /);
  assert.doesNotMatch(hero, /Tick|ArcReactor|RRMark|BrandMark/);
});

test('only three was added as a dependency for the 3D piece', async () => {
  const pkg = JSON.parse(await readSource('../package.json'));
  const deps = Object.keys(pkg.dependencies);

  assert.ok(deps.includes('three'));
  assert.ok(!deps.includes('@react-three/drei'));
  assert.ok(!deps.includes('@react-three/fiber'));
});
