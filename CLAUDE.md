# Cold Ridge

First-person stealth shooter in three.js. One open base, three missions, plays in a browser from a single HTML file.

## Commands
- `npm run dev`: play at http://localhost:5173. Edit `src/`, refresh.
- `npm run build`: writes `dist/Cold_Ridge.html`.
- `npm run playtest`: a bot plays the whole campaign, and separate checks cover drawing, aiming, voices, evidence and both endings. Must end in PASS after any change to the map, AI, missions, weapons, story or collision.
- `npm run assets`: downloads and converts everything in `tools/assets/manifest.mjs`. Only needed after changing that list; the converted files are committed.
- `VOICE_TOOLS=<folder with kokoro-js and lamejs> node tools/assets/voices.mjs`: speaks the lines in `assets/voice/lines.json` that have no mp3 yet. Give name prefixes to redo a line after changing its words.

## Code map
Files in `src/` are joined in name order into one block scope. There are no imports: a `const` in an earlier file is visible in later ones, so names must be unique across files.
- `head.html`: page, menus, HUD markup and CSS.
- `0_assets.js`: reads the files that the build packs into the page (`fileBytes`, `filePic`, `loadModel`).
- `1_core.js`: helpers, noise, geometry helpers (`box`, `rbox`, `prof`, `merge`), collision list `COL`, ray casts (`castWorld`, `los`), terrain height `terr(x,z)`.
- `1b_shade.js`: renderer `R3`, shader code shared by all materials (`GU`, `patch`), photo-scanned surfaces, picture setting (`GFX`, `LITE`).
- `1c_shape.js`: rounded hard-surface shapes (`plate`, `turn`, `loft`) and the worn-metal material `gunMat`.
- `2_models.js`: gun geometry (`GUNGEO`). `2b_people.js`: `OUTFIT`, `Soldier` (rigged model, motion capture, two-handed aiming, ragdoll).
- `3_world.js`: the base layout, props, doors (`DOORS`). `3b_land.js`: ground, mountains, trees, grass. `3c_nav.js`: navigation grid (`findPath`, `openDoor`).
- `4_gfx.js`: sky, times of day (`TIME`), pooled lamp lights, particles, snowfall. `4b_light.js`: baked lamp light. `4c_post.js`: picture finishing (`LOOK`, `render`).
- `4d_sound.js`: synthesised sound (`S`). `4f_voice.js`: spoken lines (`talk`, `talkNow`, `bark`).
- `4e_hands.js`: gun and hands in front of the camera (`VM`, `HANDS`). `4g_aircraft.js`: helicopter and airliner.
- `5_game.js`: guns (`GUNS`), difficulty (`DIFF`), player, aiming, `Enemy` AI, Whitaker.
- `5b_story.js`: missions (`MIS`, `SPAWN`, `startMission`, `interactions`), evidence (`EVID`), title cards, last scene and endings.
- `6_main.js`: input (mouse, keyboard, touch), HUD, map, menus, automatic picture size (`adapt`), main loop. Exposes `window.GAME` for tests.

## Conventions
- Units are metres. +x is east, -z is north, y is up. The player starts in the south.
- Soldiers face +z at yaw 0. The camera faces -z at yaw 0.
- Anything solid needs a `COL` entry. Fences use `see:true`: they block movement, not sight or bullets. After switching a collider on or off, call `navFill`/`navBuild` or guards will path through it.
- Doorways need at least 1.8 m or the 1 m navigation grid closes them.
- Every feature must work with both mouse and touch controls.
- Guns, characters and names are original. Do not add real brands or other games' assets. Characters have English names.
- Every outside asset needs its source and licence in `assets/CREDITS.md`.
- Spoken words live in `assets/voice/lines.json`. A new or changed line needs its mp3; the playtest fails without it.
- On phones the right 250 px belong to the buttons and the left 160 px to the stick. Keep new HUD elements out of both.

## Working style
- Plan before large changes, then change one system at a time.
- Commit after each working step.
- Finish by running `npm run playtest`, and say what was not tested. Frame rate and feel need a human on real hardware.
