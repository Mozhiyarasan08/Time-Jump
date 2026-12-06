# Time Jump

A small browser-based time-jump game.

## Run locally

Open `index.html` in a modern web browser. The project has no build step or external dependencies.

## Controls

- Move left/right with the arrow keys or `A`/`D`.
- Jump with `Space`, `W`, or the up arrow. The player follows a gravity-driven arc, lands back on the ground, and can jump again after landing.
- High jump with `X` to reach taller obstacles.
- Lie down with `↓` to reduce your height beneath flying obstacles.
- Watch for hazards crossing the ground. Touching one ends the run.
- Earn a point each time an obstacle safely passes the player. The score is shown in the top-right corner.
- Restart after a collision with the on-screen button, `R`, or `Enter`.
- Dodge eight obstacle types: ground spikes, boxes, tall walls, flying drones, bobbing saws, spinning blades, animated fire, and falling rocks.

## Project structure

- `index.html` — application entry point
- `src/main.js` — game startup code
- `src/styles.css` — page and game-stage styles
