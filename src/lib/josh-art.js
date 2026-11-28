// In-game Josh, built as an SVG string so each level can change what he's wearing/holding.
// Coordinates are in a 120 x 170 box (feet at the bottom). The texture is rasterised at
// TEX_SCALE x that size for crispness; RoomScene scales it back down.
//
// A level's "look" (all optional):
//   hand:     "phone" (raised, phone as torch: default) | "down" | "ear" (on a call)
//   face:     "aviators" (default) | "none" (eyes showing)
//   head:     "specs" (reading glasses pushed up on his quiff) | undefined
//   backpack: "straps" (default) | "big" (the whole bag sticking out behind him)
//   pouch:    true → passport pouch on a lanyard round his neck
//   card:     true → envelope taped to his back, poking out past his shoulder

export const TEX_SCALE = 2;
export const JOSH_W = 120;
export const JOSH_H = 170;

const SKIN = '#f0c4a2';

const parts = {
  backpackBig: `
    <rect x="12" y="62" width="96" height="16" rx="8" fill="#c0392b" stroke="#8a2b22" stroke-width="2"/>
    <path d="M24 62 L24 78 M96 62 L96 78" stroke="#8a2b22" stroke-width="2"/>
    <rect x="14" y="74" width="92" height="64" rx="16" fill="#3d4a3a" stroke="#262e24" stroke-width="2"/>
    <rect x="8" y="98" width="14" height="30" rx="5" fill="#4d5c49" stroke="#262e24" stroke-width="1.5"/>
    <rect x="98" y="98" width="14" height="30" rx="5" fill="#4d5c49" stroke="#262e24" stroke-width="1.5"/>`,

  card: `
    <g transform="rotate(-24 30 84)">
      <rect x="10" y="74" width="34" height="23" rx="2" fill="#fdf6e3" stroke="#c9b98f" stroke-width="1.5"/>
      <path d="M10 74 L27 87 L44 74" stroke="#c9b98f" stroke-width="1.5" fill="none"/>
      <circle cx="27" cy="86" r="3" fill="#e8613c"/>
      <rect x="30" y="70" width="16" height="6" fill="#e9e4c9" opacity="0.85"/>
    </g>`,

  legs: `
    <rect x="42" y="126" width="15" height="32" rx="6" fill="#33405a"/>
    <rect x="63" y="126" width="15" height="32" rx="6" fill="#33405a"/>
    <ellipse cx="48" cy="160" rx="11" ry="6" fill="#262626"/>
    <ellipse cx="72" cy="160" rx="11" ry="6" fill="#262626"/>
    <ellipse cx="46" cy="158" rx="5" ry="2" fill="#f2f2f2" opacity="0.6"/>
    <ellipse cx="70" cy="158" rx="5" ry="2" fill="#f2f2f2" opacity="0.6"/>`,

  tee: `<path d="M34 98 Q36 86 50 84 L70 84 Q84 86 86 98 L88 132 Q60 138 32 132 Z" fill="#a8b99a" stroke="#7d8f70" stroke-width="2"/>`,

  straps: `
    <path d="M45 86 L43 130" stroke="#1f1f1f" stroke-width="6" stroke-linecap="round"/>
    <path d="M75 86 L77 130" stroke="#1f1f1f" stroke-width="6" stroke-linecap="round"/>`,

  strapsBig: `
    <path d="M45 86 L43 130" stroke="#262e24" stroke-width="8" stroke-linecap="round"/>
    <path d="M75 86 L77 130" stroke="#262e24" stroke-width="8" stroke-linecap="round"/>
    <rect x="40" y="104" width="8" height="5" fill="#c9a23a"/>
    <rect x="72" y="104" width="8" height="5" fill="#c9a23a"/>`,

  pouch: `
    <path d="M47 84 L54 104" stroke="#c0392b" stroke-width="2.5"/>
    <path d="M73 84 L66 104" stroke="#c0392b" stroke-width="2.5"/>
    <rect x="49" y="101" width="22" height="18" rx="3" fill="#c8a978" stroke="#8a6d43" stroke-width="1.5"/>
    <rect x="52" y="98" width="16" height="9" rx="1" fill="#7a1f2b"/>
    <circle cx="60" cy="102" r="2" fill="#d4a944"/>`,

  leftArm: `
    <path d="M34 96 Q24 112 28 128" stroke="${SKIN}" stroke-width="10" fill="none" stroke-linecap="round"/>
    <circle cx="35" cy="95" r="8" fill="#a8b99a"/>
    <path d="M24 119 L33 121" stroke="#151515" stroke-width="3" stroke-linecap="round"/>`,

  armPhone: `
    <path d="M86 96 Q102 104 101 90" stroke="${SKIN}" stroke-width="10" fill="none" stroke-linecap="round"/>
    <circle cx="85" cy="95" r="8" fill="#a8b99a"/>
    <rect x="95" y="70" width="12" height="20" rx="2.5" fill="#ececef" stroke="#9a9aa2" stroke-width="1.5"/>
    <circle cx="101" cy="73.5" r="1.8" fill="#fffbe0"/>
    <circle cx="101" cy="89" r="4.5" fill="${SKIN}"/>`,

  armDown: `
    <path d="M86 96 Q96 112 92 128" stroke="${SKIN}" stroke-width="10" fill="none" stroke-linecap="round"/>
    <circle cx="85" cy="95" r="8" fill="#a8b99a"/>`,

  neck: `<rect x="52" y="72" width="16" height="15" fill="#e3b28d"/>`,
  ears: `<circle cx="27" cy="50" r="7" fill="#eab896"/><circle cx="93" cy="50" r="7" fill="#eab896"/>`,
  face: `<ellipse cx="60" cy="48" rx="33" ry="36" fill="#f2c6a4"/>`,

  eyes: `
    <ellipse cx="45" cy="41" rx="6.5" ry="5" fill="#ffffff"/>
    <ellipse cx="75" cy="41" rx="6.5" ry="5" fill="#ffffff"/>
    <circle cx="44" cy="42" r="3" fill="#4a3a2c"/>
    <circle cx="74" cy="42" r="3" fill="#4a3a2c"/>
    <path d="M37 32 Q45 27 53 32" stroke="#6e4a2e" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M67 34 Q75 32 83 34" stroke="#6e4a2e" stroke-width="3" fill="none" stroke-linecap="round"/>`,

  beard: `
    <path d="M28 46 Q27 92 60 90 Q93 92 92 46 Q89 64 80 67 Q70 60 60 62 Q50 60 40 67 Q31 64 28 46 Z" fill="#b5683a"/>
    <path d="M44 66 Q52 59 60 63 Q68 59 76 66 Q68 66.5 60 67 Q52 66.5 44 66 Z" fill="#a35a30"/>
    <path d="M53 72 Q60 76 67 72" stroke="#6e341c" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M60 46 Q56 56 59.5 58 Q63 58.5 64.5 56" stroke="#d6987a" stroke-width="2.5" fill="none" stroke-linecap="round"/>`,

  quiff: `
    <path d="M26 42 Q21 14 44 8 Q60 1 78 8 Q99 14 94 42 Q90 27 80 24 Q70 18 58 22 Q42 18 36 26 Q30 31 26 42 Z" fill="#6e4a2e"/>
    <path d="M36 15 Q50 -1 74 4 Q89 8 91 21 Q79 11 62 12 Q48 10 36 15 Z" fill="#82593a"/>
    <path d="M46 12 Q60 6 76 10" stroke="#9b6c47" stroke-width="2" fill="none" stroke-linecap="round"/>`,

  aviators: `
    <path d="M30 37 Q30 31 38 31 L54 31 Q58 31 57 37 Q55 51 44 51 Q31 51 30 37 Z" fill="#2c3a46" stroke="#d4a944" stroke-width="2.5"/>
    <path d="M90 37 Q90 31 82 31 L66 31 Q62 31 63 37 Q65 51 76 51 Q89 51 90 37 Z" fill="#2c3a46" stroke="#d4a944" stroke-width="2.5"/>
    <path d="M57 33 Q60 30 63 33" stroke="#d4a944" stroke-width="2.5" fill="none"/>
    <path d="M35 36 L44 36" stroke="#ffffff" stroke-width="2" opacity="0.45" stroke-linecap="round"/>
    <path d="M68 36 L77 36" stroke="#ffffff" stroke-width="2" opacity="0.45" stroke-linecap="round"/>`,

  specs: `
    <rect x="35" y="9" width="21" height="14" rx="6" fill="#cfe3f0" fill-opacity="0.55" stroke="#1d1d1d" stroke-width="3"/>
    <rect x="64" y="9" width="21" height="14" rx="6" fill="#cfe3f0" fill-opacity="0.55" stroke="#1d1d1d" stroke-width="3"/>
    <path d="M56 15 Q60 12 64 15" stroke="#1d1d1d" stroke-width="3" fill="none"/>`,

  // drawn last: on top of the ear and beard
  armEar: `
    <path d="M86 96 Q110 80 98 62" stroke="${SKIN}" stroke-width="10" fill="none" stroke-linecap="round"/>
    <circle cx="85" cy="95" r="8" fill="#a8b99a"/>
    <rect x="89" y="36" width="11" height="22" rx="2.5" fill="#ececef" stroke="#9a9aa2" stroke-width="1.5" transform="rotate(12 94 47)"/>
    <circle cx="97" cy="60" r="5" fill="${SKIN}"/>`,
};

/** Returns the SVG markup for Josh in the given look. */
export function joshSvg(look = {}) {
  const hand = look.hand || 'phone';
  const face = look.face || 'aviators';
  const big = look.backpack === 'big';
  const layers = [
    big && parts.backpackBig,
    look.card && parts.card,
    parts.legs,
    parts.tee,
    big ? parts.strapsBig : parts.straps,
    look.pouch && parts.pouch,
    parts.leftArm,
    hand === 'phone' && parts.armPhone,
    hand === 'down' && parts.armDown,
    parts.neck,
    parts.ears,
    parts.face,
    face === 'none' && parts.eyes,
    parts.beard,
    parts.quiff,
    face === 'aviators' && parts.aviators,
    look.head === 'specs' && parts.specs,
    hand === 'ear' && parts.armEar,
  ].filter(Boolean);
  const w = JOSH_W * TEX_SCALE;
  const h = JOSH_H * TEX_SCALE;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${JOSH_W} ${JOSH_H}" width="${w}" height="${h}">${layers.join('')}</svg>`;
}

/** Texture key for a look, so levels with the same look share a texture. */
export function joshKey(look = {}) {
  return `josh:${JSON.stringify(look)}`;
}

/** Where the phone torch / found-spotlight sits, in sprite coords, by default. */
export const HAND_SPOT = { x: 101, y: 78 };
