import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    // Placeholder assets will be added here as they become available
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
