import Phaser from 'phaser';
import { Ingredient } from './Ingredient';
import { IngredientDef } from '../config/foods';
import { s } from '../main';

const SLIDE_GAP = 30;

export class Tower {
  private pieces: Ingredient[] = [];
  private readonly groundY: number;
  private readonly scene: Phaser.Scene;
  private predictedTopY: number;

  constructor(scene: Phaser.Scene, groundY: number) {
    this.scene = scene;
    this.groundY = groundY;
    this.predictedTopY = groundY;
  }

  placePiece(x: number, y: number, def: IngredientDef): Ingredient {
    const piece = new Ingredient(this.scene, x, y, def);
    this.pieces.push(piece);
    this.predictedTopY -= s(def.height);
    return piece;
  }

  getNextSlideY(): number {
    return this.predictedTopY - s(SLIDE_GAP);
  }

  update(): void {
    for (const piece of this.pieces) {
      piece.syncVisual();
    }
  }

  hasCollapsed(): boolean {
    if (this.pieces.length < 2) return false;

    for (const piece of this.pieces) {
      if (piece.body.position.y > this.groundY + s(5)) return true;
    }
    return false;
  }

  getPieceCount(): number {
    return this.pieces.length;
  }

  clear(): void {
    for (const piece of this.pieces) {
      piece.destroy(this.scene);
    }
    this.pieces = [];
    this.predictedTopY = this.groundY;
  }

  destroy(): void {
    this.clear();
  }
}
