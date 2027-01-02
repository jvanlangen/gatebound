import { describe, it, expect } from 'vitest';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { PortalCrossingDetector } from '../src/gateways/PortalCrossingDetector';

describe('PortalCrossingDetector', () => {
  const center = new Vector3(0, 0, -10);
  const radius = 3.8;

  it('fires when the player crosses the portal plane inside the disc', () => {
    const det = new PortalCrossingDetector(center, radius, () => {});
    let fired = 0;
    const onCross = () => { fired++; };
    const d = new PortalCrossingDetector(center, radius, onCross);
    // Approach from +Z side (z=-9 → dz=+1), then cross to -Z (z=-11 → dz=-1).
    d.update(new Vector3(0, 1.4, -9));
    expect(fired).toBe(0);
    d.update(new Vector3(0, 1.4, -11));
    expect(fired).toBe(1);
  });

  it('does not fire when outside the disc radius', () => {
    const d = new PortalCrossingDetector(center, radius, () => { throw new Error('should not fire'); });
    // Far in X (outside disc), crossing the plane should not fire.
    d.update(new Vector3(10, 1.4, -9));
    d.update(new Vector3(10, 1.4, -11));
    // Also far in Y.
    d.update(new Vector3(0, 20, -9));
    d.update(new Vector3(0, 20, -11));
  });

  it('re-arms after leaving the disc (laterally)', () => {
    const d = new PortalCrossingDetector(center, radius, () => {});
    let fired = 0;
    const onCross = () => { fired++; };
    const dd = new PortalCrossingDetector(center, radius, onCross);
    dd.update(new Vector3(0, 1.4, -9));    // arm +1 (inside disc)
    dd.update(new Vector3(10, 1.4, -9));  // leave disc laterally → re-arm
    dd.update(new Vector3(0, 1.4, -9));   // re-enter, arm +1 again
    dd.update(new Vector3(0, 1.4, -11));  // cross plane → fire once
    expect(fired).toBe(1);
  });
});