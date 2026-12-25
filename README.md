# Cold Ridge

A first-person stealth shooter that runs in the browser from one HTML file. Three missions in three different bases, a voiced story told in films, and two endings.

Captain Jack Ward has left the army, but the war still wakes him at six in the morning. Then a message arrives: code red, and coordinates. Four soldiers went up Cold Ridge to check a weather station and never came back. The army blames an avalanche. Major Evelyn Marsh has a tape that says otherwise.

| Mission | Where | How you get there |
|---|---|---|
| 1 Dead channel | Cold Ridge, a snowed-in base at dusk | by helicopter, at the end of the opening film |
| 2 The middle cell | Harrow Quarry, at night in a thunderstorm | on a motorbike you steal in mission 1 |
| 3 Flight 212 | Widow's Peak, a radar station above the clouds at sunrise | in a truck, with the man you came for |

Needs Node.js 20 or newer.

    npm install
    npm run dev

Then open http://localhost:5173.

`npm run build` writes the finished game to `dist/Cold_Ridge.html`. That single file is all a player needs: open it in a browser.

`npm run playtest` lets the computer play the whole game and takes two to three minutes. Run this once first: `npx playwright install chromium`

## How it plays

- **Start game** opens with a film of almost eight minutes. N, the right arrow or "Next scene" jumps to the next scene; Esc, Enter, Space or "Skip all" ends it. The Missions page plays it again. A shorter film leads to each of the other two bases, and one shows how the sergeant is cut loose.
- **Three difficulties** in the settings: Easy, Normal and Hard. They change how well guards see, how fast and how straight they shoot, and how quickly you recover. You can switch at any time.
- **Checkpoints** after every important step. If you fall, you go on from the last one, and Continue on the title screen does the same the next day.
- **The way into Cold Ridge**: the main gate has a barrier: hold E to raise it, crouch under it or jump over it. A quieter way in is the hole in the fence on the east side.

## Controls

| | Mouse and keyboard | Phone, held sideways |
|---|---|---|
| Move | W A S D, Shift to sprint | left thumb |
| Look | mouse, or the arrow keys | swipe on the right |
| Fire | click, or F | Fire |
| Sights | right click, two-finger tap, or Q: hold or tap | Aim |
| Reload, crouch, jump | R, C, Space | buttons |
| Change gun, grenade | 1 2 3, G | Gun, Grenade |
| Use | hold E | hold Use |
| Map, pause | M, P | Map, Pause |

The page Controls on the title screen shows all of this too. Aim help (Off, Normal, Strong), difficulty, volume, look speed and picture quality (Auto, Low, High) are on the page Settings.

## Your own music

For the day at Ward's house the game brings its own tune. If you want to hear a song of your own there, cut it once:

    node tools/assets/song.mjs "my song.mp3"

It is kept in `private/`, which git ignores, and `npm run build` packs it into your copy of the game. **Do not give that copy to others** unless you have a licence for the song. For a copy that you may publish, build with `npm run build -- --public`, which leaves everything in `private/` out.

## Where things come from

Sources and licences of all models, pictures, motion and voices are in `assets/CREDITS.md`. The code map is in `CLAUDE.md`.
