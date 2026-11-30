import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const readSource = (relativePath) => readFile(new URL(relativePath, import.meta.url), 'utf8');

test('layout renders the footer on every page, including the home page', async () => {
  const source = await readSource('../src/layouts/MainLayout.jsx');

  assert.match(source, /<Footer\s*\/>/);
  assert.doesNotMatch(source, /isHome/);
  assert.doesNotMatch(source, /\{[^}]*&&\s*<Footer/);
});
