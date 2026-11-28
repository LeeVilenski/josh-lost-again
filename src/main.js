import Phaser from 'phaser';
import { WIDTH, HEIGHT, COLORS } from './lib/theme.js';
import BootScene from './scenes/BootScene.js';
import TitleScene from './scenes/TitleScene.js';
import IntroScene from './scenes/IntroScene.js';
import RoomScene from './scenes/RoomScene.js';
import ResultsScene from './scenes/ResultsScene.js';
import FinaleScene from './scenes/FinaleScene.js';
import { unlock } from './lib/sfx.js';
import { enterFullscreen } from './lib/fullscreen.js';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: COLORS.bg,
  scale: { mode: Phaser.Scale.EXPAND, autoCenter: Phaser.Scale.CENTER_BOTH, fullscreenTarget: 'game' },
  physics: { default: 'arcade', arcade: { debug: false } },
  input: { activePointers: 2 },
  scene: [BootScene, TitleScene, IntroScene, RoomScene, ResultsScene, FinaleScene],
});

// Browsers only allow audio after the player taps or presses a key.
for (const ev of ['pointerdown', 'touchend', 'keydown']) window.addEventListener(ev, unlock, { capture: true });

// On phones and tablets, go fullscreen (and landscape) on the first tap. Browsers only allow
// this from a tap, so it can't happen on load. The Full screen button on the title does it later.
const isTouch = window.matchMedia('(pointer: coarse)').matches;
if (isTouch) {
  const goFullscreen = () => {
    window.removeEventListener('pointerup', goFullscreen, true);
    enterFullscreen(game);
  };
  window.addEventListener('pointerup', goFullscreen, true);
}

// Handy for debugging in the browser console.
window.__game = game;
