# Roadmap

Do these in order. Each phase ends with a playable game.

## 1. Feel
Aiming was reworked in December 2026, and the start was made much easier: the main gate can be passed, there are three difficulties and checkpoints. The playtest now also plays like a beginner. The rest needs a person to play it.

Play it and write down what annoys you. Tune look speed, recoil, enemy accuracy and sight range first; they matter more than graphics.

## 2. Modern project base
Move `src/` to ES modules with Vite and the current three.js. No gameplay changes; the playtest must still pass.

## 3. Real assets (done, December 2026)
- Load `.glb` models. Replace `Soldier` with a rigged character: idle, walk, run, crouch, aim, fire, hit, death.
- Keep hit zones and AI independent of the model.
- Replace generated textures with photographed ones (colour, normal, roughness).
- Record the source and licence of every asset in `assets/CREDITS.md`.

## 4. Base editor
An in-browser editor on localhost: place, rotate and scale buildings, cover, lamps, guards and patrol routes; save to `assets/base.json`. The game loads that file instead of the layouts written in `src/3a_ridge.js`, `3aa_quarry.js` and `3ab_peak.js`. After this, new missions are mostly design work.

## 5. Content
More missions, settings for controls. (Done: three bases, checkpoints, picture quality setting, title screen with maps and controls, opening film, films between the missions.)

## 6. Sound
Recorded gunshots and footsteps, music during the missions. (Voices: done, computer-made. Human actors would be better. A song that belongs to somebody else needs a licence before the game is published with it.)

## 7. Release
Desktop app (Electron or Tauri), Android app (Capacitor), itch.io page first, then stores.
