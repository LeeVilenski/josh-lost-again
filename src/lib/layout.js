// The game is designed at 960 x 640 but the canvas stretches to fill any screen shape
// (Phaser's EXPAND scale mode). Each scene keeps its 960 x 640 layout centred and paints
// the extra space at the sides (or top/bottom) so nothing looks letterboxed.
import { WIDTH, HEIGHT } from './theme.js';

/** How far past the 960 x 640 stage backgrounds need to reach to cover any screen. */
export const BLEED = 1200;

/** A rectangle that covers the whole screen, whatever its shape. */
export function fullRect(scene, color, alpha = 1) {
  return scene.add.rectangle(WIDTH / 2, HEIGHT / 2, WIDTH + BLEED * 2, HEIGHT + BLEED * 2, color, alpha);
}

/** Extra space on each side of the stage, in game pixels. */
export function margins(scene) {
  return { x: Math.max(0, (scene.scale.width - WIDTH) / 2), y: Math.max(0, (scene.scale.height - HEIGHT) / 2) };
}

/**
 * Centres the 960 x 640 stage on screen and keeps it centred when the screen changes
 * (rotating, going fullscreen). onLayout(margins) runs now and after every change.
 */
export function centreStage(scene, bgColor, onLayout) {
  const cam = scene.cameras.main;
  if (bgColor !== undefined) cam.setBackgroundColor(bgColor);
  const apply = () => {
    cam.setSize(scene.scale.width, scene.scale.height);
    const m = margins(scene);
    cam.setScroll(-(scene.scale.width - WIDTH) / 2, -(scene.scale.height - HEIGHT) / 2);
    onLayout?.(m);
  };
  apply();
  scene.scale.on('resize', apply);
  scene.events.once('shutdown', () => scene.scale.off('resize', apply));
}
