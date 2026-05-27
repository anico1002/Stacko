import Phaser from 'phaser';
import { IngredientDef } from '../config/foods';
import { s } from '../main';

export class Ingredient {
  readonly body: MatterJS.BodyType;
  readonly visual: Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle;
  readonly def: IngredientDef;

  constructor(scene: Phaser.Scene, x: number, y: number, def: IngredientDef) {
    this.def = def;

    const w = s(def.width);
    const h = s(def.height);

    this.body = scene.matter.add.rectangle(x, y, w, h, {
      friction: def.friction,
      density: def.density,
      restitution: def.restitution,
      chamfer: { radius: s(3) },
      label: def.key,
    }) as MatterJS.BodyType;

    if (def.asset && scene.textures.exists(def.key)) {
      const img = scene.add.image(x, y, def.key);
      const scaleX = w / img.width;
      const scaleY = h / img.height;
      img.setScale(Math.max(scaleX, scaleY));
      this.visual = img;
    } else {
      const darker = Phaser.Display.Color.ValueToColor(def.color).darken(20).color;
      const rect = scene.add.rectangle(x, y, w, h, def.color);
      rect.setStrokeStyle(s(2), darker);
      this.visual = rect;
    }
  }

  syncVisual(): void {
    this.visual.setPosition(this.body.position.x, this.body.position.y);
    this.visual.setRotation(this.body.angle);
  }

  isSettled(): boolean {
    const v = this.body.velocity;
    const speed = Math.sqrt(v.x * v.x + v.y * v.y);
    const angVel = Math.abs(this.body.angularVelocity);
    return speed < 0.3 && angVel < 0.01;
  }

  getTopY(): number {
    return this.body.bounds.min.y;
  }

  destroy(scene: Phaser.Scene): void {
    scene.matter.world.remove(this.body);
    this.visual.destroy();
  }
}
