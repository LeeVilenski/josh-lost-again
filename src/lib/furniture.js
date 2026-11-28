// Simple 3/4 top-down furniture drawn with Phaser Graphics.
// Each piece is described in level JSON by: type, x, y (centre of its floor footprint), w, h (footprint size).
// The drawing extends upwards by the type's "tall" value so things look like they have height.
import Phaser from 'phaser';

const shade = (hex, amt) => {
  const c = Phaser.Display.Color.IntegerToColor(hex);
  const f = (v) => Phaser.Math.Clamp(Math.round(v * (1 + amt)), 0, 255);
  return Phaser.Display.Color.GetColor(f(c.red), f(c.green), f(c.blue));
};

function box(g, x, y, w, h, tall, color) {
  const left = x - w / 2;
  const topY = y - h / 2 - tall;
  // front face
  g.fillStyle(shade(color, -0.28), 1).fillRect(left, y + h / 2 - tall, w, tall);
  // top face
  g.fillStyle(color, 1).fillRect(left, topY, w, h);
  g.lineStyle(2, shade(color, -0.45), 1).strokeRect(left, topY, w, h + tall);
}

const DRAW = {
  sofa: { tall: 20, draw(g, { x, y, w, h }) {
    // Seen from behind (it faces the telly), so the backrest is at the front.
    const col = 0x5b6ea8;
    box(g, x, y, w, h, 20, col);
    // seat cushions
    g.fillStyle(shade(col, 0.12), 1);
    const n = Math.max(2, Math.round(w / 90));
    const cw = (w - 36) / n;
    for (let i = 0; i < n; i++) g.fillRoundedRect(x - w / 2 + 18 + i * cw + 3, y - h / 2 - 16, cw - 6, h - 20, 6);
    // arms
    g.fillStyle(shade(col, -0.18), 1);
    g.fillRoundedRect(x - w / 2 - 6, y - h / 2 - 30, 22, h + 30, 8);
    g.fillRoundedRect(x + w / 2 - 16, y - h / 2 - 30, 22, h + 30, 8);
    // backrest
    g.fillStyle(shade(col, -0.08), 1).fillRoundedRect(x - w / 2 + 6, y + h / 2 - 46, w - 12, 46, 10);
    g.lineStyle(2, shade(col, -0.4), 1).strokeRoundedRect(x - w / 2 + 6, y + h / 2 - 46, w - 12, 46, 10);
  } },

  armchair: { tall: 30, draw(g, { x, y, w, h }) {
    const col = 0xc0773f;
    box(g, x, y, w, h, 30, col);
    g.fillStyle(shade(col, -0.12), 1).fillRoundedRect(x - w / 2, y - h / 2 - 54, w, 28, 8);
    g.fillStyle(shade(col, -0.2), 1);
    g.fillRoundedRect(x - w / 2 - 6, y - h / 2 - 40, 18, h + 40, 7);
    g.fillRoundedRect(x + w / 2 - 12, y - h / 2 - 40, 18, h + 40, 7);
    g.fillStyle(shade(col, 0.12), 1).fillRoundedRect(x - w / 2 + 14, y - h / 2 - 26, w - 28, h - 8, 6);
  } },

  table: { tall: 16, draw(g, { x, y, w, h }) {
    const col = 0xa9794d;
    g.fillStyle(shade(col, -0.4), 1);
    g.fillRect(x - w / 2 + 6, y + h / 2 - 16, 6, 16);
    g.fillRect(x + w / 2 - 12, y + h / 2 - 16, 6, 16);
    g.fillStyle(col, 1).fillRoundedRect(x - w / 2, y - h / 2 - 16, w, h, 6);
    g.fillStyle(shade(col, -0.25), 1).fillRect(x - w / 2, y + h / 2 - 18, w, 5);
    // mug + magazine
    g.fillStyle(0xf4f1ea, 1).fillCircle(x - w / 4, y - 18, 7);
    g.fillStyle(0x6b3b1f, 1).fillCircle(x - w / 4, y - 18, 4);
    g.fillStyle(0xe8613c, 1).fillRect(x + 6, y - 28, 30, 22);
    g.fillStyle(0xffffff, 0.8).fillRect(x + 10, y - 24, 22, 3);
  } },

  tv: { tall: 30, draw(g, { x, y, w, h }) {
    box(g, x, y, w, h, 30, 0x3b3b44);
    // screen
    g.fillStyle(0x111216, 1).fillRoundedRect(x - w * 0.4, y - h / 2 - 30 - 70, w * 0.8, 74, 4);
    g.fillStyle(0x2a3550, 1).fillRect(x - w * 0.4 + 6, y - h / 2 - 30 - 64, w * 0.8 - 12, 62);
    g.fillStyle(0xffffff, 0.08).fillTriangle(x - w * 0.4 + 6, y - h / 2 - 94, x, y - h / 2 - 94, x - w * 0.4 + 6, y - h / 2 - 50);
    g.fillStyle(0x111216, 1).fillRect(x - 8, y - h / 2 - 30 - 4, 16, 6);
  } },

  bookshelf: { tall: 110, draw(g, { x, y, w, h }) {
    const col = 0x7a5233;
    box(g, x, y, w, h, 110, col);
    const left = x - w / 2 + 6;
    const books = [0xe8613c, 0x5b6ea8, 0xf5c542, 0x6fae8a, 0xd9d2c3, 0x8c5aa8];
    for (let row = 0; row < 3; row++) {
      const sy = y + h / 2 - 110 + 6 + row * 34;
      g.fillStyle(shade(col, -0.5), 1).fillRect(left, sy, w - 12, 30);
      let bx = left + 2;
      let i = row * 2;
      while (bx < x + w / 2 - 16) {
        const bw = 8 + ((i * 7) % 6);
        const bh = 20 + ((i * 5) % 9);
        g.fillStyle(books[i % books.length], 1).fillRect(bx, sy + 30 - bh, bw, bh);
        bx += bw + 2;
        i++;
      }
    }
  } },

  plant: { tall: 26, draw(g, { x, y, w }) {
    g.fillStyle(0xb5683a, 1).fillRect(x - w / 2 + 4, y - 22, w - 8, 28);
    g.fillStyle(0x8e4f2b, 1).fillRect(x - w / 2 + 2, y - 26, w - 4, 8);
    const leaves = [[0, -60, 22], [-18, -44, 18], [18, -46, 18], [-8, -78, 15], [12, -72, 14]];
    leaves.forEach(([dx, dy, r], i) => {
      g.fillStyle(i % 2 ? 0x4f8a5b : 0x6fae6f, 1).fillCircle(x + dx, y + dy, r);
    });
  } },

  bin: { tall: 34, draw(g, { x, y, w }) {
    g.fillStyle(0x8d939e, 1).fillRect(x - w / 2, y - 34, w, 36);
    g.fillStyle(0x6b707a, 1).fillEllipse(x, y + 2, w, 12);
    g.fillStyle(0xb6bcc6, 1).fillEllipse(x, y - 34, w, 14);
    g.fillStyle(0xd9a24a, 1).fillRect(x - 10, y - 46, 22, 10); // pizza box poking out
  } },

  fridge: { tall: 120, draw(g, { x, y, w, h }) {
    box(g, x, y, w, h, 120, 0xe9edf0);
    const fy = y + h / 2 - 120;
    g.lineStyle(2, 0xb8c0c6, 1).lineBetween(x - w / 2, fy + 44, x + w / 2, fy + 44);
    g.fillStyle(0x9aa3aa, 1).fillRect(x + w / 2 - 12, fy + 14, 4, 22).fillRect(x + w / 2 - 12, fy + 54, 4, 34);
    // fridge magnets
    g.fillStyle(0xe8613c, 1).fillCircle(x - 10, fy + 20, 4);
    g.fillStyle(0xf5c542, 1).fillRect(x - 4, fy + 62, 14, 10);
  } },

  counter: { tall: 40, draw(g, { x, y, w, h }) {
    box(g, x, y, w, h, 40, 0xd8d2c4);
    g.fillStyle(0x8b6a4a, 1).fillRect(x - w / 2, y + h / 2 - 40, w, 40);
    g.lineStyle(2, 0x6a4f36, 1);
    for (let i = 1; i < 3; i++) g.lineBetween(x - w / 2 + (w / 3) * i, y + h / 2 - 38, x - w / 2 + (w / 3) * i, y + h / 2);
    // toaster
    g.fillStyle(0xc2c7cc, 1).fillRoundedRect(x - w / 4 - 18, y - h / 2 - 62, 36, 26, 6);
    g.fillStyle(0x333333, 1).fillRect(x - w / 4 - 10, y - h / 2 - 60, 6, 4).fillRect(x - w / 4 + 4, y - h / 2 - 60, 6, 4);
    // kettle
    g.fillStyle(0x3e4f6a, 1).fillRoundedRect(x + w / 4 - 12, y - h / 2 - 66, 26, 30, 8);
  } },

  coatrack: { tall: 0, draw(g, { x, y }) {
    g.fillStyle(0x4a3424, 1).fillRect(x - 3, y - 110, 6, 112);
    g.fillEllipse(x, y + 2, 34, 10);
    // coat
    g.fillStyle(0x33405a, 1).fillRoundedRect(x - 20, y - 104, 40, 64, 12);
    g.fillStyle(0x2a3550, 1).fillRect(x - 2, y - 100, 4, 56);
    g.fillStyle(0xe8613c, 1).fillRoundedRect(x + 8, y - 112, 16, 34, 6); // scarf
  } },

  rug: { tall: 0, solid: false, draw(g, { x, y, w, h }) {
    g.fillStyle(0xc75c4a, 1).fillRoundedRect(x - w / 2, y - h / 2, w, h, 14);
    g.lineStyle(4, 0xf2d6a2, 1).strokeRoundedRect(x - w / 2 + 10, y - h / 2 + 10, w - 20, h - 20, 10);
  } },
};

/** Draws a furniture item and returns { graphics, visual: Phaser.Geom.Rectangle, solid }. */
export function drawFurniture(scene, item) {
  const def = DRAW[item.type];
  if (!def) throw new Error(`Unknown furniture type "${item.type}"`);
  const g = scene.add.graphics();
  def.draw(g, item);
  // Rough visual bounds (for tap targets + highlight)
  const extra = { sofa: 34, armchair: 54, tv: 100, plant: 90, bin: 48, coatrack: 112 }[item.type] ?? def.tall;
  const visual = new Phaser.Geom.Rectangle(item.x - item.w / 2 - 6, item.y - item.h / 2 - extra, item.w + 12, item.h + extra + 4);
  g.setDepth(item.type === 'rug' ? 1 : item.y + item.h / 2);
  return { graphics: g, visual, solid: def.solid !== false };
}
