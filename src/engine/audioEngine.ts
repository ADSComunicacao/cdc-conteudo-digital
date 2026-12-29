import type { MusicGenre } from '../types/cdc';

export interface VoiceProfile {
  id: string;
  name: string;
  role: string;
  badge: 'VOZ IA' | 'COM LOCUTOR';
  initial: string;
  color: string;
  pitch: number;
  rate: number;
  preferFemale: boolean;
}

export const VOICE_PROFILES: VoiceProfile[] = [
  {
    id: 'clara',
    name: 'Clara',
    role: 'Voz IA',
    badge: 'VOZ IA',
    initial: 'C',
    color: 'from-pink-500 to-rose-600',
    pitch: 1.15,
    rate: 1.02,
    preferFemale: true,
  },
  {
    id: 'rafael',
    name: 'Rafael',
    role: 'Voz IA',
    badge: 'VOZ IA',
    initial: 'R',
    color: 'from-blue-500 to-indigo-600',
    pitch: 0.88,
    rate: 1.0,
    preferFemale: false,
  },
  {
    id: 'marcos',
    name: 'Marcos',
    role: 'Locutor',
    badge: 'COM LOCUTOR',
    initial: 'M',
    color: 'from-emerald-500 to-teal-600',
    pitch: 0.78,
    rate: 0.96,
    preferFemale: false,
  },
  {
    id: 'bianca',
    name: 'Bianca',
    role: 'Locutora',
    badge: 'COM LOCUTOR',
    initial: 'B',
    color: 'from-amber-500 to-orange-600',
    pitch: 1.08,
    rate: 1.05,
    preferFemale: true,
  },
];

const GENRE_CHORDS: Record<MusicGenre, { tempoMs: number; chords: number[][]; wave: OscillatorType }> = {
  supermercado: {
    tempoMs: 1800,
    wave: 'sine',
    chords: [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 349.23],
      [196.0, 246.94, 293.66, 392.0],
    ],
  },
  workout: {
    tempoMs: 950,
    wave: 'triangle',
    chords: [
      [293.66, 349.23, 440.0, 587.33],
      [261.63, 329.63, 392.0, 523.25],
      [233.08, 293.66, 349.23, 466.16],
      [261.63, 329.63, 392.0, 523.25],
    ],
  },
  pop: {
    tempoMs: 1350,
    wave: 'triangle',
    chords: [
      [261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66],
      [220.0, 261.63, 329.63],
      [174.61, 220.0, 261.63],
    ],
  },
  sertanejo: {
    tempoMs: 1500,
    wave: 'sine',
    chords: [
      [196.0, 246.94, 293.66, 392.0],
      [146.83, 220.0, 293.66, 369.99],
      [164.81, 246.94, 329.63, 392.0],
      [130.81, 196.0, 261.63, 329.63],
    ],
  },
};

class CDCAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private loopTimer: number | null = null;
  private step = 0;

  public sfxEnabled = true;
  public isPlaying = false;
  public volume = 0.65;
  public currentGenre: MusicGenre = 'supermercado';

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.volume;

      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = 0.45;

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;

      this.musicGain.connect(this.masterGain);
      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setVolume(v: number) {
    this.volume = Math.max(0, Math.min(1, v));
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  public playClick() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(760, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(420, ctx.currentTime + 0.045);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.055);
  }

  public playSwipe() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(580, ctx.currentTime + 0.09);
    gain.gain.setValueAtTime(0.05, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.1);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.11);
  }

  public playSuccess() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + idx * 0.065;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.08, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.24);
    });
  }

  public playOnAirChime() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const start = ctx.currentTime + idx * 0.09;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.11, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.38);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.4);
    });
  }

  public startMusic(genre?: MusicGenre) {
    if (genre) this.currentGenre = genre;
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.stopMusic();
    this.isPlaying = true;
    this.playStep();
    const spec = GENRE_CHORDS[this.currentGenre];
    this.loopTimer = window.setInterval(() => {
      this.playStep();
    }, spec.tempoMs);
  }

  public stopMusic() {
    this.isPlaying = false;
    if (this.loopTimer !== null) {
      clearInterval(this.loopTimer);
      this.loopTimer = null;
    }
  }

  public toggleMusic(genre?: MusicGenre): boolean {
    if (this.isPlaying && (!genre || genre === this.currentGenre)) {
      this.stopMusic();
      return false;
    }
    this.startMusic(genre || this.currentGenre);
    return true;
  }

  private playStep() {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain || !this.isPlaying) return;
    const spec = GENRE_CHORDS[this.currentGenre];
    const chord = spec.chords[this.step % spec.chords.length];
    this.step++;

    const now = ctx.currentTime;
    const dur = spec.tempoMs / 1000;

    // Warm low-pass filter
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(this.currentGenre === 'workout' ? 1800 : 1100, now);
    filter.connect(this.musicGain);

    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = spec.wave;
      osc.frequency.setValueAtTime(freq, now + i * 0.03);
      g.gain.setValueAtTime(0.001, now + i * 0.03);
      g.gain.linearRampToValueAtTime(0.08, now + i * 0.03 + 0.14);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur * 0.96);
      osc.connect(g);
      g.connect(filter);
      osc.start(now + i * 0.03);
      osc.stop(now + dur);
    });

    // Soft rhythmic bass pulse
    const bass = ctx.createOscillator();
    const bassGain = ctx.createGain();
    bass.type = 'sine';
    bass.frequency.setValueAtTime(chord[0] / 2, now);
    bassGain.gain.setValueAtTime(0.14, now);
    bassGain.gain.exponentialRampToValueAtTime(0.001, now + Math.min(0.45, dur * 0.6));
    bass.connect(bassGain);
    bassGain.connect(this.musicGain);
    bass.start(now);
    bass.stop(now + Math.min(0.5, dur * 0.65));
  }

  public speakAnnouncement(
    text: string,
    voiceId: string,
    onStart?: () => void,
    onEnd?: () => void
  ) {
    const profile = VOICE_PROFILES.find((v) => v.id === voiceId) || VOICE_PROFILES[0];
    this.playOnAirChime();

    // Duck background music while announcing
    if (this.musicGain && this.ctx) {
      this.musicGain.gain.setTargetAtTime(0.12, this.ctx.currentTime, 0.08);
    }

    const restore = () => {
      if (this.musicGain && this.ctx) {
        this.musicGain.gain.setTargetAtTime(0.45, this.ctx.currentTime, 0.2);
      }
      onEnd?.();
    };

    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      onStart?.();
      setTimeout(restore, 2200);
      return;
    }

    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'pt-BR';
    utter.pitch = profile.pitch;
    utter.rate = profile.rate;

    const voices = window.speechSynthesis.getVoices();
    const ptVoices = voices.filter((v) => v.lang.toLowerCase().startsWith('pt'));
    if (ptVoices.length > 0) {
      const preferred = ptVoices.find((v) =>
        profile.preferFemale
          ? /luciana|maria|francisca|fernanda|google português/i.test(v.name)
          : /daniel|felipe|antonio|ricardo/i.test(v.name)
      );
      utter.voice = preferred || ptVoices[0];
    }

    utter.onstart = () => onStart?.();
    utter.onend = () => restore();
    utter.onerror = () => restore();

    setTimeout(() => {
      window.speechSynthesis.speak(utter);
    }, 320);
  }

  public getFrequencyBars(count = 16): number[] {
    if (!this.analyser || !this.isPlaying) {
      return Array.from({ length: count }, (_, i) => 0.12 + ((i % 3) * 0.04));
    }
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    const out: number[] = [];
    for (let i = 0; i < count; i++) {
      const val = data[i % data.length] || 0;
      out.push(Math.max(0.12, Math.min(1, val / 220)));
    }
    return out;
  }
}

export const audioEngine = new CDCAudioEngine();
