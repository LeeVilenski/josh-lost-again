import Phaser from 'phaser';
import { WIDTH, HEIGHT, COLORS } from './lib/theme.js';
import BootScene from './scenes/BootScene.js';
import TitleScene from './scenes/TitleScene.js';
import IntroScene from './scenes/IntroScene.js';
import RoomScene from './scenes/RoomScene.js';
import ResultsScene from './scenes/ResultsScene.js';

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: WIDTH,
  height: HEIGHT,
  backgroundColor: COLORS.bg,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  physics: { default: 'arcade', arcade: { debug: false } },
  input: { activePointers: 2 },
  scene: [BootScene, TitleScene, IntroScene, RoomScene, ResultsScene],
});

// Handy for debugging in the browser console.
window.__game = game;
