# Cold Ridge

First-person stealth shooter in three.js. One open base, three missions, plays in a browser from a single HTML file.

## Commands
- `npm run dev`: play at http://localhost:5173. Edit `src/`, refresh.
- `npm run build`: writes `dist/Cold_Ridge.html`.
- `npm run playtest`: a bot plays the whole campaign. Must end in PASS after any change to the map, AI, missions, weapons or collision.

## Code map
Files in `src/` are joined in name order into one block scope. There are no imports: a `const` in an earlier file is visible in later ones, so names must be unique across files.
- `head.html`: page, menus, HUD markup and CSS.
- `1_core.js`: helpers, noise, generated textures (`SURF`, `MAT`), geometry helpers (`box`, `rbox`, `prof`, `merge`), collision list `COL`, ray casts (`castWorld`, `los`), terrain height `terr(x,z)`.
- `2_models.js`: gun geometry (`GUNGEO`), outfits (`OUTFIT`), `Soldier` rig with two-bone limb solving.
- `3_world.js`: the base layout, props, doors (`DOORS`), trees, grass, navigation grid (`NAV`, `findPath`).
- `4_gfx.js`: renderer, sky, times of day (`TIME`), pooled lamp lights, particles, synthesised sound (`S`).
- `5_game.js`: guns (`GUNS`), difficulty (`DIFF`), player, `Enemy` AI, prisoner, helicopter, missions (`MIS`, `SPAWN`, `begin`, `interactions`).
- `6_main.js`: input (mouse, keyboard, touch), HUD, map, menus, main loop. Exposes `window.GAME` for tests.

## Conventions
- Units are metres. +x is east, -z is north, y is up. The player starts in the south.
- Soldiers face +z at yaw 0. The camera faces -z at yaw 0.
- Anything solid needs a `COL` entry. Fences use `see:true`: they block movement, not sight or bullets. After switching a collider on or off, call `navFill`/`navBuild` or guards will path through it.
- Doorways need at least 1.8 m or the 1 m navigation grid closes them.
- Every feature must work with both mouse and touch controls.
- Guns, characters and names are original. Do not add real brands or other games' assets.

## Working style
- Plan before large changes, then change one system at a time.
- Commit after each working step.
- Finish by running `npm run playtest`, and say what was not tested. Frame rate and feel need a human on real hardware.
