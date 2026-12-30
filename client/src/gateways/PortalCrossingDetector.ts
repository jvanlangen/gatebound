import { Vector3 } from '@babylonjs/core/Maths/math.vector';

/**
 * Detects when the player crosses a gateway portal plane.
 * The portal is a vertical disc of `radius` centered at `center`,
 * with its normal along the Z axis (gateways face ±Z in our layouts).
 * Crossing = signed distance changes sign while inside the disc radius.
 */
export class PortalCrossingDetector {
  private lastSide: number | null = null;

  constructor(
    private center: Vector3,
    private radius: number,
    private onCross: (direction: 'forward' | 'backward') => void,
  ) {}

  /** Called每 frame with the player position. Returns true if a crossing happened. */
  update(playerPos: Vector3): boolean {
    const dx = playerPos.x - this.center.x;
    const dy = playerPos.y - this.center.y;
    const insideDisc = dx * dx + dy * dy <= this.radius * this.radius;
    const dz = playerPos.z - this.center.z;

    if (!insideDisc) {
      this.lastSide = null; // re-arm when outside the portal
      return false;
    }

    const side = Math.sign(dz);
    if (this.lastSide === null) {
      this.lastSide = side;
      return false;
    }
    if (side !== 0 && side !== this.lastSide) {
      const direction = side > 0 ? 'backward' : 'forward';
      this.lastSide = side;
      this.onCross(direction);
      return true;
    }
    return false;
  }

  reset() {
    this.lastSide = null;
  }
}