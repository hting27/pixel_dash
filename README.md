# PIXEL DASH · Endless Adventure

A fullscreen, dependency-free Canvas pixel runner. Open the root `index.html` directly, or run `node server.cjs` and visit http://127.0.0.1:4175.

The homepage is at the repository root. All assets use relative `dist/` paths, so static website hosting can serve the repository directly without a build step. The local server serves this same root homepage. After editing the root HTML, run `node scripts/prepare-static.cjs` to refresh the self-contained `dist/` copy used by the existing hosted game.

- Run automatically. Space, Up, W, or a tap jumps; press again for a double jump.
- P / Escape pauses. R restarts a paused or finished run. Touch controls are included.
- Three hearts; obstacles cost one heart and grant brief immunity. Falling ends the run.
- Ground coins are reachable without jumping. Elevated coins guide jumps over hazards and gaps.
- Speed starts at 230 world units per second and smoothly approaches 440. Early gaps are smaller.
- Seven worlds cycle every 450 meters: Windy Meadows, Volcanic Ridge, Lunar Wastes, Frostbound Peaks, Amber Dunes, Crystal Hollow, and Neon Horizon. The final 100 meters of each section smoothly blend the background, ground, and obstacles into the next world. Collision geometry stays consistent during the fade.
- Jump over low rocks, connected pairs, and tall obstacles up to 64 world units. The jump apex is above the tallest obstacle. Floating hazards must be passed underneath without jumping into them. Flying drones approach from the right on low or high flight paths and have an incoming warning. Each generated platform uses one hazard pattern, with safe margins from its edges.
- Meadow floating hazards are balloon crates, volcano hazards are glowing rocks, and moon hazards are satellite debris. All hazards have strong outlines.
- Optional power-ups float above running height. Jump to collect one, or keep running to skip it. Yellow `2×` doubles the current pace for 8 seconds; cyan `½×` halves it for 8 seconds. Speed effects replace or refresh each other instead of stacking. Slowed jumps keep their normal height and allow more airtime to keep gaps clearable.
- The violet shield grants 6 seconds of invincibility, blocks obstacle hits, and rescues falls while active. It can be combined with a speed effect. The HUD shows active effects and remaining seconds. Timers freeze while paused, and every new run clears the effects.
- Physics uses small simulation steps so fast movement and approaching drones cannot pass through collision checks.
- Each collected coin immediately enters the wallet. The starter outfit is free; purchasable outfits cost 2,000, 3,500, 5,000, 7,500, and 10,000 coins. Existing owned outfits remain unlocked. Opening the shop during a run pauses it; closing resumes it.
- Wallet, owned outfits, equipped outfit, and best score use browser local storage. The previous `pixel-dash-best` record is retained. Saves are specific to the browser and site origin.
- A crown appears on the runner, score HUD, and results screen when beating the previous personal best.
- Score equals whole meters plus 25 per collected coin. Sound is optional. All art and audio are generated in code; there are no external asset requests.

Checks: `node --check dist/game.js` and `node --test tests/core.test.cjs tests/progress.test.cjs`.
