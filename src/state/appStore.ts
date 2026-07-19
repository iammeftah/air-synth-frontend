import { create } from 'zustand';
import type { NoteName } from '../lib/wheelMath';

export type Hand = 'left' | 'right';

export interface WheelConfig {
  id: string;
  hand: Hand;
  octaveShift: number;
  waveform: OscillatorType;
}

interface AppState {
  wheels: WheelConfig[];
  activeNotes: Record<string, NoteName | null>;
  setActiveNote: (wheelId: string, note: NoteName | null) => void;
  setOctave: (wheelId: string, delta: number) => void;
  setWaveform: (wheelId: string, waveform: OscillatorType) => void;
  addWheel: (hand: Hand) => void;
  removeWheel: (wheelId: string) => void;
}

export const useAppStore = create<AppState>((set) => ({
  wheels: [
    { id: 'wheel-left', hand: 'left', octaveShift: 0, waveform: 'sine' },
    { id: 'wheel-right', hand: 'right', octaveShift: 0, waveform: 'sine' },
  ],
  activeNotes: {},

  setActiveNote: (wheelId, note) =>
    set((s) => ({ activeNotes: { ...s.activeNotes, [wheelId]: note } })),

  setOctave: (wheelId, delta) =>
    set((s) => ({
      wheels: s.wheels.map((w) =>
        w.id === wheelId
          ? { ...w, octaveShift: Math.max(-3, Math.min(3, w.octaveShift + delta)) }
          : w,
      ),
    })),

  setWaveform: (wheelId, waveform) =>
    set((s) => ({
      wheels: s.wheels.map((w) => (w.id === wheelId ? { ...w, waveform } : w)),
    })),

  addWheel: (hand) =>
    set((s) => ({
      wheels: [...s.wheels, { id: `wheel-${Date.now()}`, hand, octaveShift: 0, waveform: 'sine' }],
    })),

  removeWheel: (wheelId) =>
    set((s) => ({ wheels: s.wheels.filter((w) => w.id !== wheelId) })),
}));