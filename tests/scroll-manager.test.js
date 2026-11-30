import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const readSource = (relativePath) => readFile(new URL(relativePath, import.meta.url), 'utf8');

test('scroll manager reacts to every push/replace (same-path hash links and logo) but leaves native POP anchors alone', async () => {
  const source = await readSource('../src/components/layout/ScrollManager.jsx');

  assert.match(source, /useLocation\(\)/);
  assert.match(source, /useNavigationType\(\)/);
  assert.match(source, /!pathChanged\s*&&\s*navigationType\s*===\s*'POP'/);
  assert.match(source, /\[pathname,\s*hash,\s*key,\s*navigationType\]/);
});

test('scroll manager restores the saved scroll position on Back/Forward', async () => {
  const source = await readSource('../src/components/layout/ScrollManager.jsx');

  assert.match(source, /addEventListener\('click'/);
  assert.match(source, /navigationType\s*===\s*'POP'\s*&&\s*typeof saved\s*===\s*'number'/);
});

test('desktop and mobile section links route through the router, not raw anchors', async () => {
  const source = await readSource('../src/components/layout/Navbar.jsx');

  assert.match(source, /<Link\s+key=\{link\.path\}\s+to=\{link\.path\}/);
  assert.doesNotMatch(source, /<a\s+key=\{link\.path\}\s+href=\{link\.path\}\s+aria-current=\{isActive \? 'location' : undefined\}\s+className=\{`\$\{linkBase\}/);
});

test('scroll manager scrolls to the hash target or to the top, and cancels its frame', async () => {
  const source = await readSource('../src/components/layout/ScrollManager.jsx');

  assert.match(source, /getElementById\(safeDecode\(hash\.slice\(1\)\)\)/);
  assert.match(source, /scrollIntoView\(/);
  assert.match(source, /window\.scrollTo\(\{\s*top:\s*0/);
  assert.match(source, /cancelAnimationFrame\(frame\)/);
});

test('app mounts the scroll manager inside the router', async () => {
  const source = await readSource('../src/routes/App.jsx');

  assert.match(source, /<BrowserRouter>\s*<ScrollManager\s*\/>/);
});
