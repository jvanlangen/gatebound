/**
 * Gateway state machine — pure logic, no Babylon dependency, unit-tested.
 * States per GAME_DESIGN §8.2.
 */
export type GatewayState =
  | 'offline'
  | 'idle'
  | 'addressEntry'
  | 'validating'
  | 'aligning'
  | 'charging'
  | 'connecting'
  | 'active'
  | 'closing'
  | 'cooldown'
  | 'fault';

/** Legal transitions. Anything not listed is rejected. */
const TRANSITIONS: Record<GatewayState, GatewayState[]> = {
  offline: ['idle'],
  idle: ['addressEntry', 'fault'],
  // An invalid address during entry must be able to fault (GAME_DESIGN §8.2).
  addressEntry: ['validating', 'idle', 'fault'],
  validating: ['aligning', 'fault', 'idle'],
  aligning: ['charging', 'fault'],
  charging: ['connecting', 'fault'],
  connecting: ['active', 'fault'],
  active: ['closing'],
  closing: ['cooldown'],
  cooldown: ['idle', 'fault'],
  fault: ['idle', 'offline'],
};

export class GatewayStateMachine {
  private _state: GatewayState = 'offline';
  private _history: Array<{ from: GatewayState; to: GatewayState; tick: number }> = [];
  private _tick = 0;

  get state(): GatewayState {
    return this._state;
  }

  get history(): ReadonlyArray<{ from: GatewayState; to: GatewayState; tick: number }> {
    return this._history;
  }

  canTransition(to: GatewayState): boolean {
    return TRANSITIONS[this._state].includes(to);
  }

  transition(to: GatewayState): boolean {
    this._tick++;
    if (!this.canTransition(to)) return false;
    this._history.push({ from: this._state, to, tick: this._tick });
    this._state = to;
    return true;
  }

  reset(): void {
    this._state = 'offline';
    this._history = [];
    this._tick = 0;
  }
}