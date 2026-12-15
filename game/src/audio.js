// audio.js - tiny WebAudio chimes, synthesized live, no sound files.

export class SoundBank {
  constructor() {
    this.ctx = null;
    this.master = null;
  }

  wake() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
  }

  tone(freq, start, length, type, volume) {
    if (!this.ctx) return;
    const t0 = this.ctx.currentTime + start;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(t0);
    osc.stop(t0 + length + 0.05);
  }

  found(combo) {
    const base = 660 + Math.min(combo, 6) * 60;
    this.tone(base, 0, 0.22, 'sine', 0.32);
    this.tone(base * 1.5, 0.07, 0.3, 'sine', 0.28);
    this.tone(base * 2, 0.14, 0.36, 'triangle', 0.18);
  }

  miss() {
    this.tone(196, 0, 0.28, 'triangle', 0.3);
    this.tone(147, 0.08, 0.34, 'triangle', 0.26);
  }

  hint() {
    this.tone(880, 0, 0.18, 'sine', 0.2);
    this.tone(1174, 0.1, 0.26, 'sine', 0.18);
  }

  tick() {
    this.tone(1046, 0, 0.07, 'square', 0.06);
  }

  fanfare() {
    const notes = [523, 659, 784, 1046, 784, 1046];
    notes.forEach((freq, i) => this.tone(freq, i * 0.13, 0.42, 'triangle', 0.3));
  }

  timeUp() {
    const notes = [392, 330, 262, 196];
    notes.forEach((freq, i) => this.tone(freq, i * 0.16, 0.4, 'sine', 0.28));
  }
}
