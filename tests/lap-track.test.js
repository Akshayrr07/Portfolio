import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { clamp01, sectorFromProgress, sectorIndex, formatHud, lengthAt, angleBetween } from '../src/components/common/lapMath.js';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const lap = JSON.parse(read('src/assets/data/lap.json'));
const files = [
  'src/components/common/LapTrack.jsx',
  'src/components/common/lapMath.js',
  'src/hooks/useLapProgress.js',
  'src/hooks/useActiveSector.js',
  'src/hooks/useMediaQuery.js',
  'src/assets/data/lap.json',
];
const track = read('src/components/common/LapTrack.jsx');
const hook = read('src/hooks/useLapProgress.js');

test('lapMath clamps progress and maps it to sectors', () => {
  assert.equal(clamp01(-1), 0);
  assert.equal(clamp01(2), 1);
  assert.equal(clamp01(NaN), 0);
  assert.equal(sectorFromProgress(0, 6), 0);
  assert.equal(sectorFromProgress(0.5, 6), 3);
  assert.equal(sectorFromProgress(1, 6), 5);
  assert.equal(sectorIndex(lap.sectors, 'about'), 0);
  assert.equal(sectorIndex(lap.sectors, 'contact'), 5);
  assert.equal(sectorIndex(lap.sectors, 'home'), -1);
  assert.equal(lengthAt(2, 100).at, 100);
  assert.equal(lengthAt(1, 100).tangentFrom, 98);
  assert.equal(angleBetween({ x: 0, y: 0 }, { x: 0, y: 5 }), 90);
});

test('HUD text covers start, sectors and finish', () => {
  assert.equal(formatHud({ labels: lap, idx: -1, progress: 0.1 }), lap.start);
  assert.equal(formatHud({ labels: lap, idx: 1, progress: 0.5 }), 'LAP S2 · 50%');
  assert.equal(formatHud({ labels: lap, idx: 1, progress: 0.5, compact: true }), 'S2 · 50%');
  assert.equal(formatHud({ labels: lap, idx: 5, progress: 1 }), lap.finish);
  assert.equal(formatHud({ labels: lap, idx: 5, progress: 0.9 }), 'LAP S6 · 90%');
});

test('track and HUD are decorative', () => {
  assert.match(track, /aria-hidden="true"/);
  assert.match(read('src/index.css'), /\.lap-box,\s*\.lap-hud\s*\{[^}]*pointer-events: none/);
});

test('reduced motion, visibility pause and rAF cleanup are handled', () => {
  assert.match(track, /useReducedMotion/);
  assert.match(hook, /visibilitychange/);
  assert.match(hook, /cancelAnimationFrame/);
  assert.match(hook, /useSpring/);
  assert.match(hook, /ResizeObserver/);
});

test('no layout reads in the paint/scroll path', () => {
  for (const f of ['src/hooks/useLapProgress.js', 'src/components/common/LapTrack.jsx']) {
    const src = read(f);
    assert.doesNotMatch(src, /getBoundingClientRect|offsetHeight|offsetTop|clientHeight/, f);
  }
});

test('desktop circuit starts at 1024px; smaller screens use the slim lap line', () => {
  assert.match(track, /\(min-width: 1024px\)/);
  assert.doesNotMatch(track, /isTablet/);
  assert.match(track, /mobile/);
  assert.match(track, /desktop/);
});

test('lap.json has non-empty strings, no URLs, six sectors matching Home ids', () => {
  const strings = [lap.lap, lap.start, lap.finish, lap.sectorPrefix, ...lap.sectors];
  strings.forEach((s) => {
    assert.equal(typeof s, 'string');
    assert.ok(s.trim().length > 0);
    assert.doesNotMatch(s, /https?:|www\./);
  });
  const home = read('src/pages/Home.jsx');
  lap.sectors.forEach((id) => assert.ok(home.includes(`id="${id}"`), id));
  assert.match(home, /<LapTrack \/>/);
});

test('no brand strings and no dependency added', () => {
  files.forEach((f) => assert.doesNotMatch(read(f), /F1|Formula/, f));
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.dependencies['framer-motion'] !== undefined, true);
  assert.ok(!('gsap' in pkg.dependencies) && !('lenis' in pkg.dependencies));
});
