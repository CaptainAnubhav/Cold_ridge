# Cold Ridge

First-person stealth shooter in three.js. Three missions in three open bases, films in between, plays in a browser from a single HTML file.

## Commands
- `npm run dev`: play at http://localhost:5173. Edit `src/`, refresh.
- `npm run build`: writes `dist/Cold_Ridge.html`. Files in `private/` (git ignores it) are packed too, for the user's own copy only. `npm run build -- --public` leaves them out: use that for anything that is given to others.
- `npm run playtest`: bots play the whole campaign, three of them like a beginner, and separate checks cover drawing, aiming, voices, evidence, both endings, checkpoints, the title screen and the films. Takes one to two minutes. Must end in PASS after any change to the map, AI, missions, weapons, story, collision, menus or films. Add `-- easy` or `-- hard` for another difficulty. After a build, `node tools/playtest.mjs film` runs one part only: `film`, `draw`, `aim`, `story`, `title`, `beginner` or `bot`.
- `npm run assets`: downloads and converts everything in `tools/assets/manifest.mjs`. Only needed after changing that list; the converted files are committed.
- `VOICE_TOOLS=<folder with kokoro-js and lamejs> node tools/assets/voices.mjs`: speaks the lines in `assets/voice/lines.json` that have no mp3 yet, and writes the lip movements of the films (`lips.json`). Give name prefixes to redo a line after changing its words. Never run it twice at the same time.
- `node tools/assets/photos.mjs`: takes the aerial photos on the map page. Run it after changing the layout of a base.
- `node tools/assets/logo.mjs`: draws the title lettering. `papers.mjs`: prints the newspaper, message form and wall map of the film. `tune.mjs`: plays the game's own tune. `song.mjs <mp3>`: cuts a song of the user's for `private/`. `fonts.mjs`: fetches the letters of the menus.

## Code map
Files in `src/` are joined in name order into one block scope. There are no imports: a `const` in an earlier file is visible in later ones, so names must be unique across files. The film files keep theirs in a block of their own.
- `head.html`: page, menus, HUD markup and CSS.
- `0_assets.js`: reads the files that the build packs into the page (`fileBytes`, `filePic`, `loadModel`).
- `1_core.js`: helpers, noise, geometry helpers (`box`, `rbox`, `prof`, `merge`), collision list `COL`, ray casts (`castWorld`, `los`), terrain height `terr(x,z)`.
- `1b_shade.js`: renderer `R3`, shader code shared by all materials (`GU`, `patch`), photo-scanned surfaces, picture setting (`GFX`, `LITE`).
- `1c_shape.js`: rounded hard-surface shapes (`plate`, `turn`, `loft`) and the worn-metal material `gunMat`.
- `2_models.js`: gun geometry (`GUNGEO`). `2b_people.js`: `OUTFIT`, `Soldier` (rigged model, motion capture, two-handed aiming, ragdoll). `2c_bike.js`: the motorbike.
- `3_world.js`: what all bases are built from (houses, fences, towers, trucks, doors in `DOORS`). `3a_ridge.js`, `3aa_quarry.js`, `3ab_peak.js`: one base each, as `BASES.ridge`, `.quarry`, `.peak`: its layout (`build`), who stands where (`spawn`), start, goals, map labels, evidence.
- `3b_land.js`: ground, mountains, trees, grass. `3c_nav.js`: navigation grid (`findPath`, `openDoor`).
- `4_gfx.js`: sky, times of day (`TIME`), pooled lamp lights, particles, snowfall. `4b_light.js`: baked lamp light. `4bb_load.js`: takes one base down and puts the next one up (`putUpNow`, `putUpSoon`). `4i_weather.js`: sound of rain, lightning and thunder. `4c_post.js`: picture finishing (`LOOK`, `render`). `LOOK.stage` makes it draw another scene than the base.
- `4d_sound.js`: synthesised sound (`S`). `4f_voice.js`: spoken lines (`talk`, `talkNow`, `bark`). `4h_filmsound.js`: sounds of the films (`SFX` single ones, `BEDS` lasting ones, `FILMSND` the music).
- `4e_hands.js`: gun and hands in front of the camera (`VM`, `HANDS`). `4g_aircraft.js`: helicopter and airliner.
- `5_game.js`: guns (`GUNS`), difficulty (`DIFF`: easy, normal, hard), player, aiming, `Enemy` AI, Whitaker.
- `5b_story.js`: missions (`MIS`, `startMission`, `interactions`), the way to the next base (`travel`), checkpoints (`saveCP`, `goCP`), evidence (`EVID`), title cards, last scene and endings.
- `5c_title.js`: title lettering, menu pages, the maps of the bases (`PLACES`, `showBase`), `newGame`. `5l_ward.js`: Jack Ward on the title screen.
- `5d_film.js`: what the films are made of (`FILM`): `Actor` (a person: walks, looks, speaks, holds things), `Role` (what a person does and when), `Place` (a set with its lamps), rain, snow, fire, smoke, sky. Everything follows from the time alone, so any second can be shown on its own.
- `5e_war.js` to `5j_flight.js`: the scenes of the opening film, each with its set (`FILM.sets`), cameras (`FILM.shots`) and screenplay (`FILM.scenes`). `5jb_ride.js`, `5jc_haul.js`: the films on the way to the second and third base.
- `5k_intro.js`: the player (`INTRO`). It builds each set while the one before it is on, and draws it once out of sight (`rehearse`), so that the film does not stall at a cut: a set must build everything it will ever show in `build`. In the console, `await INTRO.at(62)` shows second 62 of the opening film and `await INTRO.at(5,'ride')` second 5 of the ride. The film hints at who sold the route but never says it: the player learns that in missions 1 and 2.
- `6_main.js`: input (mouse, keyboard, touch), HUD, map, menus, automatic picture size (`adapt`), main loop. Exposes `window.GAME` for tests.
- `tools/bot.js` plays well, `tools/beginner.js` plays like a beginner. `window.__bot=1` before loading skips title cards and films; add `__film=1` to get the films, `__full=1` for full graphics, `__lite=1` for phone graphics.

## Conventions
- Units are metres. +x is east, -z is north, y is up. The player starts in the south.
- Soldiers face +z at yaw 0. The camera faces -z at yaw 0.
- Anything solid needs a `COL` entry. Fences use `see:true`: they block movement, not sight or bullets. After switching a collider on or off, call `navFill`/`navBuild` or guards will path through it.
- Doorways need at least 1.8 m or the 1 m navigation grid closes them.
- All bases share the same limits: guards walk within x -92 to 92 and z -130 to 126, baked light covers the same area up to 8 m, the map shows x -100 to 100 and z -134 to 128.
- A shared shader value in `GU` must not have the name of one in a film shader: the film sets replace values of the same name.
- A shape whose geometry lacks something that its material reads turns black or vanishes without an error; the playtest looks for this. Snow with a ragged edge (`EDGEM`) needs the attribute `aEd`, plain snow is `DRIFTM`.
- Every feature must work with both mouse and touch controls.
- Guns, characters and names are original. Do not add real brands or other games' assets. Characters have English names.
- Every outside asset needs its source and licence in `assets/CREDITS.md`. People in the films are library models: never copy the face of a real person.
- Spoken words live in `assets/voice/lines.json`: name, then speaker, subtitle, the words to speak if they differ, and pace. A new or changed line needs its mp3; the playtest fails without it.
- On phones the right 250 px belong to the buttons and the left 160 px to the stick. Keep new HUD elements out of both.

## Working style
- Plan before large changes, then change one system at a time.
- Commit after each working step.
- Finish by running `npm run playtest`, and say what was not tested. Frame rate and feel need a human on real hardware.
