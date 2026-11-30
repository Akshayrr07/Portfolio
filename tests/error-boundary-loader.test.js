import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const readSource = (relativePath) => readFile(new URL(relativePath, import.meta.url), 'utf8');

test('error boundary catches render errors and offers a reload action', async () => {
  const source = await readSource('../src/components/common/ErrorBoundary.jsx');

  assert.match(source, /extends\s+Component/);
  assert.match(source, /static\s+getDerivedStateFromError/);
  assert.match(source, /role=["']alert["']/);
  assert.match(source, /window\.location\.reload\(\)/);
});

test('page loader is an accessible status region', async () => {
  const source = await readSource('../src/components/common/PageLoader.jsx');

  assert.match(source, /role=["']status["']/);
  assert.match(source, /aria-live=["']polite["']/);
  assert.match(source, /aria-hidden=["']true["']/);
});

test('app wraps lazy routes in the error boundary and the shared loader', async () => {
  const source = await readSource('../src/routes/App.jsx');

  assert.match(source, /<ErrorBoundary>[\s\S]*<Suspense\s+fallback=\{<PageLoader[\s\S]*<Routes>[\s\S]*<\/Routes>[\s\S]*<\/Suspense>[\s\S]*<\/ErrorBoundary>/);
});
