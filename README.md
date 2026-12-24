# Cold Ridge

A first-person stealth shooter that runs in the browser from one HTML file. Three missions, a voiced story and two endings.

Four soldiers went up Cold Ridge to check a weather station and never came back. The army blames an avalanche. Major Evelyn Marsh has a tape that says otherwise, and asks Captain Jack Ward to bring her old friend home.

Needs Node.js 20 or newer.

    npm install
    npm run dev

Then open http://localhost:5173.

`npm run build` writes the finished game to `dist/Cold_Ridge.html`. That single file is all a player needs: open it in a browser.

`npm run playtest` lets the computer play the whole game and takes about a minute. Run this once first: `npx playwright install chromium`

## How it plays

- **Start game** opens with a two-minute scene. Esc, Enter, Space or the Skip button ends it, and the Missions page plays it again.
- **Three difficulties** in the settings: Easy, Normal and Hard. They change how well guards see, how fast and how straight they shoot, and how quickly you recover. You can switch at any time.
- **Checkpoints** after every important step. If you fall, you go on from the last one, and Continue on the title screen does the same the next day.
- **The main gate** has a barrier: hold E to raise it, crouch under it or jump over it. A quieter way in is the hole in the fence on the east side.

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

## Where things come from

Sources and licences of all models, pictures, motion and voices are in `assets/CREDITS.md`. The code map is in `CLAUDE.md`.
