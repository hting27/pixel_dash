# PIXEL DASH · Endless Adventure

A fullscreen, dependency-free Canvas pixel runner. Open `dist/index.html` directly, or run `node server.cjs` and visit http://127.0.0.1:4175.

- Run automatically. Space, Up, W, or a tap jumps; press again for a double jump.
- P / Escape pauses. R restarts a paused or finished run. Touch controls are included.
- Three hearts; obstacles cost one heart and grant brief immunity. Falling ends the run.
- Ground coins are reachable without jumping. Elevated coins guide jumps over hazards and gaps.
- Speed starts at 160 world units per second and smoothly approaches 340. Early gaps are smaller.
- Meadows, volcanic rock and lava, and lunar terrain cycle every 450 meters. The final 100 meters of each section smoothly blend the background, ground, and obstacles into the next world. Collision geometry stays consistent during the fade.
- Volcano obstacles are dark rocks with glowing cracks; moon obstacles are spacecraft debris. Hazards have strong outlines.
- Each collected coin immediately enters the wallet. Buy and equip six cosmetic outfit styles in the shop. Opening the shop during a run pauses it; closing resumes it.
- Wallet, owned outfits, equipped outfit, and best score use browser local storage. The previous `pixel-dash-best` record is retained. Saves are specific to the browser and site origin.
- A crown appears on the runner, score HUD, and results screen when beating the previous personal best.
- Score equals whole meters plus 25 per collected coin. Sound is optional. All art and audio are generated in code; there are no external asset requests.

Checks: `node --check dist/game.js` and `node --test tests/core.test.cjs tests/progress.test.cjs`.
