// Simple 3/4 top-down furniture drawn with Phaser Graphics.
// Each piece is described in level JSON by: type, x, y (centre of its floor footprint), w, h (footprint size).
// The drawing extends upwards by the type's "top" value (default: "tall") so things look like they have height.
// Optional per-item fields: "color" ("#rrggbb") recolours the main body; "keys": true (door) hangs keys in the lock;
// "running": true (car) puts the headlights on and makes it puff exhaust.
import Phaser from 'phaser';

const shade = (hex, amt) => {
  const c = Phaser.Display.Color.IntegerToColor(hex);
  const f = (v) => Phaser.Math.Clamp(Math.round(v * (1 + amt)), 0, 255);
  return Phaser.Display.Color.GetColor(f(c.red), f(c.green), f(c.blue));
};

const colorOf = (item, fallback) => (item.color ? parseInt(item.color.replace('#', ''), 16) : fallback);

function box(g, x, y, w, h, tall, color) {
  const left = x - w / 2;
  const topY = y - h / 2 - tall;
  // front face
  g.fillStyle(shade(color, -0.28), 1).fillRect(left, y + h / 2 - tall, w, tall);
  // top face
  g.fillStyle(color, 1).fillRect(left, topY, w, h);
  g.lineStyle(2, shade(color, -0.45), 1).strokeRect(left, topY, w, h + tall);
}

/** A tall upright thing (wardrobe, machine): returns the front face rectangle for decorating. */
function upright(g, x, y, w, h, tall, color) {
  box(g, x, y, w, h, tall, color);
  return { left: x - w / 2, right: x + w / 2, top: y + h / 2 - tall, bottom: y + h / 2, w, tall };
}

const DRAW = {
  // ---------- Living room ----------

  sofa: { tall: 20, top: 34, draw(g, it) {
    const { x, y, w, h } = it;
    // Seen from behind (it faces the telly), so the backrest is at the front.
    const col = colorOf(it, 0x5b6ea8);
    box(g, x, y, w, h, 20, col);
    g.fillStyle(shade(col, 0.12), 1);
    const n = Math.max(2, Math.round(w / 90));
    const cw = (w - 36) / n;
    for (let i = 0; i < n; i++) g.fillRoundedRect(x - w / 2 + 18 + i * cw + 3, y - h / 2 - 16, cw - 6, h - 20, 6);
    g.fillStyle(shade(col, -0.18), 1);
    g.fillRoundedRect(x - w / 2 - 6, y - h / 2 - 30, 22, h + 30, 8);
    g.fillRoundedRect(x + w / 2 - 16, y - h / 2 - 30, 22, h + 30, 8);
    g.fillStyle(shade(col, -0.08), 1).fillRoundedRect(x - w / 2 + 6, y + h / 2 - 46, w - 12, 46, 10);
    g.lineStyle(2, shade(col, -0.4), 1).strokeRoundedRect(x - w / 2 + 6, y + h / 2 - 46, w - 12, 46, 10);
  } },

  armchair: { tall: 30, top: 54, draw(g, it) {
    const { x, y, w, h } = it;
    const col = colorOf(it, 0xc0773f);
    box(g, x, y, w, h, 30, col);
    g.fillStyle(shade(col, -0.12), 1).fillRoundedRect(x - w / 2, y - h / 2 - 54, w, 28, 8);
    g.fillStyle(shade(col, -0.2), 1);
    g.fillRoundedRect(x - w / 2 - 6, y - h / 2 - 40, 18, h + 40, 7);
    g.fillRoundedRect(x + w / 2 - 12, y - h / 2 - 40, 18, h + 40, 7);
    g.fillStyle(shade(col, 0.12), 1).fillRoundedRect(x - w / 2 + 14, y - h / 2 - 26, w - 28, h - 8, 6);
  } },

  table: { tall: 16, draw(g, it) {
    const { x, y, w, h } = it;
    const col = colorOf(it, 0xa9794d);
    g.fillStyle(shade(col, -0.4), 1);
    g.fillRect(x - w / 2 + 6, y + h / 2 - 16, 6, 16);
    g.fillRect(x + w / 2 - 12, y + h / 2 - 16, 6, 16);
    g.fillStyle(col, 1).fillRoundedRect(x - w / 2, y - h / 2 - 16, w, h, 6);
    g.fillStyle(shade(col, -0.25), 1).fillRect(x - w / 2, y + h / 2 - 18, w, 5);
    g.fillStyle(0xf4f1ea, 1).fillCircle(x - w / 4, y - 18, 7);
    g.fillStyle(0x6b3b1f, 1).fillCircle(x - w / 4, y - 18, 4);
    g.fillStyle(0xe8613c, 1).fillRect(x + 6, y - 28, 30, 22);
    g.fillStyle(0xffffff, 0.8).fillRect(x + 10, y - 24, 22, 3);
  } },

  tv: { tall: 30, top: 100, draw(g, { x, y, w, h }) {
    box(g, x, y, w, h, 30, 0x3b3b44);
    g.fillStyle(0x111216, 1).fillRoundedRect(x - w * 0.4, y - h / 2 - 30 - 70, w * 0.8, 74, 4);
    g.fillStyle(0x2a3550, 1).fillRect(x - w * 0.4 + 6, y - h / 2 - 30 - 64, w * 0.8 - 12, 62);
    g.fillStyle(0xffffff, 0.08).fillTriangle(x - w * 0.4 + 6, y - h / 2 - 94, x, y - h / 2 - 94, x - w * 0.4 + 6, y - h / 2 - 50);
    g.fillStyle(0x111216, 1).fillRect(x - 8, y - h / 2 - 30 - 4, 16, 6);
  } },

  bookshelf: { tall: 110, draw(g, it) {
    const { x, y, w, h } = it;
    const col = colorOf(it, 0x7a5233);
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

  plant: { tall: 26, top: 90, draw(g, { x, y, w }) {
    g.fillStyle(0xb5683a, 1).fillRect(x - w / 2 + 4, y - 22, w - 8, 28);
    g.fillStyle(0x8e4f2b, 1).fillRect(x - w / 2 + 2, y - 26, w - 4, 8);
    const leaves = [[0, -60, 22], [-18, -44, 18], [18, -46, 18], [-8, -78, 15], [12, -72, 14]];
    leaves.forEach(([dx, dy, r], i) => {
      g.fillStyle(i % 2 ? 0x4f8a5b : 0x6fae6f, 1).fillCircle(x + dx, y + dy, r);
    });
  } },

  bin: { tall: 34, top: 48, draw(g, { x, y, w }) {
    g.fillStyle(0x8d939e, 1).fillRect(x - w / 2, y - 34, w, 36);
    g.fillStyle(0x6b707a, 1).fillEllipse(x, y + 2, w, 12);
    g.fillStyle(0xb6bcc6, 1).fillEllipse(x, y - 34, w, 14);
    g.fillStyle(0xd9a24a, 1).fillRect(x - 10, y - 46, 22, 10);
  } },

  fridge: { tall: 120, draw(g, { x, y, w, h }) {
    box(g, x, y, w, h, 120, 0xe9edf0);
    const fy = y + h / 2 - 120;
    g.lineStyle(2, 0xb8c0c6, 1).lineBetween(x - w / 2, fy + 44, x + w / 2, fy + 44);
    g.fillStyle(0x9aa3aa, 1).fillRect(x + w / 2 - 12, fy + 14, 4, 22).fillRect(x + w / 2 - 12, fy + 54, 4, 34);
    g.fillStyle(0xe8613c, 1).fillCircle(x - 10, fy + 20, 4);
    g.fillStyle(0xf5c542, 1).fillRect(x - 4, fy + 62, 14, 10);
  } },

  counter: { tall: 40, top: 66, draw(g, { x, y, w, h }) {
    box(g, x, y, w, h, 40, 0xd8d2c4);
    g.fillStyle(0x8b6a4a, 1).fillRect(x - w / 2, y + h / 2 - 40, w, 40);
    g.lineStyle(2, 0x6a4f36, 1);
    for (let i = 1; i < 3; i++) g.lineBetween(x - w / 2 + (w / 3) * i, y + h / 2 - 38, x - w / 2 + (w / 3) * i, y + h / 2);
    g.fillStyle(0xc2c7cc, 1).fillRoundedRect(x - w / 4 - 18, y - h / 2 - 62, 36, 26, 6);
    g.fillStyle(0x333333, 1).fillRect(x - w / 4 - 10, y - h / 2 - 60, 6, 4).fillRect(x - w / 4 + 4, y - h / 2 - 60, 6, 4);
    g.fillStyle(0x3e4f6a, 1).fillRoundedRect(x + w / 4 - 12, y - h / 2 - 66, 26, 30, 8);
  } },

  coatrack: { tall: 0, top: 112, draw(g, it) {
    const { x, y } = it;
    g.fillStyle(0x4a3424, 1).fillRect(x - 3, y - 110, 6, 112);
    g.fillEllipse(x, y + 2, 34, 10);
    g.fillStyle(colorOf(it, 0x33405a), 1).fillRoundedRect(x - 20, y - 104, 40, 64, 12);
    g.fillStyle(0x2a3550, 1).fillRect(x - 2, y - 100, 4, 56);
    g.fillStyle(0xe8613c, 1).fillRoundedRect(x + 8, y - 112, 16, 34, 6);
  } },

  rug: { tall: 0, solid: false, flat: true, draw(g, it) {
    const { x, y, w, h } = it;
    const col = colorOf(it, 0xc75c4a);
    g.fillStyle(col, 1).fillRoundedRect(x - w / 2, y - h / 2, w, h, 14);
    g.lineStyle(4, 0xf2d6a2, 1).strokeRoundedRect(x - w / 2 + 10, y - h / 2 + 10, w - 20, h - 20, 10);
  } },

  // ---------- Bedroom ----------

  bed: { tall: 22, top: 62, draw(g, it) {
    const { x, y, w, h } = it;
    const frame = 0x7a5233;
    const duvet = colorOf(it, 0x6f8fc4);
    g.fillStyle(frame, 1).fillRoundedRect(x - w / 2 - 6, y - h / 2 - 62, w + 12, 56, 10);
    g.lineStyle(2, shade(frame, -0.4), 1).strokeRoundedRect(x - w / 2 - 6, y - h / 2 - 62, w + 12, 56, 10);
    box(g, x, y, w, h, 22, frame);
    g.fillStyle(duvet, 1).fillRoundedRect(x - w / 2 + 2, y - h / 2 - 26, w - 4, h + 4, 8);
    g.fillStyle(shade(duvet, -0.22), 1).fillRect(x - w / 2 + 2, y + h / 2 - 24, w - 4, 14);
    g.fillStyle(0xf4f1ea, 1).fillRect(x - w / 2 + 2, y - h / 2 + h * 0.18, w - 4, 12);
    g.fillStyle(0xf4f1ea, 1).fillRoundedRect(x - w / 2 + 12, y - h / 2 - 34, w / 2 - 20, 26, 9);
    g.fillRoundedRect(x + 8, y - h / 2 - 34, w / 2 - 20, 26, 9);
    // a crumpled lump
    g.fillStyle(shade(duvet, 0.12), 1).fillEllipse(x + w / 5, y + h / 6, 60, 26);
  } },

  wardrobe: { tall: 136, draw(g, it) {
    const col = colorOf(it, 0x9a6a43);
    const f = upright(g, it.x, it.y, it.w, it.h, 136, col);
    g.lineStyle(2, shade(col, -0.5), 1).lineBetween(it.x, f.top + 4, it.x, f.bottom - 4);
    g.strokeRect(f.left + 8, f.top + 10, it.w / 2 - 14, f.tall - 20).strokeRect(it.x + 6, f.top + 10, it.w / 2 - 14, f.tall - 20);
    g.fillStyle(0xd4a944, 1).fillCircle(it.x - 7, f.top + f.tall / 2, 3).fillCircle(it.x + 7, f.top + f.tall / 2, 3);
    // a sleeve trapped in the door
    g.fillStyle(0xe8613c, 1).fillRect(it.x - 3, f.top + f.tall / 2 + 14, 8, 26);
  } },

  bedside: { tall: 30, top: 78, draw(g, it) {
    const { x, y, w, h } = it;
    const col = colorOf(it, 0xa9794d);
    const f = upright(g, x, y, w, h, 30, col);
    g.fillStyle(0xd4a944, 1).fillCircle(x, f.top + 15, 2.5);
    // lamp
    g.fillStyle(0x55596a, 1).fillRect(x - 2, y - h / 2 - 54, 4, 26);
    g.fillStyle(0xf6e7b8, 1).fillTriangle(x - 16, y - h / 2 - 50, x + 16, y - h / 2 - 50, x, y - h / 2 - 78);
    g.fillStyle(0xf6e7b8, 1).fillRect(x - 16, y - h / 2 - 62, 32, 12);
  } },

  dresser: { tall: 54, top: 120, draw(g, it) {
    const { x, y, w, h } = it;
    const col = colorOf(it, 0xd9d2c3);
    const f = upright(g, x, y, w, h, 54, col);
    g.lineStyle(2, shade(col, -0.4), 1);
    for (let i = 1; i < 3; i++) g.lineBetween(f.left + 4, f.top + i * 18, f.right - 4, f.top + i * 18);
    g.fillStyle(0x8a6d43, 1);
    for (let i = 0; i < 3; i++) g.fillRect(x - 10, f.top + 7 + i * 18, 20, 4);
    // mirror
    g.fillStyle(0x8a6d43, 1).fillRoundedRect(x - 32, y - h / 2 - 120, 64, 70, 10);
    g.fillStyle(0xbcd6e4, 1).fillRoundedRect(x - 26, y - h / 2 - 114, 52, 58, 8);
    g.fillStyle(0xffffff, 0.5).fillTriangle(x - 20, y - h / 2 - 108, x, y - h / 2 - 108, x - 20, y - h / 2 - 80);
    // perfume + hairbrush
    g.fillStyle(0xe8a0c0, 1).fillRect(x + w / 2 - 26, y - h / 2 - 72, 10, 16);
    g.fillStyle(0x4a3424, 1).fillRoundedRect(x - w / 2 + 10, y - h / 2 - 62, 28, 8, 3);
  } },

  desk: { tall: 40, top: 76, draw(g, it) {
    const { x, y, w, h } = it;
    const col = colorOf(it, 0xd8c3a0);
    g.fillStyle(shade(col, -0.4), 1).fillRect(x - w / 2 + 4, y + h / 2 - 40, 8, 40).fillRect(x + w / 2 - 12, y + h / 2 - 40, 8, 40);
    g.fillStyle(col, 1).fillRect(x - w / 2, y - h / 2 - 40, w, h);
    g.fillStyle(shade(col, -0.25), 1).fillRect(x - w / 2, y + h / 2 - 42, w, 8);
    // laptop
    g.fillStyle(0x55596a, 1).fillRect(x - 30, y - h / 2 - 68, 50, 32);
    g.fillStyle(0x8fb3e0, 1).fillRect(x - 26, y - h / 2 - 64, 42, 24);
    g.fillStyle(0x3b3b44, 1).fillRect(x - 34, y - h / 2 - 36, 58, 8);
    // mug + papers
    g.fillStyle(0xf4f1ea, 1).fillRect(x + w / 2 - 30, y - h / 2 - 40, 12, 14);
    g.fillStyle(0xffffff, 1).fillRect(x - w / 2 + 8, y - h / 2 - 30, 26, 18);
  } },

  laundry: { tall: 30, top: 44, draw(g, it) {
    const { x, y, w } = it;
    g.fillStyle(0xd9c79a, 1).fillRect(x - w / 2, y - 30, w, 32);
    g.lineStyle(2, 0xae9a6c, 1);
    for (let i = 1; i < 4; i++) g.lineBetween(x - w / 2, y - 30 + i * 8, x + w / 2, y - 30 + i * 8);
    g.fillStyle(0x5b6ea8, 1).fillCircle(x - 8, y - 34, 10);
    g.fillStyle(0xe8613c, 1).fillCircle(x + 8, y - 36, 9);
    g.fillStyle(0xf4f1ea, 1).fillRect(x + 2, y - 46, 8, 18);
  } },

  // ---------- Hallway ----------

  door: { tall: 0, top: 150, draw(g, it) {
    const { x, y, w, h } = it;
    const col = colorOf(it, 0x3e6b5a);
    const bottom = y + h / 2;
    const topY = bottom - 150;
    g.fillStyle(0xf6f0e3, 1).fillRect(x - w / 2 - 8, topY - 8, w + 16, 158);
    g.fillStyle(col, 1).fillRect(x - w / 2, topY, w, 150);
    g.lineStyle(2, shade(col, -0.4), 1);
    g.strokeRect(x - w / 2 + 10, topY + 12, w - 20, 50).strokeRect(x - w / 2 + 10, topY + 80, w - 20, 58);
    g.fillStyle(0xbcd6e4, 1).fillRect(x - w / 2 + 16, topY + 18, w - 32, 38);
    g.fillStyle(0xd4a944, 1).fillRect(x - 16, topY + 66, 32, 7); // letterbox
    g.fillCircle(x + w / 2 - 14, topY + 82, 5); // knob
    g.fillStyle(0x8a7a3c, 1).fillCircle(x + w / 2 - 14, topY + 98, 4); // lock
    if (it.keys) {
      const kx = x + w / 2 - 14;
      const ky = topY + 98;
      g.lineStyle(2, 0xc9a23a, 1).strokeCircle(kx, ky + 10, 6);
      g.fillStyle(0xd9d9de, 1).fillRect(kx - 2, ky + 14, 4, 16);
      g.fillStyle(0xf5c542, 1).fillRect(kx + 2, ky + 14, 4, 13);
      g.fillStyle(0xe8613c, 1).fillCircle(kx - 5, ky + 20, 3.5); // keyring fob
    }
  } },

  mat: { tall: 0, solid: false, flat: true, draw(g, it) {
    const { x, y, w, h } = it;
    g.fillStyle(colorOf(it, 0x8b6a4a), 1).fillRoundedRect(x - w / 2, y - h / 2, w, h, 6);
    g.lineStyle(2, 0x6a4f36, 1);
    for (let i = 1; i < 5; i++) g.lineBetween(x - w / 2 + 6, y - h / 2 + (h / 5) * i, x + w / 2 - 6, y - h / 2 + (h / 5) * i);
  } },

  shoerack: { tall: 30, top: 40, draw(g, it) {
    const { x, y, w, h } = it;
    const f = upright(g, x, y, w, h, 30, colorOf(it, 0xa9794d));
    const shoes = [0x262626, 0xf4f1ea, 0xe8613c, 0x5b6ea8, 0x262626];
    for (let i = 0; i < 4; i++) {
      g.fillStyle(shoes[i % shoes.length], 1).fillEllipse(f.left + 18 + i * ((w - 30) / 3), f.top + 14, 22, 10);
      g.fillStyle(shoes[(i + 2) % shoes.length], 1).fillEllipse(f.left + 18 + i * ((w - 30) / 3), y - h / 2 - 30, 22, 10);
    }
  } },

  radiator: { tall: 50, draw(g, it) {
    const { x, y, w, h } = it;
    const f = upright(g, x, y, w, h, 50, 0xf2f2f2);
    g.lineStyle(2, 0xc6c6c6, 1);
    for (let i = f.left + 10; i < f.right - 4; i += 10) g.lineBetween(i, f.top + 4, i, f.bottom - 4);
    // a sock drying on it
    g.fillStyle(0x6fae8a, 1).fillRect(x + 10, f.top - 6, 10, 24);
  } },

  console: { tall: 44, top: 80, draw(g, it) {
    const { x, y, w, h } = it;
    const col = colorOf(it, 0x6e4a2e);
    g.fillStyle(shade(col, -0.3), 1).fillRect(x - w / 2 + 4, y + h / 2 - 44, 6, 44).fillRect(x + w / 2 - 10, y + h / 2 - 44, 6, 44);
    g.fillStyle(col, 1).fillRect(x - w / 2, y - h / 2 - 44, w, h);
    g.fillStyle(shade(col, -0.25), 1).fillRect(x - w / 2, y + h / 2 - 46, w, 10);
    // key bowl (empty, obviously)
    g.fillStyle(0xd9a24a, 1).fillEllipse(x - 20, y - h / 2 - 28, 40, 14);
    g.fillStyle(0xb6802e, 1).fillEllipse(x - 20, y - h / 2 - 30, 30, 8);
    // post pile
    g.fillStyle(0xffffff, 1).fillRect(x + 14, y - h / 2 - 36, 30, 18);
    g.fillStyle(0xf4e0b0, 1).fillRect(x + 18, y - h / 2 - 42, 30, 18);
    // lamp
    g.fillStyle(0x55596a, 1).fillRect(x + w / 2 - 22, y - h / 2 - 70, 4, 30);
    g.fillStyle(0xf6e7b8, 1).fillRect(x + w / 2 - 34, y - h / 2 - 80, 28, 16);
  } },

  umbrella: { tall: 34, top: 76, draw(g, it) {
    const { x, y, w } = it;
    g.fillStyle(0x3e4f6a, 1).fillRect(x - w / 2, y - 34, w, 36);
    g.fillStyle(0x2a3550, 1).fillEllipse(x, y - 34, w, 12);
    const cols = [0xe8613c, 0x262626, 0xf5c542];
    cols.forEach((c, i) => {
      const ux = x - 10 + i * 10;
      g.fillStyle(c, 1).fillTriangle(ux - 5, y - 32, ux + 5, y - 32, ux, y - 70);
      g.lineStyle(2, 0x4a3424, 1).strokeCircle(ux, y - 74, 4);
    });
  } },

  mirror: { tall: 0, top: 110, draw(g, it) {
    const { x, y, w, h } = it;
    const bottom = y + h / 2 - 20;
    g.fillStyle(0xc9a23a, 1).fillRoundedRect(x - w / 2, bottom - 90, w, 90, 12);
    g.fillStyle(0xbcd6e4, 1).fillRoundedRect(x - w / 2 + 6, bottom - 84, w - 12, 78, 9);
    g.fillStyle(0xffffff, 0.5).fillTriangle(x - w / 2 + 10, bottom - 78, x, bottom - 78, x - w / 2 + 10, bottom - 40);
  } },

  // ---------- Kitchen ----------

  oven: { tall: 56, draw(g, it) {
    const { x, y, w, h } = it;
    const f = upright(g, x, y, w, h, 56, 0xe9edf0);
    g.fillStyle(0x222428, 1).fillRoundedRect(f.left + 10, f.top + 14, w - 20, 34, 4);
    g.fillStyle(0xe8613c, 0.4).fillRect(f.left + 14, f.top + 18, w - 28, 26);
    g.fillStyle(0x55596a, 1);
    for (let i = 0; i < 4; i++) g.fillCircle(f.left + 14 + i * ((w - 28) / 3), f.top + 6, 3);
    // hob rings
    g.lineStyle(3, 0x333333, 1).strokeCircle(x - w / 5, y - h / 2 - 46, 9).strokeCircle(x + w / 5, y - h / 2 - 46, 9);
    g.strokeCircle(x - w / 5, y + h / 2 - 66, 7).strokeCircle(x + w / 5, y + h / 2 - 66, 7);
  } },

  sink: { tall: 40, top: 60, draw(g, it) {
    const { x, y, w, h } = it;
    box(g, x, y, w, h, 40, 0xd8d2c4);
    g.fillStyle(0x8b6a4a, 1).fillRect(x - w / 2, y + h / 2 - 40, w, 40);
    g.lineStyle(2, 0x6a4f36, 1).lineBetween(x, y + h / 2 - 38, x, y + h / 2);
    g.fillStyle(0xaab3bb, 1).fillRoundedRect(x - 34, y - h / 2 - 34, 68, h - 14, 6);
    g.fillStyle(0x8a939b, 1).fillRoundedRect(x - 28, y - h / 2 - 30, 56, h - 22, 5);
    g.fillStyle(0xc2c7cc, 1).fillRect(x - 3, y - h / 2 - 56, 6, 22).fillRect(x - 3, y - h / 2 - 56, 18, 5);
    // washing up
    g.fillStyle(0xf4f1ea, 1).fillCircle(x + w / 2 - 22, y - h / 2 - 24, 10);
    g.fillStyle(0x6fae8a, 1).fillRect(x - w / 2 + 12, y - h / 2 - 40, 10, 16);
  } },

  cupboard: { tall: 120, draw(g, it) {
    const col = colorOf(it, 0x8fb3a0);
    const f = upright(g, it.x, it.y, it.w, it.h, 120, col);
    g.lineStyle(2, shade(col, -0.4), 1);
    g.lineBetween(it.x, f.top + 4, it.x, f.bottom - 4).lineBetween(f.left + 2, f.top + 60, f.right - 2, f.top + 60);
    g.fillStyle(0xd9d9de, 1);
    g.fillRect(it.x - 8, f.top + 30, 4, 14).fillRect(it.x + 4, f.top + 30, 4, 14);
    g.fillRect(it.x - 8, f.top + 80, 4, 14).fillRect(it.x + 4, f.top + 80, 4, 14);
  } },

  dining: { tall: 30, top: 60, draw(g, it) {
    const { x, y, w, h } = it;
    const col = colorOf(it, 0xc49a6c);
    // chairs behind
    g.fillStyle(0x7a5233, 1).fillRect(x - w / 4 - 16, y - h / 2 - 60, 32, 36).fillRect(x + w / 4 - 16, y - h / 2 - 60, 32, 36);
    g.fillStyle(shade(col, -0.4), 1).fillRect(x - w / 2 + 6, y + h / 2 - 30, 8, 30).fillRect(x + w / 2 - 14, y + h / 2 - 30, 8, 30);
    g.fillStyle(col, 1).fillRect(x - w / 2, y - h / 2 - 30, w, h - 8);
    g.fillStyle(shade(col, -0.25), 1).fillRect(x - w / 2, y + h / 2 - 38, w, 8);
    // fruit bowl, cereal box, plate
    g.fillStyle(0xf4f1ea, 1).fillEllipse(x - w / 4, y - 30, 44, 18);
    g.fillStyle(0xf5c542, 1).fillCircle(x - w / 4 - 6, y - 34, 6);
    g.fillStyle(0x6fae6f, 1).fillCircle(x - w / 4 + 6, y - 35, 6);
    g.fillStyle(0xe8613c, 1).fillRect(x + w / 6, y - 60, 24, 34);
    g.fillStyle(0xffffff, 1).fillCircle(x + w / 6 + 40, y - 24, 12);
  } },

  washer: { tall: 56, draw(g, it) {
    const { x, y, w, h } = it;
    const f = upright(g, x, y, w, h, 56, 0xf2f2f2);
    g.fillStyle(0x9aa3aa, 1).fillCircle(x, f.top + 30, 19);
    g.fillStyle(0x5b6ea8, 1).fillCircle(x, f.top + 30, 14);
    g.fillStyle(0xffffff, 0.3).fillCircle(x - 5, f.top + 24, 5);
    g.fillStyle(0x55596a, 1).fillRect(f.left + 6, f.top + 4, 14, 5);
  } },

  // ---------- Garden ----------

  bench: { tall: 22, top: 48, draw(g, it) {
    const { x, y, w, h } = it;
    const col = colorOf(it, 0x9c6b3f);
    g.fillStyle(0x333333, 1).fillRect(x - w / 2 + 8, y + h / 2 - 22, 6, 22).fillRect(x + w / 2 - 14, y + h / 2 - 22, 6, 22);
    g.fillStyle(col, 1);
    for (let i = 0; i < 3; i++) g.fillRect(x - w / 2, y - h / 2 - 22 + i * (h / 3), w, h / 3 - 3);
    // backrest (bench faces us)
    g.fillStyle(shade(col, -0.15), 1).fillRect(x - w / 2, y - h / 2 - 48, w, 10).fillRect(x - w / 2, y - h / 2 - 34, w, 10);
    g.fillStyle(0x333333, 1).fillRect(x - w / 2 + 8, y - h / 2 - 48, 6, 30).fillRect(x + w / 2 - 14, y - h / 2 - 48, 6, 30);
  } },

  bbq: { tall: 0, top: 70, draw(g, { x, y }) {
    g.lineStyle(3, 0x262626, 1).lineBetween(x - 18, y + 4, x - 6, y - 30).lineBetween(x + 18, y + 4, x + 6, y - 30).lineBetween(x, y + 6, x, y - 30);
    g.fillStyle(0x262626, 1).fillEllipse(x, y - 40, 56, 34);
    g.fillStyle(0x3b3b44, 1).fillEllipse(x, y - 48, 56, 16);
    g.lineStyle(2, 0x8d939e, 1);
    for (let i = -20; i <= 20; i += 8) g.lineBetween(x + i, y - 54, x + i, y - 42);
    // sausages
    g.fillStyle(0xb5683a, 1).fillRoundedRect(x - 18, y - 52, 16, 6, 3).fillRoundedRect(x + 2, y - 50, 16, 6, 3);
    g.fillStyle(0xffffff, 0.35).fillCircle(x - 6, y - 62, 6).fillCircle(x + 2, y - 70, 5);
  } },

  shed: { tall: 110, top: 150, draw(g, it) {
    const { x, y, w, h } = it;
    const col = colorOf(it, 0x8c6a4e);
    const f = upright(g, x, y, w, h, 110, col);
    g.lineStyle(1, shade(col, -0.3), 1);
    for (let i = f.left + 10; i < f.right; i += 12) g.lineBetween(i, f.top, i, f.bottom);
    // roof
    g.fillStyle(0x4a4a52, 1).fillTriangle(x - w / 2 - 12, y - h / 2 - 110 + 4, x + w / 2 + 12, y - h / 2 - 110 + 4, x, y - h / 2 - 150);
    // door + window
    g.fillStyle(shade(col, -0.2), 1).fillRect(x - 20, f.bottom - 76, 40, 76);
    g.fillStyle(0xd4a944, 1).fillCircle(x + 12, f.bottom - 40, 3);
    g.fillStyle(0xbcd6e4, 1).fillRect(f.left + 10, f.top + 20, 24, 20);
  } },

  flowerbed: { tall: 12, top: 40, draw(g, it) {
    const { x, y, w, h } = it;
    box(g, x, y, w, h, 12, 0x8a5a3a);
    g.fillStyle(0x5d3a25, 1).fillRect(x - w / 2 + 4, y - h / 2 - 10, w - 8, h - 6);
    const cols = [0xe8613c, 0xf5c542, 0xe8a0c0, 0xffffff, 0x8c5aa8];
    for (let i = 0, fx = x - w / 2 + 14; fx < x + w / 2 - 8; fx += 22, i++) {
      g.lineStyle(2, 0x4f8a5b, 1).lineBetween(fx, y - h / 2 - 6, fx, y - h / 2 - 30);
      g.fillStyle(cols[i % cols.length], 1).fillCircle(fx, y - h / 2 - 32, 6);
    }
  } },

  deckchair: { tall: 0, top: 56, draw(g, it) {
    const { x, y, w, h } = it;
    g.lineStyle(4, 0xc49a6c, 1);
    g.lineBetween(x - w / 2, y + h / 2, x - w / 2 + 10, y - h / 2 - 50).lineBetween(x + w / 2, y + h / 2, x + w / 2 - 10, y - h / 2 - 50);
    const col = colorOf(it, 0xe8613c);
    for (let i = 0; i < 5; i++) {
      g.fillStyle(i % 2 ? 0xffffff : col, 1).fillRect(x - w / 2 + 8 + i * ((w - 16) / 5), y - h / 2 - 46, (w - 16) / 5, h + 30);
    }
  } },

  hedge: { tall: 60, top: 76, draw(g, it) {
    const { x, y, w, h } = it;
    g.fillStyle(0x3f7a47, 1).fillRoundedRect(x - w / 2, y - h / 2 - 60, w, h + 60, 18);
    g.fillStyle(0x4f8a5b, 1);
    for (let i = x - w / 2 + 16; i < x + w / 2 - 8; i += 26) g.fillCircle(i, y - h / 2 - 56, 16);
    g.fillStyle(0x6fae6f, 0.5).fillCircle(x - w / 4, y - h / 2 - 40, 8).fillCircle(x + w / 5, y - h / 2 - 20, 7);
  } },

  pool: { tall: 0, solid: false, flat: true, draw(g, it) {
    const { x, y, w, h } = it;
    g.fillStyle(0x5b9fd6, 1).fillEllipse(x, y, w, h);
    g.lineStyle(10, 0x3e78b8, 1).strokeEllipse(x, y, w, h);
    g.fillStyle(0xffffff, 0.35).fillEllipse(x - w / 6, y - h / 6, w / 3, h / 6);
    g.fillStyle(0xf5c542, 1).fillCircle(x + w / 5, y + 6, 9); // rubber duck
    g.fillStyle(0xe8613c, 1).fillTriangle(x + w / 5 + 8, y + 4, x + w / 5 + 14, y + 6, x + w / 5 + 8, y + 8);
  } },

  gnome: { tall: 0, top: 50, draw(g, { x, y }) {
    g.fillStyle(0x5b6ea8, 1).fillRoundedRect(x - 10, y - 24, 20, 26, 5);
    g.fillStyle(0xf2c6a4, 1).fillCircle(x, y - 30, 8);
    g.fillStyle(0xffffff, 1).fillTriangle(x - 9, y - 30, x + 9, y - 30, x, y - 14);
    g.fillStyle(0xe8613c, 1).fillTriangle(x - 10, y - 34, x + 10, y - 34, x + 2, y - 52);
  } },

  parasol: { tall: 20, top: 130, draw(g, it) {
    const { x, y, w, h } = it;
    g.fillStyle(0xf4f1ea, 1).fillEllipse(x, y - 20, w, h);
    g.fillStyle(0xd8d2c4, 1).fillRect(x - w / 2 + 6, y - 20, w - 12, 18);
    g.fillStyle(0xf4f1ea, 1).fillEllipse(x, y - 22, w, h);
    g.fillStyle(0xf5c542, 1).fillRect(x - 3, y - 120, 6, 100);
    const col = colorOf(it, 0x6fae8a);
    g.fillStyle(col, 1).fillTriangle(x - w * 0.6, y - 100, x + w * 0.6, y - 100, x, y - 130);
    g.fillStyle(0xffffff, 1).fillTriangle(x - w * 0.2, y - 100, x + w * 0.2, y - 100, x, y - 130);
    // jug of Pimm's
    g.fillStyle(0xe8613c, 0.8).fillRect(x + 10, y - 44, 14, 20);
  } },

  // ---------- Train station ----------

  ticketmachine: { tall: 100, draw(g, it) {
    const col = colorOf(it, 0x3e5f8a);
    const f = upright(g, it.x, it.y, it.w, it.h, 100, col);
    g.fillStyle(0x111216, 1).fillRect(f.left + 8, f.top + 12, it.w - 16, 30);
    g.fillStyle(0x7be08a, 0.8).fillRect(f.left + 12, f.top + 16, it.w - 24, 4);
    g.fillStyle(0xf5c542, 1).fillRect(f.left + 10, f.top + 52, 14, 10);
    g.fillStyle(0x222428, 1).fillRect(f.left + 10, f.top + 72, it.w - 20, 6);
  } },

  vending: { tall: 124, draw(g, it) {
    const col = colorOf(it, 0xc0392b);
    const f = upright(g, it.x, it.y, it.w, it.h, 124, col);
    g.fillStyle(0x1b2340, 1).fillRect(f.left + 6, f.top + 8, it.w - 28, 90);
    const snacks = [0xf5c542, 0x6fae8a, 0xe8613c, 0x8c5aa8];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
      g.fillStyle(snacks[(r + c) % 4], 1).fillRect(f.left + 10 + c * ((it.w - 36) / 3), f.top + 14 + r * 21, (it.w - 36) / 3 - 4, 14);
    }
    g.fillStyle(0x222428, 1).fillRect(f.right - 18, f.top + 20, 10, 30);
    g.fillRect(f.left + 6, f.top + 104, it.w - 28, 12);
  } },

  kiosk: { tall: 50, top: 120, draw(g, it) {
    const { x, y, w, h } = it;
    const f = upright(g, x, y, w, h, 50, 0x6e4a2e);
    g.fillStyle(0x4a3424, 1).fillRect(f.left + 6, f.top + 6, w - 12, 38);
    // canopy
    g.fillStyle(0x333333, 1).fillRect(x - w / 2 + 4, y - h / 2 - 116, 6, 70).fillRect(x + w / 2 - 10, y - h / 2 - 116, 6, 70);
    for (let i = 0; i < 6; i++) g.fillStyle(i % 2 ? 0xffffff : 0x4f8a5b, 1).fillRect(x - w / 2 - 6 + i * ((w + 12) / 6), y - h / 2 - 120, (w + 12) / 6, 26);
    // coffee machine + cups + croissant
    g.fillStyle(0xc2c7cc, 1).fillRect(x - w / 4 - 14, y - h / 2 - 80, 30, 32);
    g.fillStyle(0xf4f1ea, 1).fillRect(x + 10, y - h / 2 - 64, 10, 14).fillRect(x + 24, y - h / 2 - 64, 10, 14);
    g.fillStyle(0xd9a24a, 1).fillEllipse(x + w / 3, y - h / 2 - 56, 26, 12);
  } },

  pillar: { tall: 150, top: 150, draw(g, it) {
    const { x, y, w, h } = it;
    upright(g, x, y, w, h, 150, 0xc9c4b8);
    g.fillStyle(0xf5c542, 1).fillRect(x - w / 2, y + h / 2 - 90, w, 18);
    g.fillStyle(0x222428, 1).fillRect(x - w / 2 + 4, y + h / 2 - 86, w - 8, 10);
  } },

  departures: { tall: 0, top: 140, draw(g, it) {
    const { x, y, w, h } = it;
    const bottom = y + h / 2;
    g.fillStyle(0x333333, 1).fillRect(x - w / 2 + 12, bottom - 140, 6, 140).fillRect(x + w / 2 - 18, bottom - 140, 6, 140);
    g.fillStyle(0x111216, 1).fillRoundedRect(x - w / 2, bottom - 140, w, 64, 6);
    g.fillStyle(0xf5a623, 1);
    for (let i = 0; i < 4; i++) {
      g.fillRect(x - w / 2 + 10, bottom - 130 + i * 13, 30, 6);
      g.fillRect(x - w / 2 + 48, bottom - 130 + i * 13, w - 100 - (i * 17) % 40, 6);
      g.fillStyle(i === 0 ? 0xe8613c : 0xf5a623, 1).fillRect(x + w / 2 - 42, bottom - 130 + i * 13, 30, 6);
      g.fillStyle(0xf5a623, 1);
    }
  } },

  suitcase: { tall: 40, top: 54, draw(g, it) {
    const { x, y, w, h } = it;
    const col = colorOf(it, 0x8c5aa8);
    const f = upright(g, x, y, w, h, 40, col);
    g.lineStyle(3, 0x333333, 1).strokeRect(x - 10, f.top - 14, 20, 14);
    g.fillStyle(0xf4f1ea, 1).fillRect(f.left + 8, f.top + 10, 16, 10);
    g.lineStyle(2, shade(col, -0.4), 1).lineBetween(f.left + 4, f.top + 26, f.right - 4, f.top + 26);
  } },

  // ---------- Car park ----------

  car: { tall: 30, top: 60, draw(g, it) {
    const { x, y, w, h } = it;
    const col = colorOf(it, 0x5b6ea8);
    const bottom = y + h / 2;
    // body (3/4 box)
    box(g, x, y, w, h, 30, col);
    // cabin
    const cw = w * 0.58;
    g.fillStyle(shade(col, -0.1), 1).fillRoundedRect(x - cw / 2 - 6, y - h / 2 - 56, cw, h - 6, 10);
    g.fillStyle(shade(col, -0.32), 1).fillRect(x - cw / 2 - 6, y + h / 2 - 62, cw, 30);
    // windows on the side facing us
    g.fillStyle(0x9fc4dc, 1).fillRect(x - cw / 2, y + h / 2 - 58, cw / 2 - 10, 22).fillRect(x - 6 + 4, y + h / 2 - 58, cw / 2 - 14, 22);
    // wheels
    g.fillStyle(0x1d1d1d, 1).fillCircle(x - w / 2 + 30, bottom - 2, 14).fillCircle(x + w / 2 - 30, bottom - 2, 14);
    g.fillStyle(0x9aa3aa, 1).fillCircle(x - w / 2 + 30, bottom - 2, 6).fillCircle(x + w / 2 - 30, bottom - 2, 6);
    // lights: front on the right, rear on the left
    g.fillStyle(it.running ? 0xfff6b0 : 0xd9d2c3, 1).fillRect(x + w / 2 - 10, bottom - 26, 10, 10);
    g.fillStyle(it.running ? 0xff4b3a : 0x8a2b22, 1).fillRect(x - w / 2, bottom - 26, 8, 10);
    if (it.running) {
      g.fillStyle(0xfff6b0, 0.3).fillTriangle(x + w / 2, bottom - 21, x + w / 2 + 34, bottom - 34, x + w / 2 + 34, bottom - 8);
    }
    // exhaust pipe
    g.fillStyle(0x55596a, 1).fillRect(x - w / 2 - 6, bottom - 12, 10, 5);
  } },

  paymachine: { tall: 80, draw(g, it) {
    const f = upright(g, it.x, it.y, it.w, it.h, 80, colorOf(it, 0xf5c542));
    g.fillStyle(0x111216, 1).fillRect(f.left + 6, f.top + 10, it.w - 12, 18);
    g.fillStyle(0x333333, 1).fillRect(f.left + 8, f.top + 36, 10, 4).fillRect(f.left + 8, f.top + 48, it.w - 16, 6);
  } },

  cone: { tall: 0, top: 36, draw(g, { x, y }) {
    g.fillStyle(0x333333, 1).fillRect(x - 15, y - 2, 30, 6);
    g.fillStyle(0xf28c28, 1).fillTriangle(x - 12, y, x + 12, y, x, y - 34);
    g.fillStyle(0xffffff, 1).fillRect(x - 7, y - 16, 14, 5);
  } },

  trolley: { tall: 0, top: 46, draw(g, { x, y, w }) {
    g.lineStyle(2, 0x9aa3aa, 1);
    g.strokeRect(x - w / 2, y - 40, w - 6, 26);
    for (let i = x - w / 2 + 6; i < x + w / 2 - 6; i += 6) g.lineBetween(i, y - 40, i, y - 14);
    g.lineBetween(x + w / 2 - 6, y - 40, x + w / 2 + 4, y - 46);
    g.fillStyle(0x333333, 1).fillCircle(x - w / 2 + 4, y, 4).fillCircle(x + w / 2 - 8, y, 4);
    g.lineBetween(x - w / 2, y - 14, x - w / 2 + 4, y - 2).lineBetween(x + w / 2 - 6, y - 14, x + w / 2 - 8, y - 2);
  } },

  lamppost: { tall: 0, top: 170, draw(g, { x, y }) {
    g.fillStyle(0x3b3b44, 1).fillRect(x - 4, y - 166, 8, 168);
    g.fillEllipse(x, y + 2, 26, 8);
    g.fillRect(x - 4, y - 166, 30, 6);
    g.fillStyle(0xfff6b0, 1).fillRect(x + 14, y - 162, 16, 8);
    g.fillStyle(0xfff6b0, 0.12).fillTriangle(x + 22, y - 156, x - 30, y, x + 74, y);
  } },

  // ---------- Thai temple ----------

  buddha: { tall: 40, top: 150, draw(g, it) {
    const { x, y, w, h } = it;
    box(g, x, y, w, h, 40, 0xb03a2e);
    g.fillStyle(0xd4a944, 1).fillRect(x - w / 2, y + h / 2 - 40, w, 6);
    const base = y - h / 2 - 34;
    const gold = 0xe0b84a;
    // lap + body
    g.fillStyle(shade(gold, -0.12), 1).fillEllipse(x, base, w * 0.8, 34);
    g.fillStyle(gold, 1).fillEllipse(x, base - 36, w * 0.45, 70);
    // head
    g.fillStyle(gold, 1).fillCircle(x, base - 82, 20);
    g.fillStyle(shade(gold, -0.15), 1).fillTriangle(x - 8, base - 98, x + 8, base - 98, x, base - 116);
    g.lineStyle(2, shade(gold, -0.35), 1).lineBetween(x - 9, base - 82, x - 3, base - 82).lineBetween(x + 3, base - 82, x + 9, base - 82);
    g.fillStyle(0xffffff, 0.25).fillCircle(x - 6, base - 90, 6);
    // garland
    g.lineStyle(4, 0xf5a623, 1).strokeCircle(x, base - 52, 14);
  } },

  incense: { tall: 20, top: 80, draw(g, it) {
    const { x, y, w, h } = it;
    g.fillStyle(0x6e4a2e, 1).fillEllipse(x, y - 4, w, h);
    g.fillStyle(0xb5683a, 1).fillRect(x - w / 2, y - 22, w, 18);
    g.fillStyle(0xc0773f, 1).fillEllipse(x, y - 22, w, h * 0.6);
    g.lineStyle(2, 0x8a2b22, 1);
    for (let i = -10; i <= 10; i += 5) g.lineBetween(x + i, y - 24, x + i * 1.4, y - 54);
    g.fillStyle(0xffffff, 0.2).fillCircle(x - 6, y - 64, 7).fillCircle(x + 4, y - 74, 6);
  } },

  bell: { tall: 0, top: 130, draw(g, it) {
    const { x, y, w, h } = it;
    const bottom = y + h / 2;
    g.fillStyle(0x8a2b22, 1).fillRect(x - w / 2, bottom - 126, 8, 126).fillRect(x + w / 2 - 8, bottom - 126, 8, 126);
    g.fillRect(x - w / 2 - 6, bottom - 130, w + 12, 10);
    g.fillStyle(0xb5893a, 1).fillTriangle(x - 22, bottom - 50, x + 22, bottom - 50, x, bottom - 118);
    g.fillRoundedRect(x - 26, bottom - 64, 52, 18, 6);
    g.fillStyle(0xd4a944, 1).fillRect(x - 24, bottom - 80, 48, 4);
  } },

  lantern: { tall: 0, top: 90, draw(g, { x, y, w }) {
    const stone = 0xa8a497;
    g.fillStyle(shade(stone, -0.2), 1).fillRect(x - w / 2, y - 12, w, 14);
    g.fillStyle(stone, 1).fillRect(x - 6, y - 50, 12, 40);
    g.fillRect(x - w / 2 + 4, y - 70, w - 8, 22);
    g.fillStyle(0xf5c542, 0.9).fillRect(x - 6, y - 66, 12, 14);
    g.fillStyle(shade(stone, -0.15), 1).fillTriangle(x - w / 2 - 6, y - 70, x + w / 2 + 6, y - 70, x, y - 90);
  } },

  elephant: { tall: 30, top: 96, draw(g, it) {
    const { x, y, w, h } = it;
    box(g, x, y, w, h, 30, 0x8a2b22);
    const b = y - h / 2 - 26;
    const col = 0xd9d6cf;
    g.fillStyle(shade(col, -0.15), 1).fillRect(x - 30, b - 24, 12, 24).fillRect(x + 16, b - 24, 12, 24);
    g.fillStyle(col, 1).fillEllipse(x, b - 36, 74, 40);
    g.fillCircle(x + 34, b - 46, 18);
    g.fillStyle(shade(col, -0.1), 1).fillEllipse(x + 26, b - 46, 18, 26);
    g.lineStyle(8, col, 1).lineBetween(x + 46, b - 44, x + 50, b - 16);
    g.fillStyle(0xd4a944, 1).fillRect(x - 18, b - 58, 30, 8);
  } },

  stall: { tall: 46, top: 124, draw(g, it) {
    const { x, y, w, h } = it;
    upright(g, x, y, w, h, 46, 0xc49a6c);
    g.fillStyle(0x6e4a2e, 1).fillRect(x - w / 2 + 4, y - h / 2 - 120, 6, 80).fillRect(x + w / 2 - 10, y - h / 2 - 120, 6, 80);
    for (let i = 0; i < 6; i++) g.fillStyle(i % 2 ? 0xf5c542 : 0xc0392b, 1).fillRect(x - w / 2 - 6 + i * ((w + 12) / 6), y - h / 2 - 124, (w + 12) / 6, 24);
    // elephant trousers, fridge magnets, Chang vest
    const wares = [0x8c5aa8, 0x6fae8a, 0x5b6ea8, 0xe8613c, 0xf5c542];
    wares.forEach((c, i) => g.fillStyle(c, 1).fillRect(x - w / 2 + 12 + i * ((w - 24) / 5), y - h / 2 - 46 - (i % 2) * 8, (w - 24) / 5 - 6, 18 + (i % 2) * 8));
  } },

  shoes: { tall: 0, top: 16, draw(g, it) {
    const { x, y, w, h } = it;
    const cols = [0x262626, 0xe8613c, 0x5b6ea8, 0xf5c542, 0xf4f1ea, 0x6fae8a];
    for (let i = 0; i < 14; i++) {
      const sx = x - w / 2 + 10 + ((i * 37) % (w - 20));
      const sy = y - h / 2 + 4 + ((i * 23) % (h - 4));
      g.fillStyle(cols[i % cols.length], 1).fillEllipse(sx, sy, 20, 9);
    }
  } },

  offering: { tall: 22, top: 54, draw(g, it) {
    const { x, y, w, h } = it;
    box(g, x, y, w, h, 22, 0x8a2b22);
    g.fillStyle(0xd4a944, 1).fillRect(x - w / 2, y + h / 2 - 22, w, 4);
    g.fillStyle(0xf5c542, 1).fillCircle(x - w / 4, y - h / 2 - 28, 10);
    g.fillStyle(0xe8613c, 1).fillCircle(x - w / 4 + 12, y - h / 2 - 24, 8);
    g.fillStyle(0x6fae6f, 1).fillCircle(x + w / 6, y - h / 2 - 26, 9);
    g.fillStyle(0xf4f1ea, 1).fillRect(x + w / 4, y - h / 2 - 40, 8, 22);
    g.fillStyle(0xf5a623, 1).fillCircle(x + w / 4 + 4, y - h / 2 - 44, 4);
  } },

  // ---------- Pub ----------

  bar: { tall: 54, top: 96, draw(g, it) {
    const { x, y, w, h } = it;
    const col = 0x6e3f22;
    box(g, x, y, w, h, 54, col);
    g.fillStyle(0x4a2a16, 1).fillRect(x - w / 2, y + h / 2 - 54, w, 54);
    g.lineStyle(2, 0x3a2010, 1);
    for (let i = x - w / 2 + 40; i < x + w / 2; i += 40) g.lineBetween(i, y + h / 2 - 50, i, y + h / 2 - 4);
    g.fillStyle(0xd4a944, 1).fillRect(x - w / 2, y + h / 2 - 8, w, 4);
    // pumps
    for (let i = -2; i <= 2; i++) {
      const px = x + i * 46;
      g.fillStyle(0xd9d9de, 1).fillRect(px - 3, y - h / 2 - 96, 6, 42);
      g.fillStyle([0x262626, 0xc0392b, 0xf5c542, 0x4f8a5b, 0x5b6ea8][i + 2], 1).fillRoundedRect(px - 7, y - h / 2 - 96, 14, 22, 4);
    }
    // pints
    g.fillStyle(0xd9a24a, 1).fillRect(x - w / 2 + 30, y - h / 2 - 72, 14, 22).fillRect(x + w / 2 - 50, y - h / 2 - 72, 14, 22);
    g.fillStyle(0xfdf6e3, 1).fillRect(x - w / 2 + 30, y - h / 2 - 76, 14, 5).fillRect(x + w / 2 - 50, y - h / 2 - 76, 14, 5);
    // crisps
    g.fillStyle(0x5b6ea8, 1).fillRect(x + w / 2 - 90, y - h / 2 - 66, 16, 18);
  } },

  pubtable: { tall: 34, top: 60, draw(g, it) {
    const { x, y, w, h } = it;
    const col = colorOf(it, 0x6e3f22);
    g.fillStyle(0x262626, 1).fillRect(x - 4, y - 34, 8, 36).fillEllipse(x, y + 2, 36, 10);
    g.fillStyle(col, 1).fillEllipse(x, y - 36, w, h * 0.7);
    g.lineStyle(2, shade(col, -0.4), 1).strokeEllipse(x, y - 36, w, h * 0.7);
    g.fillStyle(0xd9a24a, 1).fillRect(x - 18, y - 56, 12, 18).fillRect(x + 6, y - 54, 12, 16);
    g.fillStyle(0xfdf6e3, 1).fillRect(x - 18, y - 59, 12, 4).fillRect(x + 6, y - 57, 12, 4);
    g.fillStyle(0xffffff, 1).fillCircle(x + 26, y - 38, 6);
  } },

  stool: { tall: 0, top: 44, draw(g, it) {
    const { x, y } = it;
    g.lineStyle(3, 0x262626, 1).lineBetween(x - 10, y + 2, x - 6, y - 34).lineBetween(x + 10, y + 2, x + 6, y - 34);
    g.fillStyle(colorOf(it, 0xc0392b), 1).fillEllipse(x, y - 36, 30, 14);
  } },

  dartboard: { tall: 0, top: 130, draw(g, it) {
    const { x, y, h } = it;
    const cy = y + h / 2 - 100;
    g.fillStyle(0x262626, 1).fillCircle(x, cy, 26);
    g.fillStyle(0xf4f1ea, 1).fillCircle(x, cy, 20);
    g.fillStyle(0xc0392b, 1).fillCircle(x, cy, 14);
    g.fillStyle(0x4f8a5b, 1).fillCircle(x, cy, 8);
    g.fillStyle(0xc0392b, 1).fillCircle(x, cy, 3);
    g.lineStyle(2, 0xd4a944, 1).lineBetween(x + 22, cy + 30, x + 30, cy + 22); // dart, missed
  } },

  fruitmachine: { tall: 116, draw(g, it) {
    const f = upright(g, it.x, it.y, it.w, it.h, 116, colorOf(it, 0x8c5aa8));
    g.fillStyle(0xf5c542, 1).fillRect(f.left + 4, f.top + 4, it.w - 8, 16);
    g.fillStyle(0xffffff, 1).fillRect(f.left + 8, f.top + 28, it.w - 16, 32);
    const sym = [0xc0392b, 0xf5c542, 0x6fae6f];
    sym.forEach((c, i) => g.fillStyle(c, 1).fillCircle(f.left + 8 + (it.w - 16) * ((i + 0.5) / 3), f.top + 44, 8));
    g.fillStyle(0xe8613c, 1).fillCircle(f.left + 14, f.top + 74, 5).fillCircle(f.left + 30, f.top + 74, 5);
  } },

  jukebox: { tall: 70, top: 110, draw(g, it) {
    const { x, y, w, h } = it;
    const f = upright(g, x, y, w, h, 70, 0x8a2b22);
    g.fillStyle(0xf5a623, 1).fillEllipse(x, f.top - 4, w, 70);
    g.fillStyle(0x8a2b22, 1).fillEllipse(x, f.top, w - 16, 54);
    g.fillStyle(0xfdf6e3, 1).fillRect(x - w / 2 + 10, f.top + 6, w - 20, 22);
    const cols = [0xe8613c, 0x6fae8a, 0x5b6ea8, 0xf5c542];
    cols.forEach((c, i) => g.fillStyle(c, 1).fillRect(x - w / 2 + 10 + i * ((w - 20) / 4), f.top + 36, (w - 20) / 4 - 2, 24));
  } },

  pooltable: { tall: 30, top: 34, draw(g, it) {
    const { x, y, w, h } = it;
    box(g, x, y, w, h, 30, 0x6e3f22);
    g.fillStyle(0x2e7d4f, 1).fillRect(x - w / 2 + 10, y - h / 2 - 22, w - 20, h - 16);
    g.fillStyle(0x111111, 1);
    [[-1, -1], [0, -1], [1, -1], [-1, 1], [0, 1], [1, 1]].forEach(([sx, sy]) => g.fillCircle(x + sx * (w / 2 - 12), y - 30 + sy * (h / 2 - 12), 5));
    const balls = [0xf5c542, 0xc0392b, 0xf5c542, 0x111111, 0xc0392b, 0xffffff];
    balls.forEach((c, i) => g.fillStyle(c, 1).fillCircle(x - 20 + (i % 3) * 14 + (i > 2 ? 7 : 0), y - 34 + Math.floor(i / 3) * 12, 5));
    g.lineStyle(3, 0xd9c79a, 1).lineBetween(x + w / 6, y - 20, x + w / 2 - 10, y - 6);
  } },

  // ---------- Party ----------

  caketable: { tall: 30, top: 90, draw(g, it) {
    const { x, y, w, h } = it;
    box(g, x, y, w, h, 30, 0xf4f1ea);
    g.fillStyle(0xe8a0c0, 1).fillRect(x - w / 2, y + h / 2 - 30, w, 30);
    g.fillStyle(0xffffff, 1);
    for (let i = x - w / 2; i < x + w / 2; i += 16) g.fillCircle(i + 8, y + h / 2 - 30, 8);
    // cake
    g.fillStyle(0x7a4a2a, 1).fillRect(x - 34, y - h / 2 - 60, 68, 36);
    g.fillStyle(0xfdf6e3, 1).fillRect(x - 34, y - h / 2 - 64, 68, 10);
    g.fillStyle(0xe8613c, 1).fillCircle(x - 20, y - h / 2 - 66, 4).fillCircle(x, y - h / 2 - 66, 4).fillCircle(x + 20, y - h / 2 - 66, 4);
    for (let i = -2; i <= 2; i++) {
      g.fillStyle(0x6fae8a, 1).fillRect(x + i * 12 - 2, y - h / 2 - 84, 4, 18);
      g.fillStyle(0xf5c542, 1).fillCircle(x + i * 12, y - h / 2 - 88, 3);
    }
  } },

  presents: { tall: 0, top: 70, draw(g, it) {
    const { x, y, w } = it;
    const gifts = [[-w / 4, 0, 44, 38, 0xc0392b, 0xf5c542], [w / 4, 0, 40, 30, 0x5b6ea8, 0xffffff], [0, -30, 36, 32, 0x6fae8a, 0xe8613c]];
    gifts.forEach(([dx, dy, gw, gh, c, r]) => {
      const gx = x + dx;
      const gy = y + dy;
      g.fillStyle(c, 1).fillRect(gx - gw / 2, gy - gh, gw, gh);
      g.fillStyle(shade(c, 0.15), 1).fillRect(gx - gw / 2, gy - gh - 8, gw, 8);
      g.fillStyle(r, 1).fillRect(gx - 3, gy - gh - 8, 6, gh + 8);
      g.fillTriangle(gx, gy - gh - 8, gx - 10, gy - gh - 18, gx - 10, gy - gh - 4).fillTriangle(gx, gy - gh - 8, gx + 10, gy - gh - 18, gx + 10, gy - gh - 4);
    });
  } },

  balloons: { tall: 0, top: 150, draw(g, { x, y }) {
    const bs = [[-16, -120, 0xe8613c], [14, -132, 0xf5c542], [0, -104, 0x5b6ea8], [-26, -96, 0x6fae8a], [24, -100, 0xe8a0c0]];
    g.lineStyle(1, 0xffffff, 0.8);
    bs.forEach(([dx, dy]) => g.lineBetween(x, y - 6, x + dx, y + dy + 14));
    bs.forEach(([dx, dy, c]) => {
      g.fillStyle(c, 1).fillEllipse(x + dx, y + dy, 26, 32);
      g.fillStyle(0xffffff, 0.35).fillCircle(x + dx - 5, y + dy - 7, 4);
    });
    g.fillStyle(0x55596a, 1).fillRect(x - 7, y - 8, 14, 10);
  } },

  speaker: { tall: 40, top: 100, draw(g, it) {
    const { x, y, w, h } = it;
    upright(g, x, y, w, h, 40, 0x2a2a30);
    // decks
    g.fillStyle(0x111216, 1).fillCircle(x - w / 5, y - h / 2 - 22, 13).fillCircle(x + w / 5, y - h / 2 - 22, 13);
    g.fillStyle(0xe8613c, 1).fillCircle(x - w / 5, y - h / 2 - 22, 3).fillCircle(x + w / 5, y - h / 2 - 22, 3);
    // speakers either side
    [-1, 1].forEach((s) => {
      const sx = x + s * (w / 2 - 14);
      g.fillStyle(0x1d1d1d, 1).fillRect(sx - 14, y - h / 2 - 96, 28, 54);
      g.fillStyle(0x55596a, 1).fillCircle(sx, y - h / 2 - 80, 9).fillCircle(sx, y - h / 2 - 56, 6);
    });
  } },

  buffet: { tall: 30, top: 60, draw(g, it) {
    const { x, y, w, h } = it;
    box(g, x, y, w, h, 30, 0xf4f1ea);
    g.fillStyle(0x5b6ea8, 1).fillRect(x - w / 2, y + h / 2 - 30, w, 30);
    // sausage rolls, crisps, a sad bowl of salad nobody's touched
    g.fillStyle(0xffffff, 1).fillEllipse(x - w / 3, y - h / 2 - 16, 40, 18).fillEllipse(x, y - h / 2 - 14, 40, 18).fillEllipse(x + w / 3, y - h / 2 - 16, 40, 18);
    g.fillStyle(0xd9a24a, 1).fillRoundedRect(x - w / 3 - 12, y - h / 2 - 22, 10, 6, 2).fillRoundedRect(x - w / 3 + 2, y - h / 2 - 20, 10, 6, 2);
    g.fillStyle(0xf5c542, 1).fillCircle(x - 6, y - h / 2 - 18, 4).fillCircle(x + 4, y - h / 2 - 16, 4);
    g.fillStyle(0x6fae6f, 1).fillCircle(x + w / 3, y - h / 2 - 18, 9);
    g.fillStyle(0xe8613c, 1).fillRect(x + w / 6, y - h / 2 - 46, 12, 28); // a bottle
  } },
};

export const FURNITURE_TYPES = Object.keys(DRAW);

/** Draws a furniture item and returns { graphics, visual: Phaser.Geom.Rectangle, solid }. */
export function drawFurniture(scene, item) {
  const def = DRAW[item.type];
  if (!def) throw new Error(`Unknown furniture type "${item.type}"`);
  const g = scene.add.graphics();
  def.draw(g, item);
  // Rough visual bounds (for tap targets + highlight)
  const extra = def.top ?? def.tall;
  const visual = new Phaser.Geom.Rectangle(item.x - item.w / 2 - 6, item.y - item.h / 2 - extra, item.w + 12, item.h + extra + 4);
  g.setDepth(def.flat ? 1 : item.y + item.h / 2);
  return { graphics: g, visual, solid: def.solid !== false };
}
