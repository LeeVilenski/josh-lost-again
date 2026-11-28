import Phaser from 'phaser';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    // SVGs are rasterised at these sizes. Bump them up if you want crisper art.
    this.load.svg('josh', 'assets/josh.svg', { width: 120, height: 170 });
    this.load.svg('josh-portrait', 'assets/josh-portrait.svg', { width: 300, height: 320 });
  }

  create() {
    this.scene.start('Title');
  }
}
