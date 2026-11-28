# Josh Lost His… 📱🔑👓

A tongue-in-cheek browser game. Josh has lost something again. It's probably right next to him.

Every level opens with Josh asking **"How did I lose it again?"** Walk him around the room, search the obvious places (and the less obvious ones), and find it before your star rating drops to *"Basically Josh"*.

**Full plan, decisions and level list: [PLAN.md](PLAN.md)**

## Play locally

```bash
npm install
npm run dev
```

## Controls

| Action | Keyboard | Touch / mouse |
|---|---|---|
| Move | Arrows / WASD | Tap the floor |
| Search | E / Space | Tap furniture |
| Pat yourself down | F | Tap Josh |
| Hint (costs a star) | H | Hint button |
| Mute | M | Sound button |

## Deploy (Vercel)

1. In Vercel: **Add New → Project → Import** this repo.
2. The framework preset is **Vite** (already set in `vercel.json`). Build: `npm run build`, output: `dist`.
3. Give the project a vague name so the URL doesn't spoil the surprise.

Every push to `main` redeploys. Pull requests get preview URLs.

## Adding levels

See [docs/LEVELS.md](docs/LEVELS.md). Each level is a single JSON file. Levels unlock in order; add `?unlock` to the URL to open them all.

The card at the end is in `src/finale.json`: it's signed "Love from Ed" (`from`).

## Tech

Phaser 3 · Vite · static site on Vercel. No backend; progress is saved in the browser.
