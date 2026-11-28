import { FONT, COLORS } from './theme.js';
import { sfx } from './sfx.js';

export function text(scene, x, y, str, size = 24, opts = {}) {
  return scene.add
    .text(x, y, str, {
      fontFamily: FONT,
      fontSize: `${size}px`,
      color: opts.color || '#ffffff',
      fontStyle: opts.bold === false ? 'normal' : 'bold',
      align: opts.align || 'center',
      stroke: opts.stroke,
      strokeThickness: opts.strokeThickness || 0,
      wordWrap: opts.wrap ? { width: opts.wrap } : undefined,
      lineSpacing: opts.lineSpacing || 4,
    })
    .setOrigin(opts.originX ?? 0.5, opts.originY ?? 0.5);
}

/** Chunky rounded button. Returns the container. */
export function button(scene, x, y, label, onClick, opts = {}) {
  const w = opts.width || 220;
  const h = opts.height || 58;
  const fill = opts.fill ?? COLORS.accent;
  const c = scene.add.container(x, y);
  const shadow = scene.add.graphics();
  shadow.fillStyle(0x000000, 0.3).fillRoundedRect(-w / 2, -h / 2 + 5, w, h, 16);
  const bg = scene.add.graphics();
  const draw = (col) => bg.clear().fillStyle(col, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 16);
  draw(fill);
  const t = text(scene, 0, 0, label, opts.size || 26, { color: opts.color || '#ffffff' });
  c.add([shadow, bg, t]);
  c.setSize(w, h);

  if (opts.disabled) {
    c.setAlpha(0.45);
    return c;
  }
  c.setInteractive({ useHandCursor: true });
  c.on('pointerover', () => c.setScale(1.05));
  c.on('pointerout', () => c.setScale(1));
  c.on('pointerdown', (p, lx, ly, e) => {
    e?.stopPropagation?.();
    sfx.click();
    scene.tweens.add({ targets: c, scale: 0.94, yoyo: true, duration: 70, onComplete: onClick });
  });
  return c;
}

/** Row of 3 stars. filled = 0..3 */
export function stars(scene, x, y, filled, size = 26, gap = 34) {
  const c = scene.add.container(x, y);
  for (let i = 0; i < 3; i++) {
    const s = text(scene, (i - 1) * gap, 0, '★', size, {
      color: i < filled ? COLORS.goldText : '#55596a',
      stroke: '#000000',
      strokeThickness: 3,
    });
    c.add(s);
  }
  return c;
}

/** Speech bubble with a tail pointing down at (x, y). */
export function speechBubble(scene, x, y, str, opts = {}) {
  const maxW = opts.wrap || 300;
  const t = text(scene, 0, 0, str, opts.size || 18, { color: COLORS.ink, wrap: maxW });
  const padX = 16;
  const padY = 12;
  const w = Math.max(t.width + padX * 2, 80);
  const h = t.height + padY * 2;
  const g = scene.add.graphics();
  g.fillStyle(0x000000, 0.25).fillRoundedRect(-w / 2 + 3, -h - 14 + 4, w, h, 14);
  g.fillStyle(COLORS.panel, 1).fillRoundedRect(-w / 2, -h - 14, w, h, 14);
  g.fillTriangle(-10, -15, 10, -15, 0, 0);
  t.setPosition(0, -h / 2 - 14);
  const c = scene.add.container(x, y, [g, t]);
  c.bubbleHeight = h + 14;
  return c;
}
