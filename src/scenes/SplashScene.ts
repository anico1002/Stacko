import Phaser from 'phaser';
import { s, DESIGN_WIDTH, DESIGN_HEIGHT } from '../main';

const FONT_FAMILY = '"Lilita One", system-ui, -apple-system, sans-serif';

export class SplashScene extends Phaser.Scene {
  constructor() {
    super({ key: 'SplashScene' });
  }

  create(): void {
    const w = DESIGN_WIDTH;
    const h = DESIGN_HEIGHT;

    this.add.rectangle(w / 2, h / 2, w, h, 0xF5EDE0);

    const title = this.add.text(w / 2, h * 0.35, 'STACKO', {
      fontFamily: FONT_FAMILY,
      fontSize: `${s(72)}px`,
      color: '#3a3a3a',
      align: 'center',
    });
    title.setOrigin(0.5);

    const sub = this.add.text(w / 2, h * 0.35 + s(60), 'Tap. Stack. Don\'t Topple.', {
      fontFamily: FONT_FAMILY,
      fontSize: `${s(20)}px`,
      color: '#8a8a8a',
      align: 'center',
    });
    sub.setOrigin(0.5);

    const btnW = s(200);
    const btnH = s(60);
    const btnY = h - s(120);
    const btnBg = this.add.rectangle(w / 2, btnY, btnW, btnH, 0xe57b1f, 1);
    btnBg.setStrokeStyle(s(3), 0xc4650f);
    const btnRadius = s(16);
    (btnBg as any).setRoundedRectRadius?.(btnRadius);

    const btnText = this.add.text(w / 2, btnY, 'PLAY', {
      fontFamily: FONT_FAMILY,
      fontSize: `${s(32)}px`,
      color: '#ffffff',
      align: 'center',
    });
    btnText.setOrigin(0.5);

    btnBg.setInteractive({ useHandCursor: true });

    const baseScaleX = btnBg.scaleX;
    const baseScaleY = btnBg.scaleY;

    this.tweens.add({
      targets: [btnBg, btnText],
      y: btnY - s(6),
      duration: 1200,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    btnBg.on('pointerdown', () => {
      btnBg.setScale(baseScaleX * 0.94, baseScaleY * 0.94);
      btnText.setScale(0.94);
    });

    btnBg.on('pointerup', () => {
      btnBg.setScale(baseScaleX, baseScaleY);
      btnText.setScale(1);
      this.cameras.main.fadeOut(280, 245, 237, 224);
      this.cameras.main.once('camerafadeoutcomplete', () => {
        this.scene.start('GameScene');
      });
    });

    btnBg.on('pointerout', () => {
      btnBg.setScale(baseScaleX, baseScaleY);
      btnText.setScale(1);
    });

    this.cameras.main.fadeIn(380, 245, 237, 224);
  }
}
