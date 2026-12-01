# PIXEL DASH · Endless Adventure

A fullscreen, dependency-free Canvas pixel runner. Open the root `index.html` directly, or run `node server.cjs` and visit http://127.0.0.1:4175.

The homepage is at the repository root. All assets use relative `dist/` paths, so static website hosting can serve the repository directly without a build step. The local server serves this same root homepage. After editing the root HTML, run `node scripts/prepare-static.cjs` to refresh the self-contained `dist/` copy used by the existing hosted game.

- Run automatically. Space, Up, W, or a tap jumps; press again for a double jump.
- P / Escape pauses. R restarts a paused or finished run. Touch controls are included.
- Three hearts; obstacles cost one heart and grant brief immunity. Falling ends the run.
- Ground coins are reachable without jumping. Elevated coins guide jumps over hazards and gaps.
- Speed starts at 230 world units per second. Base speed multiplies by 1.02 for every completed 1,000 meters, capped at twice the initial pace (460 world units per second). The cap is reached at 36,000 meters. Milestones use actual distance, not coin score or elapsed time. Early gaps are smaller.
- Each run shuffles seven worlds: Windy Meadows, Volcanic Ridge, Lunar Wastes, Frostbound Peaks, Amber Dunes, Crystal Hollow, and Neon Horizon. Consecutive runs start in different worlds. Terrain textures, scenery, opening hazards and the first power-up also vary. Every world lasts 450 meters; the final 100 meters smoothly blend the background, ground, and obstacles into the next world. Collision geometry stays consistent during the fade.
- Jump over low rocks, connected pairs, and tall obstacles up to 64 world units. The jump apex is above the tallest obstacle. Floating hazards must be passed underneath without jumping into them. Flying drones approach from the right on low or high flight paths and have an incoming warning. Each generated platform uses one hazard pattern, with safe margins from its edges.
- Meadow floating hazards are balloon crates, volcano hazards are glowing rocks, and moon hazards are satellite debris. All hazards have strong outlines.
- Optional power-ups float above running height. Jump to collect one, or keep running to skip it. Three green upward pixel chevrons multiply the current actual speed by 2; three red downward pixel chevrons multiply it by 0.5. Consecutive pickups compound from the current speed and refresh an 8-second timer. Distance milestones increase the underlying pace by 1.02 until its 2× cap; when the timer expires, speed returns to the base pace for the current distance. Temporary pickups can exceed the underlying pace cap. Slowed jumps keep their normal height and allow more airtime to keep gaps clearable.
- Red pixel heart packs restore one heart, up to three. They spawn in safe pickup lanes only when health is below three. Full-health runs receive speed or shield pickups instead; reaching three hearts removes remaining heart packs. Healing preserves active speed and shield effects.
- The unframed gray pixel shield grants 6 seconds of invincibility, blocks obstacle hits, and rescues falls while active. It can be combined with a speed effect. World pickups and the effect countdown use the same pixel icons. Timers freeze while paused, and every new run clears the effects.
- The title screen keeps a larger PIXEL DASH title and play arrow. Best score sits immediately right of the hearts. There is no bottom location/control bar or power-up legend.
- Physics uses small simulation steps so fast movement and approaching drones cannot pass through collision checks.
- Each collected coin immediately enters the wallet. The starter outfit is free; purchasable outfits cost 2,000, 3,500, 5,000, 7,500, and 10,000 coins. Existing owned outfits remain unlocked. Opening the shop during a run pauses it; closing resumes it.
- Wallet, owned outfits, equipped outfit, and best score use browser local storage. The previous `pixel-dash-best` record is retained. Saves are specific to the browser and site origin.
- A crown appears on the runner, score HUD, and results screen when beating the previous personal best.
- Score equals whole meters plus 25 per collected coin. Sound is optional. All art and audio are generated in code; there are no external asset requests.

Checks: `node --check dist/game.js` and `node --test tests/core.test.cjs tests/progress.test.cjs`.
