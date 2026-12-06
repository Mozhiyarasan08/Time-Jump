# Time Jump

A small browser-based time-jump game.

## Run locally

Open `index.html` in a modern web browser. The project has no build step or external dependencies.

## Controls

- Move left/right with the arrow keys or `A`/`D`.
- Jump with `Space`, `W`, or the up arrow; press again in midair to double jump. The player lands before their jumps reset.
- Use `X` for a high jump; it can also be used for the midair jump.
- Lie down with `↓` to reduce your height beneath flying obstacles.
- Choose Max, Lily, Shadow Ninja, Leo, Ryan, Zoe, Astro, or Melody, and select one of ten outfit colors. Both selections can be changed during a run.
- Running movement animates the character's arms, legs, and body.
- Watch for hazards crossing the ground. Touching one ends the run.
- Earn a point each time an obstacle safely passes the player. The score is shown in the top-right corner.
- Restart after a collision with the on-screen button, `R`, or `Enter`.
- Dodge eight obstacle types: ground spikes, boxes, tall walls, flying drones, bobbing saws, spinning blades, animated fire, and falling rocks.

## Project structure

- `index.html` — application entry point
- `src/main.js` — game startup code
- `src/styles.css` — page and game-stage styles
