import Phaser from 'phaser';
import './style.css';
import { BootScene } from './scenes/BootScene';
import { SplashScene } from './scenes/SplashScene';
import { GameScene } from './scenes/GameScene';

const _dpr = window.devicePixelRatio || 1;
export const RENDER_SCALE = Math.min(Math.max(_dpr, 1), 3);

const REFERENCE_WIDTH = 390;
const REFERENCE_HEIGHT = 844;

function readViewport(): { w: number; h: number } {
  if (window.visualViewport) {
    return { w: window.visualViewport.width, h: window.visualViewport.height };
  }
  const el = document.getElementById('game');
  if (el) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return { w: rect.width, h: rect.height };
    }
  }
  return { w: window.innerWidth, h: window.innerHeight };
}

const { w: _vpW, h: _vpH } = readViewport();

export const VIEWPORT_W = _vpW;
export const VIEWPORT_H = _vpH;
export const VIEW_SCALE = Math.min(_vpW / REFERENCE_WIDTH, _vpH / REFERENCE_HEIGHT);

const S = RENDER_SCALE * VIEW_SCALE;
export const s = (n: number): number => n * S;

export const DESIGN_WIDTH = _vpW * RENDER_SCALE;
export const DESIGN_HEIGHT = _vpH * RENDER_SCALE;

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game',
  backgroundColor: '#1a2a4a',
  scale: {
    mode: Phaser.Scale.NONE,
    width: DESIGN_WIDTH,
    height: DESIGN_HEIGHT,
  },
  render: {
    pixelArt: false,
    antialias: true,
  },
  physics: {
    default: 'matter',
    matter: {
      gravity: { x: 0, y: 1.4 },
      debug: false,
    },
  },
  scene: [BootScene, SplashScene, GameScene],
};

const game = new Phaser.Game(config);

function resizeGame() {
  const w = window.visualViewport?.width ?? window.innerWidth;
  const h = window.visualViewport?.height ?? window.innerHeight;
  const dpr = RENDER_SCALE;
  game.scale.resize(w * dpr, h * dpr);
  game.canvas.style.width = w + 'px';
  game.canvas.style.height = h + 'px';
}

if (window.visualViewport) {
  window.visualViewport.addEventListener('resize', resizeGame);
} else {
  window.addEventListener('resize', resizeGame);
}

setTimeout(resizeGame, 100);
setTimeout(resizeGame, 300);
