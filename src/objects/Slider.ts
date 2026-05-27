import Phaser from 'phaser';
import { IngredientDef } from '../config/foods';
import { s, DESIGN_WIDTH } from '../main';

export class Slider {
  readonly gfx: Phaser.GameObjects.Rectangle;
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

    const darker = Phaser.Display.Color.ValueToColor(def.color).darken(20).color;
    this.gfx = scene.add.rectangle(startX, y, w, h, def.color);
    this.gfx.setStrokeStyle(s(2), darker);
    this.gfx.setDepth(50);
  }

  update(delta: number): void {
    if (!this.active) return;

    const dx = this.speed * this.direction * (delta / 1000);
    const newX = this.gfx.x + dx;

    if (newX >= this.maxX) {
      this.gfx.x = this.maxX;
      this.direction = -1;
    } else if (newX <= this.minX) {
      this.gfx.x = this.minX;
      this.direction = 1;
    } else {
      this.gfx.x = newX;
    }
  }

  drop(): { x: number; y: number } {
    this.active = false;
    const pos = { x: this.gfx.x, y: this.gfx.y };
    this.gfx.destroy();
    return pos;
  }

  isActive(): boolean {
    return this.active;
  }

  getX(): number {
    return this.gfx.x;
  }
}
