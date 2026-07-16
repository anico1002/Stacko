import Phaser from 'phaser';
import { IngredientDef } from '../config/foods';
import { s, DESIGN_WIDTH } from '../main';

export interface BlinkConfig {
  minAlpha: number;
  duration: number;
}

export class Slider {
  readonly visual: Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle;
  readonly def: IngredientDef;
  private speed: number;
  private direction: number;
  private active = true;
  private pieceW: number;
  private blinkTween: Phaser.Tweens.Tween | null = null;

  constructor(scene: Phaser.Scene, y: number, def: IngredientDef, speed: number, startFromLeft: boolean, blink: BlinkConfig | null = null) {
    this.def = def;
    this.speed = speed;
    this.direction = startFromLeft ? 1 : -1;

    const w = s(def.width);
    const h = s(def.height);
    this.pieceW = w;

    const startX = startFromLeft ? -w / 2 : DESIGN_WIDTH + w / 2;

    if (def.asset && scene.textures.exists(def.key)) {
      const img = scene.add.image(startX, y, def.key);
      const scaleX = w / img.width;
      const scaleY = h / img.height;
      img.setScale(Math.max(scaleX, scaleY));
      img.setDepth(50);
      this.visual = img;
    } else {
      const rect = scene.add.rectangle(startX, y, w, h, def.color);
      rect.setDepth(50);
      this.visual = rect;
    }

    if (blink) {
      this.blinkTween = scene.tweens.add({
        targets: this.visual,
        alpha: blink.minAlpha,
        duration: blink.duration,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }
  }

  update(delta: number): void {
    if (!this.active) return;

    // Sinusoidal speed profile: slow at edges (×1.0), fast through center (×1 + SPEED_AMPLITUDE).
    // Less time available at the perfect zone → harder to clip the center.
    const SPEED_AMPLITUDE = 0.4;
    const normalized = Math.max(0, Math.min(1, this.visual.x / DESIGN_WIDTH));
    const multiplier = 1 + SPEED_AMPLITUDE * Math.sin(Math.PI * normalized);

    this.visual.x += this.speed * this.direction * multiplier * (delta / 1000);

    if (this.direction === 1 && this.visual.x > DESIGN_WIDTH + this.pieceW / 2) {
      this.visual.x = -this.pieceW / 2;
    } else if (this.direction === -1 && this.visual.x < -this.pieceW / 2) {
      this.visual.x = DESIGN_WIDTH + this.pieceW / 2;
    }
  }

  drop(): { x: number; y: number } {
    this.active = false;
    const pos = { x: this.visual.x, y: this.visual.y };
    if (this.blinkTween) { this.blinkTween.stop(); this.blinkTween = null; }
    this.visual.destroy();
    return pos;
  }

  isActive(): boolean {
    return this.active;
  }

  getX(): number {
    return this.visual.x;
  }

  getDirection(): number {
    return this.direction;
  }
}
