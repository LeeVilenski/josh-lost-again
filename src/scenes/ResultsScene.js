import Phaser from 'phaser';
import { WIDTH, HEIGHT, COLORS, RATINGS, formatTime } from '../lib/theme.js';
import { text, button } from '../lib/ui.js';
import { LEVELS } from '../levels/index.js';
import { saveResult } from '../lib/save.js';
import { sfx } from '../lib/sfx.js';
import { fullRect, centreStage } from '../lib/layout.js';

export default class ResultsScene extends Phaser.Scene {
  constructor() {
    super('Results');
  }

  init(data) {
    this.result = data;
    this.level = LEVELS[data.levelIndex];
  }

  create() {
    const { timeMs, wrong, hintsUsed, stars, levelIndex } = this.result;
    const best = saveResult(this.level.id, stars, timeMs);
    this.cameras.main.fadeIn(250);
    centreStage(this, 0x263049);
    fullRect(this, 0x263049);

    const portrait = this.add.image(170, 400, 'josh-portrait').setScale(0.8);
    this.tweens.add({ targets: portrait, angle: { from: -3, to: 3 }, yoyo: true, repeat: -1, duration: 1400, ease: 'Sine.inOut' });

    text(this, 600, 60, `${this.level.item.toUpperCase()} FOUND`, 48, { color: COLORS.goldText, stroke: '#000', strokeThickness: 8 });

    // stars pop in one by one
    for (let i = 0; i < 3; i++) {
      const on = i < stars;
      const s = text(this, 600 + (i - 1) * 90, 160, '★', 90, { color: on ? COLORS.goldText : '#454a5c', stroke: '#000', strokeThickness: 6 }).setScale(0);
      this.tweens.add({ targets: s, scale: 1, delay: 300 + i * 260, duration: 300, ease: 'Back.out', onStart: () => (on ? sfx.star(i) : sfx.pop()) });
    }

    text(this, 600, 248, `Rating: "${RATINGS[stars]}"`, 30, { stroke: '#000', strokeThickness: 5 });

    const lines = [
      `Time: ${formatTime(timeMs)}${best.newBestTime ? '  (best!)' : ''}   ·   Par: ${this.level.parTimeSec}s`,
      `Wrong places searched: ${wrong}`,
      `Hints used: ${hintsUsed}`,
    ];
    text(this, 600, 330, lines.join('\n'), 22, { color: '#c9cfe0', bold: false, lineSpacing: 10 });

    const next = LEVELS[levelIndex + 1];
    button(this, 470, 470, 'Play again', () => this.scene.start('Intro', { levelIndex }), { width: 220 });
    if (next) {
      button(this, 730, 470, 'Next level', () => this.scene.start('Intro', { levelIndex: levelIndex + 1 }), { width: 220, fill: 0x4f8a5b });
    } else {
      // The finale: the thing he lost was a card from his mates. Open it.
      const open = button(this, 730, 470, 'Open the card', () => this.scene.start('Finale'), { width: 240, fill: 0x8c5aa8 });
      this.tweens.add({ targets: open, scale: 1.08, yoyo: true, repeat: -1, duration: 500, ease: 'Sine.inOut' });
    }
    button(this, 600, 590, 'Menu', () => this.scene.start('Title'), { width: 160, height: 46, size: 20, fill: 0x55596a });
  }
}
