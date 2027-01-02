/**
 * Audio hooks (GAME_DESIGN §17): procedural Web Audio sound effects used as
 * temporary assets until licensed samples exist. Pure browser-API logic,
 * unit-testable by injecting a fake AudioContext.
 *
 * Browser autoplay restrictions: the AudioContext starts suspended; call
 * resume() from a user gesture (pointer lock / key press). All play() calls
 * before that are silently dropped — never throw.
 */

export type SoundId =
  | 'gateway_hum'
  | 'gateway_charge'
  | 'gateway_activate'
  | 'gateway_fault'
  | 'travel_whoosh'
  | 'ui_blip'
  | 'step_desert'
  | 'step_metal';

/** Minimal surface of the Web Audio API this module uses (test-friendly). */
export interface AudioLike {
  currentTime: number;
  state: string;
  resume(): Promise<void>;
  createOscillator(): AudioLikeNode;
  createGain(): AudioLikeNode;
  destination: unknown;
}

export interface AudioLikeNode {
  connect(dest: unknown): void;
  start(when?: number): void;
  stop(when?: number): void;
  frequency?: { setValueAtTime(v: number, t: number): void; exponentialRampToValueAtTime(v: number, t: number): void; value: number };
  type?: string;
  gain?: AudioParamLike;
  disconnect(): void;
}

export interface AudioParamLike {
  setValueAtTime(v: number, t: number): void;
  exponentialRampToValueAtTime(v: number, t: number): void;
  linearRampToValueAtTime(v: number, t: number): void;
  value: number;
}

/** Simple envelope recipe per sound: oscillator type, start/end freq, duration, gain. */
interface Recipe {
  type: OscillatorType;
  freqStart: number;
  freqEnd: number;
  duration: number;
  gain: number;
}

const RECIPES: Record<SoundId, Recipe> = {
  gateway_hum: { type: 'sine', freqStart: 55, freqEnd: 55, duration: 2.0, gain: 0.15 },
  gateway_charge: { type: 'sawtooth', freqStart: 110, freqEnd: 880, duration: 1.6, gain: 0.2 },
  gateway_activate: { type: 'square', freqStart: 220, freqEnd: 440, duration: 0.9, gain: 0.25 },
  gateway_fault: { type: 'square', freqStart: 330, freqEnd: 82, duration: 0.6, gain: 0.3 },
  travel_whoosh: { type: 'sine', freqStart: 880, freqEnd: 55, duration: 1.2, gain: 0.25 },
  ui_blip: { type: 'square', freqStart: 660, freqEnd: 660, duration: 0.08, gain: 0.12 },
  step_desert: { type: 'triangle', freqStart: 180, freqEnd: 90, duration: 0.12, gain: 0.1 },
  step_metal: { type: 'triangle', freqStart: 420, freqEnd: 210, duration: 0.1, gain: 0.12 },
};

/** Create an AudioContext-like object from the real browser API, or null. */
export function createBrowserAudio(): AudioLike | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    (window as unknown as { AudioContext?: typeof AudioContext }).AudioContext ??
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    const ctx = new Ctor();
    return ctx as unknown as AudioLike;
  } catch {
    return null;
  }
}

export class AudioHooks {
  private ctx: AudioLike | null;
  private unlocked = false;
  /** Master volume 0..1 (design §17: separate controls come later). */
  volume = 0.8;
  /** Sounds played so far, for tests/debug. */
  played: SoundId[] = [];

  constructor(ctx: AudioLike | null = null) {
    this.ctx = ctx;
  }

  /** Call from a user gesture (pointer lock, first key press). */
  async unlock(): Promise<void> {
    if (!this.ctx || this.unlocked) return;
    try {
      await this.ctx.resume();
      this.unlocked = this.ctx.state === 'running';
    } catch {
      this.unlocked = false;
    }
  }

  get isUnlocked(): boolean {
    return this.unlocked;
  }

  /** Play a sound. Never throws; no-ops when locked or no context. */
  play(id: SoundId): void {
    this.played.push(id);
    if (!this.ctx || !this.unlocked || this.volume <= 0) return;
    const recipe = RECIPES[id];
    if (!recipe) return;
    try {
      const t = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = recipe.type;
      osc.frequency?.setValueAtTime(recipe.freqStart, t);
      if (recipe.freqEnd !== recipe.freqStart) {
        osc.frequency?.exponentialRampToValueAtTime(Math.max(1, recipe.freqEnd), t + recipe.duration);
      }
      const g = gain.gain;
      if (g) {
        g.setValueAtTime(0.0001, t);
        g.exponentialRampToValueAtTime(Math.max(0.0002, recipe.gain * this.volume), t + 0.02);
        g.exponentialRampToValueAtTime(0.0001, t + recipe.duration);
      }
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(t);
      osc.stop(t + recipe.duration + 0.05);
    } catch {
      // Audio is best-effort; never break gameplay.
    }
  }
}