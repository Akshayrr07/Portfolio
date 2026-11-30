// Pure helpers for the lap track (no DOM), so they can be tested in node.

export const clamp01 = (n) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);

// Index of a section id in the sector list, or -1 when it is not a sector.
export const sectorIndex = (ids, id) => ids.indexOf(id);

// Sector index (0-based) for a progress value when sectors are equal slices.
export const sectorFromProgress = (progress, count) =>
  Math.min(count - 1, Math.floor(clamp01(progress) * count));

// Angle in degrees of the segment a -> b ({x, y} points).
export const angleBetween = (a, b) => (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;

// Length along the path for a progress value, plus the start of the tangent
// sample (kept `lookahead` short of the end so the angle never degenerates).
export const lengthAt = (progress, total, lookahead = 2) => {
  const at = clamp01(progress) * total;
  return { at, tangentFrom: Math.max(0, Math.min(at, total - lookahead)) };
};

// HUD text. `idx` is the active sector (-1 before the first one).
export const formatHud = ({ labels, idx, progress, compact = false }) => {
  const count = labels.sectors.length;
  const pct = Math.round(clamp01(progress) * 100);
  if (idx >= count - 1 && progress >= 0.995) return labels.finish;
  const sector = idx < 0 ? labels.start : `${labels.sectorPrefix}${idx + 1}`;
  if (idx < 0) return sector;
  return compact ? `${sector} · ${pct}%` : `${labels.lap} ${sector} · ${pct}%`;
};
