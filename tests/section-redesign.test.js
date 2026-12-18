import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const readSource = (relativePath) => readFile(new URL(relativePath, import.meta.url), 'utf8');

const SECTION_FILES = [
  '../src/components/sections/About.jsx',
  '../src/components/sections/Experience.jsx',
  '../src/components/sections/Projects.jsx',
  '../src/components/sections/Skills.jsx',
  '../src/components/sections/Achievements.jsx',
  '../src/components/sections/Education.jsx',
  '../src/components/sections/Certifications.jsx',
  '../src/components/sections/Contact.jsx',
  '../src/components/layout/Footer.jsx',
  '../src/components/common/SocialLink.jsx',
  '../src/components/project/ProjectGrid.jsx',
  '../src/pages/ProjectDetail.jsx',
];

test('redesigned sections use tokens only: no orbs, grids, blur, glass, inline padding or hardcoded neutrals', async () => {
  for (const file of SECTION_FILES) {
    const source = await readSource(file);

    assert.doesNotMatch(source, /neutral-\d/, `${file} uses a neutral-* class`);
    assert.doesNotMatch(source, /\bdark:/, `${file} uses a dark: class instead of tokens`);
    assert.doesNotMatch(source, /rgba\(37,\s*211,\s*102/, `${file} hardcodes the accent as rgba`);
    assert.doesNotMatch(source, /blur-\[|backdrop-blur|\bglass\b/, `${file} uses blur or glass`);
    assert.doesNotMatch(source, /bg-gradient|radial-gradient/, `${file} uses a gradient`);
    assert.doesNotMatch(source, /style=\{\{/, `${file} uses an inline style block`);
  }
});

test('sections share the Section frame and honor reduced motion through useReveal', async () => {
  const section = await readSource('../src/components/common/Section.jsx');
  const reveal = await readSource('../src/hooks/useReveal.js');

  assert.match(section, /export const Section\b/);
  assert.match(section, /export const SectionHeader\b/);
  assert.match(reveal, /useReducedMotion\(\)/);

  for (const file of SECTION_FILES.filter((f) => /sections\/(?!Projects)/.test(f))) {
    const source = await readSource(file);
    assert.match(source, /from '\.\.\/common\/Section'/, `${file} uses the shared Section frame`);
  }
});

test('home keeps section ids and page order', async () => {
  const source = await readSource('../src/pages/Home.jsx');
  const ids = [...source.matchAll(/<section id="([a-z]+)"/g)].map((m) => m[1]);

  assert.deepEqual(ids, ['home', 'about', 'experience', 'projects', 'skills', 'achievements', 'contact']);
});

test('contact keeps the resume thumbnail card and null-hides absent links', async () => {
  const source = await readSource('../src/components/sections/Contact.jsx');

  assert.match(source, /socialData\.resume && socialData\.resumeThumbnail/);
  assert.match(source, /socialData\.resumeThumbnail/);
  for (const key of ['github', 'linkedin', 'leetcode', 'resume', 'email']) {
    assert.match(source, new RegExp(`socialData\\.${key} &&`));
  }
});

test('skills fall back to text-only tags when no icon is mapped', async () => {
  const source = await readSource('../src/components/sections/Skills.jsx');

  assert.match(source, /\{IconComp && \(/);
});

test('project detail is a case-study template that hides absent fields', async () => {
  const source = await readSource('../src/pages/ProjectDetail.jsx');

  for (const field of ['role', 'org', 'period', 'status']) {
    assert.match(source, new RegExp(`key: '${field}'`), `meta strip has ${field}`);
  }
  assert.match(source, /\.filter\(\(item\) => item\.value\)/);
  assert.match(source, /\{project\.image && \(/);
  assert.match(source, /\{outcome && /);
  assert.match(source, /stack\.length > 0/);
  assert.match(source, /bullets\.length > 0/);
  assert.match(source, /<h1\b/);
  assert.match(source, /aria-label="On this page"/);
});

test('editorial type: no index-number prefixes, no ArcReactor, serif italic emphasis', async () => {
  const { readdir } = await import('node:fs/promises');
  const files = (dir) => readdir(new URL(dir, import.meta.url), { recursive: true });
  for (const f of await files('../src')) {
    if (!/\.jsx?$/.test(f)) continue;
    assert.doesNotMatch(await readSource(`../src/${f}`), /ArcReactor/, `${f} references ArcReactor`);
  }

  const header = await readSource('../src/components/common/Section.jsx');
  const hero = await readSource('../src/components/sections/Hero.jsx');
  assert.doesNotMatch(header, /number\b/, 'SectionHeader has no number prop');
  assert.doesNotMatch(hero, /padStart/, 'Hero stats have no index prefix');
  assert.doesNotMatch(hero, /\d{2} \//);
  assert.match(header, /font-serif italic font-normal/);
  assert.match(hero, /font-serif italic font-normal/);

  for (const file of SECTION_FILES.filter((f) => /sections\//.test(f))) {
    const source = await readSource(file);
    assert.doesNotMatch(source, /number="\d|padStart\(2/, `${file} has an index prefix`);
    assert.doesNotMatch(source, /String\.fromCharCode\(65/, `${file} has a letter prefix`);
  }
});
