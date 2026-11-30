// Field helpers shared by ProjectCard and the ProjectDetail template.
// Optional project fields are hidden when absent; nothing is invented.

export const isLink = (value) => typeof value === 'string' && value.trim() !== '' && value !== '#';

const normalizeText = (text) => text.toLowerCase().replace(/[^a-z0-9%+ ]+/g, ' ').replace(/\s+/g, ' ').trim();

// True when a highlight only repeats facts already shown in the description or
// outcome: a normalized substring match, or most of its longer words already
// present in those texts.
export const isRedundantHighlight = (text, sources) => {
  const haystack = normalizeText(sources.filter(Boolean).join(' '));
  const needle = normalizeText(text ?? '');
  if (!needle || !haystack) return false;
  if (haystack.includes(needle)) return true;
  const words = [...new Set(needle.split(' ').filter((word) => word.length > 3))];
  if (words.length < 4) return false;
  const shared = words.filter((word) => haystack.includes(word)).length;
  return shared / words.length >= 0.6;
};

// Status carries no information when it is the default 'Completed'.
export const informativeStatus = (status) => (status && status !== 'Completed' ? status : null);

export const normalizeHighlight = (item) => {
  if (typeof item === 'string') return item.trim() ? { label: item } : null;
  if (item && (item.label || item.value)) return item;
  return null;
};
