# Time Jump

A small browser-based time-jump game with Supabase player accounts and saved game data.

## Set up accounts and player data

1. Create a Supabase project.
2. Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL editor.
3. Copy the project URL and the public anon/publishable key into `SUPABASE_URL` and `SUPABASE_ANON_KEY` in [`src/supabase-config.js`](./src/supabase-config.js). Never put a `service_role` key in browser code.
4. Enable email/password sign-in in Supabase Auth and configure the allowed site/redirect URLs for where this game will be hosted.
5. Serve the project over HTTP(S), then open `index.html`. The Supabase JavaScript client is loaded from esm.sh when configured.

Supabase Auth handles password storage and sessions. Row-level security restricts profile, settings, progress, and score reads to the signed-in player. The `save_game_run` database function atomically records each run, updates totals, and saves the selected character and costume.

Scores are submitted by the browser game, so database access is scoped to the authenticated player but score values are not cheat-proof. A competitive leaderboard would need server-side score validation.

## Run locally without accounts

The project has no build step. Without Supabase credentials, the game displays the account setup requirement instead of enabling sign-in or play.

## Controls

- Move left/right with the arrow keys or `A`/`D`.
- Jump with `Space`, `W`, or the up arrow; press again in midair to double jump. The player lands before their jumps reset.
- Use `X` for a high jump; it can also be used for the midair jump.
- Lie down with `↓` to reduce your height beneath flying obstacles.
- Choose Max, Lily, Shadow Ninja, Leo, Ryan, Zoe, Astro, or Melody and one of ten outfit colors before pressing **Start Game**. These choices are locked during a run; use **Change Hero** after a collision to return to setup.
- Running movement animates the character's arms, legs, and body.
- Each run starts at a gentler pace and ramps up to normal speed over 15 seconds.
- Watch for hazards crossing the ground. Touching one ends the run.
- Collect floating coins for coins and points. The daily challenge asks you to collect a date-based goal of 3–5 coins in one run; completing it activates a faster, level 2 speed boost.
- Collect a shield to become translucent and pass through obstacles for 15 seconds, a speed pickup to increase movement and obstacle speed for five seconds, or a bonus pickup for ten points.
- Earn a point each time an obstacle safely passes the player. The score and power-up status appear during the run.
- Restart after a collision with the on-screen button, `R`, or `Enter`.
- Dodge eight obstacle types: ground spikes, boxes, tall walls, flying drones, bobbing saws, spinning blades, animated fire, and falling rocks.
- Game audio includes music plus jump, landing, running, coin, shield, speed, collision, game-over, menu, character-selection, and start cues. Open **Audio** and select **Test sound** to check playback. Volume defaults to 100%; adjust the slider or use the `−`/`+` buttons as needed. Mute and volume preferences are saved in this browser.

## Project structure

- `index.html` — application entry point
- `src/main.js` — game startup code
- `src/audio.js` — synthesized game music, sound effects, and audio controls
- `sounds/effects.js` — procedural sound-effect definitions
- `src/account.js` — registration, login, dashboard, and persistence
- `src/supabase-config.js` — public Supabase project configuration
- `src/styles.css` — page and game-stage styles
- `supabase/schema.sql` — player tables, row-level security, and game-save function
