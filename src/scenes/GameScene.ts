import Phaser from 'phaser';
import { s, DESIGN_WIDTH, DESIGN_HEIGHT } from '../main';
import { Tower } from '../objects/Tower';
import { Slider } from '../objects/Slider';
import { getFoodType, FoodType, FOOD_TYPES, IngredientDef, generateBurgerRecipe } from '../config/foods';
import { SPEED_RAMP_PER_ITEM } from '../config/constants';
import { saveBestScore, getBestScore, unlock } from '../utils/storage';

const FONT_FAMILY = '"Lilita One", system-ui, -apple-system, sans-serif';

type GameState = 'sliding' | 'settling' | 'gameover';

export class GameScene extends Phaser.Scene {
  private tower!: Tower;
  private slider: Slider | null = null;
  private state: GameState = 'sliding';
  private foodType!: FoodType;
  private ingredientIndex = 0;
  private itemsCompleted = 0;
  private currentSpeed = 0;
  private slideFromLeft = true;
  private groundY!: number;
  private currentRecipe: IngredientDef[] = [];

  private timerSeconds = 0;
  private timerEvent: Phaser.Time.TimerEvent | null = null;
  private timerText!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: 'GameScene' });
  }

  create(): void {
    const w = DESIGN_WIDTH;
    const h = DESIGN_HEIGHT;

    const startFood = (this.scene.settings.data as any)?.foodId || 'burger';
    this.foodType = getFoodType(startFood);
    this.currentRecipe = this.generateRecipe();
    this.ingredientIndex = 0;
    this.itemsCompleted = 0;
    this.currentSpeed = s(this.foodType.baseSpeed);
    this.slideFromLeft = true;
    this.state = 'sliding';
    this.groundY = h - s(60);

    const lineGfx = this.add.graphics();
    lineGfx.lineStyle(s(1), 0xd0c8b8, 0.4);
    lineGfx.lineBetween(w / 2, 0, w / 2, h);

    this.matter.world.setBounds(0, 0, w, h, s(20), true, true, false, true);

    this.matter.add.rectangle(w / 2, this.groundY + s(20), w, s(40), {
      isStatic: true,
      friction: 1,
      label: 'ground',
    });

    const groundLine = this.add.graphics();
    groundLine.lineStyle(s(2), 0xc4b89a, 0.6);
    groundLine.lineBetween(0, this.groundY, w, this.groundY);

    this.tower = new Tower(this, this.groundY);

    this.timerText = this.add.text(w / 2, s(30), '', {
      fontFamily: FONT_FAMILY,
      fontSize: `${s(28)}px`,
      color: '#3a3a3a',
      align: 'center',
    });
    this.timerText.setOrigin(0.5);
    this.timerText.setDepth(101);

    this.progressText = this.add.text(w - s(20), s(30), '', {
      fontFamily: FONT_FAMILY,
      fontSize: `${s(16)}px`,
      color: '#8a8a8a',
      align: 'right',
    });
    this.progressText.setOrigin(1, 0.5);
    this.progressText.setDepth(101);

    this.scoreText = this.add.text(s(20), s(30), '', {
      fontFamily: FONT_FAMILY,
      fontSize: `${s(16)}px`,
      color: '#e57b1f',
      align: 'left',
    });
    this.scoreText.setOrigin(0, 0.5);
    this.scoreText.setDepth(101);

    this.input.on('pointerdown', () => this.onTap());

    this.startTimer();
    this.spawnSlider();
    this.updateHUD();

    this.cameras.main.fadeIn(300, 245, 237, 224);
  }

  update(_time: number, delta: number): void {
    if (this.state === 'gameover') return;

    this.tower.update();

    if (this.state === 'sliding' && this.slider) {
      this.slider.update(delta);
    }

    if (this.state === 'settling') {
      if (this.tower.hasCollapsed()) {
        this.gameOver();
        return;
      }

      if (this.tower.isLastPieceSettled()) {
        this.onPieceSettled();
      }
    }
  }

  private onTap(): void {
    if (this.state !== 'sliding' || !this.slider) return;

    const pos = this.slider.drop();
    const def = this.currentRecipe[this.ingredientIndex];
    this.tower.placePiece(pos.x, pos.y, def);
    this.slider = null;
    this.state = 'settling';
  }

  private onPieceSettled(): void {
    this.ingredientIndex++;

    if (this.ingredientIndex >= this.currentRecipe.length) {
      this.onItemComplete();
      return;
    }

    this.slideFromLeft = !this.slideFromLeft;
    this.state = 'sliding';
    this.spawnSlider();
    this.updateHUD();
  }

  private onItemComplete(): void {
    this.itemsCompleted++;
    this.currentSpeed *= SPEED_RAMP_PER_ITEM;

    const w = DESIGN_WIDTH;
    const h = DESIGN_HEIGHT;

    const nextFood = this.checkUnlock();

    const completeText = this.add.text(w / 2, h / 2, `+1 ${this.foodType.label}!`, {
      fontFamily: FONT_FAMILY,
      fontSize: `${s(36)}px`,
      color: '#e57b1f',
      align: 'center',
    });
    completeText.setOrigin(0.5);
    completeText.setDepth(200);

    this.tweens.add({
      targets: completeText,
      y: h / 2 - s(40),
      alpha: 0,
      duration: 800,
      ease: 'Power2',
      onComplete: () => completeText.destroy(),
    });

    this.tower.clear();
    this.currentRecipe = this.generateRecipe();
    this.ingredientIndex = 0;
    this.slideFromLeft = true;

    if (nextFood) {
      this.showUnlockTransition(nextFood);
    } else {
      this.resetTimer();
      this.spawnSlider();
      this.updateHUD();
      this.state = 'sliding';
    }
  }

  private checkUnlock(): FoodType | null {
    for (const food of FOOD_TYPES) {
      if (food.unlockAfter &&
          food.unlockAfter.type === this.foodType.id &&
          this.itemsCompleted >= food.unlockAfter.count) {
        unlock(food.id);
        return food;
      }
    }
    return null;
  }

  private showUnlockTransition(nextFood: FoodType): void {
    const w = DESIGN_WIDTH;
    const h = DESIGN_HEIGHT;

    saveBestScore(this.foodType.id, this.itemsCompleted);

    const unlockText = this.add.text(w / 2, h / 2, `NEW: ${nextFood.label}!`, {
      fontFamily: FONT_FAMILY,
      fontSize: `${s(40)}px`,
      color: '#4caf50',
      align: 'center',
    });
    unlockText.setOrigin(0.5);
    unlockText.setDepth(200);
    unlockText.setAlpha(0);
    unlockText.setScale(0.5);

    this.tweens.add({
      targets: unlockText,
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 400,
      ease: 'Back.easeOut',
    });

    this.time.delayedCall(1500, () => {
      this.tweens.add({
        targets: unlockText,
        alpha: 0,
        y: h / 2 - s(30),
        duration: 400,
        onComplete: () => {
          unlockText.destroy();
          this.foodType = nextFood;
          this.itemsCompleted = 0;
          this.currentSpeed = s(nextFood.baseSpeed);
          this.resetTimer();
          this.spawnSlider();
          this.updateHUD();
          this.state = 'sliding';
        },
      });
    });
  }

  private spawnSlider(): void {
    const def = this.currentRecipe[this.ingredientIndex];
    const y = this.tower.getNextSlideY();
    this.slider = new Slider(this, y, def, this.currentSpeed, this.slideFromLeft);
  }

  private startTimer(): void {
    this.timerSeconds = this.foodType.timer;
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      callback: () => {
        this.timerSeconds--;
        this.updateHUD();
        if (this.timerSeconds <= 0) {
          this.gameOver();
        }
      },
      loop: true,
    });
  }

  private resetTimer(): void {
    this.timerEvent?.destroy();
    this.startTimer();
  }

  private updateHUD(): void {
    this.timerText.setText(`${this.timerSeconds}s`);
    if (this.timerSeconds <= 10) {
      this.timerText.setColor('#f44336');
    } else {
      this.timerText.setColor('#3a3a3a');
    }

    const total = this.currentRecipe.length;
    this.progressText.setText(`${this.ingredientIndex}/${total}`);
    this.scoreText.setText(this.itemsCompleted > 0 ? `×${this.itemsCompleted}` : '');
  }

  private gameOver(): void {
    this.state = 'gameover';
    this.timerEvent?.destroy();
    saveBestScore(this.foodType.id, this.itemsCompleted);

    if (this.slider) {
      this.slider.drop();
      this.slider = null;
    }

    this.matter.world.engine.timing.timeScale = 0.3;

    const w = DESIGN_WIDTH;
    const h = DESIGN_HEIGHT;

    this.time.delayedCall(1500, () => {
      this.matter.world.engine.timing.timeScale = 1;

      const overlay = this.add.rectangle(w / 2, h / 2, w, h, 0x000000, 0.6);
      overlay.setDepth(150);

      const title = this.add.text(w / 2, h * 0.3, 'GAME OVER', {
        fontFamily: FONT_FAMILY,
        fontSize: `${s(42)}px`,
        color: '#ffffff',
        align: 'center',
      });
      title.setOrigin(0.5);
      title.setDepth(151);

      const score = this.add.text(w / 2, h * 0.4, `${this.foodType.label}: ×${this.itemsCompleted}`, {
        fontFamily: FONT_FAMILY,
        fontSize: `${s(24)}px`,
        color: '#e57b1f',
        align: 'center',
      });
      score.setOrigin(0.5);
      score.setDepth(151);

      const best = getBestScore(this.foodType.id);
      const bestText = this.add.text(w / 2, h * 0.47, `BEST: ×${best}`, {
        fontFamily: FONT_FAMILY,
        fontSize: `${s(18)}px`,
        color: '#cccccc',
        align: 'center',
      });
      bestText.setOrigin(0.5);
      bestText.setDepth(151);

      const btnW = s(180);
      const btnH = s(50);
      const btnY = h * 0.58;
      const retryBg = this.add.rectangle(w / 2, btnY, btnW, btnH, 0xe57b1f);
      retryBg.setStrokeStyle(s(3), 0xc4650f);
      retryBg.setDepth(151);
      retryBg.setInteractive({ useHandCursor: true });

      const retryLabel = this.add.text(w / 2, btnY, 'RETRY', {
        fontFamily: FONT_FAMILY,
        fontSize: `${s(26)}px`,
        color: '#ffffff',
        align: 'center',
      });
      retryLabel.setOrigin(0.5);
      retryLabel.setDepth(152);

      retryBg.on('pointerdown', () => {
        retryBg.setScale(0.94);
        retryLabel.setScale(0.94);
      });

      retryBg.on('pointerup', () => {
        this.cameras.main.fadeOut(280, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => {
          this.scene.restart();
        });
      });

      retryBg.on('pointerout', () => {
        retryBg.setScale(1);
        retryLabel.setScale(1);
      });
    });
  }

  private generateRecipe(): IngredientDef[] {
    if (this.foodType.id === 'burger') {
      return generateBurgerRecipe(20);
    }
    return this.foodType.ingredients;
  }
}
