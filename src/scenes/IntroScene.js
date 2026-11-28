import Phaser from 'phaser';
import { WIDTH, HEIGHT, COLORS } from '../lib/theme.js';
import { text, speechBubble } from '../lib/ui.js';
import { LEVELS } from '../levels/index.js';
import { sfx } from '../lib/sfx.js';
import { fullRect, centreStage } from '../lib/layout.js';

/** Josh asks "How did I lose it again?", then the title card for the level. */
export default class IntroScene extends Phaser.Scene {
  constructor() {
    super('Intro');
  }

  init(data) {
    this.levelIndex = data.levelIndex ?? 0;
    this.level = LEVELS[this.levelIndex];
    this.lineIdx = 0;
    // Phaser reuses scene objects, so reset everything from the last visit
    this.done = false;
    this.typing = false;
  }

  create() {
    centreStage(this, 0x263049);
    fullRect(this, 0x263049);
    text(this, WIDTH / 2, 40, `LEVEL ${this.level.number} · ${this.level.room.toUpperCase()}`, 20, { color: '#8a91a8' });

    this.portrait = this.add.image(250, HEIGHT + 200, 'josh-portrait').setScale(1.25);
    this.tweens.add({ targets: this.portrait, y: 420, duration: 500, ease: 'Back.out' });

    this.bubble = null;
    this.time.delayedCall(550, () => this.showLine());

    this.hint = text(this, WIDTH / 2, HEIGHT - 26, 'tap / press any key', 16, { color: '#8a91a8', bold: false }).setAlpha(0);
    this.tweens.add({ targets: this.hint, alpha: 1, delay: 1200, duration: 400 });

    const advance = () => this.advance();
    this.input.on('pointerdown', advance);
    this.input.keyboard.on('keydown', advance);
  }

  showLine() {
    this.bubble?.destroy();
    const line = this.level.intro[this.lineIdx];
    this.bubble = null;
    // typewriter
    let shown = '';
    this.typing = true;
    const chars = [...line];
    this.typeEvent = this.time.addEvent({
      delay: 28,
      repeat: chars.length - 1,
      callback: () => {
        shown += chars[shown.length];
        if (shown.length % 2) sfx.blip();
        this.bubble?.destroy();
        this.bubble = speechBubble(this, 600, 270, shown, { size: 28, wrap: 440 });
        if (shown.length === chars.length) this.typing = false;
      },
    });
    this.tweens.add({ targets: this.portrait, angle: { from: -4, to: 4 }, yoyo: true, duration: 120, repeat: 1 });
  }

  advance() {
    if (this.done) return;
    if (this.typing) {
      // finish the line instantly
      this.typeEvent?.remove();
      this.typing = false;
      this.bubble?.destroy();
      this.bubble = speechBubble(this, 600, 270, this.level.intro[this.lineIdx], { size: 28, wrap: 440 });
      return;
    }
    this.lineIdx++;
    if (this.lineIdx < this.level.intro.length) {
      this.showLine();
    } else {
      this.showTitleCard();
    }
  }

  showTitleCard() {
    this.done = true;
    this.bubble?.destroy();
    this.hint.destroy();
    const overlay = fullRect(this, 0x000000, 0).setDepth(10);
    this.tweens.add({ targets: overlay, fillAlpha: 0.85, duration: 250 });
    const [before, item] = splitTitle(this.level.title);
    const t1 = text(this, WIDTH / 2, HEIGHT / 2 - 40, before, 44, { stroke: '#000', strokeThickness: 6 }).setDepth(11).setScale(0);
    const t2 = text(this, WIDTH / 2, HEIGHT / 2 + 30, item, 84, { color: COLORS.goldText, stroke: '#000', strokeThickness: 10 }).setDepth(11).setScale(0);
    this.tweens.add({ targets: t1, scale: 1, duration: 300, ease: 'Back.out' });
    this.tweens.add({ targets: t2, scale: 1, duration: 350, delay: 250, ease: 'Back.out' });
    this.time.delayedCall(250, () => sfx.slam());
    this.cameras.main.shake(200, 0.004, false, null);
    this.time.delayedCall(1900, () => {
      this.cameras.main.fadeOut(250);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Room', { levelIndex: this.levelIndex }));
    });
  }
}

function splitTitle(title) {
  const m = title.match(/^(.*\bhis)\s+(.+)$/i);
  return m ? [m[1], m[2]] : [title, ''];
}
