# Writing a level

Each level is a JSON file in `src/levels/`. Copy `level01.json`, change it, then add it to the `LEVELS` array in `src/levels/index.js`.

## Fields

| Field | What it does |
|---|---|
| `id` | Unique id, e.g. `"level02"`. Used for saved progress. |
| `number` | Level number shown in menus |
| `item` | Short item name, e.g. `"glasses"` |
| `title` | Title card text. Must contain "his", e.g. `"Josh lost his GLASSES"`; the word after "his" is shown big. |
| `room` | Room name shown on the intro screen |
| `dark` | `true` dims the room and gives Josh a phone-torch beam |
| `intro` | Lines Josh says before the level. **The first one should always be `"How did I lose it again?"`** |
| `hiddenIn` | Where the item is: a furniture `id`, or `"josh"` if it's on him |
| `parTimeSec` | Beat this time to keep a star |
| `maxWrongSearches` | More wrong searches than this loses a star |
| `spawn` | Josh's start position `{ "x": 480, "y": 520 }` |
| `selfSearchLine` | What Josh says when he pats himself down and the item ISN'T on him |
| `foundCaption` | The punchline when it's found. `\n` for new lines. |
| `hints` | Exactly 3 hints, getting more blunt. The last one also shows an arrow. |
| `furniture` | List of furniture (below) |

## Furniture

```json
{ "id": "sofa", "type": "sofa", "name": "the sofa", "x": 380, "y": 445, "w": 260, "h": 70,
  "lines": ["Down the back of the sofa: 43p and half a crisp."] }
```

- `x`, `y` is the **centre of the floor footprint**. `w`, `h` is the footprint size (what Josh bumps into).
- The room is 960 × 640. The walkable floor runs from about y = 150 to y = 616 and x = 30 to 930. Things against the back wall sit at about y = 180–200.
- `lines`: what Josh finds there. One is picked at random. Leave `lines` out to make it decoration only.
- `name`: used in prompts ("E / tap: search **the sofa**").

Available `type`s: `sofa`, `armchair`, `table`, `tv`, `bookshelf`, `plant`, `bin`, `fridge`, `counter`, `coatrack`, `rug` (not solid).

To add a new type, add a draw function to `src/lib/furniture.js`.

## Testing a level

```bash
npm run dev
```

Open the URL it prints. The game reloads as you save.
