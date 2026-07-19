export const NOTE_NAMES = [
  'C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B',
] as const;

export type NoteName = (typeof NOTE_NAMES)[number];

export interface WheelHit {
  note: NoteName | null;
  index: number | null;
}

/**
 * Maps a fingertip position to a wheel segment.
 * - Inside innerR (or outside outerR) = OFF (no note).
 * - Angle is measured clockwise from the top (12 o'clock = C).
 */
export function getWheelHit(
  px: number,
  py: number,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
): WheelHit {
  const dx = px - cx;
  const dy = py - cy;
  const dist = Math.sqrt(dx * dx + dy * dy);

  if (dist < innerR || dist > outerR) {
    return { note: null, index: null };
  }

  let angleDeg = Math.atan2(dy, dx) * (180 / Math.PI); // -180..180, 0 = 3 o'clock
  angleDeg = (angleDeg + 90 + 360) % 360; // rotate so 0 = 12 o'clock, clockwise

  const index = Math.floor(angleDeg / 30) % 12;
  return { note: NOTE_NAMES[index], index };
}