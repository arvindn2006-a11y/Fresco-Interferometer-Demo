# PLASTER MOSAIC: THE RENAISSANCE CODE
**An Arvind Original**

A Renaissance wave-interference action-puzzle game built with HTML5 Canvas, modular ES6 JavaScript, CSS3, and procedural Web Audio API sound synthesis.

---

## Overview

Beneath the vaulted domes of Renaissance Italy, destructive water ripples threaten fragile wet-plaster frescoes. As Master Builder of the Interferometer, you must rotate gilded mosaic dials, balance amplitude sluices, adapt to reversing Ebb & Flood tides, and neutralize incoming waves through **destructive interference** before the lime plaster dries.

## Features

- **Cinematic Brand Introduction**: Streaming-platform-inspired opening featuring particle assembly, letter-by-letter `AN ARVIND ORIGINAL` reveal, procedural Renaissance dome zoom, mosaic illumination, and dramatic title impact.
- **12 Hand-Crafted Levels across 4 Renaissance Worlds**:
  - **World I — The First Dome**: Guided wave cancellation, dual sources, and amplitude alignment.
  - **World II — The Flooded Galleries**: Precision channels, Ebb & Flood tide reversals, and drying lime plaster timers.
  - **World III — The Split Sanctuary**: Twin simultaneous targets, fractured/locked nodes, and central couplers.
  - **World IV — The Grand Renaissance Dome**: Multi-node interference networks culminating in *The Renaissance Masterpiece* boss chamber.
- **5 Extra Game Modes**: Daily Puzzle (date-seeded), Time Trial, Perfect Alignment (strict move limit), Endless Mode, and Practice Mode.
- **Deterministic Wave Superposition**: Real phasor math ($A\angle\phi$) with a live HUD oscilloscope displaying incoming, mosaic counter-wave, and combined superposition waves.
- **Progression & Rewards**: 1–3 star rankings, XP & Architect Ranks, Combo Multiplier, 10 Achievements, unlockable Mosaic Designs, and unlockable Architectural Sanctuary Themes saved via `localStorage`.
- **Procedural Web Audio Engine**: Zero external audio dependencies; synthesizes Renaissance Dorian ambient music, intro impacts, stone clicks, tide whooshes, and win/loss cues with independent Music/SFX volume and Mute controls.

## Controls

| Input | Action |
| --- | --- |
| **Left Click** on Node | Rotate / Adjust forward |
| **Right Click** or **Shift + Click** | Rotate / Adjust backward |
| **Tab** / **&uarr; &darr;** | Cycle unlocked mosaic nodes |
| **&larr; &rarr;** / **A D** / **Q E** | Adjust selected node phase or amplitude |
| **H** | Puzzle Hint (highlights optimal next node) |
| **R** | Restart current chamber |
| **P** / **Esc** | Pause / Resume |
| **M** | Mute / Unmute audio |
| **F** | Toggle Fullscreen |

## Local Setup

Because the game uses native ES6 modules (`<script type="module">`), serve the directory over any static HTTP server:

```bash
# Python 3
python -m http.server 4173

# Or Node.js
npx serve .
```

Then open `http://localhost:4173` in a modern desktop browser.

## Deployment (GitHub Pages / Vercel)

- **GitHub Pages**: Push to the default branch (`main`) and enable **Settings &rarr; Pages &rarr; Deploy from a branch (`main` / `/root`)**. No build step is required.
- **Vercel**: Import the repository in Vercel with **Framework Preset: Other** and leave the build command empty.

## Project Structure

```text
├── index.html          # Semantic markup, HUD, and overlays
├── css/
│   └── styles.css      # Renaissance obsidian/gold styling & intro animations
├── js/
│   ├── main.js         # Game state machine, 60 FPS loop, input handling
│   ├── physics.js      # Wave superposition math & hint solver
│   ├── levels.js       # 4 Worlds, 12 levels, Daily/Endless/Mode generators
│   ├── renderer.js     # HTML5 Canvas intro, dome, water channels, waves & HUD oscilloscope
│   ├── ui.js           # Menus, Chapter Map, Collection, Achievements & Settings
│   ├── storage.js      # localStorage persistence & unlock definitions
│   └── audio.js        # Procedural Web Audio API synthesizer
└── README.md
```
