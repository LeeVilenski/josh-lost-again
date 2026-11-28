import Phaser from 'phaser';
import { WIDTH, HEIGHT, COLORS } from '../lib/theme.js';
import { text, button } from '../lib/ui.js';
import { sfx } from '../lib/sfx.js';
import finale from '../finale.json';
import { fullRect, centreStage } from '../lib/layout.js';

/** After the last level: an envelope, then a card from the mates. Text lives in src/finale.json. */
export default class FinaleScene extends Phaser.Scene {
  constructor() {
    super('Finale');
  }

  create() {
    this.cameras.main.fadeIn(300);
    centreStage(this, 0x2e2648);
    fullRect(this, 0x2e2648);
    this.opened = false;

    // envelope
    const env = this.add.container(WIDTH / 2, -200);
    const eg = this.add.graphics();
    eg.fillStyle(0x000000, 0.3).fillRoundedRect(-180, -110, 360, 230, 10);
    eg.fillStyle(0xfdf6e3, 1).fillRoundedRect(-180, -120, 360, 230, 10);
    eg.lineStyle(3, 0xc9b98f, 1).lineBetween(-180, -120, 0, 10).lineBetween(180, -120, 0, 10);
    eg.fillStyle(0xe8613c, 1).fillCircle(0, 10, 18);
    const to = text(this, 0, 70, finale.front || 'For Josh', 30, { color: COLORS.ink });
    const tape = this.add.rectangle(110, -120, 70, 22, 0xe9e4c9, 0.85).setAngle(18);
    env.add([eg, to, tape]);
    this.env = env;
    this.tweens.add({ targets: env, y: HEIGHT / 2 - 10, duration: 700, ease: 'Bounce.out' });

    text(this, WIDTH / 2, 50, 'It was taped to your back the whole time.', 24, { color: '#c9cfe0' });
    this.tapHint = text(this, WIDTH / 2, HEIGHT - 40, 'tap to open', 20, { color: COLORS.goldText });
    this.tweens.add({ targets: this.tapHint, alpha: 0.3, yoyo: true, repeat: -1, duration: 600 });

    const open = () => this.openCard();
    this.time.delayedCall(700, () => {
      this.input.once('pointerdown', open);
      this.input.keyboard.once('keydown', open);
    });
  }

  openCard() {
    if (this.opened) return;
    this.opened = true;
    this.tapHint.destroy();
    sfx.fanfare();
    this.tweens.add({ targets: this.env, y: HEIGHT + 300, angle: 12, duration: 500, ease: 'Back.in' });
    this.confetti();

    const cw = 620;
    const ch = 470;
    const card = this.add.container(WIDTH / 2, HEIGHT / 2 + 10).setScale(0, 1);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.3).fillRoundedRect(-cw / 2 + 6, -ch / 2 + 8, cw, ch, 16);
    g.fillStyle(0xfdf6e3, 1).fillRoundedRect(-cw / 2, -ch / 2, cw, ch, 16);
    g.lineStyle(4, COLORS.gold, 1).strokeRoundedRect(-cw / 2 + 12, -ch / 2 + 12, cw - 24, ch - 24, 12);
    const portrait = this.add.image(-cw / 2 + 92, -ch / 2 + 100, 'josh-portrait').setScale(0.42);
    const msg = text(this, 40, -24, finale.message, 17, { color: COLORS.ink, bold: false, wrap: cw - 220, lineSpacing: 5 });
    const names = (finale.from || []).join(', ');
    const sig = text(this, 40, ch / 2 - 56, names ? `Love from ${names}` : '', 22, { color: COLORS.accentText });
    card.add([g, portrait, msg, sig]);
    this.tweens.add({ targets: card, scaleX: 1, delay: 300, duration: 450, ease: 'Back.out' });

    this.time.delayedCall(1400, () => {
      button(this, WIDTH / 2, HEIGHT - 28, 'Menu', () => this.scene.start('Title'), { width: 160, height: 40, size: 18, fill: 0x55596a }).setDepth(20);
    });
  }

  confetti() {
    const cols = [0xe8613c, 0xf5c542, 0x6fae8a, 0x5b6ea8, 0xe8a0c0, 0xffffff];
    for (let i = 0; i < 90; i++) {
      const p = this.add.rectangle(Phaser.Math.Between(0, WIDTH), Phaser.Math.Between(-300, -10), 8, 14, cols[i % cols.length]).setDepth(10);
      this.tweens.add({
        targets: p,
        y: HEIGHT + 40,
        x: p.x + Phaser.Math.Between(-80, 80),
        angle: Phaser.Math.Between(-360, 360),
        duration: Phaser.Math.Between(1800, 3600),
        delay: Phaser.Math.Between(0, 1400),
        repeat: 1,
        onComplete: () => p.destroy(),
      });
    }
  }
}
