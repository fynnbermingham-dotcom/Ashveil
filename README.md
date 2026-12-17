# Ashveil

A grim idle RPG for iPhone, played as a Home Screen web app. Version 1.0: six chapters, 200 stages and 40 bosses, then the Endless Night. Run `node tools/validate.mjs` after editing js/world.js and `node tools/sim.mjs 0 10080 q` to check pacing.

The last blade of the Quiet Hand fights her way through Lowgate against the Pale Synod. An original game in the idle-RPG genre.

## Install on iPhone
1. Open the game's web address in Safari.
2. Tap Share, then **Add to Home Screen**.
3. Open it from the Home Screen: it runs full screen and works offline.

## Play
- Tap or hold on the fight to strike. Sable fights by herself when you look away.
- Gold buys Arms (damage, tap damage, health). Levels give skill points.
- Each boss drops a Sigil the first time. The first one frees Brother Orrin.
- After the Pale Hierarch (stage 200) you can take the Vow of Ash: restart for Embers that make you permanently stronger. Before that, beaten bosses can be farmed (go back with the arrow).
- Close the app whenever you like. When you come back, the time away is played out with the same rules.

## Saves
Saved on the phone every 5 seconds with three rolling backups. Camp → Copy backup code to keep a copy in Notes.

## Code
Plain JavaScript modules, no build step. `js/logic.js` is the whole game rules and runs headless; `tools/sim.mjs` uses it to tune balance (`node tools/sim.mjs 3 60`). Tunables live in `js/data.js`. Pixel art is drawn by code in `js/art.js` and `js/render.js`.
