import { AudioSettings } from '../types/game';

// Tactile procedural Web Audio synthesizer for WORD MASTER
// Zero external MP3 dependencies — warm marimba, brass chime, wood-block, and soft ambient chords.
class AudioManager {
  private ctx: AudioContext | null = null;
  private musicTimer: number | null = null;
  private musicGain: GainNode | null = null;
  private settings: AudioSettings = {
    musicVolume: 0.25,
    sfxVolume: 0.75,
    vibration: true,
  };
  private musicStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public updateSettings(next: AudioSettings) {
    this.settings = { ...next };
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(next.musicVolume * 0.08, this.ctx.currentTime, 0.15);
    }
    if (next.musicVolume > 0 && !this.musicTimer && this.ctx && this.ctx.state === 'running') {
      this.startMusicLoop();
    } else if (next.musicVolume <= 0 && this.musicTimer) {
      this.stopMusicLoop();
    }
  }

  public unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.settings.musicVolume > 0 && !this.musicTimer) {
      this.startMusicLoop();
    }
  }

  private vibrate(pattern: number | number[]) {
    if (!this.settings.vibration) return;
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
      try {
        navigator.vibrate(pattern);
      } catch {
        // Ignore unsupported vibration calls
      }
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volumeScale = 0.25,
    delay = 0,
    endFreq?: number
  ) {
    if (this.settings.sfxVolume <= 0) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);
    }

    const peak = Math.max(0.001, volumeScale * this.settings.sfxVolume);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playSelectLetter(index: number) {
    // Ascending pentatonic scale so dragging feels melodic
    const scale = [330, 370, 415, 494, 554, 659, 740, 831];
    const freq = scale[index % scale.length];
    this.playTone(freq, 0.11, 'triangle', 0.22);
    this.vibrate(8);
  }

  public playDeselectLetter() {
    this.playTone(260, 0.08, 'sine', 0.14, 0, 210);
  }

  public playValidWord(isBonus = false) {
    if (isBonus) {
      this.playTone(587.33, 0.18, 'sine', 0.22, 0);
      this.playTone(880, 0.28, 'triangle', 0.18, 0.07);
      this.vibrate([12, 24, 18]);
    } else {
      this.playTone(392, 0.18, 'triangle', 0.2, 0);
      this.playTone(493.88, 0.22, 'triangle', 0.2, 0.06);
      this.playTone(587.33, 0.34, 'sine', 0.24, 0.12);
      this.vibrate([15, 25, 15]);
    }
  }

  public playInvalidWord() {
    this.playTone(190, 0.14, 'sawtooth', 0.08, 0, 145);
    this.vibrate(35);
  }

  public playDuplicateWord() {
    this.playTone(320, 0.08, 'sine', 0.12, 0);
    this.playTone(300, 0.08, 'sine', 0.12, 0.09);
  }

  public playHint() {
    this.playTone(784, 0.25, 'sine', 0.2, 0);
    this.playTone(1046.5, 0.38, 'triangle', 0.16, 0.08);
    this.vibrate(14);
  }

  public playShuffle() {
    this.playTone(310, 0.06, 'triangle', 0.16, 0);
    this.playTone(420, 0.06, 'triangle', 0.16, 0.05);
    this.playTone(360, 0.08, 'triangle', 0.16, 0.1);
    this.vibrate(10);
  }

  public playCoin() {
    this.playTone(987.77, 0.12, 'sine', 0.16, 0);
    this.playTone(1318.51, 0.28, 'sine', 0.18, 0.06);
    this.vibrate(12);
  }

  public playLevelComplete() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, 0.42, i === notes.length - 1 ? 'triangle' : 'sine', 0.22, i * 0.09);
    });
    this.vibrate([20, 40, 20, 40, 35]);
  }

  public playButtonTap() {
    this.playTone(480, 0.05, 'sine', 0.09);
  }

  private startMusicLoop() {
    if (this.musicTimer || typeof window === 'undefined') return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    if (!this.musicGain) {
      this.musicGain = ctx.createGain();
      this.musicGain.gain.value = this.settings.musicVolume * 0.08;
      this.musicGain.connect(ctx.destination);
    }

    // Serene ambient library piano-like plucks
    const chords = [
      [261.63, 329.63, 392.0],
      [220.0, 261.63, 329.63],
      [174.61, 261.63, 349.23],
      [196.0, 246.94, 392.0],
    ];

    const tick = () => {
      if (!this.ctx || !this.musicGain || this.settings.musicVolume <= 0) return;
      if (this.ctx.state !== 'running') return;
      const chord = chords[Math.floor(this.musicStep / 4) % chords.length];
      const note = chord[this.musicStep % chord.length];
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, now);
      env.gain.setValueAtTime(0.0001, now);
      env.gain.linearRampToValueAtTime(0.28, now + 0.08);
      env.gain.exponentialRampToValueAtTime(0.0001, now + 2.4);
      osc.connect(env);
      env.connect(this.musicGain);
      osc.start(now);
      osc.stop(now + 2.5);
      this.musicStep++;
    };

    tick();
    this.musicTimer = window.setInterval(tick, 1450);
  }

  public stopMusicLoop() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const audioManager = new AudioManager();
