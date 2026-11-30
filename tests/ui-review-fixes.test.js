import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const read = (relativePath) => readFile(new URL(relativePath, import.meta.url), 'utf8');

test('404, error boundary and loader use tokens (no neutral-*, dark:, shadow-accent, font-extrabold)', async () => {
  for (const file of ['../src/pages/NotFound.jsx', '../src/components/common/ErrorBoundary.jsx', '../src/components/common/PageLoader.jsx']) {
    const source = await read(file);
    assert.doesNotMatch(source, /neutral-\d|\bdark:|shadow-accent|font-extrabold|text-accent(?!-)/, file);
  }
  const notFound = await read('../src/pages/NotFound.jsx');
  assert.match(notFound, /text-accent-text/);
  assert.match(notFound, /<Button variant="primary"/);
  const boundary = await read('../src/components/common/ErrorBoundary.jsx');
  assert.match(boundary, /props\.fallback !== undefined/);
  assert.match(boundary, /role=["']alert["']/);
});

test('one container width and gutter are shared by sections, footer, navbar, hero and project detail', async () => {
  for (const file of ['../src/components/common/Section.jsx', '../src/components/layout/Footer.jsx', '../src/components/layout/Navbar.jsx', '../src/components/sections/Hero.jsx', '../src/pages/ProjectDetail.jsx']) {
    const source = await read(file);
    assert.match(source, /max-w-\[1480px\]/, file);
    assert.doesNotMatch(source, /max-w-7xl/, file);
  }
});

test('footer reserves space below for the fixed Guide launcher', async () => {
  assert.match(await read('../src/components/layout/Footer.jsx'), /pb-24/);
});

test('navbar scroll-spies sections, uses a solid background and closes the mobile menu on outside click', async () => {
  const source = await read('../src/components/layout/Navbar.jsx');
  assert.match(source, /new IntersectionObserver/);
  assert.match(source, /aria-current=/);
  assert.match(source, /pointerdown/);
  assert.match(source, /navRef\.current\.contains\(event\.target\)/);
  assert.doesNotMatch(source, /backdrop-blur|bg-bg\//);
});

test('project cards share one structure: pinned footer, no clamp, lead-size title', async () => {
  const source = await read('../src/components/project/ProjectCard.jsx');
  assert.match(source, /mt-auto/);
  assert.doesNotMatch(source, /line-clamp/);
  assert.match(source, /<h3 className="text-lead/);
  assert.doesNotMatch(source, /<h3[^>]*text-heading/);
});

test('highlight de-duplication and status helpers', async () => {
  const { isRedundantHighlight, informativeStatus } = await import('../src/components/project/projectFields.js');
  assert.equal(isRedundantHighlight('Segments roads from satellite images', ['U-Net that segments roads from satellite images.']), true);
  assert.equal(isRedundantHighlight('Deduplicated the data with SHA256 and a leakage check', ['Two-stage chest X-ray classifier']), false);
  assert.equal(informativeStatus('Completed'), null);
  assert.equal(informativeStatus('In progress'), 'In progress');
});

test('SectionHeader supports a smaller sub-block size; sub-blocks are h3', async () => {
  assert.match(await read('../src/components/common/Section.jsx'), /size = 'section'/);
  for (const file of ['Education', 'Certifications']) {
    const source = await read(`../src/components/sections/${file}.jsx`);
    assert.match(source, /as="h3"/);
    assert.match(source, /size="sub"/);
  }
});

test('achievements wrap with grow/basis so the last row has no empty cell', async () => {
  const source = await read('../src/components/sections/Achievements.jsx');
  assert.match(source, /flex flex-wrap/);
  assert.match(source, /\bgrow\b/);
  assert.match(source, /basis-/);
  assert.match(source, /capitalize/);
});

test('project detail hides a lone status cell and uses lead-size block headings', async () => {
  const source = await read('../src/pages/ProjectDetail.jsx');
  assert.match(source, /showMetaGrid/);
  assert.match(source, /<h2 id="highlights-heading"[^>]*text-lead/);
  assert.match(source, /<h2 id="stack-heading"[^>]*text-lead/);
});

test('dead font and CSS are gone', async () => {
  assert.doesNotMatch(await read('../index.html'), /League\+Gothic/);
  assert.doesNotMatch(await read('../src/index.css'), /\.glass/);
  const styles = await read('../src/styles.css');
  assert.doesNotMatch(styles, /\.font-display|\.btn\b/);
});
