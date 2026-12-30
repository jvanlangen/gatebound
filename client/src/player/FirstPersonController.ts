import { UniversalCamera } from '@babylonjs/core/Cameras/universalCamera';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import type { Scene } from '@babylonjs/core/scene';

/**
 * First-person controller: WASD + mouse look, sprint, jump, crouch,
 * gravity, ground detection, collision.
 * 1 world unit = 1 meter. Player eye height ~1.7 m.
 */
export class FirstPersonController {
  readonly camera: UniversalCamera;
  private velocityY = 0;
  private grounded = false;
  private crouching = false;
  private keys = new Set<string>();

  readonly eyeHeight = 1.7;
  readonly crouchHeight = 1.0;
  readonly walkSpeed = 4.5;
  readonly sprintSpeed = 8.0;
  readonly jumpSpeed = 5.2;
  gravity = 9.81; // m/s^2 downward
  /** Ground height at world (x,z). Defaults to the flat y=0 plane. */
  groundProvider: (x: number, z: number) => number = () => 0;

  constructor(scene: Scene, spawn: Vector3) {
    this.camera = new UniversalCamera('fpCamera', spawn.clone(), scene);
    // Face toward -Z (where the gateway hall end is).
    this.camera.setTarget(new Vector3(spawn.x, spawn.y, spawn.z - 10));
    this.camera.minZ = 0.05;
    this.camera.fov = 1.1; // ~63 degrees vertical
    this.camera.inertia = 0.55;
    this.camera.angularSensibility = 2200;
    this.camera.speed = this.walkSpeed;
    this.camera.applyGravity = false; // we handle gravity manually for consistency
    this.camera.checkCollisions = true;
    this.camera.ellipsoid = new Vector3(0.4, 0.85, 0.4);
    scene.activeCamera = this.camera;
  }

  attachInput() {
    window.addEventListener('keydown', (e) => this.keys.add(e.code));
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());
  }

  /** Move the player to a spawn position (world transition). */
  teleportTo(pos: Vector3) {
    this.camera.position.copyFrom(pos);
    this.camera.cameraDirection.setAll(0);
    this.velocityY = 0;
  }

  update() {
    const dt = 1 / 60; // fixed step for controller stability

    // Sprint / walk speed.
    const sprinting = this.keys.has('ShiftLeft') || this.keys.has('ShiftRight');
    this.camera.speed = sprinting ? this.sprintSpeed : this.walkSpeed;

    // Crouch: lower the camera target height via ellipsoid y.
    const wantCrouch = this.keys.has('ControlLeft') || this.keys.has('KeyC');
    if (wantCrouch !== this.crouching) {
      this.crouching = wantCrouch;
      const h = this.crouching ? this.crouchHeight / 2 : this.eyeHeight / 2 + 0.05;
      this.camera.ellipsoid.y = h;
    }

    // Gravity + ground clamp.
    this.velocityY -= this.gravity * dt;
    let dy = this.velocityY * dt;
    const pos = this.camera.position;

    // Ground height from the active world's terrain (flat y=0 by default).
    const groundY = this.groundProvider(pos.x, pos.z);
    if (pos.y - this.camera.ellipsoid.y + dy <= groundY) {
      dy = groundY - (pos.y - this.camera.ellipsoid.y);
      this.velocityY = 0;
      this.grounded = true;
    } else {
      this.grounded = false;
    }

    // Jump.
    if (this.keys.has('Space') && this.grounded) {
      this.velocityY = this.jumpSpeed;
      this.grounded = false;
      this.keys.delete('Space');
    }

    pos.y += dy;

    // Horizontal movement via camera collision: move the camera by input.
    const forward = this.camera.getDirection(Vector3.Forward());
    forward.y = 0;
    forward.normalize();
    const right = this.camera.getDirection(Vector3.Right());
    right.y = 0;
    right.normalize();

    let move = Vector3.Zero();
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) move.addInPlace(forward);
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) move.subtractInPlace(forward);
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) move.addInPlace(right);
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) move.subtractInPlace(right);

    if (move.lengthSquared() > 0) {
      move.normalize().scaleInPlace(this.camera.speed * dt);
      // Route through the camera's collision-aware movement.
      this.camera.cameraDirection.addInPlace(move);
    }
  }
}