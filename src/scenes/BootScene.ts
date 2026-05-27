import Phaser from 'phaser';
import { getAllAssetKeys } from '../config/foods';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    this.load.image('splash', 'assets/splash.png');
    this.load.image('bg', 'assets/bg.png');
    this.load.image('btn_play', 'assets/play-btn.png');
    this.load.image('btn_retry', 'assets/retry-btn.png');
    this.load.image('hud_bg', 'assets/hud.png');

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
