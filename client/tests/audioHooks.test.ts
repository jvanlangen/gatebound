import { describe, it, expect } from 'vitest';
import { AudioHooks, type AudioLike, type AudioLikeNode } from '../src/audio/audioHooks';

/** Minimal fake AudioContext recording what was played. */
function makeFakeAudio(state = 'running'): AudioLike & { nodes: AudioLikeNode[] } {
  const nodes: AudioLikeNode[] = [];
  const mkNode = (): AudioLikeNode => {
    const n: AudioLikeNode = {
      connect: () => {},
      start: () => {},
      stop: () => {},
      disconnect: () => {},
      frequency: { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {}, value: 0 },
      gain: { setValueAtTime: () => {}, exponentialRampToValueAtTime: () => {}, linearRampToValueAtTime: () => {}, value: 0 },
    };
    nodes.push(n);
    return n;
  };
  return {
    nodes,
    currentTime: 0,
    state,
    resume: async () => {},
    createOscillator: mkNode,
    createGain: mkNode,
    destination: {},
  };
}

describe('AudioHooks', () => {
  it('drops sounds while locked (autoplay restriction)', () => {
    const fake = makeFakeAudio('suspended');
    const hooks = new AudioHooks(fake);
    expect(hooks.isUnlocked).toBe(false);
    hooks.play('ui_blip');
    // No oscillator created while locked.
    expect(fake.nodes.length).toBe(0);
    // But the attempt is recorded.
    expect(hooks.played).toContain('ui_blip');
  });

  it('unlocks and plays after resume', async () => {
    const fake = makeFakeAudio('running');
    const hooks = new AudioHooks(fake);
    await hooks.unlock();
    expect(hooks.isUnlocked).toBe(true);
    hooks.play('gateway_activate');
    // oscillator + gain created.
    expect(fake.nodes.length).toBeGreaterThanOrEqual(2);
  });

  it('never throws when resume fails', async () => {
    const fake = makeFakeAudio('suspended');
    fake.resume = async () => {
      throw new Error('blocked');
    };
    const hooks = new AudioHooks(fake);
    await hooks.unlock();
    expect(hooks.isUnlocked).toBe(false);
    expect(() => hooks.play('ui_blip')).not.toThrow();
  });

  it('no-ops safely without a context (node/test env)', () => {
    const hooks = new AudioHooks(null);
    expect(() => hooks.play('travel_whoosh')).not.toThrow();
    expect(hooks.played).toEqual(['travel_whoosh']);
  });

  it('respects zero volume', async () => {
    const fake = makeFakeAudio('running');
    const hooks = new AudioHooks(fake);
    await hooks.unlock();
    hooks.volume = 0;
    hooks.play('ui_blip');
    expect(fake.nodes.length).toBe(0);
  });
});