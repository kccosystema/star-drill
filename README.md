# Star Drill

A mobile rhythm shooter. Drag to fly, dodge incoming fire, and line up with the glowing music block as its arrows close. Your ship fires on its own. Catch a falling weapon to equip it for 11 seconds. A six-hit streak repairs one heart.

On desktop, steer with A/D or the arrow keys, press Space for Overdrive, and press P to pause. The music menu offers six sector songs and a boss track. Custom audio stays on the player's device.

## Run locally

From the repository root, run `python3 -m http.server 8080 --directory public`. Open <http://localhost:8080> and drag to begin. There are no dependencies or build steps. Progress is saved separately for each browser and site.

## Deploy

Use the repository root as the Vercel project root. The static output directory is `public`. The configuration in `vercel.json` sets the output folder. HTTPS enables offline caching after the first successful load.

## Soundtrack and assets

The audio files in `public/tracks/` match the beat maps in `public/charts.js`. Update both together when replacing a recording. Update the asset list and cache version in `public/offline.js` when adding or changing assets. Bundled media is served to players as part of the game. The font licenses are in `public/fonts/`.
