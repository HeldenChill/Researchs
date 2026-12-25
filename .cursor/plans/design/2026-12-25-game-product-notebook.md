# Game Product: Notebook page

Date: 2026-12-25. Status: **waiting for the owner's approval, nothing built.**

## What the owner asked for

- A notebook page inside Game Product. There is none now.
- Each note is a custom card in the current card style, and shows its info the way current cards do.
- Cards move freely, idle in one position, and link with each other.
- Notes are written directly on the page.
- Research cards can sit on the table too (owner picked option B).

The owner has not said what the notes will be about, so cards stay general: title, tag, note, icon, colour.

## Approaches

| Way | Trade-off | Result |
|---|---|---|
| A. Own cards only | Smallest. A note about Hades needs a hand-made Hades card | Not picked |
| **B. Own cards and research cards** | Needs a search box and shared card code. Notes attach to the 203 games, 19 genres and 99 words we already have | **Picked by the owner** |

## What you see

```
 [+ New card] [Add research card: search...] [Show all] [Save file] [Load file] [Sound] [Back]

   ┌────────┐                      ┌────────┐
   │ icon   │                      │ Hades  │
   │ Death  │~~~~ "good example" ~~│        │   research card, read-only
   │ [idea] │                      │ [Mix]  │
   └────────┘                      └────────┘
```

| Action | What happens |
|---|---|
| New card, or double-click on empty table | A card pops in, already open for writing |
| Click own card | It opens in place, larger: title, tag, note, icon, colour, its links, Delete |
| Click research card | It opens with its links and "Remove from table". Its content cannot be edited |
| Hover any card | The same info box as now. A long note is cut there, the open card shows all of it |
| Drag card | It follows the mouse, glides a little on release, then stays there |
| Idle | Each card drifts a few pixels around its own spot, each with its own timing |
| Drag from the dot on the card edge to another card | Makes a link. The open card also has a "Link to" list, for the keyboard or far cards |
| Drag empty table, mouse wheel | Move around, zoom. "Show all" fits every card on screen |
| Delete card or link, Load file | Happens at once and shows an Undo button |

Links have no direction. Two cards have at most one link, with an optional short label.

## How it is built

```mermaid
flowchart LR
  data[data.js research data] --> faces[faces.js card faces, new]
  feel[feel.js and feel.css card look and sound] --> faces
  faces --> index[index.html]
  faces --> nb[notebook.html, new]
  notes[notes.js notebook rules, new] --> nb
  nb --> store[browser storage]
  nb --> file[notebook JSON file]
```

- `faces.js`: card faces for a game, genre and word, moved out of `index.html`, so both pages draw the same card. `game.html` has its own versions and is not touched.
- `notes.js`: add, edit, move, link, delete, and checking a loaded file. No page code, so it can be tested in Node.
- `notebook.html`: the page. The home screen gets a Notebook card next to Genre Poker.
- No new library, no server. Works from `serve.cmd` and by double-click.

Saved data:

```json
{ "v": 1,
  "cards": [ { "id": "c1", "kind": "note", "x": 0, "y": 0, "title": "", "tag": "", "text": "", "icon": "book", "color": "#1fa58f" },
             { "id": "c2", "kind": "game", "key": "hades", "x": 300, "y": 0 } ],
  "links": [ { "a": "c1", "b": "c2", "label": "" } ] }
```

## Safety of the notes

- Every change saves to the browser by itself. If the browser refuses, the page says so and points to Save file.
- Notes opened through `serve.cmd` and through double-click are separate, because the browser separates them. Save file and Load file move notes between them.
- A loaded file is checked first. A bad file changes nothing and says why.
- Text typed by the user or read from a file is always shown as text, never run as page code.
- A research card whose game no longer exists in `data.js` stays on the table as a grey card, so its links are not lost.

## Not in this version

- Moving old "My play notes" into the notebook. They stay where they are.
- Several notebooks, pictures inside notes, sharing.
- Automatic links between research cards.

## Checks

- Node test for `notes.js`: add, link once per pair, delete also removes links, undo, bad file refused, save and load give the same data.
- `check-index.mjs` also covers `faces.js` and `notebook.html`. The existing research page smoke test runs once, because its card code moves.
- In Chrome: write, drag, link, reload, and the notes are still there.

## Claude's calls, change any of them

1. Glide on release, drift when idle, zoom and "Show all".
2. Undo button in place of "Are you sure?" questions. **Changed by the owner the same day: deleting a card asks in a popup first.** Undo stays.
3. Links without arrows.
4. Old play notes are not moved.
