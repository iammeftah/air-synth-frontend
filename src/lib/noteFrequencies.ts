import type { NoteName } from './wheelMath';

const SEMITONES_FROM_A4: Record<NoteName, number> = {
  C: -9, 'C#': -8, D: -7, 'D#': -6, E: -5, F: -4,
  'F#': -3, G: -2, 'G#': -1, A: 0, 'A#': 1, B: 2,
};

export function noteToFrequency(note: NoteName, octaveShift = 0): number {
  const semitones = SEMITONES_FROM_A4[note] + octaveShift * 12;
  return 440 * Math.pow(2, semitones / 12);
}