/**
 * Gateway activation sequence (GAME_DESIGN §8.2): a timed, deterministic
 * script that drives the GatewayStateMachine through the activation chain
 * (idle → addressEntry → validating → aligning → charging → connecting →
 * active) and emits staged events for visuals and audio.
 *
 * Pure logic: no Babylon, no timers — the caller advances it with update(dt).
 * Unit-tested under Vitest.
 */

import type { GatewayState } from './GatewayStateMachine';

/** Events emitted while the sequence runs. Consumers map these to visuals/audio. */
export type ActivationEvent =
  | { kind: 'state'; state: GatewayState }
  | { kind: 'symbol'; index: number; total: number }
  | { kind: 'segment'; index: number; total: number }
  | { kind: 'energy'; level: number }
  | { kind: 'field'; progress: number }
  | { kind: 'done'; success: boolean };

export interface ActivationPhase {
  /** State the machine enters at the start of the phase. */
  state: GatewayState;
  /** Phase duration in seconds. */
  duration: number;
}

/** Default phase script for a successful activation (GAME_DESIGN §8.2 steps 1–10). */
export const DEFAULT_PHASES: readonly ActivationPhase[] = Object.freeze([
  { state: 'addressEntry', duration: 1.2 },
  { state: 'validating', duration: 0.8 },
  { state: 'aligning', duration: 1.0 },
  { state: 'charging', duration: 1.6 },
  { state: 'connecting', duration: 0.8 },
  { state: 'active', duration: Infinity },
]);

export type TransitionFn = (to: GatewayState) => boolean;

export class ActivationSequence {
  private phases: readonly ActivationPhase[];
  private phaseIndex = -1;
  private phaseTime = 0;
  private running = false;
  private finished = false;
  /** Number of address symbols to light up during addressEntry (0 = skip). */
  private symbolCount: number;

  constructor(
    private transition: TransitionFn,
    options: { phases?: readonly ActivationPhase[]; symbolCount?: number } = {},
  ) {
    this.phases = options.phases ?? DEFAULT_PHASES;
    this.symbolCount = options.symbolCount ?? 0;
  }

  get isRunning(): boolean {
    return this.running;
  }

  get isFinished(): boolean {
    return this.finished;
  }

  get currentPhase(): ActivationPhase | null {
    return this.phaseIndex >= 0 && this.phaseIndex < this.phases.length ? this.phases[this.phaseIndex] : null;
  }

  /** Begin the sequence from the current machine state. */
  start(): void {
    if (this.running) return;
    this.running = true;
    this.finished = false;
    this.phaseIndex = -1;
    this.phaseTime = 0;
    this.emit({ kind: 'state', state: 'idle' });
    this.advancePhase();
  }

  /** Abort: machine goes to fault if possible; sequence stops. */
  abort(): void {
    if (!this.running) return;
    this.running = false;
    this.finished = true;
    this.transition('fault');
    this.emit({ kind: 'done', success: false });
  }

  /** Advance the sequence by dt seconds. Emits events as phases complete. */
  update(dt: number): void {
    if (!this.running) return;
    this.phaseTime += dt;
    const phase = this.currentPhase;
    if (!phase) return;

    // Staged events within the phase (symbol lighting, segment animation,
    // energy build-up, field expansion) are derived from phase progress.
    const progress = phase.duration === Infinity ? 1 : Math.min(1, this.phaseTime / phase.duration);
    this.emitPhaseEvents(phase, progress);

    if (phase.duration !== Infinity && this.phaseTime >= phase.duration) {
      this.advancePhase();
    }
  }

  private advancePhase(): void {
    this.phaseIndex++;
    this.phaseTime = 0;
    if (this.phaseIndex >= this.phases.length) {
      // Script exhausted: stop; the machine stays in its final state.
      this.running = false;
      this.finished = true;
      this.emit({ kind: 'done', success: true });
      return;
    }
    const phase = this.phases[this.phaseIndex];
    if (!this.transition(phase.state)) {
      // Illegal transition: fail the sequence rather than desync.
      this.running = false;
      this.finished = true;
      this.emit({ kind: 'done', success: false });
      return;
    }
    this.emit({ kind: 'state', state: phase.state });
    if (phase.duration === Infinity) {
      // Terminal phase reached (e.g. 'active'): activation succeeded,
      // the script has nothing left to drive.
      this.running = false;
      this.finished = true;
      this.emit({ kind: 'done', success: true });
    }
  }

  private emitPhaseEvents(phase: ActivationPhase, progress: number): void {
    switch (phase.state) {
      case 'addressEntry': {
        if (this.symbolCount > 0) {
          const lit = Math.min(this.symbolCount, Math.ceil(progress * this.symbolCount));
          this.emit({ kind: 'symbol', index: lit - 1, total: this.symbolCount });
        }
        break;
      }
      case 'aligning': {
        // Mechanical segment animation progress is owned by the structure visuals.
        break;
      }
      case 'charging': {
        this.emit({ kind: 'energy', level: progress });
        break;
      }
      case 'connecting': {
        this.emit({ kind: 'field', progress });
        break;
      }
      default:
        break;
    }
  }

  private emit(event: ActivationEvent): void {
    this.onEvent?.(event);
  }

  /** Event sink; assigned by the consumer (GatewayStructure / audio hooks). */
  onEvent: ((event: ActivationEvent) => void) | null = null;
}