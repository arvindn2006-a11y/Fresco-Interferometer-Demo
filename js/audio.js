// ==========================================================================
// Procedural Web Audio API Engine — No external audio files required
// ==========================================================================

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.unlocked = false;
    this.muted = false;
    this.musicVolume = 0.7;
    this.sfxVolume = 0.85;
    this.ambientTimer = null;
    this.ambientActive = false;
    this.scale = [220, 246.94, 261.63, 293.66, 329.63, 369.99, 392.0, 440.0]; // A Dorian
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this._applyVolumes();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.unlocked = true;
    return true;
  }

  setSettings({ musicVolume, sfxVolume, muted }) {
    if (typeof musicVolume === 'number') this.musicVolume = musicVolume;
    if (typeof sfxVolume === 'number') this.sfxVolume = sfxVolume;
    if (typeof muted === 'boolean') this.muted = muted;
    this._applyVolumes();
  }

  _applyVolumes() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : 1, now, 0.04);
    this.musicGain.gain.setTargetAtTime(this.musicVolume * 0.45, now, 0.05);
    this.sfxGain.gain.setTargetAtTime(this.sfxVolume * 0.65, now, 0.04);
  }

  _tone(freq, duration, type = 'sine', targetGain = 'sfx', vol = 0.25, delay = 0) {
    if (!this.unlocked || !this.ctx || this.muted) return;
    const now = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.001, vol), now + Math.min(0.04, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(targetGain === 'music' ? this.musicGain : this.sfxGain);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  playIntroAtmosphere() {
    if (!this.unlocked || !this.ctx) return;
    // Warm cathedral drone
    this._tone(110, 4.5, 'sine', 'music', 0.28, 0);
    this._tone(164.81, 4.2, 'triangle', 'music', 0.14, 0.25);
    this._tone(220, 3.8, 'sine', 'music', 0.12, 0.6);
  }

  playIntroImpact() {
    if (!this.unlocked || !this.ctx) return;
    // Deep cinematic sub-impact + golden harmonic chord
    const now = this.ctx.currentTime;
    const sub = this.ctx.createOscillator();
    const subGain = this.ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.9);
    subGain.gain.setValueAtTime(0.55, now);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.4);
    sub.connect(subGain);
    subGain.connect(this.sfxGain);
    sub.start(now);
    sub.stop(now + 1.45);

    [220, 329.63, 440, 659.25].forEach((f, idx) => {
      this._tone(f, 2.2 - idx * 0.2, 'triangle', 'music', 0.18, idx * 0.04);
    });
  }

  startAmbientMusic() {
    if (this.ambientActive) return;
    this.ambientActive = true;
    const scheduleNext = () => {
      if (!this.ambientActive) return;
      if (this.unlocked && !this.muted) {
        const note = this.scale[Math.floor(Math.random() * this.scale.length)];
        this._tone(note, 2.6, 'triangle', 'music', 0.12, 0);
        if (Math.random() < 0.45) {
          this._tone(note * 0.5, 3.4, 'sine', 'music', 0.14, 0.15);
        }
      }
      this.ambientTimer = setTimeout(scheduleNext, 1400 + Math.random() * 1400);
    };
    scheduleNext();
  }

  stopAmbientMusic() {
    this.ambientActive = false;
    if (this.ambientTimer) {
      clearTimeout(this.ambientTimer);
      this.ambientTimer = null;
    }
  }

  playClick() {
    this._tone(520, 0.08, 'triangle', 'sfx', 0.16, 0);
    this._tone(780, 0.06, 'sine', 'sfx', 0.08, 0.015);
  }

  playRotate(improved = false) {
    // Marble stone click + harmonic resonance
    this._tone(improved ? 440 : 310, 0.14, 'triangle', 'sfx', 0.22, 0);
    this._tone(improved ? 659.25 : 220, 0.18, 'sine', 'sfx', improved ? 0.16 : 0.08, 0.02);
  }

  playTideReversal() {
    if (!this.unlocked || !this.ctx || this.muted) return;
    // Filtered noise whoosh + low bell
    const now = this.ctx.currentTime;
    const bufferSize = this.ctx.sampleRate * 0.6;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }
    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(240, now);
    filter.frequency.exponentialRampToValueAtTime(720, now + 0.3);
    filter.frequency.exponentialRampToValueAtTime(200, now + 0.6);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.25, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

    noise.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    noise.start(now);

    this._tone(196, 0.75, 'sine', 'sfx', 0.2, 0.05);
  }

  playWin() {
    [261.63, 329.63, 392.0, 523.25, 659.25].forEach((freq, i) => {
      this._tone(freq, 0.85, 'triangle', 'sfx', 0.2, i * 0.085);
    });
  }

  playLose() {
    [220, 196, 164.81, 130.81].forEach((freq, i) => {
      this._tone(freq, 0.65, 'sawtooth', 'sfx', 0.11, i * 0.14);
    });
  }

  playAchievement() {
    this._tone(523.25, 0.35, 'triangle', 'sfx', 0.22, 0);
    this._tone(659.25, 0.45, 'triangle', 'sfx', 0.22, 0.1);
    this._tone(783.99, 0.65, 'sine', 'sfx', 0.24, 0.2);
  }
}
