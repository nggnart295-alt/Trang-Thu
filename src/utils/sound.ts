class GameSoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;
  public volume = 0.55;

  private ensureContext(): AudioContext | null {
    if (!this.enabled || typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = "sine",
    delay = 0,
    gainScale = 0.22
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    const peak = Math.max(0.01, Math.min(0.4, gainScale * this.volume));
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playClick() {
    this.playTone(520, 0.06, "triangle", 0, 0.14);
  }

  playSuccess() {
    this.playTone(523.25, 0.12, "triangle", 0, 0.24);
    this.playTone(659.25, 0.14, "triangle", 0.09, 0.24);
    this.playTone(783.99, 0.22, "triangle", 0.18, 0.28);
  }

  playError() {
    this.playTone(260, 0.14, "sawtooth", 0, 0.12);
    this.playTone(215, 0.18, "sawtooth", 0.1, 0.12);
  }

  playUnlock() {
    this.playTone(440, 0.1, "sine", 0, 0.2);
    this.playTone(554.37, 0.1, "sine", 0.08, 0.2);
    this.playTone(659.25, 0.12, "sine", 0.16, 0.22);
    this.playTone(880, 0.25, "sine", 0.24, 0.25);
  }

  playVictory() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, 0.26, "triangle", idx * 0.11, 0.26);
    });
  }

  playMessagePop() {
    this.playTone(620, 0.07, "sine", 0, 0.12);
  }
}

export const soundFX = new GameSoundEngine();
