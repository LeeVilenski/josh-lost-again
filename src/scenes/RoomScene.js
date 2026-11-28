import Phaser from 'phaser';
import { WIDTH, HEIGHT, COLORS, formatTime } from '../lib/theme.js';
import { text, button, speechBubble } from '../lib/ui.js';
import { drawFurniture } from '../lib/furniture.js';
import { LEVELS } from '../levels/index.js';

const FLOOR_TOP = 150;
const FLOOR_BOTTOM = 616;
const WALL_SIDE = 26;
const SPEED = 230;
const SEARCH_RANGE = 48;
const JOSH_SCALE = 0.66;

/** Works out the star score. Shared with the HUD so players can see what they'll get. */
export function calcStars(level, timeMs, wrong, hintsUsed) {
  let s = 3;
  if (timeMs > level.parTimeSec * 1000) s--;
  if (wrong > level.maxWrongSearches) s--;
  s -= hintsUsed;
  return Phaser.Math.Clamp(s, 1, 3);
}

export default class RoomScene extends Phaser.Scene {
  constructor() {
    super('Room');
  }

  init(data) {
    this.levelIndex = data.levelIndex ?? 0;
    this.level = LEVELS[this.levelIndex];
    this.wrong = 0;
    this.hintsUsed = 0;
    this.found = false;
    this.target = null;
    this.pendingSearch = null;
    this.facing = new Phaser.Math.Vector2(0, -1);
    this.bubble = null;
    this.searchables = [];
    this.lastStars = -1;
  }

  create() {
    this.cameras.main.fadeIn(250);
    this.drawRoom();
    this.buildFurniture();
    this.buildJosh();
    if (this.level.dark) this.buildDarkness();
    this.buildHud();
    this.buildInput();
    this.startedAt = this.time.now;
  }

  // ---------- Room ----------

  drawRoom() {
    const g = this.add.graphics().setDepth(0);
    // floorboards
    g.fillStyle(0xb98a5e, 1).fillRect(0, FLOOR_TOP, WIDTH, HEIGHT - FLOOR_TOP);
    g.lineStyle(2, 0x9c7049, 1);
    for (let y = FLOOR_TOP + 34; y < HEIGHT; y += 34) g.lineBetween(0, y, WIDTH, y);
    for (let row = 0; row * 34 + FLOOR_TOP < HEIGHT; row++) {
      for (let x = (row % 2) * 90; x < WIDTH; x += 180) {
        g.lineBetween(x, FLOOR_TOP + row * 34, x, FLOOR_TOP + row * 34 + 34);
      }
    }
    // back wall + stripes
    g.fillStyle(0xe9dcc4, 1).fillRect(0, 0, WIDTH, FLOOR_TOP);
    g.fillStyle(0xdccdb2, 1);
    for (let x = 0; x < WIDTH; x += 40) g.fillRect(x, 0, 18, FLOOR_TOP);
    g.fillStyle(0xf6f0e3, 1).fillRect(0, FLOOR_TOP - 12, WIDTH, 12); // skirting
    // window (night)
    g.fillStyle(0xf6f0e3, 1).fillRect(520, 44, 84, 76);
    g.fillStyle(0x1b2340, 1).fillRect(526, 50, 72, 64);
    g.fillStyle(0xf8f3d0, 1).fillCircle(580, 66, 8);
    g.fillStyle(0xf6f0e3, 1).fillRect(560, 50, 4, 64).fillRect(526, 80, 72, 4);
    // side + bottom walls
    g.fillStyle(0x5a4a3e, 1).fillRect(0, 0, WALL_SIDE, HEIGHT).fillRect(WIDTH - WALL_SIDE, 0, WALL_SIDE, HEIGHT);
    g.fillRect(0, FLOOR_BOTTOM + 8, WIDTH, HEIGHT);
    // front door gap
    g.fillStyle(0x8c6a4e, 1).fillRect(760, FLOOR_BOTTOM + 8, 110, HEIGHT);
    this.physics.world.setBounds(WALL_SIDE + 4, FLOOR_TOP, WIDTH - (WALL_SIDE + 4) * 2, FLOOR_BOTTOM - FLOOR_TOP);
  }

  buildFurniture() {
    this.solids = [];
    for (const item of this.level.furniture) {
      const { visual, solid, graphics } = drawFurniture(this, item);
      const footprint = new Phaser.Geom.Rectangle(item.x - item.w / 2, item.y - item.h / 2, item.w, item.h);
      if (solid) {
        const z = this.add.zone(item.x, item.y, item.w, item.h);
        this.physics.add.existing(z, true);
        this.solids.push(z);
      }
      if (item.lines?.length) {
        const s = { item, visual, footprint, graphics, searched: false };
        const hit = this.add.zone(visual.centerX, visual.centerY, visual.width, visual.height).setInteractive({ useHandCursor: true });
        hit.on('pointerdown', () => this.onTapSearchable(s));
        s.hit = hit;
        this.searchables.push(s);
      }
    }
    this.highlight = this.add.graphics().setDepth(8002);
    this.prompt = text(this, 0, 0, '', 16, { color: '#ffffff', stroke: '#000000', strokeThickness: 4 }).setDepth(9001).setVisible(false);
    this.ticks = this.add.container(0, 0).setDepth(8003);
  }

  buildJosh() {
    const { x, y } = this.level.spawn;
    this.feet = this.add.zone(x, y, 34, 14);
    this.physics.add.existing(this.feet);
    this.feet.body.setCollideWorldBounds(true);
    this.physics.add.collider(this.feet, this.solids);

    this.shadow = this.add.ellipse(x, y + 4, 52, 14, 0x000000, 0.25);
    this.josh = this.add.image(x, y + 6, 'josh').setOrigin(0.5, 1).setScale(JOSH_SCALE);
    this.josh.setInteractive({ useHandCursor: true });
    this.josh.on('pointerdown', () => this.patDown());
  }

  buildDarkness() {
    this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x05070f, 0.42).setDepth(8000);
    this.beam = this.add.graphics().setDepth(8001).setBlendMode(Phaser.BlendModes.ADD);
  }

  // ---------- HUD ----------

  buildHud() {
    const g = this.add.graphics().setDepth(10000);
    g.fillStyle(0x000000, 0.55).fillRect(0, 0, WIDTH, 46);
    text(this, 16, 23, `${this.level.number}. ${this.level.title}`, 20, { originX: 0 }).setDepth(10001);
    this.timerText = text(this, 560, 23, '0.0s', 22, { color: COLORS.goldText }).setDepth(10001);
    this.starText = text(this, 650, 23, '', 22, { color: COLORS.goldText, originX: 0 }).setDepth(10001);
    this.hintBtn = button(this, 820, 23, 'Hint (H)', () => this.useHint(), { width: 120, height: 34, size: 17, fill: 0x5b6ea8 }).setDepth(10001);
    button(this, 916, 23, '✕', () => this.scene.start('Title'), { width: 44, height: 34, size: 18, fill: 0x55596a }).setDepth(10001);
  }

  updateHud() {
    const ms = this.elapsed();
    this.timerText.setText(formatTime(ms));
    const s = calcStars(this.level, ms, this.wrong, this.hintsUsed);
    if (s !== this.lastStars) {
      this.lastStars = s;
      this.starText.setText('★'.repeat(s) + '☆'.repeat(3 - s));
    }
  }

  elapsed() {
    return (this.foundAt ?? this.time.now) - this.startedAt;
  }

  // ---------- Input ----------

  buildInput() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D,E,F,H,SPACE');
    this.input.keyboard.on('keydown-E', () => this.searchNearest());
    this.input.keyboard.on('keydown-SPACE', () => this.searchNearest());
    this.input.keyboard.on('keydown-F', () => this.patDown());
    this.input.keyboard.on('keydown-H', () => this.useHint());
    this.input.keyboard.on('keydown-ESC', () => this.scene.start('Title'));

    // Tap the floor to walk there
    this.input.on('pointerdown', (p, over) => {
      if (this.found || over.length) return;
      if (p.y < FLOOR_TOP - 10) return;
      this.pendingSearch = null;
      this.setTarget(p.worldX, p.worldY);
    });
  }

  setTarget(x, y) {
    const b = this.physics.world.bounds;
    this.target = new Phaser.Math.Vector2(Phaser.Math.Clamp(x, b.x + 18, b.right - 18), Phaser.Math.Clamp(y, b.y + 8, b.bottom - 8));
    this.lastProgress = { dist: Infinity, at: this.time.now };
  }

  onTapSearchable(s) {
    if (this.found) return;
    if (this.distanceTo(s) <= SEARCH_RANGE) {
      this.search(s);
      return;
    }
    // walk to the nearest edge of it, then search on arrival
    const fp = s.footprint;
    const tx = Phaser.Math.Clamp(this.feet.x, fp.left, fp.right);
    const ty = this.feet.y < fp.top ? fp.top - 20 : this.feet.y > fp.bottom ? fp.bottom + 20 : this.feet.y;
    const tx2 = this.feet.x < fp.left ? fp.left - 24 : this.feet.x > fp.right ? fp.right + 24 : tx;
    this.pendingSearch = s;
    this.setTarget(tx2, ty);
  }

  distanceTo(s) {
    const fp = s.footprint;
    const cx = Phaser.Math.Clamp(this.feet.x, fp.left, fp.right);
    const cy = Phaser.Math.Clamp(this.feet.y, fp.top, fp.bottom);
    return Phaser.Math.Distance.Between(this.feet.x, this.feet.y, cx, cy);
  }

  nearestSearchable() {
    let best = null;
    let bestD = SEARCH_RANGE;
    for (const s of this.searchables) {
      const d = this.distanceTo(s);
      if (d <= bestD) {
        best = s;
        bestD = d;
      }
    }
    return best;
  }

  // ---------- Loop ----------

  update(time) {
    const body = this.feet.body;
    if (this.found) {
      body.setVelocity(0, 0);
      this.syncJosh(time, false);
      return;
    }

    const k = this.keys;
    const c = this.cursors;
    let vx = (c.left.isDown || k.A.isDown ? -1 : 0) + (c.right.isDown || k.D.isDown ? 1 : 0);
    let vy = (c.up.isDown || k.W.isDown ? -1 : 0) + (c.down.isDown || k.S.isDown ? 1 : 0);

    if (vx || vy) {
      this.target = null;
      this.pendingSearch = null;
    } else if (this.target) {
      const dx = this.target.x - this.feet.x;
      const dy = this.target.y - this.feet.y;
      const d = Math.hypot(dx, dy);
      if (this.pendingSearch && this.distanceTo(this.pendingSearch) <= SEARCH_RANGE) {
        const s = this.pendingSearch;
        this.target = null;
        this.pendingSearch = null;
        this.search(s);
      } else if (d < 6) {
        this.target = null;
      } else {
        vx = dx / d;
        vy = dy / d;
        // stuck on furniture? give up after a moment
        if (d < this.lastProgress.dist - 2) this.lastProgress = { dist: d, at: time };
        else if (time - this.lastProgress.at > 450) {
          this.target = null;
          this.pendingSearch = null;
        }
      }
    }

    const v = new Phaser.Math.Vector2(vx, vy);
    const moving = v.lengthSq() > 0;
    if (moving) {
      v.normalize();
      this.facing.copy(v);
      body.setVelocity(v.x * SPEED, v.y * SPEED);
    } else {
      body.setVelocity(0, 0);
    }

    this.syncJosh(time, moving);
    this.updateHighlight();
    this.updateHud();
  }

  syncJosh(time, moving) {
    const bob = moving ? Math.abs(Math.sin(time / 75)) * -5 : 0;
    this.josh.setPosition(this.feet.x, this.feet.y + 6 + bob);
    this.josh.setAngle(moving ? Math.sin(time / 75) * 4 : 0);
    if (Math.abs(this.facing.x) > 0.2) this.josh.setFlipX(this.facing.x < 0);
    this.josh.setDepth(this.feet.y + 8);
    this.shadow.setPosition(this.feet.x, this.feet.y + 4).setDepth(this.feet.y - 1);
    this.bubble?.setPosition(this.bubbleX(), this.bubbleY());
    this.drawBeam();
  }

  handPoint() {
    const dx = 41 * JOSH_SCALE * (this.josh.flipX ? -1 : 1);
    return { x: this.josh.x + dx, y: this.josh.y - 92 * JOSH_SCALE };
  }

  drawBeam() {
    if (!this.beam) return;
    const { x, y } = this.handPoint();
    const ang = Math.atan2(this.facing.y, this.facing.x);
    this.beam.clear();
    for (const [len, spread, alpha] of [[260, 0.36, 0.13], [190, 0.22, 0.16]]) {
      this.beam.fillStyle(0xfff1a8, alpha);
      this.beam.fillTriangle(
        x, y,
        x + Math.cos(ang - spread) * len, y + Math.sin(ang - spread) * len,
        x + Math.cos(ang + spread) * len, y + Math.sin(ang + spread) * len,
      );
    }
    this.beam.fillStyle(0xfff6c8, 0.35).fillCircle(x, y, 9);
  }

  updateHighlight() {
    const s = this.nearestSearchable();
    this.highlight.clear();
    if (!s) {
      this.prompt.setVisible(false);
      return;
    }
    const r = s.visual;
    this.highlight.lineStyle(3, 0xfff1a8, 0.9).strokeRoundedRect(r.x, r.y, r.width, r.height, 10);
    this.prompt.setText(`E / tap: search ${s.item.name}`).setPosition(Phaser.Math.Clamp(r.centerX, 110, WIDTH - 110), r.bottom + 14).setVisible(true);
  }

  // ---------- Actions ----------

  searchNearest() {
    if (this.found) return;
    const s = this.nearestSearchable();
    if (s) this.search(s);
    else this.say("There's nothing to search here. Try getting closer to something.");
  }

  search(s) {
    if (this.found) return;
    if (s.item.id === this.level.hiddenIn) {
      this.onFound(s);
      return;
    }
    // little rummage wobble
    this.tweens.add({ targets: s.graphics, x: { from: -3, to: 3 }, yoyo: true, repeat: 2, duration: 50, onComplete: () => s.graphics.setX(0) });
    if (s.searched) {
      this.say(`You've already checked ${s.item.name}, Josh. Still nothing.`);
      return;
    }
    s.searched = true;
    this.wrong++;
    this.say(Phaser.Utils.Array.GetRandom(s.item.lines));
    const tick = text(this, s.visual.right - 6, s.visual.y + 8, '✓', 22, { color: '#7be08a', stroke: '#000', strokeThickness: 4 });
    this.ticks.add(tick);
  }

  patDown() {
    if (this.found) return;
    this.tweens.add({ targets: this.josh, scaleX: JOSH_SCALE * 1.08, scaleY: JOSH_SCALE * 0.94, yoyo: true, duration: 90, repeat: 1 });
    if (this.level.hiddenIn === 'josh') {
      this.onFound(null);
      return;
    }
    this.wrong++;
    this.say(this.level.selfSearchLine || 'Pockets: lint. Just lint.');
  }

  useHint() {
    if (this.found) return;
    if (this.hintsUsed >= this.level.hints.length) {
      this.narrate("That's all the hints. You're on your own, Josh.");
      return;
    }
    const line = this.level.hints[this.hintsUsed];
    this.hintsUsed++;
    this.narrate(line);
    if (this.hintsUsed === this.level.hints.length) this.showArrow();
    this.updateHud();
  }

  showArrow() {
    this.arrow?.destroy();
    const target = this.level.hiddenIn === 'josh' ? this.josh : this.searchables.find((s) => s.item.id === this.level.hiddenIn)?.visual;
    if (!target) return;
    const arrow = text(this, 0, 0, '▼', 40, { color: COLORS.goldText, stroke: '#000', strokeThickness: 6 }).setDepth(9500);
    this.arrow = arrow;
    let bounce = 0;
    this.arrowEvent = this.time.addEvent({
      delay: 16,
      loop: true,
      callback: () => {
        bounce += 0.15;
        const x = target === this.josh ? this.josh.x : target.centerX;
        const y = (target === this.josh ? this.josh.y - 130 : target.y - 20) + Math.sin(bounce) * 8;
        arrow.setPosition(x, y);
      },
    });
  }

  // ---------- Speech ----------

  bubbleX() {
    return Phaser.Math.Clamp(this.josh.x, 190, WIDTH - 190);
  }

  /** Above Josh's head, but never under the HUD bar. */
  bubbleY() {
    return Math.max(this.josh.y - 118, (this.bubble?.bubbleHeight ?? 60) + 54);
  }

  say(line) {
    this.bubble?.destroy();
    this.bubbleTimer?.remove();
    this.bubble = speechBubble(this, this.bubbleX(), this.josh.y - 118, line, { size: 17, wrap: 300 }).setDepth(9000);
    this.bubble.setY(this.bubbleY());
    this.bubbleTimer = this.time.delayedCall(2600 + line.length * 25, () => {
      this.bubble?.destroy();
      this.bubble = null;
    });
  }

  narrate(line) {
    this.narration?.destroy();
    const t = text(this, 0, 0, line, 20, { color: COLORS.ink, wrap: 560 });
    const w = t.width + 40;
    const h = t.height + 22;
    const g = this.add.graphics();
    g.fillStyle(COLORS.gold, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    g.lineStyle(3, 0x000000, 0.6).strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
    const c = this.add.container(WIDTH / 2, 82, [g, t]).setDepth(9800).setScale(0);
    this.narration = c;
    this.tweens.add({ targets: c, scale: 1, duration: 200, ease: 'Back.out' });
    this.tweens.add({ targets: c, alpha: 0, delay: 3800, duration: 300, onComplete: () => c.destroy() });
  }

  // ---------- Found it! ----------

  onFound(s) {
    this.found = true;
    this.foundAt = this.time.now;
    this.updateHud();
    this.target = null;
    this.highlight.clear();
    this.prompt.setVisible(false);
    this.bubble?.destroy();
    this.arrow?.destroy();
    this.arrowEvent?.remove();
    this.narration?.destroy();

    const timeMs = this.elapsed();
    const result = {
      levelIndex: this.levelIndex,
      timeMs,
      wrong: this.wrong,
      hintsUsed: this.hintsUsed,
      stars: calcStars(this.level, timeMs, this.wrong, this.hintsUsed),
    };

    // spotlight moment
    const dim = this.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH, HEIGHT, 0x000000, 0).setDepth(9600);
    this.tweens.add({ targets: dim, fillAlpha: 0.7, duration: 300 });
    const spot = s ? { x: s.visual.centerX, y: s.visual.centerY } : this.handPoint();
    if (!s) {
      this.josh.setDepth(9700);
      this.shadow.setDepth(9699);
      this.beam?.setDepth(9701);
    } else {
      s.graphics.setDepth(9700);
    }
    const ring = this.add.circle(spot.x, spot.y, 10, COLORS.gold, 0).setStrokeStyle(5, COLORS.gold).setDepth(9702);
    this.tweens.add({ targets: ring, radius: 60, alpha: { from: 1, to: 0 }, duration: 700, repeat: 2 });
    this.tweens.add({ targets: this.josh, y: this.josh.y - 18, yoyo: true, duration: 160, repeat: 2, ease: 'Quad.out' });
    text(this, Phaser.Math.Clamp(spot.x, 170, WIDTH - 170), Math.max(spot.y - 90, 110), 'FOUND IT!', 46, { color: COLORS.goldText, stroke: '#000', strokeThickness: 8 }).setDepth(9703);

    const caption = text(this, WIDTH / 2, HEIGHT - 110, this.level.foundCaption, 28, { stroke: '#000', strokeThickness: 6, wrap: 820 }).setDepth(9703).setAlpha(0);
    this.tweens.add({ targets: caption, alpha: 1, delay: 500, duration: 300 });

    const go = () => {
      if (this.leaving) return;
      this.leaving = true;
      this.cameras.main.fadeOut(250);
      this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Results', result));
    };
    this.time.delayedCall(1200, () => {
      this.input.once('pointerdown', go);
      this.input.keyboard.once('keydown', go);
    });
    this.time.delayedCall(4200, go);
  }
}

