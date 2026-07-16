import Phaser from 'phaser';
import { s, DESIGN_WIDTH, DESIGN_HEIGHT } from '../main';
import { Tower } from '../objects/Tower';
import { Slider } from '../objects/Slider';
import { getFoodType, FoodType, FOOD_TYPES, IngredientDef, generateBurgerRecipe, generateCakeRecipe, generateIcecreamRecipe } from '../config/foods';
import { SPEED_RAMP_PER_ITEM } from '../config/constants';
import { saveBestScore, getBestScore, unlock } from '../utils/storage';

const FONT_FAMILY = '"Lilita One", system-ui, -apple-system, sans-serif';

// Signed offset = direction_of_travel * (dropX - center) / halfWidth
//   positive = overshot the center, negative = stopped short.
// 0.00 (within PERFECT_WINDOW) = green, reward +2s on timer.
// |signed| ≤ 0.10 = orange. |signed| > 0.10 = red.
const PERFECT_WINDOW = 0.025;
const ORANGE_LIMIT = 0.10;
const COLOR_PERFECT = '#7ed957';
const COLOR_NEAR = '#ff8a3d';
const COLOR_FAR = '#ff5252';
const PERFECT_TIME_BONUS_S = 2;

// Each successive piece within a stack shrinks by this factor (both axes).
const SHRINK_PER_PIECE = 0.96;
const MIN_PIECE_SCALE = 0.55;

// Ghosting: slider blinks (alpha yoyo) more aggressively the deeper into the run.
// Keyed by FoodType.id. null = no blink.
const BLINK_BY_THEME: Record<string, { minAlpha: number; duration: number } | null> = {
  cake: null,
  burger: { minAlpha: 0.55, duration: 280 },
  icecream: { minAlpha: 0.30, duration: 180 },
};

// Horizontal target line. Stack completes when predictedTopY ≤ targetY.
// Line interpolates linearly from LOW (near ground, ~5 pieces) to HIGH (~12-15 pieces)
// as the theme timer drains. Progress is monotonic — it never moves back down.
const TARGET_OFFSET_LOW = 220;
const TARGET_OFFSET_HIGH = 560;
const TARGET_DASH = 14;
const TARGET_GAP = 8;
const TARGET_COLOR = 0xffffff;
const TARGET_ALPHA = 0.55;
const TARGET_STROKE_PX = 2;

function makeShadowedText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  fontSizePx: number,
  initial = '',
  fillColor = '#ffffff',
  strokePx = 3,
): { shadow: Phaser.GameObjects.Text; main: Phaser.GameObjects.Text } {
  const fontSize = s(fontSizePx);
  const stroke = s(strokePx);
  const shadowOffset = s(1);
  const baseStyle: Phaser.Types.GameObjects.Text.TextStyle = {
    fontFamily: FONT_FAMILY,
    fontSize: `${fontSize}px`,
    color: fillColor,
    stroke: '#000000',
    strokeThickness: stroke,
    align: 'center',
  };
  const shadow = scene.add
    .text(x, y + shadowOffset, initial, { ...baseStyle, color: '#000000' })
    .setOrigin(0.5);
  const main = scene.add.text(x, y, initial, baseStyle).setOrigin(0.5);
  return { shadow, main };
}

type GameState = 'intro' | 'sliding' | 'gameover';

export class GameScene extends Phaser.Scene {
  private tower!: Tower;
  private slider: Slider | null = null;
  private state: GameState = 'sliding';
  private foodType!: FoodType;
  private ingredientIndex = 0;
  private itemsCompleted = 0;
  private currentSpeed = 0;
  private groundY!: number;
  private currentRecipe: IngredientDef[] = [];

  private timerSeconds = 0;
  private timerEvent: Phaser.Time.TimerEvent | null = null;

  private stabilityIndex = 0;
  private timerFlashing = false;

  private targetY = 0;
  private targetProgress = 0;
  private targetLineGfx!: Phaser.GameObjects.Graphics;

  // HUD texts
  private timerShadow!: Phaser.GameObjects.Text;
  private timerMain!: Phaser.GameObjects.Text;
  private scoreShadow!: Phaser.GameObjects.Text;
  private scoreMain!: Phaser.GameObjects.Text;
  private progressBar!: Phaser.GameObjects.Graphics;
  private progressBarLeftX = 0;
  private progressBarY = 0;
  private progressBarMaxWidth = 0;
  private progressBarHeight = 0;

  constructor() {
    super({ key: 'GameScene' });
  }

  create(): void {
    const w = DESIGN_WIDTH;
    const h = DESIGN_HEIGHT;

    const startFood = (this.scene.settings.data as any)?.foodId || 'cake';
    this.foodType = getFoodType(startFood);
    this.currentRecipe = this.generateRecipe();
    this.ingredientIndex = 0;
    this.itemsCompleted = 0;
    this.currentSpeed = s(this.foodType.baseSpeed);
    this.state = 'sliding';
    this.groundY = h - s(60);
    this.stabilityIndex = 0;

    // Background image — cover fill
    const bg = this.add.image(w / 2, h / 2, 'bg');
    const bgScaleX = w / bg.width;
    const bgScaleY = h / bg.height;
    bg.setScale(Math.max(bgScaleX, bgScaleY));
    bg.setDepth(-1);

    // Ground only — no side walls, pieces fly off screen
    this.matter.add.rectangle(w / 2, this.groundY + s(20), w * 3, s(40), {
      isStatic: true, friction: 0.8, label: 'ground',
    });

    this.tower = new Tower(this, this.groundY);

    this.targetProgress = 0;
    this.targetY = this.groundY - s(TARGET_OFFSET_LOW);
    this.targetLineGfx = this.add.graphics();
    this.targetLineGfx.setDepth(40);
    this.redrawTargetLine();

    // ── HUD — Memory-Mahjong / Ping Pong KeepUp layout ──
    const hudTopClearance = Math.max(s(47), s(56));
    const hudTargetW = Math.min(w * 0.92, s(520));
    const HUD_BG_NUDGE_Y = s(15);

    const hudImg = this.add.image(w / 2, 0, 'hud_bg');
    const hudScale = hudTargetW / Math.max(1, hudImg.width);
    hudImg.setScale(hudScale);
    const barW = hudImg.displayWidth;
    const barH = hudImg.displayHeight;
    const hudCenterY = hudTopClearance + barH / 2;
    hudImg.setY(hudCenterY + HUD_BG_NUDGE_Y);
    hudImg.setDepth(50);

    const barLeft = w / 2 - barW / 2;
    const barTop = hudCenterY + HUD_BG_NUDGE_Y - barH / 2;
    const barCenterY = hudCenterY + HUD_BG_NUDGE_Y;

    const LEFT_DIVIDER_RATIO = 0.165;
    const RIGHT_DIVIDER_RATIO = 0.855;
    const levelZoneCenterX = barLeft + barW * (LEFT_DIVIDER_RATIO / 2);
    const centerZoneCenterX = barLeft + barW * ((LEFT_DIVIDER_RATIO + RIGHT_DIVIDER_RATIO) / 2);

    // Left zone — score counter
    const scoreX = levelZoneCenterX + s(5);
    const scoreColor = '#3a3a3a';

    this.add.text(scoreX, barCenterY - s(14), 'SCORE', {
      fontFamily: FONT_FAMILY, fontSize: `${s(13)}px`, color: scoreColor,
    }).setOrigin(0.5).setDepth(51);

    const scoreTexts = makeShadowedText(this, scoreX, barCenterY + s(8), 34, '0', scoreColor, 0);
    this.scoreShadow = scoreTexts.shadow;
    this.scoreMain = scoreTexts.main;
    this.scoreShadow.setDepth(51);
    this.scoreMain.setDepth(51);

    // Debug: tap score zone to skip to next food type
    const skipZone = this.add.zone(scoreX, barCenterY, barW * LEFT_DIVIDER_RATIO, barH);
    skipZone.setInteractive();
    skipZone.setDepth(55);
    skipZone.on('pointerup', () => {
      if (this.state === 'sliding') {
        const ids = FOOD_TYPES.map(f => f.id);
        const currentIdx = ids.indexOf(this.foodType.id);
        const nextIdx = (currentIdx + 1) % ids.length;
        const nextFood = FOOD_TYPES[nextIdx];

        if (this.slider) { this.slider.drop(); this.slider = null; }
        this.tower.clear();
        this.foodType = nextFood;
        this.currentRecipe = this.generateRecipe();
        this.ingredientIndex = 0;
        this.itemsCompleted = 0;
        this.currentSpeed = s(nextFood.baseSpeed);
        this.stabilityIndex = 0;
        this.resetTimer();
        this.spawnSlider();
        this.updateHUD();
      }
    });

    // Center zone — timer (upper half)
    const timerY = barTop + barH * 0.35;
    const timerTexts = makeShadowedText(this, centerZoneCenterX, timerY, 26, '00:45');
    this.timerShadow = timerTexts.shadow;
    this.timerMain = timerTexts.main;
    this.timerShadow.setDepth(51);
    this.timerMain.setDepth(51);

    // Center zone — progress bar (lower half)
    const barLeftInner = barLeft + barW * (LEFT_DIVIDER_RATIO + 0.045);
    const barRightInner = barLeft + barW * (RIGHT_DIVIDER_RATIO - 0.025);
    const progressW = barRightInner - barLeftInner;
    const progressH = barH * 0.2 - s(4);
    const progressY = barTop + barH * 0.72;

    this.progressBarLeftX = barLeftInner;
    this.progressBarY = progressY;
    this.progressBarMaxWidth = progressW;
    this.progressBarHeight = progressH;

    // Progress bar channel (background)
    const channel = this.add.graphics();
    channel.setDepth(51);
    channel.fillStyle(0xa8a8a8, 1);
    channel.fillRoundedRect(barLeftInner, progressY - progressH / 2, progressW, progressH, progressH / 2);
    channel.fillStyle(0xcccccc, 1);
    channel.fillRoundedRect(barLeftInner, progressY - progressH / 2 + s(1), progressW, progressH - s(1), (progressH - s(1)) / 2);

    this.progressBar = this.add.graphics();
    this.progressBar.setDepth(52);

    this.input.on('pointerdown', () => this.onTap());

    this.updateHUD();
    this.cameras.main.fadeIn(300, 245, 237, 224);

    const isFirstPlay = !(this.scene.settings.data as any)?.skipIntro;
    if (isFirstPlay) {
      this.state = 'intro';
      this.showIntro();
    } else {
      this.startTimer();
      this.spawnSlider();
    }
  }

  private showIntro(): void {
    const w = DESIGN_WIDTH;
    const h = DESIGN_HEIGHT;

    const overlay = this.add.rectangle(w / 2, h / 2, w, h, 0x000000, 0.7);
    overlay.setDepth(200);

    const line1 = makeShadowedText(this, w / 2, h * 0.4, 28, 'Tap to stack the ingredients', '#ffffff', 4);
    line1.shadow.setDepth(201); line1.main.setDepth(202);

    const line2 = makeShadowedText(this, w / 2, h * 0.4 + s(42), 20, 'Build as many towers as you can!', '#ffd54f', 3);
    line2.shadow.setDepth(201); line2.main.setDepth(202);

    this.time.delayedCall(2500, () => {
      this.tweens.add({
        targets: [overlay, line1.main, line1.shadow, line2.main, line2.shadow],
        alpha: 0,
        duration: 400,
        onComplete: () => {
          overlay.destroy();
          line1.main.destroy(); line1.shadow.destroy();
          line2.main.destroy(); line2.shadow.destroy();
          this.state = 'sliding';
          this.startTimer();
          this.spawnSlider();
        },
      });
    });
  }

  update(_time: number, delta: number): void {
    if (this.state === 'gameover') return;

    this.tower.update();
    this.updateTargetLine();

    if (this.tower.hasCollapsed()) {
      this.gameOver();
      return;
    }

    if (this.state === 'sliding' && this.slider) {
      this.slider.update(delta);
    }
  }

  private updateTargetLine(): void {
    // Linear interp tied to the theme timer. Monotonic: never moves back down
    // even if perfect-drop bonuses temporarily push timerSeconds back up.
    const themeTimer = this.foodType.timer;
    const newProgress = Math.max(0, Math.min(1, 1 - this.timerSeconds / themeTimer));
    if (newProgress > this.targetProgress) {
      this.targetProgress = newProgress;
    }
    const offset = TARGET_OFFSET_LOW + (TARGET_OFFSET_HIGH - TARGET_OFFSET_LOW) * this.targetProgress;
    const newTargetY = this.groundY - s(offset);
    if (newTargetY !== this.targetY) {
      this.targetY = newTargetY;
      this.redrawTargetLine();
    }
  }

  private redrawTargetLine(): void {
    this.targetLineGfx.clear();
    this.targetLineGfx.lineStyle(s(TARGET_STROKE_PX), TARGET_COLOR, TARGET_ALPHA);
    const dash = s(TARGET_DASH);
    const gap = s(TARGET_GAP);
    let x = 0;
    while (x < DESIGN_WIDTH) {
      const end = Math.min(x + dash, DESIGN_WIDTH);
      this.targetLineGfx.lineBetween(x, this.targetY, end, this.targetY);
      x += dash + gap;
    }
  }

  private onTap(): void {
    if (this.state !== 'sliding' || !this.slider) return;

    const dropDir = this.slider.getDirection();
    const def = this.slider.def; // already-shrunk def from spawnSlider
    const pos = this.slider.drop();
    this.tower.placePiece(pos.x, pos.y, def);
    this.slider = null;

    this.applyPrecisionAndWobble(pos.x, pos.y, dropDir);

    this.ingredientIndex++;

    if (this.tower.getPredictedTopY() <= this.targetY) {
      this.onItemComplete();
      return;
    }

    this.spawnSlider();
    this.updateHUD();
  }

  private applyPrecisionAndWobble(dropX: number, dropY: number, travelDir: number): void {
    const center = DESIGN_WIDTH / 2;
    const halfW = DESIGN_WIDTH / 2;
    // Positive = overshot center in direction of travel; negative = stopped short.
    const rawSigned = (travelDir * (dropX - center)) / halfW;

    let value: number;
    if (Math.abs(rawSigned) < PERFECT_WINDOW) {
      value = 0;
    } else {
      value = Math.round(rawSigned * 100) / 100;
    }

    const abs = Math.abs(value);
    let color: string;
    let label: string;
    const isPerfect = value === 0;

    if (isPerfect) {
      color = COLOR_PERFECT;
      label = '0.00';
    } else {
      color = abs <= ORANGE_LIMIT ? COLOR_NEAR : COLOR_FAR;
      const sign = value > 0 ? '+' : '-';
      label = `${sign}${abs.toFixed(2)}`;
    }

    this.showPrecisionPopup(dropX, dropY, label, color, isPerfect);

    if (isPerfect) {
      this.timerSeconds += PERFECT_TIME_BONUS_S;
      this.flashTimerGreen();
      this.updateHUD();
      // small recovery so a streak of perfects can climb out of accumulated wobble
      this.stabilityIndex = Math.min(this.stabilityIndex + 0.05, 0);
      return;
    }

    this.stabilityIndex -= abs;
    if (this.stabilityIndex < 0) {
      const intensity = Math.min(Math.abs(this.stabilityIndex), 0.3);
      const pieces = this.tower.getPieces();
      // skip the freshly-placed piece (last) so it can settle naturally
      for (let i = 0; i < pieces.length - 1; i++) {
        const body = pieces[i].body;
        const d = Math.random() < 0.5 ? -1 : 1;
        body.force.x += d * 0.0025 * intensity * body.mass;
        body.angularVelocity += (Math.random() - 0.5) * 0.06 * intensity;
      }
    }
  }

  private showPrecisionPopup(x: number, y: number, label: string, color: string, isPerfect: boolean): void {
    const fontPx = isPerfect ? 24 : 20;
    const popup = makeShadowedText(this, x, y - s(20), fontPx, label, color, 3);
    popup.shadow.setDepth(180);
    popup.main.setDepth(181);

    const startScale = isPerfect ? 1.3 : 1.0;
    popup.main.setScale(startScale);
    popup.shadow.setScale(startScale);

    this.tweens.add({
      targets: [popup.main, popup.shadow],
      y: y - s(70),
      alpha: 0,
      scaleX: isPerfect ? 1.0 : 0.85,
      scaleY: isPerfect ? 1.0 : 0.85,
      duration: 850,
      ease: 'Cubic.easeOut',
      onComplete: () => { popup.shadow.destroy(); popup.main.destroy(); },
    });
  }

  private flashTimerGreen(): void {
    this.timerFlashing = true;
    this.timerMain.setColor(COLOR_PERFECT);
    this.tweens.add({
      targets: [this.timerMain, this.timerShadow],
      scaleX: 1.25, scaleY: 1.25,
      duration: 150,
      yoyo: true,
      ease: 'Sine.easeOut',
    });
    this.time.delayedCall(700, () => {
      this.timerFlashing = false;
      this.updateHUD();
    });
  }

  private onItemComplete(): void {
    this.itemsCompleted++;
    this.currentSpeed *= SPEED_RAMP_PER_ITEM;

    const w = DESIGN_WIDTH;
    const h = DESIGN_HEIGHT;

    const ct = makeShadowedText(this, w / 2, h / 2, 36, `+1 ${this.foodType.label}!`, COLOR_PERFECT);
    ct.shadow.setDepth(200);
    ct.main.setDepth(201);

    this.tweens.add({
      targets: [ct.main, ct.shadow],
      y: h / 2 - s(40),
      alpha: 0,
      duration: 800,
      ease: 'Power2',
      onComplete: () => { ct.shadow.destroy(); ct.main.destroy(); },
    });

    this.tower.clear();
    this.currentRecipe = this.generateRecipe();
    this.ingredientIndex = 0;
    this.stabilityIndex = 0;

    this.spawnSlider();
    this.updateHUD();
    this.state = 'sliding';
  }

  private handleTimerExpired(): void {
    if (this.state === 'gameover') return;

    const currentIdx = FOOD_TYPES.findIndex(f => f.id === this.foodType.id);
    const nextFood = FOOD_TYPES[currentIdx + 1];
    if (!nextFood) {
      this.gameOver();
      return;
    }

    saveBestScore(this.foodType.id, this.itemsCompleted);
    unlock(nextFood.id);

    this.timerEvent?.destroy();
    this.timerEvent = null;
    if (this.slider) { this.slider.drop(); this.slider = null; }
    this.tower.clear();
    this.state = 'intro'; // disable taps during transition
    this.showThemeTransition(nextFood);
  }

  private showThemeTransition(nextFood: FoodType): void {
    const w = DESIGN_WIDTH;
    const h = DESIGN_HEIGHT;

    const ut = makeShadowedText(this, w / 2, h / 2, 40, `NEW: ${nextFood.label}!`, COLOR_PERFECT);
    ut.shadow.setDepth(200); ut.main.setDepth(201);
    ut.main.setAlpha(0); ut.shadow.setAlpha(0);
    ut.main.setScale(0.5); ut.shadow.setScale(0.5);

    this.tweens.add({
      targets: [ut.main, ut.shadow],
      alpha: 1, scaleX: 1, scaleY: 1,
      duration: 400, ease: 'Back.easeOut',
    });

    this.time.delayedCall(1500, () => {
      this.tweens.add({
        targets: [ut.main, ut.shadow],
        alpha: 0, y: h / 2 - s(30), duration: 400,
        onComplete: () => {
          ut.shadow.destroy(); ut.main.destroy();
          this.foodType = nextFood;
          this.currentRecipe = this.generateRecipe();
          this.ingredientIndex = 0;
          this.itemsCompleted = 0;
          this.stabilityIndex = 0;
          this.targetProgress = 0;
          // Keep current speed (don't reset to nextFood.baseSpeed) + one extra bump for the theme jump.
          this.currentSpeed *= SPEED_RAMP_PER_ITEM;
          this.resetTimer();
          this.spawnSlider();
          this.updateHUD();
          this.state = 'sliding';
        },
      });
    });
  }

  private spawnSlider(): void {
    // Recipe cycles indefinitely so a high target line can always be reached.
    const baseDef = this.currentRecipe[this.ingredientIndex % this.currentRecipe.length];
    const shrink = Math.max(Math.pow(SHRINK_PER_PIECE, this.ingredientIndex), MIN_PIECE_SCALE);
    const def: IngredientDef = {
      ...baseDef,
      width: baseDef.width * shrink,
      height: baseDef.height * shrink,
    };
    const y = this.tower.getNextSlideY();
    const fromLeft = Math.random() < 0.5;
    const blink = BLINK_BY_THEME[this.foodType.id] ?? null;
    this.slider = new Slider(this, y, def, this.currentSpeed, fromLeft, blink);
  }

  private startTimer(): void {
    this.timerSeconds = this.foodType.timer;
    this.updateHUD();
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      callback: () => {
        if (this.state === 'gameover') return;
        this.timerSeconds--;
        if (this.timerSeconds < 0) this.timerSeconds = 0;
        this.updateHUD();
        if (this.timerSeconds <= 0) this.handleTimerExpired();
      },
      loop: true,
    });
  }

  private resetTimer(): void {
    if (this.timerEvent) {
      this.timerEvent.destroy();
      this.timerEvent = null;
    }
    this.startTimer();
  }

  private updateHUD(): void {
    // Timer
    const mins = Math.floor(this.timerSeconds / 60);
    const secs = this.timerSeconds % 60;
    const timerStr = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    this.timerMain.setText(timerStr);
    this.timerShadow.setText(timerStr);

    if (!this.timerFlashing) {
      if (this.timerSeconds <= 10) {
        this.timerMain.setColor('#ff6b6b');
      } else {
        this.timerMain.setColor('#ffffff');
      }
    }

    // Score
    const scoreStr = String(this.itemsCompleted).padStart(2, '0');
    this.scoreMain.setText(scoreStr);
    this.scoreShadow.setText(scoreStr);

    // Progress bar = timer visual
    const ratio = Math.max(this.timerSeconds / this.foodType.timer, 0);
    const fillW = this.progressBarMaxWidth * ratio;
    const pH = this.progressBarHeight;
    const pY = this.progressBarY - pH / 2;

    this.progressBar.clear();
    if (fillW > 0) {
      this.progressBar.fillStyle(0xe57b1f, 1);
      this.progressBar.fillRoundedRect(this.progressBarLeftX, pY, fillW, pH, pH / 2);
      const highlightH = pH * 0.35;
      this.progressBar.fillStyle(0xf7c91a, 0.6);
      this.progressBar.fillRoundedRect(this.progressBarLeftX + s(2), pY + s(1), Math.max(fillW - s(4), 0), highlightH, highlightH / 2);
    }
  }

  private gameOver(): void {
    this.state = 'gameover';
    this.timerEvent?.destroy();
    saveBestScore(this.foodType.id, this.itemsCompleted);

    if (this.slider) { this.slider.drop(); this.slider = null; }

    this.matter.world.engine.timing.timeScale = 0.3;

    const w = DESIGN_WIDTH;
    const h = DESIGN_HEIGHT;

    this.time.delayedCall(1500, () => {
      this.matter.world.engine.timing.timeScale = 1;

      const overlay = this.add.rectangle(w / 2, h / 2, w, h, 0x000000, 0.6);
      overlay.setDepth(150);

      const title = makeShadowedText(this, w / 2, h * 0.3, 42, 'GAME OVER', '#ffffff', 5);
      title.shadow.setDepth(151); title.main.setDepth(152);

      const score = makeShadowedText(this, w / 2, h * 0.4, 26, `${this.foodType.label}: ×${this.itemsCompleted}`, COLOR_PERFECT);
      score.shadow.setDepth(151); score.main.setDepth(152);

      const best = getBestScore(this.foodType.id);
      const bestT = makeShadowedText(this, w / 2, h * 0.47, 18, `BEST: ×${best}`, '#cccccc', 2);
      bestT.shadow.setDepth(151); bestT.main.setDepth(152);

      const btnY = h * 0.58;
      const btn = this.add.image(w / 2, btnY, 'btn_retry');
      const btnScale = s(280) / btn.width;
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

      btn.on('pointerdown', () => btn.setScale(btnScale * 0.94));
      btn.on('pointerup', () => {
        btn.setScale(btnScale);
        this.cameras.main.fadeOut(280, 0, 0, 0);
        this.cameras.main.once('camerafadeoutcomplete', () => this.scene.restart({ skipIntro: true }));
      });
      btn.on('pointerout', () => btn.setScale(btnScale));
    });
  }

  private generateRecipe(): IngredientDef[] {
    switch (this.foodType.id) {
      case 'cake': return generateCakeRecipe(12);
      case 'burger': return generateBurgerRecipe(15);
      case 'icecream': return generateIcecreamRecipe(12);
      default: return this.foodType.ingredients;
    }
  }
}
