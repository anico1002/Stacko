import Phaser from 'phaser';
import { getAllAssetKeys } from '../config/foods';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    for (const { key, path } of getAllAssetKeys()) {
      this.load.image(key, path);
    }
  }

  create(): void {
    const fontFace = 'bold 24px "Lilita One"';
    if (document.fonts?.load) {
      document.fonts
        .load(fontFace)
        .then(() => this.scene.start('SplashScene'))
        .catch(() => this.scene.start('SplashScene'));
    } else {
      this.scene.start('SplashScene');
    }
  }
}
