# The Watchmaker’s Riddle

A browser puzzle game with ten mechanical boxes in a watchmaker’s workshop. Players can opt into local saves or play without saving. The Privacy menu lets them change that choice or erase saved progress. Only the saving choice is remembered in both modes.

## Run

From the repository root, run `python3 -m http.server 8000 --bind 127.0.0.1 --directory dist`. Open http://127.0.0.1:8000/ in a browser with WebGL 2. Sound is on by default. If the browser blocks autoplay, playback starts on the first interaction. The sound button at the top right sets the volume. Muting lasts until the page reloads.

The watchmaker reads each letter aloud the first time it opens. Each letter has buttons to play or pause, start again and turn autoplay off.

The static files in `dist/` are the editable source. No build, package installation or external asset server is required.

## Keyboard

Tab to the box, then Tab again to reach its controls. Up and down choose, Enter uses and left and right turn. With the box focused, the arrow keys look around, Enter moves to the working side and Home returns to the workbench.

## Test

Run `node campaign.test.mjs` with Node.js 22.12 or newer to check riddle constraints, letter recordings, unlock order, saved state, mechanism and keepsake hit detection, shown solutions, control names, drag gestures, repeated control sweeps and that the camera stays inside the room.

## Layout

- `dist/index.html`, `game.js` and `interface.css` connect the controls, story and scene.
- `dist/campaign.js`, `chapters.js` and `mechanisms.js` define the puzzles. `mechanisms.js` also works out the shown solution for each second lock. Secondary puzzles include a sliding print, a marble path, fare stamps, linked lamps, a ticket punch, winding drums and a jumping-peg puzzle. The sliding print stays locked until the player finds its missing tile. It uses one shared texture in `dist/materials/crossing.webp`.
- `dist/controls.js` names the fittings that can move, for keyboard play and screen readers.
- `dist/box.js`, `alternate-box.js`, `fittings.js`, `release.js`, `inlay.js` and `workshop.js` draw the scene with the bundled Three.js modules in `dist/vendor/`.
- `dist/rain.js` draws rain on the workshop window and adds depth to the forest as the camera moves.
- `dist/joinery.js` builds the case edges and `dist/keepsakes.js` builds the objects inside each box.
- `dist/materials/`, `dist/workshop.webp` and `dist/type/` contain artwork and fonts. `tools/vale.py` is the optional font generation script.
- `dist/voice.js` plays the recordings in `dist/voice/`: `note-1.mp3` to `note-10.mp3` for the notes beside the boxes and `letter-1.mp3` to `letter-10.mp3` for the letters inside. They are pre-recorded with a synthetic voice, so a changed letter needs a new recording.
- `dist/music/` contains four chapter tracks. `dist/sounds/` contains the ambient recordings and interaction effects.

## Publishing

Pushing to `main` runs the campaign tests and publishes `dist/` to GitHub Pages through `.github/workflows/pages.yml`.
