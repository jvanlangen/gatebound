import { describe, it, expect } from 'vitest';
import { GatewayStateMachine } from '../src/gateways/GatewayStateMachine';

describe('GatewayStateMachine', () => {
  it('starts offline', () => {
    const sm = new GatewayStateMachine();
    expect(sm.state).toBe('offline');
  });

  it('follows the activation chain', () => {
    const sm = new GatewayStateMachine();
    const chain = ['idle', 'addressEntry', 'validating', 'aligning', 'charging', 'connecting', 'active'] as const;
    for (const s of chain) {
      expect(sm.transition(s)).toBe(true);
    }
    expect(sm.state).toBe('active');
  });

  it('rejects illegal transitions', () => {
    const sm = new GatewayStateMachine();
    expect(sm.transition('active')).toBe(false);
    expect(sm.state).toBe('offline');
  });

  it('supports fault recovery', () => {
    const sm = new GatewayStateMachine();
    sm.transition('idle');
    sm.transition('fault');
    expect(sm.state).toBe('fault');
    expect(sm.transition('idle')).toBe(true);
  });

  it('supports closing and cooldown cycle', () => {
    const sm = new GatewayStateMachine();
    (['idle', 'addressEntry', 'validating', 'aligning', 'charging', 'connecting', 'active', 'closing', 'cooldown'] as const).forEach((s) => {
      expect(sm.transition(s)).toBe(true);
    });
    expect(sm.state).toBe('cooldown');
    expect(sm.transition('idle')).toBe(true);
  });

  it('records history', () => {
    const sm = new GatewayStateMachine();
    sm.transition('idle');
    expect(sm.history).toHaveLength(1);
    expect(sm.history[0]).toEqual({ from: 'offline', to: 'idle', tick: 1 });
  });
});