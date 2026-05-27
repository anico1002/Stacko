import Phaser from 'phaser';
import { Ingredient } from './Ingredient';
import { IngredientDef } from '../config/foods';
import { s } from '../main';
import { SLIDE_GAP_ABOVE_STACK, SETTLE_FRAMES_REQUIRED } from '../config/constants';

export class Tower {
  private pieces: Ingredient[] = [];
  private settleCounter = 0;
  private readonly groundY: number;
  private readonly scene: Phaser.Scene;

  constructor(scene: Phaser.Scene, groundY: number) {
    this.scene = scene;
    this.groundY = groundY;
  }

  placePiece(x: number, y: number, def: IngredientDef): Ingredient {
    const piece = new Ingredient(this.scene, x, y, def);
    this.pieces.push(piece);
    this.settleCounter = 0;
    return piece;
  }

  getNextSlideY(): number {
    if (this.pieces.length === 0) {
      return this.groundY - s(SLIDE_GAP_ABOVE_STACK);
    }

    let topY = this.groundY;
    for (const piece of this.pieces) {
      const py = piece.getTopY();
      if (py < topY) topY = py;
    }

    return topY - s(SLIDE_GAP_ABOVE_STACK);
  }

  update(): void {
    for (const piece of this.pieces) {
      piece.syncVisual();
    }
  }

  isLastPieceSettled(): boolean {
    if (this.pieces.length === 0) return true;

    const last = this.pieces[this.pieces.length - 1];
    if (last.isSettled()) {
      this.settleCounter++;
    } else {
      this.settleCounter = 0;
    }

    return this.settleCounter >= SETTLE_FRAMES_REQUIRED;
  }

  hasCollapsed(): boolean {
    if (this.pieces.length < 2) return false;

    for (const piece of this.pieces) {
      const body = piece.body;
      if (body.position.y > this.groundY + s(10)) return true;
      if (Math.abs(body.angle) > 1.2) return true;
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
    this.settleCounter = 0;
  }

  destroy(): void {
    this.clear();
  }
}
