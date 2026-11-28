import Phaser from 'phaser';
import { WIDTH, HEIGHT, COLORS } from '../lib/theme.js';
import { text, button, stars } from '../lib/ui.js';
import { LEVELS } from '../levels/index.js';
import { getLevelRecord, isUnlocked } from '../lib/save.js';
import { isMuted, toggleMuted } from '../lib/sfx.js';
import { centreStage, BLEED } from '../lib/layout.js';
import { fullscreenAvailable, toggleFullscreen } from '../lib/fullscreen.js';

const ROTATING = ['PHONE', 'KEYS', 'GLASSES', 'WALLET', 'CAR', 'PASSPORT', 'DIGNITY?'];

export default class TitleScene extends Phaser.Scene {
  constructor() {
    super('Title');
  }

  create() {
    // backdrop
    const g = this.add.graphics();
    centreStage(this, 0x263049);
    g.fillStyle(0x263049, 1).fillRect(-BLEED, -BLEED, WIDTH + BLEED * 2, HEIGHT + BLEED * 2);
    for (let i = 0; i < 22; i++) {
      g.fillStyle(0xffffff, 0.03).fillCircle(Phaser.Math.Between(-300, WIDTH + 300), Phaser.Math.Between(0, HEIGHT), Phaser.Math.Between(30, 110));
    }

    const portrait = this.add.image(200, 340, 'josh-portrait').setScale(0.95);
    this.tweens.add({ targets: portrait, angle: { from: -2, to: 2 }, yoyo: true, repeat: -1, duration: 1800, ease: 'Sine.inOut' });

    text(this, 660, 70, 'JOSH LOST HIS…', 52, { stroke: '#000000', strokeThickness: 8 });
    const word = text(this, 660, 140, ROTATING[0], 58, { color: COLORS.goldText, stroke: '#000000', strokeThickness: 8 });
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

    // Level grid: 2 columns x 5 rows. Levels unlock in order.
    text(this, 660, 210, 'Choose a level', 20, { color: '#c9cfe0' });
    LEVELS.forEach((lvl, idx) => {
      const col = Math.floor(idx / 5);
      const row = idx % 5;
      const bx = 515 + col * 270;
      const y = 262 + row * 62;
      const rec = getLevelRecord(lvl.id);
      const open = isUnlocked(LEVELS, idx);
      const isFinale = idx === LEVELS.length - 1;
      const label = open ? `${lvl.number}. ${lvl.item.toUpperCase()}` : `${lvl.number}. ${isFinale ? '???' : 'LOCKED'}`;
      button(this, bx, y, label, () => this.start(idx), {
        width: 190, height: 48, size: 18, disabled: !open,
        fill: isFinale ? 0x8c5aa8 : COLORS.accent,
      });
      stars(this, bx + 130, y, rec?.stars ?? 0, 18, 20);
    });
    // Enter starts the first level not finished yet
    const next = LEVELS.findIndex((l, idx) => isUnlocked(LEVELS, idx) && !getLevelRecord(l.id));
    this.firstToPlay = next === -1 ? 0 : next;

    text(this, 660, 584, 'Arrows / WASD or tap to move · E or tap to search\nF or tap Josh to pat yourself down · H for a hint · M mute', 14, { color: '#8a91a8', bold: false });

    const muteLabel = () => (isMuted() ? 'Sound: off' : 'Sound: on');
    const hasFs = fullscreenAvailable(this.game);
    const mute = button(this, hasFs ? 122 : 200, 590, muteLabel(), () => {
      toggleMuted();
      mute.list[2].setText(muteLabel());
    }, { width: 140, height: 40, size: 16, fill: 0x55596a });
    if (hasFs) {
      const fsLabel = () => (this.scale.isFullscreen ? 'Exit full screen' : 'Full screen');
      const fs = button(this, 290, 590, fsLabel(), () => toggleFullscreen(this.game), { width: 170, height: 40, size: 16, fill: 0x5b6ea8 });
      const update = () => fs.list[2].setText(fsLabel());
      this.scale.on('enterfullscreen', update);
      this.scale.on('leavefullscreen', update);
      this.events.once('shutdown', () => {
        this.scale.off('enterfullscreen', update);
        this.scale.off('leavefullscreen', update);
      });
    }
    this.input.keyboard.on('keydown-M', () => {
      toggleMuted();
      mute.list[2].setText(muteLabel());
    });

    this.input.keyboard.once('keydown-ENTER', () => this.start(this.firstToPlay));
  }

  start(levelIndex) {
    this.scene.start('Intro', { levelIndex });
  }
}
