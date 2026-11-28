# Josh Lost His ___ — Game Plan

A tongue-in-cheek browser game. Josh is really forgetful. He could lose his phone, wallet, keys or glasses anywhere, and he'd be stood right next to them. Every level, you help him find the thing he's lost, which is nearly always somewhere painfully obvious.

Every level opens with Josh asking: **"How did I lose it again?"**

---

## Decisions made

| Question | Decision |
|---|---|
| Gameplay | **Walk-around rooms**: move Josh around a room and search furniture |
| Josh's look | **Cartoon caricature**: big head, swept-back quiff, ginger beard, gold aviators, sage tee, backpack straps, leather bracelet. No real photos in the game or repo. |
| Audience | **A surprise for Josh**: gentle jokes, unlisted link, `noindex` everywhere |
| Extras | **Timer + star rating** and **hints that roast Josh**. No leaderboard, so no database. |

---

## How a level plays

1. **Intro**: puzzled Josh portrait, typewriter speech bubble: *"How did I lose it again?"* plus one or two level-specific lines. Then a slam-in title card: **JOSH LOST HIS PHONE**.
2. **Explore**: walk Josh around the room. Search furniture to rummage through it. Wrong places give a silly line and get a ✓ so you know you've checked them.
3. **Pat yourself down**: Josh himself is searchable (F, or tap Josh). Several levels hide the item *on Josh*.
4. **Found it!**: spotlight, "FOUND IT!", and a caption, e.g. *"It was in your HAND, Josh. You were using it as a torch. To look for it."*
5. **Results**: time, wrong searches, hints used, stars and a rating.

### Controls
| Action | Keyboard | Touch / mouse |
|---|---|---|
| Move | Arrows / WASD | Tap the floor |
| Search nearest thing | E / Space | Tap the furniture (walks there first if needed) |
| Pat yourself down | F | Tap Josh |
| Hint | H | Hint button |
| Back to menu | Esc | ✕ button |

### Scoring
- Start on ★★★
- −1 if slower than the level's par time
- −1 if more wrong searches than the level allows (re-checking the same spot doesn't count)
- −1 per hint used
- Minimum ★

| Stars | Rating |
|---|---|
| ★★★ | "Not Josh at all" |
| ★★ | "Josh on a good day" |
| ★ | "Basically Josh" |

Best stars and times are saved in the player's browser (localStorage).

### Hints (they get ruder)
1. *"Have you tried the obvious places?"*
2. *"Warmer… MUCH warmer."*
3. Spells it out, plus a bouncing arrow pointing at it.

---

## Levels

| # | Lost item | Where it actually is | Room | Status |
|---|---|---|---|---|
| 1 | Phone | In his hand, using it as a torch to look for it (the bulb's gone) | Living room | ✅ Built |
| 2 | Glasses | On his head | Bedroom | ✅ Built |
| 3 | Keys | Still in the front door lock | Hallway | ✅ Built |
| 4 | Wallet | In the fridge next to the milk (the fridge is set up in Level 1) | Kitchen | ✅ Built |
| 5 | Sunglasses | On his face (the aviators) | Garden | ✅ Built |
| 6 | Backpack | He's wearing it | Train station | ✅ Built |
| 7 | Car | Car park: it's the one with the engine running | Car park | ✅ Built |
| 8 | Passport | Thailand temple: in the pouch round his neck | Temple | ✅ Built |
| 9 | Phone (again) | He's on a call on it | Pub | ✅ Built |
| 10 | Finale: "his present" | A card from Ed, taped to his back all night | Party | ✅ Built |

Levels unlock one at a time. Finishing Level 10 opens the card from Ed (text in `src/finale.json`). Add `?unlock` to the URL to open every level for testing.

Ideas from real life beat made-up ones. Add Josh's actual lost-item stories here as they come up.

---

## Tech

- **Phaser 3** game engine + **Vite** build. Produces a static site with no backend.
- **Hosting**: Vercel, auto-deploying from this GitHub repo (framework preset: Vite, output `dist`).
- **Levels are data**: one JSON file per level in `src/levels/` (see `docs/LEVELS.md`). Adding a level means writing a JSON file and adding it to `src/levels/index.js`.
- **Art**:
  - The intro portrait is a hand-written SVG in `public/assets/`.
  - The in-game Josh is built as SVG in code (`src/lib/josh-art.js`), so each level can change his look (glasses on head, big backpack, passport pouch, phone at his ear, card on his back).
  - Furniture (`src/lib/furniture.js`) and room backgrounds (`src/lib/rooms.js`) are drawn in code, so new rooms need no image files.
- **Sound**: synthesised in the browser with the Web Audio API (`src/lib/sfx.js`): rummage, ding, fanfare, sad trombone on hints. No audio files, so no licences to track. Mute with M or the Sound button (remembered).
- **Screen shape**: designed at 960 × 640, but the canvas stretches to fill any screen (Phaser `EXPAND`). Menus stay centred with their background carried to the edges; rooms get wider (more floor and wall either side), and the HUD moves to the screen corners. See `src/lib/layout.js`.
- **Scenes**: Boot → Title → Intro → Room → Results → (after the last level) Finale.

```
src/
  main.js              Phaser config
  scenes/              Boot, Title, Intro, Room (gameplay), Results, Finale
  levels/              level01–10.json, index.js (level list)
  lib/                 furniture, rooms, josh-art, sfx, UI helpers, save, theme
  finale.json          the card from Ed
public/assets/         josh-portrait.svg
```

## Keeping the surprise

- No real photos and no surname anywhere in the game or repo.
- `noindex` meta tag + `X-Robots-Tag` header (vercel.json) + `robots.txt` disallow-all, so search engines stay away.
- Use a vague Vercel project name (e.g. `lost-again`). Anyone with the link can still open it, so only share it in the group chat.
- Keep this GitHub repo private.

---

## Build order

1. ✅ **Scaffold**: repo, Phaser + Vite, Vercel config
2. ✅ **Core loop**: movement, walls, searching, finding the item
3. ✅ **Level system**: intro + title card, timer, stars, hints, results, saved progress
4. ✅ **Level 1**: phone in his hand
5. ✅ **More furniture types**: 40+ types across 10 room styles
6. ✅ **Levels 2–10**
7. ✅ **Item-on-Josh variants**: sprite changes per level
8. ✅ **Sound**: synthesised in code instead of CC0 files (same effects, nothing to download or credit)
9. ✅ **Polish**: level unlocking, finale card, phone-sized test in a mobile browser emulator
10. ⬜ **Real-phone check**: play it through on an actual phone before sharing the link
11. ⬜ **Personalise**: real lost-item stories

## Still to decide

- Real stories of things Josh has lost, and where they turned up (swap them into the level lines)
- Do mates appear as cameos? (Not built: no other characters yet)
- Is there a deadline, like a birthday? If so, the party banner and card can say "Happy birthday"
