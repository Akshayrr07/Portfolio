import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const readSource = (relativePath) => readFile(new URL(relativePath, import.meta.url), 'utf8');

const BRAND_ICON_FILES = [
  '../src/components/sections/Hero.jsx',
  '../src/components/common/SocialLink.jsx',
  '../src/components/project/ProjectCard.jsx',
  '../src/pages/ProjectDetail.jsx',
];

test('GitHub and LinkedIn use real brand icons, not look-alike lucide icons', async () => {
  for (const file of BRAND_ICON_FILES) {
    const source = await readSource(file);

    assert.doesNotMatch(source, /Code\s+as\s+GithubIcon/, `${file} aliases lucide Code as GitHub`);
    assert.doesNotMatch(source, /User\s+as\s+LinkedinIcon/, `${file} aliases lucide User as LinkedIn`);
    if (/Fa(Github|LinkedinIn)/.test(source)) {
      assert.match(source, /from\s+['"]react-icons\/fa6['"]/, `${file} imports brand icons from react-icons/fa6`);
    }
  }
});

test('hero no longer hand-draws brand icons as inline SVG', async () => {
  const source = await readSource('../src/components/sections/Hero.jsx');
  const inlinePaths = source.match(/<path d="M12 0C5\.37/g) ?? [];

  assert.equal(inlinePaths.length, 0);
  assert.match(source, /<FaGithub\b/);
  assert.match(source, /<FaLinkedinIn\b/);
});

test('social link maps github and linkedin to brand icons', async () => {
  const source = await readSource('../src/components/common/SocialLink.jsx');

  assert.match(source, /FaGithub\s+as\s+GithubIcon/);
  assert.match(source, /FaLinkedinIn\s+as\s+LinkedinIcon/);
});
