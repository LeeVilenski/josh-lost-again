import Phaser from 'phaser';
import { LEVELS } from '../levels/index.js';
import { joshSvg, joshKey, JOSH_W, JOSH_H, TEX_SCALE } from '../lib/josh-art.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    // SVGs are rasterised at these sizes. Bump them up if you want crisper art.
    this.load.svg('josh-portrait', 'assets/josh-portrait.svg', { width: 300, height: 320 });

    // One in-game Josh texture per distinct look (glasses on head, backpack on, etc.)
    const looks = new Map();
    for (const lvl of LEVELS) looks.set(joshKey(lvl.look), lvl.look || {});
    for (const [key, look] of looks) {
      const url = URL.createObjectURL(new Blob([joshSvg(look)], { type: 'image/svg+xml' }));
      this.load.svg(key, url, { width: JOSH_W * TEX_SCALE, height: JOSH_H * TEX_SCALE });
    }
  }

  create() {
    this.scene.start('Title');
  }
}
