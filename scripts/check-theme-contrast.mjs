import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const css = await readFile(new URL('../src/index.css', import.meta.url), 'utf8');
const toggle = await readFile(new URL('../src/components/common/ThemeToggle.jsx', import.meta.url), 'utf8');

const parseHex = (hex) => {
  const value = hex.trim().replace('#', '');
  assert.match(value, /^[0-9a-f]{6}$/i, `Expected a six-digit hex color, got: ${hex}`);
  return [0, 2, 4].map((offset) => Number.parseInt(value.slice(offset, offset + 2), 16) / 255);
};

const luminance = (hex) => {
  const channels = parseHex(hex).map((channel) => (
    channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  ));
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
};

const contrastRatio = (foreground, background) => {
  const colors = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (colors[0] + 0.05) / (colors[1] + 0.05);
};

const token = (name, scope = css) => {
  const match = scope.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i'));
  assert.ok(match, `Missing --${name} color token`);
  return match[1];
};

// Light tokens live in the `@theme` block; dark overrides live in `.dark`.
const darkScope = css.slice(css.indexOf('.dark {'));
const lightScope = css.slice(0, css.indexOf('.dark {'));
const themes = {
  light: (name) => token(name, lightScope),
  // Tokens not overridden in `.dark` inherit their light value.
  dark: (name) => (new RegExp(`--${name}:`).test(darkScope) ? token(name, darkScope) : token(name, lightScope)),
};

assert.equal(token('color-accent', lightScope).toLowerCase(), '#1d4ed8', 'Light accent must be editorial cobalt #1D4ED8');
assert.equal(token('color-accent', darkScope).toLowerCase(), '#7aa2ff', 'Dark accent must be cobalt #7AA2FF');

// [foreground, background, minimum ratio, why]
const pairs = [
  ['color-text', 'color-bg', 4.5, 'body text'],
  ['color-text', 'color-surface', 4.5, 'text on cards'],
  ['color-muted', 'color-bg', 4.5, 'muted text'],
  ['color-muted', 'color-surface', 4.5, 'muted text on cards'],
  ['color-muted', 'color-surface-2', 4.5, 'muted text on raised surface'],
  ['color-text', 'color-surface-2', 4.5, 'text on raised surface'],
  ['color-accent-text', 'color-bg', 4.5, 'accent text'],
  ['color-accent-text', 'color-surface', 4.5, 'accent text on cards'],
  ['color-primary-ink', 'color-primary', 4.5, 'primary button label'],
  ['color-accent-ink', 'color-accent', 4.5, 'text on accent fill'],
  ['color-ring', 'color-bg', 3, 'focus ring (non-text)'],
  ['color-ring', 'color-surface', 3, 'focus ring on cards (non-text)'],
  ['color-border-strong', 'color-bg', 3, 'control borders (non-text)'],
];

const summary = [];
for (const [mode, read] of Object.entries(themes)) {
  for (const [fg, bg, minimum, why] of pairs) {
    const ratio = contrastRatio(read(fg), read(bg));
    assert.ok(
      ratio >= minimum,
      `${mode}: ${fg} ${read(fg)} on ${bg} ${read(bg)} (${why}) is ${ratio.toFixed(2)}:1, needs ${minimum}:1`,
    );
    if (fg === 'color-accent-text' && bg === 'color-bg') summary.push(`${mode} accent text ${ratio.toFixed(2)}:1`);
  }
}
assert.match(toggle, /aria-label=\{isDark\s*\?\s*['"]Switch to light theme['"]\s*:\s*['"]Switch to dark theme['"]\}/);
assert.match(toggle, /aria-pressed=\{isDark\}/);

console.log(`Theme contrast check passed: ${pairs.length * 2} token pairs (${summary.join(', ')})`);
