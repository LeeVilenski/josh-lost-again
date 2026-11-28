import Phaser from 'phaser';
import { WIDTH, HEIGHT, COLORS } from '../lib/theme.js';
import { text, button, stars } from '../lib/ui.js';
import { LEVELS, COMING_SOON } from '../levels/index.js';
import { getLevelRecord } from '../lib/save.js';

const ROTATING = ['PHONE', 'KEYS', 'GLASSES', 'WALLET', 'CAR', 'PASSPORT', 'DIGNITY?'];

export default class TitleScene extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create() {
    // backdrop
    const g = this.add.graphics();
    g.fillStyle(0x263049, 1).fillRect(0, 0, WIDTH, HEIGHT);
    for (let i = 0; i < 14; i++) {
      g.fillStyle(0xffffff, 0.03).fillCircle(Phaser.Math.Between(0, WIDTH), Phaser.Math.Between(0, HEIGHT), Phaser.Math.Between(30, 110));
    }

    const portrait = this.add.image(230, 360, 'josh-portrait').setScale(1.05);
    this.tweens.add({ targets: portrait, angle: { from: -2, to: 2 }, yoyo: true, repeat: -1, duration: 1800, ease: 'Sine.inOut' });

    text(this, 660, 110, 'JOSH LOST HIS…', 56, { stroke: '#000000', strokeThickness: 8 });
    const word = text(this, 660, 190, ROTATING[0], 64, { color: COLORS.goldText, stroke: '#000000', strokeThickness: 8 });
    let i = 0;
    this.time.addEvent({
      delay: 1100,
      loop: true,
      callback: () => {
        i = (i + 1) % ROTATING.length;
        this.tweens.add({
          targets: word, scaleY: 0, duration: 120, yoyo: true,
          onYoyo: () => word.setText(ROTATING[i]),
        });
      },
    });

    // Level list
    text(this, 660, 262, 'Choose a level', 22, { color: '#c9cfe0' });
    LEVELS.forEach((lvl, idx) => {
      const y = 320 + idx * 74;
      const rec = getLevelRecord(lvl.id);
      button(this, 620, y, `${lvl.number}. ${lvl.item.toUpperCase()}`, () => this.scene.start('Intro', { levelIndex: idx }), { width: 300 });
      stars(this, 830, y, rec?.stars ?? 0, 24, 28);
    });
    const soonY = 320 + LEVELS.length * 74 - 8;
    text(this, 660, soonY, `Coming soon: ${COMING_SOON.slice(0, 5).join(' · ')}…`, 16, { color: '#8a91a8', wrap: 420 });

    text(this, 660, 560, 'Arrows / WASD or tap to move · E or tap to search\nF or tap Josh to pat yourself down · H for a hint', 15, { color: '#8a91a8', bold: false });

    this.input.keyboard.once('keydown-ENTER', () => this.scene.start('Intro', { levelIndex: 0 }));
  }
}
