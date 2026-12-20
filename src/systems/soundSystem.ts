// Procedural Web Audio API sound & ambient system for Hoi An Play Together

class SoundSystem {
  private ctx: AudioContext | null = null;
  private muted = false;
  private sfxVolume = 0.55;
  private ambientVolume = 0.35;
  private lastStepTime = 0;

  private ensureCtx(): AudioContext | null {
    if (this.muted) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  setSfxVolume(vol: number): void {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
  }

  getSfxVolume(): number {
    return this.sfxVolume;
  }

  setAmbientVolume(vol: number): void {
    this.ambientVolume = Math.max(0, Math.min(1, vol));
  }

  getAmbientVolume(): number {
    return this.ambientVolume;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainPeak = 0.2,
    delay = 0,
    slideTo?: number,
  ): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }
    const vol = gainPeak * this.sfxVolume;
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick(): void {
    this.playTone(680, 0.06, 'triangle', 0.12, 0, 420);
  }

  playCoin(): void {
    this.playTone(1046.5, 0.09, 'sine', 0.18, 0);
    this.playTone(1318.5, 0.16, 'sine', 0.2, 0.07);
  }

  playBiteAlert(): void {
    this.playTone(880, 0.09, 'square', 0.14, 0);
    this.playTone(1174.66, 0.12, 'square', 0.16, 0.1);
  }

  playCatch(rarity: 'common' | 'rare' | 'legendary'): void {
    if (rarity === 'legendary') {
      this.playTone(523.25, 0.12, 'triangle', 0.22, 0);
      this.playTone(659.25, 0.12, 'triangle', 0.22, 0.1);
      this.playTone(783.99, 0.14, 'triangle', 0.24, 0.2);
      this.playTone(1046.5, 0.35, 'sine', 0.28, 0.32);
    } else if (rarity === 'rare') {
      this.playTone(587.33, 0.11, 'triangle', 0.2, 0);
      this.playTone(783.99, 0.12, 'triangle', 0.22, 0.1);
      this.playTone(987.77, 0.24, 'sine', 0.22, 0.2);
    } else {
      this.playTone(523.25, 0.1, 'sine', 0.16, 0);
      this.playTone(659.25, 0.18, 'sine', 0.18, 0.09);
    }
  }

  playCameraShutter(): void {
    this.playTone(1400, 0.04, 'sawtooth', 0.14, 0, 260);
    this.playTone(900, 0.05, 'triangle', 0.12, 0.05, 180);
  }

  playBell(): void {
    this.playTone(1760, 0.22, 'sine', 0.22, 0);
    this.playTone(2349, 0.18, 'sine', 0.16, 0.06);
  }

  playSplash(): void {
    const ctx = this.ensureCtx();
    if (!ctx) return;
    const bufferSize = Math.floor(ctx.sampleRate * 0.22);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    const gain = ctx.createGain();
    gain.gain.value = 0.24 * this.sfxVolume;
    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
  }

  playFootstep(sprinting = false): void {
    const nowMs = performance.now();
    const interval = sprinting ? 260 : 410;
    if (nowMs - this.lastStepTime < interval) return;
    this.lastStepTime = nowMs;
    const base = 130 + Math.random() * 35;
    this.playTone(base, 0.045, 'triangle', 0.06 * (this.ambientVolume + 0.4), 0, 70);
  }

  playFirework(): void {
    this.playTone(320, 0.14, 'sawtooth', 0.15, 0, 90);
    this.playTone(1180, 0.22, 'sine', 0.16, 0.12, 420);
  }
}

export const soundSystem = new SoundSystem();

