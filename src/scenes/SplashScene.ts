import Phaser from 'phaser';
import { s, DESIGN_WIDTH, DESIGN_HEIGHT } from '../main';

export class SplashScene extends Phaser.Scene {
  constructor() {
    super({ key: 'SplashScene' });
  }

  create(): void {
    const w = DESIGN_WIDTH;
    const h = DESIGN_HEIGHT;

    const splash = this.add.image(w / 2, h / 2, 'splash');
    const scaleX = w / splash.width;
    const scaleY = h / splash.height;
    splash.setScale(Math.max(scaleX, scaleY));

    const btnY = h - s(85);
    const btn = this.add.image(w / 2, btnY, 'btn_play');
    const btnScale = s(300) / btn.width;
    btn.setScale(btnScale);
    btn.setInteractive({ useHandCursor: true });

    this.tweens.add({
      targets: btn,
      y: btnY - s(6),
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    btn.on('pointerdown', () => {
      btn.setScale(btnScale * 0.94);
    });

    btn.on('pointerup', () => {
      btn.setScale(btnScale);
      this.cameras.main.fadeOut(280, 0, 0, 0);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('GameScene');
      });
    });

    btn.on('pointerout', () => {
      btn.setScale(btnScale);
    });

    this.cameras.main.fadeIn(380, 0, 0, 0);
  }
}
