/**
 * Lightweight procedural Web Audio synthesizer for Loot Elevator.
 * Starts ONLY after a user gesture and provides independent music/SFX volumes.
 */

export class AudioEngine {
  constructor(initialSettings = { musicVolume: 0.55, soundVolume: 0.8 }) {
    this.ctx = null;
    this.masterMusic = null;
    this.masterSfx = null;
    this.musicVolume = initialSettings.musicVolume ?? 0.55;
    this.soundVolume = initialSettings.soundVolume ?? 0.8;
    this.unlocked = false;
    this.musicTimer = null;
    this.musicStep = 0;
  }

  unlock() {
    if (this.unlocked) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      this.ctx = new AudioCtx();
      this.masterMusic = this.ctx.createGain();
      this.masterSfx = this.ctx.createGain();
      this.masterMusic.gain.value = this.musicVolume * 0.22;
      this.masterSfx.gain.value = this.soundVolume * 0.35;
      this.masterMusic.connect(this.ctx.destination);
      this.masterSfx.connect(this.ctx.destination);
      this.unlocked = true;
      this._startAmbientMusic();
    } catch {
      // Fail silently if audio is blocked
    }
  }

  setVolumes({ musicVolume, soundVolume }) {
    if (typeof musicVolume === 'number') {
      this.musicVolume = Math.max(0, Math.min(1, musicVolume));
      if (this.masterMusic && this.ctx) {
        this.masterMusic.gain.setTargetAtTime(this.musicVolume * 0.22, this.ctx.currentTime, 0.05);
      }
    }
    if (typeof soundVolume === 'number') {
      this.soundVolume = Math.max(0, Math.min(1, soundVolume));
      if (this.masterSfx && this.ctx) {
        this.masterSfx.gain.setTargetAtTime(this.soundVolume * 0.35, this.ctx.currentTime, 0.05);
      }
    }
  }

  _startAmbientMusic() {
    if (this.musicTimer || !this.ctx) return;
    // Sparse moody dark-fantasy arpeggio in D minor / Phrygian feel
    const notes = [146.83, 174.61, 220.0, 207.65, 146.83, 130.81, 164.81, 196.0];
    this.musicTimer = setInterval(() => {
      if (!this.ctx || !this.masterMusic || this.musicVolume <= 0.01) return;
      if (this.ctx.state !== 'running') return;
      const now = this.ctx.currentTime;
      const freq = notes[this.musicStep % notes.length];
      this.musicStep += 1;

      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = this.musicStep % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.85);

      osc.connect(gain);
      gain.connect(this.masterMusic);
      osc.start(now);
      osc.stop(now + 1.9);

      // Subtle low drone every 4 beats
      if (this.musicStep % 4 === 1) {
        const sub = this.ctx.createOscillator();
        const sg = this.ctx.createGain();
        sub.type = 'sawtooth';
        const filter = this.ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 180;
        sub.frequency.setValueAtTime(73.42, now);
        sg.gain.setValueAtTime(0.0001, now);
        sg.gain.linearRampToValueAtTime(0.14, now + 0.35);
        sg.gain.exponentialRampToValueAtTime(0.0001, now + 3.4);
        sub.connect(filter);
        filter.connect(sg);
        sg.connect(this.masterMusic);
        sub.start(now);
        sub.stop(now + 3.5);
      }
    }, 1150);
  }

  _tone(freqStart, freqEnd, duration, type = 'square', gainPeak = 0.5, delay = 0) {
    if (!this.ctx || !this.masterSfx || this.soundVolume <= 0.01) return;
    const start = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, start);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), start + duration);
    }
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(gainPeak, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.connect(gain);
    gain.connect(this.masterSfx);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  _noise(duration, filterFreq = 800, gainPeak = 0.4, delay = 0) {
    if (!this.ctx || !this.masterSfx || this.soundVolume <= 0.01) return;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    const src = this.ctx.createBufferSource();
    src.buffer = buf;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = filterFreq;
    const gain = this.ctx.createGain();
    const start = this.ctx.currentTime + delay;
    gain.gain.setValueAtTime(gainPeak, start);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterSfx);
    src.start(start);
  }

  play(id) {
    if (!this.unlocked) return;
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    switch (id) {
      case 'click':
        this._tone(420, 310, 0.06, 'triangle', 0.3);
        break;
      case 'error':
        this._tone(180, 110, 0.14, 'sawtooth', 0.4);
        break;
      case 'elevator':
        this._noise(0.55, 220, 0.35);
        this._tone(92, 68, 0.5, 'sawtooth', 0.25);
        this._tone(210, 140, 0.18, 'triangle', 0.22, 0.18);
        break;
      case 'door':
        this._noise(0.32, 340, 0.42);
        this._tone(175, 95, 0.34, 'sawtooth', 0.28);
        break;
      case 'coin':
        this._tone(880, 1175, 0.09, 'square', 0.28);
        this._tone(1175, 1318, 0.14, 'square', 0.25, 0.07);
        break;
      case 'treasure':
        this._tone(587, 587, 0.1, 'triangle', 0.4);
        this._tone(740, 740, 0.1, 'triangle', 0.4, 0.08);
        this._tone(880, 880, 0.14, 'triangle', 0.45, 0.16);
        this._tone(1175, 1320, 0.28, 'triangle', 0.45, 0.24);
        break;
      case 'legendary':
        this._tone(523, 523, 0.12, 'triangle', 0.45);
        this._tone(659, 659, 0.12, 'triangle', 0.45, 0.09);
        this._tone(784, 784, 0.14, 'triangle', 0.48, 0.18);
        this._tone(1046, 1318, 0.45, 'triangle', 0.5, 0.28);
        break;
      case 'monster':
        this._tone(140, 58, 0.42, 'sawtooth', 0.45);
        this._noise(0.28, 280, 0.35, 0.05);
        break;
      case 'attack':
        this._noise(0.12, 1400, 0.5);
        this._tone(340, 120, 0.12, 'sawtooth', 0.4);
        break;
      case 'crit':
        this._noise(0.14, 2100, 0.6);
        this._tone(680, 240, 0.18, 'square', 0.5);
        this._tone(920, 1240, 0.18, 'triangle', 0.4, 0.05);
        break;
      case 'defend':
        this._tone(360, 540, 0.12, 'triangle', 0.42);
        this._tone(540, 440, 0.16, 'triangle', 0.32, 0.06);
        break;
      case 'hit':
        this._noise(0.16, 420, 0.58);
        this._tone(130, 55, 0.18, 'square', 0.48);
        break;
      case 'trap':
        this._noise(0.1, 2400, 0.55);
        this._tone(620, 140, 0.16, 'sawtooth', 0.45);
        break;
      case 'potion':
        this._tone(420, 680, 0.15, 'sine', 0.4);
        this._tone(580, 880, 0.18, 'sine', 0.35, 0.12);
        break;
      case 'shrine':
        this._tone(261, 392, 0.32, 'sine', 0.42);
        this._tone(392, 523, 0.42, 'triangle', 0.36, 0.14);
        break;
      case 'cashout':
        this._tone(523, 523, 0.1, 'triangle', 0.45);
        this._tone(659, 659, 0.1, 'triangle', 0.45, 0.08);
        this._tone(784, 1046, 0.32, 'triangle', 0.5, 0.16);
        break;
      case 'death':
        this._tone(160, 42, 0.65, 'sawtooth', 0.55);
        this._noise(0.45, 190, 0.42, 0.04);
        break;
      default:
        break;
    }
  }
}
