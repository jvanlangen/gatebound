import type { Engine } from '../engine/GameEngine';

/** F3 debug overlay: FPS, backend, position. */
export class DebugOverlay {
  private el: HTMLElement | null;
  private visible = false;

  constructor(private engine: Engine) {
    this.el = document.getElementById('stats');
  }

  toggle() {
    this.visible = !this.visible;
    if (this.el) this.el.style.display = this.visible ? 'block' : 'none';
  }

  update() {
    if (!this.visible || !this.el) return;
    const fps = this.engine.fps.toFixed(0);
    this.el.textContent =
      `FPS: ${fps}\nBackend: ${this.engine.backend}\n` +
      `Meshes: ${this.engine.scene.meshes.length}\n` +
      `Active: ${this.engine.scene.getActiveMeshes().length}`;
  }
}