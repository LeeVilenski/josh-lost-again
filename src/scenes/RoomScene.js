import Phaser from 'phaser';
import { WIDTH, HEIGHT, COLORS, formatTime } from '../lib/theme.js';
import { text, button, speechBubble } from '../lib/ui.js';
import { drawFurniture } from '../lib/furniture.js';
import { drawRoom, roomExtras, FLOOR_TOP, FLOOR_BOTTOM, WALL_SIDE } from '../lib/rooms.js';
import { joshKey, TEX_SCALE, HAND_SPOT, JOSH_W, JOSH_H } from '../lib/josh-art.js';
import { sfx, isMuted, toggleMuted } from '../lib/sfx.js';
import { LEVELS } from '../levels/index.js';
import { fullRect, centreStage, margins, BLEED } from '../lib/layout.js';

const SPEED = 230;
const SEARCH_RANGE = 48;
const JOSH_SCALE = 0.66; // size on screen relative to the 120 x 170 art
const JOSH_DISPLAY = JOSH_SCALE / TEX_SCALE;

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
    // Phaser reuses scene objects, so clear anything left over from the last play
    this.foundAt = undefined;
    this.leaving = false;
    this.beam = null;
    this.arrow = null;
    this.narration = null;
    this.slide = null;
    this.roomMarginX = undefined;
    this.roomObjects = null;
  }

  create() {
    this.cameras.main.fadeIn(250);
    this.drawRoom();
    this.buildFurniture();
    this.buildJosh();
    if (this.level.dark) this.buildDarkness();
    this.buildHud();
    // Wide screens: the walls carry on past the room and the HUD spreads to the screen edges
    centreStage(this, this.wallColor, (m) => {
      this.paintRoom(m);
      this.layoutHud(m);
    });
    this.buildInput();
    this.startedAt = this.time.now;
  }

  // ---------- Room ----------

  drawRoom() {
    this.paintRoom(margins(this));
    roomExtras(this, this.level.roomStyle);
  }

  /** (Re)draws the floor and walls, wide enough to fill the screen, and sets where Josh can walk. */
  paintRoom(m) {
    if (this.roomMarginX === m.x) return;
    this.roomMarginX = m.x;
    this.roomObjects?.forEach((o) => o.destroy());
    const room = drawRoom(this, this.level.roomStyle || 'living', m.x);
    this.roomObjects = room.objects;
    this.wallColor = room.wallColor;
    this.cameras.main.setBackgroundColor(room.wallColor);
    const pad = WALL_SIDE + 4;
    this.physics.world.setBounds(room.left + pad, FLOOR_TOP, room.right - room.left - pad * 2, FLOOR_BOTTOM - FLOOR_TOP);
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
      if (item.running) this.addExhaust(item, graphics);
      if (item.lines?.length || item.id === this.level.hiddenIn) {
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

  /** A car with its engine running: it shudders and puffs exhaust. */
  addExhaust(item, graphics) {
    this.tweens.add({ targets: graphics, y: { from: 0, to: 1.2 }, duration: 60, yoyo: true, repeat: -1 });
    const ex = item.x - item.w / 2 - 8;
    const ey = item.y + item.h / 2 - 10;
    this.time.addEvent({
      delay: 260,
      loop: true,
      callback: () => {
        const puff = this.add.circle(ex, ey, 5, 0xd9d9de, 0.7).setDepth(item.y + item.h / 2 + 1);
        this.tweens.add({ targets: puff, x: ex - 8 - Math.random() * 14, y: ey - 40 - Math.random() * 20, radius: 12, alpha: 0, duration: 900, onComplete: () => puff.destroy() });
      },
    });
  }

  buildJosh() {
    const { x, y } = this.level.spawn;
    this.feet = this.add.zone(x, y, 34, 14);
    this.physics.add.existing(this.feet);
    this.feet.body.setCollideWorldBounds(true);
    this.physics.add.collider(this.feet, this.solids);

    this.shadow = this.add.ellipse(x, y + 4, 52, 14, 0x000000, 0.25);
    this.josh = this.add.image(x, y + 6, joshKey(this.level.look)).setOrigin(0.5, 1).setScale(JOSH_DISPLAY);
    this.josh.setInteractive({ useHandCursor: true });
    this.josh.on('pointerdown', () => this.patDown());
  }

  buildDarkness() {
    fullRect(this, 0x05070f, 0.42).setDepth(8000);
    // Only Josh holding his phone up gets a torch beam
    if ((this.level.look?.hand || 'phone') !== 'phone') return;
    this.beam = this.add.graphics().setDepth(8001).setBlendMode(Phaser.BlendModes.ADD);
  }

  // ---------- HUD ----------

  buildHud() {
    const g = this.add.graphics().setDepth(10000);
    g.fillStyle(0x000000, 0.55).fillRect(-BLEED, -BLEED, WIDTH + BLEED * 2, BLEED + 46);
    this.hudTitle = text(this, 16, 23, `${this.level.number}. ${this.level.title}`, 20, { originX: 0 }).setDepth(10001);
    this.timerText = text(this, 480, 23, '0.0s', 22, { color: COLORS.goldText }).setDepth(10001);
    this.starText = text(this, 540, 23, '', 22, { color: COLORS.goldText, originX: 0 }).setDepth(10001);
    const muteLabel = () => (isMuted() ? 'Sound off' : 'Sound on');
    const muteBtn = button(this, 703, 23, muteLabel(), () => {
      toggleMuted();
      muteBtn.list[2].setText(muteLabel());
    }, { width: 96, height: 34, size: 14, fill: 0x55596a }).setDepth(10001);
    this.muteBtn = muteBtn;
    this.hintBtn = button(this, 820, 23, 'Hint (H)', () => this.useHint(), { width: 120, height: 34, size: 17, fill: 0x5b6ea8 }).setDepth(10001);
    this.closeBtn = button(this, 916, 23, '✕', () => this.scene.start('Title'), { width: 44, height: 34, size: 18, fill: 0x55596a }).setDepth(10001);
  }

  /** Pushes the HUD out to the screen edges when the screen is wider than the room. */
  layoutHud(m) {
    const top = 23 - m.y;
    this.hudTitle.setPosition(16 - m.x, top);
    this.timerText.setY(top);
    this.starText.setY(top);
    this.muteBtn.setPosition(703 + m.x, top);
    this.hintBtn.setPosition(820 + m.x, top);
    this.closeBtn.setPosition(916 + m.x, top);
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
    this.keys = this.input.keyboard.addKeys('W,A,S,D,E,F,H,M,SPACE');
    this.input.keyboard.on('keydown-M', () => {
      toggleMuted();
      this.muteBtn.list[2].setText(isMuted() ? 'Sound off' : 'Sound on');
    });
    this.input.keyboard.on('keydown-E', () => this.searchNearest());
    this.input.keyboard.on('keydown-SPACE', () => this.searchNearest());
    this.input.keyboard.on('keydown-F', () => this.patDown());
    this.input.keyboard.on('keydown-H', () => this.useHint());
    this.input.keyboard.on('keydown-ESC', () => this.scene.start('Title'));

    // Tap the floor to walk there
    this.input.on('pointerdown', (p, over) => {
      if (this.found || over.length) return;
      if (p.worldY < FLOOR_TOP - 10) return;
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
        // Bumped into furniture? Slide along it for a moment instead of pushing into it.
        const t = body.touching;
        const bl = body.blocked;
        if (((t.left || bl.left) && vx < 0) || ((t.right || bl.right) && vx > 0)) {
          this.slide = { vx: 0, vy: Math.abs(dy) > 2 ? Math.sign(dy) : -1, until: time + 260 };
        } else if (((t.up || bl.up) && vy < 0) || ((t.down || bl.down) && vy > 0)) {
          this.slide = { vx: Math.abs(dx) > 2 ? Math.sign(dx) : 1, vy: 0, until: time + 260 };
        }
        if (this.slide && time < this.slide.until) {
          vx = this.slide.vx;
          vy = this.slide.vy;
        }
        // stuck on furniture? give up after a moment
        if (d < this.lastProgress.dist - 2) this.lastProgress = { dist: d, at: time };
        else if (time - this.lastProgress.at > 700) {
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

  /** A point on Josh, given in the 120 x 170 sprite art's coordinates, converted to the screen. */
  joshPoint({ x, y }) {
    const dx = (x - JOSH_W / 2) * JOSH_SCALE * (this.josh.flipX ? -1 : 1);
    return { x: this.josh.x + dx, y: this.josh.y - (JOSH_H - y) * JOSH_SCALE };
  }

  handPoint() {
    return this.joshPoint(HAND_SPOT);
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
    else {
      sfx.nope();
      this.say("There's nothing to search here. Try getting closer to something.");
    }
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
      sfx.recheck();
      this.say(`You've already checked ${s.item.name}, Josh. Still nothing.`);
      return;
    }
    s.searched = true;
    this.wrong++;
    sfx.rummage();
    this.say(Phaser.Utils.Array.GetRandom(s.item.lines));
    const tick = text(this, s.visual.right - 6, s.visual.y + 8, '✓', 22, { color: '#7be08a', stroke: '#000', strokeThickness: 4 });
    this.ticks.add(tick);
  }

  patDown() {
    if (this.found) return;
    sfx.pat();
    this.tweens.add({ targets: this.josh, scaleX: JOSH_DISPLAY * 1.08, scaleY: JOSH_DISPLAY * 0.94, yoyo: true, duration: 90, repeat: 1 });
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
      sfx.nope();
      this.narrate("That's all the hints. You're on your own, Josh.");
      return;
    }
    const line = this.level.hints[this.hintsUsed];
    this.hintsUsed++;
    sfx.trombone();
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
    sfx.found();

    const timeMs = this.elapsed();
    const result = {
      levelIndex: this.levelIndex,
      timeMs,
      wrong: this.wrong,
      hintsUsed: this.hintsUsed,
      stars: calcStars(this.level, timeMs, this.wrong, this.hintsUsed),
    };

    // spotlight moment
    const dim = fullRect(this, 0x000000, 0).setDepth(9600);
    this.tweens.add({ targets: dim, fillAlpha: 0.7, duration: 300 });
    const spot = s ? { x: s.visual.centerX, y: s.visual.centerY } : this.joshPoint(this.level.joshSpot || HAND_SPOT);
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

