# AGENTS.md

## Project
- Static Asteroids clone (HTML5 Canvas + vanilla ES6 JS). No dependencies, bundler, package manager, tests, or CI.
- `index.html` loads `game.js` directly; `favicon.svg` is the only other asset. Keep it runnable by opening `index.html` or serving the folder (e.g. `npx serve .`).

## Architecture (`game.js` is the whole game)
- Single-file game in `game.js` (`'use strict'`), initialized at bottom with `initGame(); requestAnimationFrame(loop);`.
- Main loop: `loop(ts)` computes `dt` (seconds, capped at `0.05`) then calls `update(dt)` and `draw()`.
- Game state machine: `state` is `'playing' | 'dead' | 'gameover'`; `dead` is a respawn timer (`deadTimer`), `gameover` restarts on Space.
- Entities are plain classes (`Ship`, `Bullet`, `Asteroid`, `Particle`) with `update(dt)` / `draw()` and a `dead` flag; removed by filtering arrays each frame.
- World is toroidal: moving objects wrap via `wrap(v, max)` using `W/H` (800x600). Keep `W/H` in sync with `<canvas width/height>` in `index.html`.
- Input: `keys` holds held state; `justPressed` + `pressed(code)` provides edge-triggered input (`pressed()` consumes the flag). Prevent default browser scrolling for Space/arrows in the keydown handler.

## Conventions / gotchas
- Asteroid size is indexed `1..3` (small/medium/large); index `0` is unused in `RADII`, `SPEEDS`, `POINTS` (`POINTS` = score awarded when that size is destroyed). `Asteroid.split()` returns two children of `size - 1`.
- Collisions are circle-distance checks (`dist()`); ship collision uses `ship.radius + a.radius * 0.82` and respects post-death invincibility (`invincible` seconds).
- Spawning: `spawnAsteroids()` avoids a 130px safe radius around screen center; `nextLevel()` resets ship/bullets/particles and spawns `3 + level` large asteroids.
- UI/HUD strings and README are in Spanish; keep new user-facing text consistent (Spanish) unless asked otherwise.
- No automated verification exists; manually smoke-test in a browser after changes (movement, shooting, asteroid split/score, death/respawn, game over restart, level progression).
