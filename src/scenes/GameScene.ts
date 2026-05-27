import Phaser from 'phaser';
import { s, DESIGN_WIDTH, DESIGN_HEIGHT } from '../main';
import { Tower } from '../objects/Tower';
import { Slider } from '../objects/Slider';
import { getFoodType, FoodType, FOOD_TYPES, IngredientDef, generateBurgerRecipe } from '../config/foods';
import { SPEED_RAMP_PER_ITEM } from '../config/constants';
import { saveBestScore, getBestScore, unlock } from '../utils/storage';
import { makeShadowedText, updateShadowedText, setShadowedDepth, setShadowedColor, setShadowedPosition, FONT_FAMILY } from '../utils/text';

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

    // HUD bar
    const hud = this.add.image(w / 2, s(50), 'hud_bg');
    const hudScale = (w - s(20)) / hud.width;
    hud.setScale(hudScale);
    hud.setDepth(100);

    // Timer — shadowed text
    this.timerText = makeShadowedText(this, w / 2, s(50), '', 28, '#3a3a3a', '#000000', 3);
    setShadowedDepth(this.timerText, 101);

    // Progress
    this.progressText = makeShadowedText(this, w * 0.85, s(50), '', 16, '#8a8a8a', '#000000', 2);
    setShadowedDepth(this.progressText, 101);

    // Score
    this.scoreText = makeShadowedText(this, w * 0.15, s(50), '', 16, '#e57b1f', '#000000', 2);
    setShadowedDepth(this.scoreText, 101);

    this.input.on('pointerdown', () => this.onTap());

    this.startTimer();
    this.spawnSlider();
    this.updateHUD();

    this.cameras.main.fadeIn(300, 245, 237, 224);
  }

  update(_time: number, delta: number): void {
    if (this.state === 'gameover') return;

    this.tower.update();

    if (this.tower.hasCollapsed()) {
      this.gameOver();
      return;
    }

    if (this.state === 'sliding' && this.slider) {
      this.slider.update(delta);
    }

    if (this.state === 'settling') {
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

    const completeText = makeShadowedText(this, w / 2, h / 2, `+1 ${this.foodType.label}!`, 36, '#e57b1f');
    setShadowedDepth(completeText, 200);

    this.tweens.add({
      targets: [completeText, (completeText as any)._shadow],
      y: h / 2 - s(40),
      alpha: 0,
      duration: 800,
      ease: 'Power2',
      onComplete: () => {
        (completeText as any)._shadow?.destroy();
        completeText.destroy();
      },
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

    const unlockText = makeShadowedText(this, w / 2, h / 2, `NEW: ${nextFood.label}!`, 40, '#4caf50');
    setShadowedDepth(unlockText, 200);
    unlockText.setAlpha(0);
    unlockText.setScale(0.5);
    (unlockText as any)._shadow?.setAlpha(0);
    (unlockText as any)._shadow?.setScale(0.5);

    this.tweens.add({
      targets: [unlockText, (unlockText as any)._shadow],
      alpha: 1,
      scaleX: 1,
      scaleY: 1,
      duration: 400,
      ease: 'Back.easeOut',
    });

    this.time.delayedCall(1500, () => {
      this.tweens.add({
        targets: [unlockText, (unlockText as any)._shadow],
        alpha: 0,
        y: h / 2 - s(30),
        duration: 400,
        onComplete: () => {
          (unlockText as any)._shadow?.destroy();
          unlockText.destroy();
          this.foodType = nextFood;
          this.currentRecipe = this.generateRecipe();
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
    updateShadowedText(this.timerText, `${this.timerSeconds}s`);
    if (this.timerSeconds <= 10) {
      setShadowedColor(this.timerText, '#f44336');
    } else {
      setShadowedColor(this.timerText, '#3a3a3a');
    }

    const total = this.currentRecipe.length;
    updateShadowedText(this.progressText, `${this.ingredientIndex}/${total}`);
    updateShadowedText(this.scoreText, this.itemsCompleted > 0 ? `×${this.itemsCompleted}` : '');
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

      const title = makeShadowedText(this, w / 2, h * 0.3, 'GAME OVER', 42, '#ffffff', '#000000', 5);
      setShadowedDepth(title, 151);

      const score = makeShadowedText(this, w / 2, h * 0.4, `${this.foodType.label}: ×${this.itemsCompleted}`, 26, '#e57b1f');
      setShadowedDepth(score, 151);

      const best = getBestScore(this.foodType.id);
      const bestText = makeShadowedText(this, w / 2, h * 0.47, `BEST: ×${best}`, 18, '#cccccc', '#000000', 2);
      setShadowedDepth(bestText, 151);

      // Retry button — PNG standard pattern
      const btnY = h * 0.58;
      const btn = this.add.image(w / 2, btnY, 'btn_retry');
      const btnScale = s(200) / btn.width;
      btn.setScale(btnScale);
      btn.setDepth(152);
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
          this.scene.restart();
        });
      });

      btn.on('pointerout', () => {
        btn.setScale(btnScale);
      });
    });
  }

  private generateRecipe(): IngredientDef[] {
    if (this.foodType.id === 'burger') {
      return generateBurgerRecipe(15);
    }
    return this.foodType.ingredients;
  }
}
