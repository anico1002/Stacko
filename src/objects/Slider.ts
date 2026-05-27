import Phaser from 'phaser';
import { IngredientDef } from '../config/foods';
import { s, DESIGN_WIDTH } from '../main';

export class Slider {
  readonly visual: Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle;
  readonly def: IngredientDef;
  private speed: number;
  private direction: number;
  private active = true;
  private readonly minX: number;
  private readonly maxX: number;

  constructor(scene: Phaser.Scene, y: number, def: IngredientDef, speed: number, startFromLeft: boolean) {
    this.def = def;
    this.speed = speed;
    this.direction = startFromLeft ? 1 : -1;

    const w = s(def.width);
    const h = s(def.height);
    const margin = s(20);
    this.minX = margin + w / 2;
    this.maxX = DESIGN_WIDTH - margin - w / 2;

    const startX = startFromLeft ? this.minX : this.maxX;

    if (def.asset && scene.textures.exists(def.key)) {
      const img = scene.add.image(startX, y, def.key);
      const scaleX = w / img.width;
      const scaleY = h / img.height;
      img.setScale(Math.max(scaleX, scaleY));
      img.setDepth(50);
      this.visual = img;
    } else {
      const darker = Phaser.Display.Color.ValueToColor(def.color).darken(20).color;
      const rect = scene.add.rectangle(startX, y, w, h, def.color);
      rect.setStrokeStyle(s(2), darker);
      rect.setDepth(50);
      this.visual = rect;
    }
  }

  update(delta: number): void {
    if (!this.active) return;

    const dx = this.speed * this.direction * (delta / 1000);
    const newX = this.visual.x + dx;

    if (newX >= this.maxX) {
      this.visual.x = this.maxX;
      this.direction = -1;
    } else if (newX <= this.minX) {
      this.visual.x = this.minX;
      this.direction = 1;
    } else {
      this.visual.x = newX;
    }
  }

  drop(): { x: number; y: number } {
    this.active = false;
    const pos = { x: this.visual.x, y: this.visual.y };
    this.visual.destroy();
    return pos;
  }

  isActive(): boolean {
    return this.active;
  }

  getX(): number {
    return this.visual.x;
  }
}
