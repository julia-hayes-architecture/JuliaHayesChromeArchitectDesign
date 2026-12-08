# Floor Plan Studio

A lightweight 2D floor plan editor that runs in the browser. It is one HTML file with no install, no build step and no dependencies, so it works on a Chromebook. It is inspired by home design software like Chief Architect but is a much simpler tool and is not affiliated with it.

## Features

- Draw walls with live lengths in feet and inches
- Draw a whole room in one drag, with an automatic area label
- Place doors and windows on walls
- Add and edit text labels
- Select, move and delete items
- Undo and redo
- Snap-to-grid drawing (half-foot increments)
- Pan and zoom with trackpad or mouse
- Autosaves in your browser
- Save and open plans as `.json` files
- Export your plan as a PNG image

## Getting started

1. Download `floorplan.html` from this repo.
2. Open it in Chrome (or any modern browser).

You can also host it for free with GitHub Pages: go to **Settings > Pages**, choose your branch, and rename the file to `index.html`.

## Controls

| Action | How |
| --- | --- |
| Draw a wall | Wall tool, then click and drag |
| Draw a room | Room tool, then drag a rectangle |
| Place a door or window | Pick the tool, then click on a wall |
| Move an item | Select tool, then drag it |
| Edit a label | Double-click it |
| Pan | Two-finger scroll, or the Pan tool |
| Zoom | Pinch on the trackpad |
| Delete | Delete or Backspace key |
| Undo / Redo | Ctrl+Z / Ctrl+Shift+Z |

### Keyboard shortcuts

| Key | Tool |
| --- | --- |
| V | Select |
| W | Wall |
| R | Room |
| D | Door |
| N | Window |
| T | Label |
| H | Pan |
| Esc | Cancel and return to Select |

## Saving your work

Your plan autosaves in the browser's local storage. Clearing your browser data will erase it, so use **Save file** to keep a backup. **Open file** loads a saved plan back in.

## Known limitations

- Doors and windows do not follow a wall when you move it
- No 3D view, roofs, stairs, cabinets or furniture library
- One floor per plan

## Roadmap ideas

- 3D walkthrough view
- Furniture and fixture library
- Draggable wall endpoints
- Multiple floors
- Measurement and dimension tools

## Browser support

Built for Chrome and ChromeOS. It should also work in current versions of Edge, Firefox and Safari.

## License

Add a license of your choice, for example MIT, by creating a `LICENSE` file in the repo.
