# Ashveil

A grim idle RPG for iPhone, played as a Home Screen web app. Test build 0.1 (Chapter One, stages 1 to 25, then the Endless Night).

The last blade of the Quiet Hand fights her way through Lowgate against the Pale Synod. An original game in the idle-RPG genre.

## Install on iPhone
1. Open the game's web address in Safari.
2. Tap Share, then **Add to Home Screen**.
3. Open it from the Home Screen: it runs full screen and works offline.

## Play
- Tap or hold on the fight to strike. Sable fights by herself when you look away.
- Gold buys Arms (damage, tap damage, health). Levels give skill points.
- Each boss drops a Sigil the first time. The first one frees Brother Orrin.
- After the Ash-Warden (stage 15) you can take the Vow of Ash: restart for Embers that make you permanently stronger.
- Close the app whenever you like. When you come back, the time away is played out with the same rules.

## Saves
Saved on the phone every 5 seconds with three rolling backups. Camp → Copy backup code to keep a copy in Notes.

## Code
Plain JavaScript modules, no build step. `js/logic.js` is the whole game rules and runs headless; `tools/sim.mjs` uses it to tune balance (`node tools/sim.mjs 3 60`). Tunables live in `js/data.js`. Pixel art is drawn by code in `js/art.js` and `js/render.js`.
