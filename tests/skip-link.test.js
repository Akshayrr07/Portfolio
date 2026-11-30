import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const readSource = (relativePath) => readFile(new URL(relativePath, import.meta.url), 'utf8');

test('layout renders a skip link before the navigation that targets the main landmark', async () => {
  const source = await readSource('../src/layouts/MainLayout.jsx');

  assert.match(source, /MAIN_CONTENT_ID\s*=\s*['"]main-content['"]/);
  assert.match(source, /<a\b[\s\S]*?href=\{`#\$\{MAIN_CONTENT_ID\}`\}[\s\S]*?Skip to main content[\s\S]*?<\/a>[\s\S]*?<Navbar\s*\/>/);
});

test('skip link is hidden until focused and moves focus into the main landmark', async () => {
  const source = await readSource('../src/layouts/MainLayout.jsx');

  assert.match(source, /sr-only[^"]*focus:not-sr-only/);
  assert.match(source, /<main\b[^>]*id=\{MAIN_CONTENT_ID\}[^>]*tabIndex=\{-1\}/);
  assert.match(source, /event\.preventDefault\(\)/);
  assert.match(source, /getElementById\(MAIN_CONTENT_ID\)\?\.focus\(\)/);
});
