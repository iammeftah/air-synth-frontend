import { Voice } from './voice';

export class SynthEngine {
  private ctx: AudioContext;
  private master: GainNode;
  private voices = new Map<string, Voice>();

  constructor() {
    this.ctx = new AudioContext();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.8;
    this.master.connect(this.ctx.destination);
  }

  /** Browsers block audio until a user gesture; call this on first click/tap. */
  resume() {
    if (this.ctx.state === 'suspended') this.ctx.resume();
  }

  noteOn(voiceId: string, freq: number, waveform: OscillatorType) {
    const existing = this.voices.get(voiceId);
    if (existing) {
      existing.setFrequency(freq);
      return;
    }
    const voice = new Voice(this.ctx, freq, waveform, this.master);
    voice.start();
    this.voices.set(voiceId, voice);
  }

  noteOff(voiceId: string) {
    const voice = this.voices.get(voiceId);
    if (!voice) return;
    voice.release();
    this.voices.delete(voiceId);
  }
}