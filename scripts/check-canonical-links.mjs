import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const root = new URL('../', import.meta.url);
const readJson = async (path) => JSON.parse(await readFile(new URL(path, root), 'utf8'));
const readSource = async (path) => readFile(new URL(path, root), 'utf8');

const placeholderLinks = new Set([
  '#',
  'https://github.com',
  'https://linkedin.com',
  'https://demo.com',
  'mailto:your.email@example.com',
]);

const assertAvailableUrl = (value, path) => {
  if (value === null || value === undefined || value === '') return;

  assert.ok(
    value.startsWith('https://') || /^mailto:[^\s@]+@[^\s@]+$/.test(value),
    `${path} has an unsupported URL: ${value}`,
  );
  assert.ok(!placeholderLinks.has(value), `${path} contains a placeholder URL: ${value}`);
  if (value.startsWith('https://')) {
    const { hostname, pathname } = new URL(value);
    if (hostname === 'github.com') {
      assert.ok(
        pathname.split('/').filter(Boolean).length >= 1,
        `${path} must link to a specific GitHub account or repository`,
      );
    }
  }
};

test('social data keys are fixed and every link is an available, non-placeholder URL or null', async () => {
  const social = await readJson('src/assets/data/social.json');

  assert.deepEqual(
    Object.keys(social).sort(),
    ['email', 'github', 'leetcode', 'linkedin', 'resume', 'resumeThumbnail', 'website'],
  );
  Object.entries(social).forEach(([key, value]) => {
    // The resume is a PDF hosted from public/, so it is a site-relative path.
    if ((key === 'resume' || key === 'resumeThumbnail') && typeof value === 'string' && value.startsWith('/')) return;
    assertAvailableUrl(value, `social.${key}`);
  });
});

test('project data uses only known canonical or unavailable links', async () => {
  const projects = await readJson('src/assets/data/projects.json');

  projects.forEach((project) => {
    assertAvailableUrl(project.links?.github, `projects.${project.id}.links.github`);
    assertAvailableUrl(project.links?.demo, `projects.${project.id}.links.demo`);
  });
});

test('Hero and Contact consume the shared social data', async () => {
  const [hero, contact] = await Promise.all([
    readSource('src/components/sections/Hero.jsx'),
    readSource('src/components/sections/Contact.jsx'),
  ]);

  assert.match(hero, /social\.json/);
  assert.match(contact, /social\.json/);
  assert.doesNotMatch(hero, /href="https:\/\/(?:github|linkedin)\.com"/);
  assert.doesNotMatch(hero, /href="mailto:/);
});

test('unavailable social links are not rendered', async () => {
  const contact = await readSource('src/components/sections/Contact.jsx');
  const hero = await readSource('src/components/sections/Hero.jsx');

  for (const source of [hero, contact]) {
    assert.match(source, /socialData\.github &&/);
    assert.match(source, /socialData\.linkedin &&/);
    assert.match(source, /socialData\.email &&/);
  }
});

test('external links open safely while mailto links stay in context', async () => {
  const [button, socialLink, hero, projectDetail] = await Promise.all([
    readSource('src/components/common/Button.jsx'),
    readSource('src/components/common/SocialLink.jsx'),
    readSource('src/components/sections/Hero.jsx'),
    readSource('src/pages/ProjectDetail.jsx'),
  ]);

  for (const source of [button, socialLink]) {
    assert.match(source, /startsWith\('mailto:'\)/);
    assert.match(source, /isMailto \? undefined : '_blank'/);
    assert.doesNotMatch(source, /target="_blank"/);
  }

  assert.doesNotMatch(hero, /href="mailto:[^"]+"[^>]*target="_blank"/);
  // Links are resolved through isLink (null, empty and '#' are hidden), then gated.
  assert.match(projectDetail, /project\.links\?\.github/);
  assert.match(projectDetail, /project\.links\?\.demo/);
  assert.match(projectDetail, /\{github && \(/);
  assert.match(projectDetail, /\{demo && \(/);
  assert.match(projectDetail, /rel="noopener noreferrer"/);
});
