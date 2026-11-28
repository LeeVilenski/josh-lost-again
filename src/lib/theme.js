export const WIDTH = 960;
export const HEIGHT = 640;

export const FONT = '"Trebuchet MS", "Arial Rounded MT Bold", system-ui, sans-serif';

export const COLORS = {
  bg: 0x1d2433,
  panel: 0xfff8e7,
  ink: '#2a2230',
  gold: 0xf5c542,
  goldText: '#f5c542',
  sage: 0xa8b99a,
  ginger: 0xb5683a,
  accent: 0xe8613c,
  accentText: '#e8613c',
};

export const RATINGS = {
  3: 'Not Josh at all',
  2: 'Josh on a good day',
  1: 'Basically Josh',
};

export function formatTime(ms) {
  const s = ms / 1000;
  const m = Math.floor(s / 60);
  const rem = (s % 60).toFixed(1).padStart(4, '0');
  return m > 0 ? `${m}:${rem}` : `${s.toFixed(1)}s`;
}
