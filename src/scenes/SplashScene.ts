import Phaser from 'phaser';
import { s, DESIGN_WIDTH, DESIGN_HEIGHT } from '../main';
import { makeShadowedText, FONT_FAMILY } from '../utils/text';

export class SplashScene extends Phaser.Scene {
  constructor() {
    super({ key: 'SplashScene' });
  }

  create(): void {
    const w = DESIGN_WIDTH;
    const h = DESIGN_HEIGHT;

    this.add.rectangle(w / 2, h / 2, w, h, 0xF5EDE0);

    makeShadowedText(this, w / 2, h * 0.32, 'STACKO', 72, '#e57b1f', '#000000', 6);

    this.add.text(w / 2, h * 0.32 + s(58), 'Tap. Stack. Don\'t Topple.', {
      fontFamily: FONT_FAMILY,
      fontSize: `${s(18)}px`,
      color: '#8a8a8a',
      align: 'center',
    }).setOrigin(0.5);

    const btnY = h - s(85);
    const btn = this.add.image(w / 2, btnY, 'btn_play');
    const btnScale = s(240) / btn.width;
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
      this.cameras.main.fadeOut(280, 245, 237, 224);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('GameScene');
      });
    });

    btn.on('pointerout', () => {
      btn.setScale(btnScale);
    });

    this.cameras.main.fadeIn(380, 245, 237, 224);
  }
}
