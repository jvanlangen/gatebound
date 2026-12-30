/** Minimal HUD: interaction prompt + transient status message. */
export class Hud {
  private promptEl: HTMLElement | null;
  private msgTimer: number | null = null;

  constructor() {
    this.promptEl = document.getElementById('prompt');
  }

  setPrompt(text: string) {
    if (!this.promptEl) return;
    if (text) {
      this.promptEl.style.display = 'block';
      this.promptEl.textContent = text;
    } else {
      this.promptEl.style.display = 'none';
    }
  }

  flashMessage(text: string, ms = 2500) {
    this.setPrompt(text);
    if (this.msgTimer) window.clearTimeout(this.msgTimer);
    this.msgTimer = window.setTimeout(() => this.setPrompt(''), ms);
  }
}