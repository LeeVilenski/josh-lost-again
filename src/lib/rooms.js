// Room backgrounds: floor, back wall and side walls, drawn in code. Picked by a level's "roomStyle".
// Every style shares the same geometry so furniture coordinates mean the same thing in every room.
import { WIDTH, HEIGHT, FONT } from './theme.js';

export const FLOOR_TOP = 150;
export const FLOOR_BOTTOM = 616;
export const WALL_SIDE = 26;

// Left and right edges of the room. Normally 0 and 960; on wide screens the room is drawn wider
// (more floor either side) so it fills the screen. Furniture stays where the level put it.
let L = 0;
let R = WIDTH;
let extras = [];
/** First repeat of a pattern (start, start + step, ...) at or left of L, so patterns line up. */
const al = (start, step) => start - step * Math.ceil((start - L) / step);
/** How much wider than normal the room is, for scattering more specks. */
const spread = () => (R - L) / WIDTH;


// ---------- Floors ----------

function boards(g, base = 0xb98a5e, line = 0x9c7049) {
  g.fillStyle(base, 1).fillRect(L, FLOOR_TOP, R - L, HEIGHT - FLOOR_TOP);
  g.lineStyle(2, line, 1);
  for (let y = FLOOR_TOP + 34; y < HEIGHT; y += 34) g.lineBetween(L, y, R, y);
  for (let row = 0; row * 34 + FLOOR_TOP < HEIGHT; row++) {
    for (let x = al((row % 2) * 90, 180); x < R; x += 180) g.lineBetween(x, FLOOR_TOP + row * 34, x, FLOOR_TOP + row * 34 + 34);
  }
}

function carpet(g, base, fleck) {
  g.fillStyle(base, 1).fillRect(L, FLOOR_TOP, R - L, HEIGHT - FLOOR_TOP);
  g.fillStyle(fleck, 0.35);
  for (let i = 0; i < 260 * spread(); i++) g.fillRect(L + ((i * 337) % (R - L)), FLOOR_TOP + ((i * 151) % (HEIGHT - FLOOR_TOP)), 3, 3);
}

function checker(g, a, b, size = 48) {
  for (let y = FLOOR_TOP, r = 0; y < HEIGHT; y += size, r++) {
    for (let x = al(0, size); x < R; x += size) {
      const c = Math.round(x / size);
      g.fillStyle(Math.abs(r + c) % 2 ? a : b, 1).fillRect(x, y, size, size);
    }
  }
}

function grass(g) {
  for (let y = FLOOR_TOP, i = 0; y < HEIGHT; y += 40, i++) g.fillStyle(i % 2 ? 0x7fb069 : 0x8cbf73, 1).fillRect(L, y, R - L, 40);
  g.fillStyle(0x6a9a56, 1);
  for (let i = 0; i < 120 * spread(); i++) {
    const x = L + ((i * 263) % (R - L));
    const y = FLOOR_TOP + 10 + ((i * 97) % (HEIGHT - FLOOR_TOP - 10));
    g.fillTriangle(x, y, x + 3, y - 8, x + 6, y);
  }
}

function tarmac(g) {
  g.fillStyle(0x4a4d55, 1).fillRect(L, FLOOR_TOP, R - L, HEIGHT - FLOOR_TOP);
  g.fillStyle(0x3d4048, 1);
  for (let i = 0; i < 200 * spread(); i++) g.fillRect(L + ((i * 337) % (R - L)), FLOOR_TOP + ((i * 151) % (HEIGHT - FLOOR_TOP)), 4, 3);
  // parking bays
  g.lineStyle(4, 0xe9e4d4, 0.85);
  for (let x = al(54, 230); x < R; x += 230) {
    g.lineBetween(x, FLOOR_TOP, x, FLOOR_TOP + 120);
    g.lineBetween(x + 115, FLOOR_BOTTOM - 120, x + 115, FLOOR_BOTTOM);
  }
  g.lineStyle(4, 0xf5c542, 0.7);
  g.lineBetween(L, 380, R, 380);
  for (let x = al(30, 60); x < R; x += 60) g.fillStyle(0xf5c542, 0.7).fillTriangle(x, 372, x + 14, 380, x, 388);
}

function stone(g, base, line) {
  g.fillStyle(base, 1).fillRect(L, FLOOR_TOP, R - L, HEIGHT - FLOOR_TOP);
  g.lineStyle(2, line, 1);
  for (let y = FLOOR_TOP + 60, r = 0; y < HEIGHT; y += 60, r++) {
    g.lineBetween(L, y, R, y);
  }
  for (let y = FLOOR_TOP, r = 0; y < HEIGHT; y += 60, r++) {
    for (let x = al((r % 2) * 60, 120); x < R; x += 120) g.lineBetween(x, y, x, y + 60);
  }
}

// ---------- Walls ----------

function stripedWall(g, a, b) {
  g.fillStyle(a, 1).fillRect(L, 0, R - L, FLOOR_TOP);
  g.fillStyle(b, 1);
  for (let x = al(0, 40); x < R; x += 40) g.fillRect(x, 0, 18, FLOOR_TOP);
}

function plainWall(g, col, dado) {
  g.fillStyle(col, 1).fillRect(L, 0, R - L, FLOOR_TOP);
  if (dado) g.fillStyle(dado, 1).fillRect(L, 96, R - L, 8);
}

function skirting(g, col = 0xf6f0e3) {
  g.fillStyle(col, 1).fillRect(L, FLOOR_TOP - 12, R - L, 12);
}

function window(g, x, y, w, h, { sky = 0x1b2340, moon = true, sun = false, curtains = null } = {}) {
  g.fillStyle(0xf6f0e3, 1).fillRect(x, y, w, h);
  g.fillStyle(sky, 1).fillRect(x + 6, y + 6, w - 12, h - 12);
  if (moon) g.fillStyle(0xf8f3d0, 1).fillCircle(x + w * 0.7, y + 22, 8);
  if (sun) g.fillStyle(0xffe27a, 1).fillCircle(x + w * 0.7, y + 24, 11);
  g.fillStyle(0xf6f0e3, 1).fillRect(x + w / 2 - 2, y + 6, 4, h - 12).fillRect(x + 6, y + h / 2 - 2, w - 12, 4);
  if (curtains) {
    g.fillStyle(curtains, 1).fillRect(x - 14, y - 6, 20, h + 14).fillRect(x + w - 6, y - 6, 20, h + 14);
    g.fillStyle(0x6e4a2e, 1).fillRect(x - 20, y - 10, w + 40, 5);
  }
}

function frame(g, x, y, w, h, inner) {
  g.fillStyle(0x6e4a2e, 1).fillRect(x, y, w, h);
  g.fillStyle(inner, 1).fillRect(x + 4, y + 4, w - 8, h - 8);
}

let wallColor = 0x5a4a3e;

function sides(g, col = 0x5a4a3e, doorGap = null) {
  wallColor = col;
  g.fillStyle(col, 1).fillRect(L, 0, WALL_SIDE, HEIGHT).fillRect(R - WALL_SIDE, 0, WALL_SIDE, HEIGHT);
  g.fillRect(L, FLOOR_BOTTOM + 8, R - L, HEIGHT);
  if (doorGap) g.fillStyle(doorGap.color, 1).fillRect(doorGap.x, FLOOR_BOTTOM + 8, doorGap.w, HEIGHT);
}

function label(scene, x, y, str, size, color, bg) {
  extras.push(scene.add
    .text(x, y, str, { fontFamily: FONT, fontSize: `${size}px`, fontStyle: 'bold', color, backgroundColor: bg, padding: { x: 8, y: 3 } })
    .setOrigin(0.5)
    .setDepth(0.5));
}

// ---------- Styles ----------

const STYLES = {
  living(g) {
    boards(g);
    stripedWall(g, 0xe9dcc4, 0xdccdb2);
    skirting(g);
    window(g, 520, 44, 84, 76);
    sides(g, 0x5a4a3e, { x: 760, w: 110, color: 0x8c6a4e });
  },

  bedroom(g) {
    carpet(g, 0x8ea3b8, 0xc9d6e2);
    plainWall(g, 0xc7d7e4, 0xf6f0e3);
    g.fillStyle(0xb9cbda, 1).fillRect(L, 104, R - L, FLOOR_TOP - 104);
    skirting(g);
    window(g, 200, 30, 90, 66, { sky: 0x9fd0ef, moon: false, sun: true, curtains: 0xe8613c });
    frame(g, 700, 30, 60, 46, 0x6fae8a);
    g.fillStyle(0xf5c542, 1).fillCircle(730, 53, 10);
    sides(g, 0x4a5868);
  },

  hallway(g) {
    checker(g, 0x2f3440, 0xe9e4d4);
    plainWall(g, 0x9fb59a, 0xf6f0e3);
    g.fillStyle(0x8aa385, 1).fillRect(L, 104, R - L, FLOOR_TOP - 104);
    skirting(g);
    frame(g, 280, 30, 50, 60, 0xe8613c);
    frame(g, 630, 24, 70, 50, 0x5b6ea8);
    g.fillStyle(0xf5c542, 1).fillCircle(665, 49, 8);
    // stairs going up on the left wall
    g.fillStyle(0x6e4a2e, 1);
    for (let i = 0; i < 5; i++) g.fillRect(40 + i * 22, 30 + i * 22, 22, FLOOR_TOP - 42 - i * 22);
    sides(g, 0x4a5444);
  },

  kitchen(g) {
    checker(g, 0xe6d6b8, 0xc7704f, 40);
    plainWall(g, 0xf4f1ea);
    g.lineStyle(1, 0xd9d2c3, 1);
    for (let y = 20; y < FLOOR_TOP; y += 20) g.lineBetween(L, y, R, y);
    for (let x = al(0, 20); x < R; x += 20) g.lineBetween(x, 0, x, FLOOR_TOP - 12);
    skirting(g, 0xd9d2c3);
    window(g, 330, 20, 100, 70, { sky: 0x9fd0ef, moon: false, sun: true });
    // clock
    g.fillStyle(0xffffff, 1).fillCircle(700, 50, 20);
    g.lineStyle(3, 0x2a2230, 1).strokeCircle(700, 50, 20).lineBetween(700, 50, 700, 36).lineBetween(700, 50, 710, 54);
    sides(g, 0x6a5f55);
  },

  garden(g) {
    grass(g);
    // sky + fence
    g.fillStyle(0x9fd0ef, 1).fillRect(L, 0, R - L, FLOOR_TOP);
    g.fillStyle(0xffe27a, 1).fillCircle(820, 40, 26);
    g.fillStyle(0xffffff, 0.9).fillEllipse(200, 34, 90, 26).fillEllipse(240, 26, 60, 24).fillEllipse(560, 48, 80, 22);
    g.fillStyle(0xb98a5e, 1).fillRect(L, 60, R - L, FLOOR_TOP - 60);
    g.lineStyle(2, 0x9c7049, 1);
    for (let x = al(0, 30); x < R; x += 30) g.lineBetween(x, 60, x, FLOOR_TOP);
    g.fillStyle(0x9c7049, 1).fillRect(L, 80, R - L, 6).fillRect(L, 124, R - L, 6);
    // hedge sides
    wallColor = 0x3f7a47;
    g.fillStyle(0x3f7a47, 1).fillRect(L, 0, WALL_SIDE, HEIGHT).fillRect(R - WALL_SIDE, 0, WALL_SIDE, HEIGHT);
    g.fillRect(L, FLOOR_BOTTOM + 8, R - L, HEIGHT);
    g.fillStyle(0x4f8a5b, 1);
    for (let x = al(10, 30); x < R; x += 30) g.fillCircle(x, FLOOR_BOTTOM + 12, 14);
  },

  station(g, scene) {
    // platform
    g.fillStyle(0xb7b3aa, 1).fillRect(L, FLOOR_TOP, R - L, HEIGHT - FLOOR_TOP);
    g.lineStyle(1, 0xa29e95, 1);
    for (let x = al(0, 64); x < R; x += 64) g.lineBetween(x, FLOOR_TOP, x, HEIGHT);
    for (let y = FLOOR_TOP + 64; y < HEIGHT; y += 64) g.lineBetween(L, y, R, y);
    g.fillStyle(0xf5c542, 1).fillRect(L, FLOOR_TOP, R - L, 10);
    g.fillStyle(0xe9e4d4, 1).fillRect(L, FLOOR_TOP - 4, R - L, 4);
    // tracks + far wall
    g.fillStyle(0x8a4a36, 1).fillRect(L, 0, R - L, 92);
    g.lineStyle(1, 0x6e3a2a, 1);
    for (let y = 12; y < 92; y += 12) g.lineBetween(L, y, R, y);
    g.fillStyle(0x55504a, 1).fillRect(L, 92, R - L, FLOOR_TOP - 96);
    g.fillStyle(0x6e4a2e, 1);
    for (let x = al(0, 24); x < R; x += 24) g.fillRect(x, 112, 12, 30);
    g.fillStyle(0xc6c6c6, 1).fillRect(L, 116, R - L, 4).fillRect(L, 134, R - L, 4);
    label(scene, 480, 42, 'PLATFORM 2', 22, '#ffffff', '#2a4d7a');
    g.fillStyle(0xffffff, 1).fillCircle(130, 42, 22);
    g.lineStyle(3, 0x2a2230, 1).strokeCircle(130, 42, 22).lineBetween(130, 42, 130, 26).lineBetween(130, 42, 142, 46);
    sides(g, 0x6b6660);
  },

  carpark(g, scene) {
    tarmac(g);
    g.fillStyle(0x8d8a82, 1).fillRect(L, 0, R - L, FLOOR_TOP);
    g.fillStyle(0x7b786f, 1);
    for (let x = al(0, 120); x < R; x += 120) g.fillRect(x, 0, 6, FLOOR_TOP);
    g.fillStyle(0x6b8fb8, 1).fillRect(L, 10, R - L, 8);
    g.fillStyle(0xf5c542, 1);
    for (let x = al(0, 40); x < R; x += 40) g.fillRect(x, FLOOR_TOP - 16, 20, 10);
    label(scene, 240, 64, 'LEVEL 2', 26, '#2a2230', '#f5c542');
    label(scene, 720, 64, 'PAY & DISPLAY  ->', 18, '#ffffff', '#2a4d7a');
    sides(g, 0x5c5a55);
  },

  temple(g) {
    stone(g, 0xd9c4a0, 0xc2ab84);
    // red wall with gold trim, tiled roof eaves above
    g.fillStyle(0x9fd0ef, 1).fillRect(L, 0, R - L, FLOOR_TOP);
    g.fillStyle(0xb03a2e, 1).fillRect(L, 40, R - L, FLOOR_TOP - 40);
    g.fillStyle(0xd4a944, 1).fillRect(L, 40, R - L, 6).fillRect(L, FLOOR_TOP - 18, R - L, 6);
    g.fillStyle(0xe8892c, 1).fillRect(L, 0, R - L, 34);
    g.fillStyle(0xc66a1e, 1);
    for (let x = al(0, 30); x < R; x += 30) g.fillTriangle(x, 34, x + 30, 34, x + 15, 46);
    g.fillStyle(0x2f6f5a, 1).fillRect(L, 0, R - L, 8);
    // gold pillars + window shutters
    g.fillStyle(0xd4a944, 1);
    const pillars = [60, 300, 640, 880];
    for (let x = 60 - 240; x > L; x -= 240) pillars.push(x);
    for (let x = 880 + 240; x < R; x += 240) pillars.push(x);
    for (const x of pillars) g.fillRect(x - 8, 46, 16, FLOOR_TOP - 58);
    g.fillStyle(0x6e2a20, 1).fillRect(420, 60, 40, 60).fillRect(500, 60, 40, 60);
    sides(g, 0x7a2a20);
  },

  pub(g) {
    carpet(g, 0x7a2a2a, 0x3d1414);
    g.fillStyle(0xd4a944, 0.35);
    for (let y = FLOOR_TOP + 30; y < HEIGHT; y += 60) for (let x = al((y % 120) / 2, 60); x < R; x += 60) g.fillTriangle(x, y - 10, x + 10, y, x, y + 10).fillTriangle(x, y - 10, x - 10, y, x, y + 10);
    g.fillStyle(0x2f5a46, 1).fillRect(L, 0, R - L, FLOOR_TOP);
    g.fillStyle(0x4a2a16, 1).fillRect(L, 90, R - L, FLOOR_TOP - 90);
    g.lineStyle(2, 0x3a2010, 1);
    for (let x = al(0, 60); x < R; x += 60) g.strokeRect(x + 6, 96, 48, FLOOR_TOP - 112);
    // bottle shelves behind the bar
    g.fillStyle(0x6e3f22, 1).fillRect(230, 26, 500, 6).fillRect(230, 62, 500, 6);
    const bottles = [0x4f8a5b, 0xd9a24a, 0x8a2b22, 0xbcd6e4, 0x6b3b1f];
    for (let i = 0; i < 22; i++) {
      g.fillStyle(bottles[i % 5], 1).fillRect(240 + i * 22, 2 + (i % 2) * 4, 10, 24 - (i % 2) * 4);
      g.fillStyle(bottles[(i + 2) % 5], 1).fillRect(240 + i * 22, 40, 10, 22);
    }
    window(g, 60, 22, 90, 60, { sky: 0x1b2340 });
    sides(g, 0x3a2010, { x: 420, w: 120, color: 0x6e3f22 });
  },

  party(g, scene) {
    boards(g, 0xa47a52, 0x8a6343);
    stripedWall(g, 0x5b4a8a, 0x51417d);
    skirting(g, 0x3e3260);
    // bunting
    const cols = [0xe8613c, 0xf5c542, 0x6fae8a, 0x5b6ea8, 0xe8a0c0];
    g.lineStyle(2, 0xffffff, 0.8).lineBetween(L + 30, 20, R - 30, 20);
    for (let x = al(40, 34), i = 0; x < R - 40; x += 34, i++) g.fillStyle(cols[i % 5], 1).fillTriangle(x, 20, x + 26, 20, x + 13, 44);
    label(scene, 480, 82, 'JOSH!', 34, '#f5c542', '#2a2230');
    // disco ball
    g.lineStyle(2, 0xc6c6c6, 1).lineBetween(800, 0, 800, 48);
    g.fillStyle(0xd9d9de, 1).fillCircle(800, 64, 18);
    g.fillStyle(0xffffff, 1).fillRect(792, 56, 5, 5).fillRect(803, 66, 5, 5).fillRect(796, 72, 4, 4);
    sides(g, 0x2e2648, { x: 760, w: 110, color: 0x4a3c6e });
  },
};

export const ROOM_STYLES = Object.keys(STYLES);

/**
 * Draws the room background for a level, extra wide by marginX on each side.
 * Returns { left, right, wallColor, objects } (objects: everything drawn, to destroy on redraw).
 */
export function drawRoom(scene, styleName = 'living', marginX = 0) {
  const paint = STYLES[styleName];
  if (!paint) throw new Error(`Unknown roomStyle "${styleName}"`);
  L = -Math.ceil(marginX);
  R = WIDTH + Math.ceil(marginX);
  extras = [];
  const g = scene.add.graphics().setDepth(0);
  paint(g, scene);
  return { left: L, right: R, wallColor, objects: [g, ...extras] };
}

/** Lights in the party room sweep about a bit. Returns nothing; tweens look after themselves. */
export function roomExtras(scene, styleName) {
  if (styleName !== 'party') return;
  const cols = [0xe8613c, 0xf5c542, 0x6fae8a, 0x5b6ea8];
  cols.forEach((c, i) => {
    const spot = scene.add.ellipse(200 + i * 180, 400, 120, 50, c, 0.12).setDepth(2).setBlendMode('ADD');
    scene.tweens.add({ targets: spot, x: spot.x + 120 * (i % 2 ? -1 : 1), y: 300 + (i % 2) * 180, duration: 1800 + i * 300, yoyo: true, repeat: -1, ease: 'Sine.inOut' });
  });
}
