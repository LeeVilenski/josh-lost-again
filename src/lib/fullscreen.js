// Fullscreen + landscape lock. Works on Android/desktop browsers. iPhones don't allow web pages
// to go fullscreen; there the way is Share → Add to Home Screen (see manifest.webmanifest).

export function fullscreenAvailable(game) {
  return game.device.fullscreen.available;
}

let enteredAt = 0;

/** Must be called from a tap/click/keypress, or the browser refuses. */
export function enterFullscreen(game) {
  if (!fullscreenAvailable(game) || game.scale.isFullscreen) return;
  enteredAt = Date.now();
  game.scale.startFullscreen();
  // Only allowed once fullscreen, and only on some browsers. Fine if it fails.
  setTimeout(() => screen.orientation?.lock?.('landscape').catch(() => {}), 150);
}

export function toggleFullscreen(game) {
  // The first tap already went fullscreen (main.js): don't undo it if that tap was on this button
  if (Date.now() - enteredAt < 1000) return;
  if (game.scale.isFullscreen) game.scale.stopFullscreen();
  else enterFullscreen(game);
}
