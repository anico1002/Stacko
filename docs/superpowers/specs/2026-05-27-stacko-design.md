# Stacko — Game Design Spec

## Context

Stacko is a casual mobile-first stacking game where food ingredients slide across the screen and the player taps to drop them onto a growing tower. The core tension: tap timing determines placement accuracy, and Matter.js physics determines whether the tower survives or collapses. The food theme is the first skin — the architecture supports any stackable theme.

Part of the game prototype series (hunch&match, Memory-Mahjong, build-the-scene, Guess-the-Color, Ping Pong KeepUp). Same technical baseline, same deploy pipeline.

---

## Core Mechanic

1. An ingredient slides horizontally just above the top of the current tower, alternating direction (L→R, then R→L)
2. Player taps anywhere on screen to release the piece
3. The piece drops a short distance with real Matter.js physics — gravity, bounce, friction, settling
4. If the accumulated offset destabilizes the tower → physics cascade → **collapse → game over**
5. If the timer reaches 0 → **game over**
6. If all ingredients of the current food item are placed successfully → celebration → tower clears → item icon +1 in HUD → next item begins
7. **Score = total items completed**

### Slide Behavior

- The piece slides horizontally, bouncing between left and right edges of the play area (continuous back-and-forth, like Stack)
- Y position = top of the current stack + gap for the incoming piece
- The piece keeps bouncing until the player taps — there is no timeout or auto-drop
- Tap releases the piece wherever it is at that moment — no "miss" threshold, just bad placement that physics will punish
- Speed increases slightly with each completed item within a food type

### Physics (Matter.js)

- Each ingredient = rigid body with simplified rectangular collision shape
- Visual sprite = the illustrated asset (irregular shape, 3/4 perspective)
- Static ground body at the bottom of the play area
- Invisible side walls to keep fallen pieces on screen
- **Phase A (prototype):** all ingredients share identical physics properties (friction: 0.8, density: 0.01, restitution: 0.05)
- Data structure already includes per-ingredient `friction`, `density`, `restitution`, `width` fields → changing values activates Phase B (ingredient-specific physics) with zero refactor

### Collapse Detection

- Matter.js handles physics naturally — no manual collapse detection needed
- A piece that falls below the ground line (or off the sides past the walls) triggers game over
- Alternative: if any placed piece's Y position drops below a threshold (meaning the tower fell apart), trigger game over
- Collapse animation: let Matter.js run the physics naturally, pieces tumble and scatter

---

## Progression

| Food Type | Layers | Piece Width | Slide Speed | Timer | Unlock Condition |
|-----------|--------|-------------|-------------|-------|------------------|
| Cake | 4-5 | Wide | Slow (120 px/s) | 60s | Start |
| Hamburger | 7-8 | Medium | Medium (180 px/s) | 45s | 3 cakes completed |
| Ice Cream | 10 | Narrow | Fast (240 px/s) | 35s | 3 burgers completed |
| Endless | Mixed | Mixed | Accelerating | Global (+time per item) | All types unlocked |

### Within Each Food Type

- Each successive completed item increases slide speed by ~10%
- Timer resets per item (not shared across items within a type)
- Ingredient order is fixed per food type (e.g., burger always starts with bottom bun, ends with top bun)

### Endless Mode

- Random food types in sequence
- Speed starts at hamburger level and ramps continuously
- Timer is global: starts at 45s, each completed item adds +10s
- Score = total items completed across all types

---

## Ingredient Definitions (Hamburger)

Available assets (user-provided, 3/4 perspective illustrated style):

| Ingredient | Role | Order | Estimated Width |
|------------|------|-------|-----------------|
| Bun bottom | Base | 1 | Wide |
| Patty | Core | 2 | Wide |
| Cheese (melted) | Topping | 3 | Medium-wide |
| Lettuce | Topping | 4 | Medium |
| Tomato | Topping | 5 | Medium |
| Onion rings | Topping | 6 | Medium-small |
| Bacon | Topping | 7 (optional) | Medium |
| Bun top | Crown | Last | Wide |

Note: bun bottom asset needed (only bun top visible in current set). Pickles, spinach, fried onion rings available as variant/bonus ingredients.

Cake and ice cream assets to be produced by user in parallel.

---

## Visual Design

### View

- Lateral/side view with depth from 3/4 perspective painted into the assets
- Soft drop shadows between stacked layers (CSS-style shadow or offscreen canvas blur)
- Clean background: solid color or gentle gradient, subtle vertical center line as placement reference
- No zoom — each food item has a fixed number of layers, tower height is bounded

### Animations

- **Piece entrance:** slides in from left/right edge with constant speed
- **Piece drop:** Matter.js physics (short fall, slight bounce, settle)
- **Tower wobble:** natural from Matter.js — no scripted wobble needed
- **Item complete:** particle burst / confetti + score icon flies to HUD counter
- **Collapse:** Matter.js physics runs freely — pieces tumble, scatter, fall off screen
- **Game over:** slow-motion on the last second of collapse, then overlay with score

### Camera

- Fixed camera. No pan, no zoom.
- Play area sized to fit the tallest food type (ice cream, ~10 layers)
- Shorter food types (cake) use only the lower portion of the play area

---

## HUD

Standard game prototype HUD bar (Memory-Mahjong pattern) at the top of the screen.

- **Left zone:** current food type icon
- **Center zone:** timer (shadowed text, Lilita One, flashes red at ≤10s)
- **Right zone:** current item progress (e.g., "5/8" ingredients placed)
- **Below HUD:** row of mini icons for completed items with counter per type (e.g., 🍰×3 🍔×2)

---

## Screen Flow

```
BootScene
  └─ Preload all assets + font gate ("Lilita One")

SplashScene
  └─ Splash image + PLAY button (bob + scale pattern)

GameScene
  ├─ Starts with Cake (unlocked by default)
  ├─ On item complete: +1 to counter, reset tower, spawn next item
  ├─ On 3 cakes complete: unlock Hamburger (transition animation)
  ├─ On 3 burgers complete: unlock Ice Cream
  ├─ On 3 ice creams complete: unlock Endless
  ├─ On game over: score overlay + RETRY button
  └─ RETRY: restarts current food type from scratch
```

### Unlock Flow

When 3 items of a type are completed:
1. Celebration (bigger than single-item celebration)
2. Brief "NEW: Hamburger!" splash
3. Transition to new food type
4. Progress for previous type is saved (best score)

---

## Scoring & Persistence

- **Per food type:** best count of items completed in a single run
- **Overall:** total items across all types (for endless mode)
- Stored in `localStorage`
- Displayed on game over screen and accessible from splash screen (best scores)

---

## Technical Stack

- **Engine:** Phaser 4 + Matter.js (Phaser's built-in integration)
- **Build:** Vite + TypeScript
- **Scaling:** DPR + visualViewport (standard baseline from `feedback-game-prototype-tech`)
- **Reference device:** iPhone 14 (390×844)
- **Font:** Lilita One (Google Fonts, preloaded in BootScene)
- **Deploy:** Vercel (alberto-projects account)
- **Project structure:** standard prototype baseline

### Project Structure

```
Stacko/
├── src/
│   ├── main.ts              ← Phaser config + DPR + Matter.js + resize
│   ├── style.css            ← Fixed #game div + safe-area
│   ├── vite-env.d.ts
│   ├── config/
│   │   ├── foods.ts         ← Food type definitions (ingredients, order, physics, speed)
│   │   └── constants.ts     ← Game constants (speeds, timers, thresholds)
│   ├── scenes/
│   │   ├── BootScene.ts     ← Preload all assets + font gate
│   │   ├── SplashScene.ts   ← Splash + PLAY button
│   │   └── GameScene.ts     ← All gameplay + HUD + overlays (single scene)
│   ├── objects/
│   │   ├── Ingredient.ts    ← Matter.js body + sprite wrapper
│   │   ├── Tower.ts         ← Manages the stack of placed ingredients
│   │   └── Slider.ts        ← Handles the sliding incoming piece
│   └── utils/
│       ├── physics.ts       ← Matter.js helpers, collapse detection
│       └── storage.ts       ← localStorage high scores
├── public/
│   ├── assets/
│   │   ├── ingredients/     ← burger/, cake/, icecream/ subdirs
│   │   ├── hud.png
│   │   ├── splash.png
│   │   ├── play-btn.png
│   │   └── retry-btn.png
│   ├── preview.html
│   ├── manifest.webmanifest
│   ├── apple-touch-icon.png
│   ├── icon-192.png
│   └── icon-512.png
├── index.html
├── onepager-es.html
├── onepager-en.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## Data Model: Food Config

```typescript
interface IngredientDef {
  key: string;           // asset key: 'burger-patty'
  label: string;         // display name: 'Patty'
  width: number;         // collision body width (in design units)
  height: number;        // collision body height
  friction: number;      // Matter.js friction (Phase A: all same)
  density: number;       // Matter.js density
  restitution: number;   // Matter.js bounciness
}

interface FoodType {
  id: string;            // 'cake' | 'burger' | 'icecream'
  label: string;         // 'Hamburger'
  icon: string;          // asset key for mini icon in HUD
  ingredients: IngredientDef[];  // ordered list, first = base
  baseSpeed: number;     // initial slide speed (px/s)
  speedRamp: number;     // multiplier per completed item
  timer: number;         // seconds per item
  unlockAfter: { type: string; count: number } | null;  // null = unlocked from start
}
```

---

## Verification Plan

1. **Slide + tap:** piece slides at correct height, tap releases it, it drops with physics
2. **Physics stacking:** pieces stack, wobble, stabilize or collapse naturally
3. **Collapse → game over:** tower falls apart → game over screen with score
4. **Timer → game over:** timer reaches 0 → game over
5. **Item completion:** all ingredients placed → celebration → counter +1 → new item starts
6. **Unlock flow:** 3 cakes → burger unlocked, 3 burgers → ice cream, 3 ice cream → endless
7. **HUD:** timer counts down, flashes red at 10s, completed items shown with icons
8. **Speed ramp:** each completed item within a type increases slide speed
9. **Mobile:** test on iPhone via preview.html and real device (npm run dev:mobile)
10. **Persistence:** high scores saved to localStorage, displayed on splash/game over
