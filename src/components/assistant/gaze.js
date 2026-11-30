// Pure gaze maths for the guide's eyes. No DOM access.

export const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

export const rectCenter = (rect) => ({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });

const FULL_REACH = 240; // pointer distance (px) at which the pupils reach their limit

// Pupil offset in SVG units for a pointer at (px, py) and a face centred at (cx, cy).
// Direction follows the pointer; the offset grows with distance and saturates at maxOffset.
export const computeGaze = (px, py, cx, cy, maxOffset = 5) => {
  const dx = px - cx;
  const dy = py - cy;
  const distance = Math.hypot(dx, dy) || 1;
  const reach = Math.min(distance, FULL_REACH) / FULL_REACH;
  const x = (dx / distance) * maxOffset * reach;
  const y = (dy / distance) * maxOffset * reach;
  return { x: x || 0, y: y || 0, tilt: clamp(dx / 60, -6, 6) };
};

// Move `current` toward `target` by `rate` (0..1) per call.
export const easeToward = (current, target, rate = 0.25) => current + (target - current) * rate;
