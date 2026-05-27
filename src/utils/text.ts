import Phaser from 'phaser';
import { s } from '../main';

const FONT_FAMILY = '"Lilita One", system-ui, -apple-system, sans-serif';

export function makeShadowedText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  size: number,
  color: string,
  strokeColor = '#000000',
  strokeWidth = 4,
): Phaser.GameObjects.Text {
  const shadow = scene.add.text(x, y + s(1), text, {
    fontFamily: FONT_FAMILY,
    fontSize: `${s(size)}px`,
    color: '#000000',
    align: 'center',
  });
  shadow.setOrigin(0.5);
  shadow.setAlpha(0.35);

  const main = scene.add.text(x, y, text, {
    fontFamily: FONT_FAMILY,
    fontSize: `${s(size)}px`,
    color,
    align: 'center',
    stroke: strokeColor,
    strokeThickness: s(strokeWidth),
  });
  main.setOrigin(0.5);

  (main as any)._shadow = shadow;

  return main;
}

export function updateShadowedText(main: Phaser.GameObjects.Text, text: string): void {
  main.setText(text);
  const shadow = (main as any)._shadow as Phaser.GameObjects.Text | undefined;
  if (shadow) shadow.setText(text);
}

export function setShadowedDepth(main: Phaser.GameObjects.Text, depth: number): void {
  const shadow = (main as any)._shadow as Phaser.GameObjects.Text | undefined;
  if (shadow) shadow.setDepth(depth);
  main.setDepth(depth + 1);
}

export function setShadowedColor(main: Phaser.GameObjects.Text, color: string): void {
  main.setColor(color);
}

export function setShadowedPosition(main: Phaser.GameObjects.Text, x: number, y: number): void {
  main.setPosition(x, y);
  const shadow = (main as any)._shadow as Phaser.GameObjects.Text | undefined;
  if (shadow) shadow.setPosition(x, y + s(1));
}

export { FONT_FAMILY };
