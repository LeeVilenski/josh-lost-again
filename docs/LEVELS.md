# Writing a level

Each level is a JSON file in `src/levels/`. Copy one that's close to what you want, change it, then add it to the `LEVELS` array in `src/levels/index.js`. The **last** level in the list is the finale: finishing it shows the "Open the card" button (card text is in `src/finale.json`).

Levels unlock in order. Add `?unlock` to the URL (e.g. `http://localhost:5173/?unlock`) to open them all while testing.

## Fields

| Field | What it does |
|---|---|
| `id` | Unique id, e.g. `"level02"`. Used for saved progress. |
| `number` | Level number shown in menus |
| `item` | Short item name, e.g. `"glasses"`. Shown on the level button and "GLASSES FOUND". |
| `title` | Title card text. Must contain "his", e.g. `"Josh lost his GLASSES"`; the word after "his" is shown big. |
| `room` | Room name shown on the intro screen |
| `roomStyle` | Background: `living`, `bedroom`, `hallway`, `kitchen`, `garden`, `station`, `carpark`, `temple`, `pub`, `party` (see `src/lib/rooms.js`) |
| `look` | How Josh looks in this level (below). Leave out for the default: phone in hand, aviators on. |
| `dark` | `true` dims the room and gives Josh a phone-torch beam (only if he's holding his phone up) |
| `intro` | Lines Josh says before the level. **The first one should always be `"How did I lose it again?"`** |
| `hiddenIn` | Where the item is: a furniture `id`, or `"josh"` if it's on him |
| `joshSpot` | If it's on Josh: where the FOUND IT spotlight goes, in sprite coordinates (`{ "x": 60, "y": 16 }` is the top of his head; the sprite is 120 × 170 with his feet at the bottom). Defaults to his raised hand. |
| `parTimeSec` | Beat this time to keep a star |
| `maxWrongSearches` | More wrong searches than this loses a star |
| `spawn` | Josh's start position `{ "x": 480, "y": 520 }` |
| `selfSearchLine` | What Josh says when he pats himself down and the item ISN'T on him |
| `foundCaption` | The punchline when it's found. `\n` for new lines. |
| `hints` | Exactly 3 hints, getting more blunt. The last one also shows an arrow. |
| `furniture` | List of furniture (below) |

## Josh's look

All optional. See `src/lib/josh-art.js`.

| Key | Values |
|---|---|
| `hand` | `"phone"` (default: phone held up), `"down"` (empty hand), `"ear"` (on a call) |
| `face` | `"aviators"` (default), `"none"` (eyes showing) |
| `head` | `"specs"`: reading glasses pushed up on his quiff |
| `backpack` | `"straps"` (default), `"big"`: the whole bag and a bedroll sticking out behind him |
| `pouch` | `true`: passport pouch on a lanyard |
| `card` | `true`: envelope taped to his back |

## Furniture

```json
{ "id": "sofa", "type": "sofa", "name": "the sofa", "x": 380, "y": 445, "w": 260, "h": 70,
  "lines": ["Down the back of the sofa: 43p and half a crisp."] }
```

- `x`, `y` is the **centre of the floor footprint**. `w`, `h` is the footprint size (what Josh bumps into).
- The room is 960 × 640. The walkable floor runs from about y = 150 to y = 616 and x = 30 to 930. Things against the back wall sit at about y = 165–200.
- `lines`: what Josh finds there. One is picked at random. Leave `lines` out to make it decoration only (the item's hiding place is always searchable).
- `name`: used in prompts ("E / tap: search **the sofa**").
- `color`: `"#rrggbb"` recolours most types (sofa, car, rug, bench, wardrobe…).
- `keys: true` on a `door` hangs keys in the lock. `running: true` on a `car` turns the headlights on and makes it shake and puff exhaust.

Available `type`s:

| Room | Types |
|---|---|
| Living room | `sofa`, `armchair`, `table`, `tv`, `bookshelf`, `plant`, `bin`, `fridge`, `counter`, `coatrack`, `rug` (flat) |
| Bedroom | `bed`, `wardrobe`, `bedside`, `dresser`, `desk`, `laundry` |
| Hallway | `door`, `mat` (flat), `shoerack`, `radiator`, `console`, `umbrella`, `mirror` |
| Kitchen | `oven`, `sink`, `cupboard`, `dining`, `washer` |
| Garden | `bench`, `bbq`, `shed`, `flowerbed`, `deckchair`, `hedge`, `pool` (flat), `gnome`, `parasol` |
| Station | `ticketmachine`, `vending`, `kiosk`, `pillar`, `departures`, `suitcase` |
| Car park | `car`, `paymachine`, `cone`, `trolley`, `lamppost` |
| Temple | `buddha`, `incense`, `bell`, `lantern`, `elephant`, `stall`, `shoes`, `offering` |
| Pub | `bar`, `pubtable`, `stool`, `dartboard`, `fruitmachine`, `jukebox`, `pooltable` |
| Party | `caketable`, `presents`, `balloons`, `speaker`, `buffet` |

Any type works in any room. To add a new type, add a draw function to `src/lib/furniture.js`.

## Testing a level

```bash
npm run dev
```

Open the URL it prints (add `?unlock`). The game reloads as you save.
