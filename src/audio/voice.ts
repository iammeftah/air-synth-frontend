export class Voice {
  private ctx: AudioContext;
  private osc: OscillatorNode;
  private filter: BiquadFilterNode;
  private gain: GainNode;

  constructor(ctx: AudioContext, freq: number, waveform: OscillatorType, destination: AudioNode) {
    this.ctx = ctx;

    this.osc = ctx.createOscillator();
    this.osc.type = waveform;
    this.osc.frequency.value = freq;

    this.filter = ctx.createBiquadFilter();
    this.filter.type = 'lowpass';
    this.filter.frequency.value = 4000;
    this.filter.Q.value = 1;

    this.gain = ctx.createGain();
    this.gain.gain.value = 0;

    this.osc.connect(this.filter).connect(this.gain).connect(destination);
  }

  start(attack = 0.02, decay = 0.12, sustainLevel = 0.7) {
    const now = this.ctx.currentTime;
    this.osc.start(now);
    this.gain.gain.cancelScheduledValues(now);
    this.gain.gain.setValueAtTime(0, now);
    this.gain.gain.linearRampToValueAtTime(1, now + attack);
    this.gain.gain.linearRampToValueAtTime(sustainLevel, now + attack + decay);
  }

  setFrequency(freq: number) {
    this.osc.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.01);
  }

  release(releaseTime = 0.25) {
    const now = this.ctx.currentTime;
    this.gain.gain.cancelScheduledValues(now);
    this.gain.gain.setValueAtTime(this.gain.gain.value, now);
    this.gain.gain.linearRampToValueAtTime(0, now + releaseTime);
    this.osc.stop(now + releaseTime + 0.05);
  }
}