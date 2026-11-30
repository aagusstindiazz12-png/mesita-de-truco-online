import { BOT_PROFILES, BotPersonaId } from './botDialogues';

// Synthesized vintage café sound effects + character voice synthesis (Web Audio API & Web Speech API)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private voiceEnabled = true;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public setVoiceEnabled(enabled: boolean): void {
    this.voiceEnabled = enabled;
    if (!enabled && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  public isVoiceEnabled(): boolean {
    return this.voiceEnabled;
  }

  public stopSpeech(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  // Subtle synthesized vocal murmur fallback / accent pitched to character
  public playVoiceMurmur(persona: BotPersonaId): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.voiceEnabled) return;

    const baseFreq =
      persona === 'cheto'
        ? 235
        : persona === 'turro'
          ? 205
          : persona === 'villero'
            ? 165
            : persona === 'gaucho'
              ? 138
              : 126;

    const t = ctx.currentTime;
    const syllables = [0, 0.08, 0.17];
    syllables.forEach((offset, idx) => {
      const start = t + offset;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      const pitchShift = idx === 1 ? 1.12 : idx === 2 ? 0.94 : 1.0;
      osc.frequency.setValueAtTime(baseFreq * pitchShift, start);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * pitchShift * 0.9, start + 0.065);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(650 + idx * 140, start);
      filter.Q.setValueAtTime(2.4, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.035, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.07);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.075);
    });
  }

  // Speaks the bot line aloud in Spanish with character-specific pitch & cadence
  public speakBotLine(text: string, persona: BotPersonaId): void {
    if (this.muted || !this.voiceEnabled || !text.trim() || typeof window === 'undefined') {
      return;
    }

    const profile = BOT_PROFILES[persona];

    if ('speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const voices = window.speechSynthesis.getVoices();
        const spanishVoice =
          voices.find((v) => v.lang.toLowerCase() === 'es-ar') ||
          voices.find((v) => v.lang.toLowerCase().startsWith('es-419')) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('es-uy')) ||
          voices.find((v) => v.lang.toLowerCase().startsWith('es'));

        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = spanishVoice?.lang ?? 'es-AR';
        if (spanishVoice) {
          utterance.voice = spanishVoice;
        }
        utterance.pitch = profile.voicePitch;
        utterance.rate = profile.voiceRate;
        utterance.volume = 0.95;

        utterance.onerror = () => {
          this.playVoiceMurmur(persona);
        };

        window.speechSynthesis.speak(utterance);
        return;
      } catch {
        // Fallback to Web Audio murmur below
      }
    }

    this.playVoiceMurmur(persona);
  }

  // Crisp paper flick when dealing cards
  public playDeal(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;

    [0, 0.09, 0.18, 0.27, 0.36, 0.45].forEach((offset, idx) => {
      const t = ctx.currentTime + offset;
      const bufferSize = Math.floor(ctx.sampleRate * 0.045);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1600 + idx * 140, t);
      filter.Q.setValueAtTime(1.6, t);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.11, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.045);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(t);
    });
  }

  // Tactile card slap onto green baize / wooden table
  public playCardSlap(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(145, t);
    osc.frequency.exponentialRampToValueAtTime(48, t + 0.08);

    oscGain.gain.setValueAtTime(0.22, t);
    oscGain.gain.exponentialRampToValueAtTime(0.001, t + 0.09);

    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + 0.095);

    const bufferSize = Math.floor(ctx.sampleRate * 0.035);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.22));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.setValueAtTime(1100, t);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.16, t);
    nGain.gain.exponentialRampToValueAtTime(0.001, t + 0.035);

    noise.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(t);
  }

  // Vocal/bar-knock accent for Cantos
  public playCanto(kind: 'envido' | 'truco' | 'quiero' | 'no_quiero'): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const notes =
      kind === 'envido'
        ? [392, 523.25]
        : kind === 'truco'
          ? [329.63, 440, 554.37]
          : kind === 'quiero'
            ? [440, 659.25]
            : [293.66, 220];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = kind === 'no_quiero' ? 'sawtooth' : 'triangle';

      const start = t + i * 0.065;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(kind === 'no_quiero' ? 0.08 : 0.12, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.22);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1800, start);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.24);
    });
  }

  public playVictory(isMatch: boolean): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const t = ctx.currentTime;

    const chord = isMatch ? [261.63, 329.63, 392.0, 523.25, 659.25] : [329.63, 392.0, 493.88];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = t + i * 0.075;
      osc.frequency.setValueAtTime(freq, start);

      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.11, start + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, start + (isMatch ? 0.65 : 0.35));

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + (isMatch ? 0.7 : 0.38));
    });
  }
}

export const soundFX = new SoundEngine();
