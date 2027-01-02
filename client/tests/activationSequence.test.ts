import { describe, it, expect } from 'vitest';
import { GatewayStateMachine } from '../src/gateways/GatewayStateMachine';
import { ActivationSequence, DEFAULT_PHASES, type ActivationEvent } from '../src/gateways/activationSequence';

/** Advance a sequence by fixed dt steps until it finishes or a safety limit hits. */
function runToEnd(seq: ActivationSequence, dt = 0.1, maxSteps = 10_000): ActivationEvent[] {
  const events: ActivationEvent[] = [];
  seq.onEvent = (e) => events.push(e);
  seq.start();
  let steps = 0;
  while (seq.isRunning && steps < maxSteps) {
    seq.update(dt);
    steps++;
  }
  return events;
}

describe('ActivationSequence', () => {
  it('drives the state machine through the full activation chain', () => {
    const sm = new GatewayStateMachine();
    sm.transition('idle');
    const seq = new ActivationSequence((to) => sm.transition(to));
    const events = runToEnd(seq);

    expect(sm.state).toBe('active');
    expect(seq.isFinished).toBe(true);
    expect(seq.isRunning).toBe(false);

    // State events: start() emits the current 'idle', then each phase state.
    const states = events.filter((e) => e.kind === 'state').map((e) => (e as { state: string }).state);
    expect(states).toEqual(['idle', ...DEFAULT_PHASES.map((p) => p.state)]);
    // Exactly one success 'done'.
    expect(events.filter((e) => e.kind === 'done' && e.success)).toHaveLength(1);
  });

  it('emits staged symbol/energy/field events', () => {
    const sm = new GatewayStateMachine();
    sm.transition('idle');
    const seq = new ActivationSequence((to) => sm.transition(to), { symbolCount: 7 });
    const events = runToEnd(seq);

    const symbols = events.filter((e) => e.kind === 'symbol');
    expect(symbols.length).toBeGreaterThan(0);
    expect(symbols.every((e) => (e as { total: number }).total === 7)).toBe(true);
    expect(events.some((e) => e.kind === 'energy')).toBe(true);
    expect(events.some((e) => e.kind === 'field')).toBe(true);
  });

  it('abort moves the machine to fault and reports failure', () => {
    const sm = new GatewayStateMachine();
    sm.transition('idle');
    const seq = new ActivationSequence((to) => sm.transition(to));
    const events: ActivationEvent[] = [];
    seq.onEvent = (e) => events.push(e);
    seq.start();
    seq.update(0.1);
    seq.abort();

    expect(sm.state).toBe('fault');
    expect(seq.isRunning).toBe(false);
    expect(events.some((e) => e.kind === 'done' && !e.success)).toBe(true);
  });

  it('fails cleanly when a transition is illegal', () => {
    // Machine starts 'offline': idle→addressEntry is fine, but offline→addressEntry is not.
    const sm = new GatewayStateMachine(); // stays 'offline'
    const seq = new ActivationSequence((to) => sm.transition(to));
    const events = runToEnd(seq);
    expect(sm.state).not.toBe('active');
    expect(events.some((e) => e.kind === 'done' && !e.success)).toBe(true);
  });

  it('start is idempotent while running', () => {
    const sm = new GatewayStateMachine();
    sm.transition('idle');
    const seq = new ActivationSequence((to) => sm.transition(to));
    seq.start();
    seq.start(); // no-op
    seq.update(0.1);
    expect(seq.isRunning).toBe(true);
  });

  it('custom phase scripts are honoured', () => {
    const sm = new GatewayStateMachine();
    sm.transition('idle');
    const seq = new ActivationSequence((to) => sm.transition(to), {
      phases: [
        { state: 'addressEntry', duration: 0.5 },
        { state: 'validating', duration: 0.5 },
        { state: 'aligning', duration: 0.5 },
      ],
    });
    // Run a fixed time and check phase progression.
    seq.start();
    seq.update(0.6);
    expect(seq.currentPhase?.state).toBe('validating');
    seq.update(0.6);
    seq.update(0.6);
    // Script exhausted → finished, machine in the final phase state.
    expect(seq.isFinished).toBe(true);
    expect(sm.state).toBe('aligning');
  });
});