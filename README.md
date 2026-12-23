# Cold Ridge

A first-person stealth shooter that runs in the browser from one HTML file. Three missions, a voiced story and two endings.

Needs Node.js 20 or newer.

    npm install
    npm run dev

Then open http://localhost:5173.

`npm run build` writes the finished game to `dist/Cold_Ridge.html`. That single file is all a player needs: open it in a browser.

For the automatic playtest, run this once first: `npx playwright install chromium`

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

Aim help (Off, Normal, Strong) and picture quality (Auto, Low, High) are in the menu.

## Where things come from

Sources and licences of all models, pictures, motion and voices are in `assets/CREDITS.md`. The code map is in `CLAUDE.md`.
