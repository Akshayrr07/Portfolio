// Field helpers shared by ProjectCard and the ProjectDetail template.
// Optional project fields are hidden when absent; nothing is invented.

export const isLink = (value) => typeof value === 'string' && value.trim() !== '' && value !== '#';

export const normalizeHighlight = (item) => {
  if (typeof item === 'string') return item.trim() ? { label: item } : null;
  if (item && (item.label || item.value)) return item;
  return null;
};
