# Star Drill

A mobile rhythm shooter. Select a ship and song from The Dead Beat on the title screen, then tap Start Game. The star map opens at your saved sector. Select Travel to launch. Flight school is available from the map and Pause. Drag to fly and dodge incoming fire. During mining, every beat fires one volley. The wall descends every eight beats, then six, then four. Catch a falling weapon to equip it for 11 seconds. Survive 40 beats to recover one heart.

On desktop, steer with A/D or the arrow keys, press Space for Overdrive, and press P to pause. DJ Decomposition’s shop offers 17 sector songs and three cosmetic ship choices. Equip a song or buy it with coins and upgrade to double or triple time without altering playback. Each sector starts with 45 seconds of mining. Boss fights end when the boss or pilot runs out of health. Scorch opens with Scorched Earth (All That Remains, Six). Starting in sector 12, full bosses continue the four-track rotation with Venom Spit (Slipknot, Spit It Out), Hull Breach (Slipknot, Surfacing) and Last Call. These four recordings are exclusive to boss fights and their previews. All boss music loops. Open /?practice=scorch to test sector 6’s boss without changing campaign progress. The arsenal shows base shot counts for the mining phase. Custom audio stays on the player's device.

Every new sector draws a free track from the entire sector catalog, excluding the last draw and the last equipped song. Retries and reloads keep the selection. The free draw grants no ownership. Buy a track once to equip it whenever you like through The Dead Beat. **Use free** restores that sector’s original draw. The next sector starts a new draw even if you selected a track manually.

## Star map

Start at Earth. Scroll up to see future planets and down to see cleared sectors. Tap a world to inspect it. Only the highlighted destination can launch a sector. Use the target button to recenter the map. The campaign ends at Terminus in sector 666. Eight biomes shape the terrain, weather and block textures. Each planet rotates on the map. In the first four sectors of each group, the blocks shatter and an INCOMING THREAT warning introduces a mini-boss on a different track. The guide lists the primary track first and a backup if the primary is already playing. Moon Base keeps the sector song. Every sixth sector ends with a full boss, for 111 full encounters. Enemy health, shot speed and attack density scale with progress. Clearing Terminus unlocks a replay of the final sector. Reduced motion skips the flight animation.

After a win, the ship flies through hyperspace and the current track continues until you choose Next Sector, Star Map, Hangar or Title Screen. Next Sector launches the saved destination immediately. After sector 666, Star Map replaces Next Sector. Wins save the next planet and rewards immediately. A retry keeps the same sector and song. Leaving practice returns to the campaign title.

## Playtesting and Moon Base Defense

Open `/guide.html` and expand a sector to test its full run or just the fight. Direct links use `/?test=665` or `/?test=666&fight=boss`. Test sessions load a copy of local equipment and never write to the campaign save. Use Pause or the results screen to return to the guide.

Sectors 5, 11, 17 and every sixth sector thereafter through 665 defend a lunar colony. Tap incoming bombs and missiles before they land. Each impact costs one shield or heart. After 45 seconds the sector mini-boss appears. Clear each drum-timed missile wave, then tap the exposed mini-boss up to six times while the green ring counts down. Only direct taps damage it. Kicks trigger bombs and snares trigger missiles, with a steady beat as backup during gaps. Tap green Repair for one heart or a shield at full health. Purple Blast intercepts every incoming weapon at once.

## Enemy progression

Wasp, Manta, Hornet, Fork, Rail and Skater unlock at sectors 1, 3, 7, 13, 19 and 25 respectively. Red brackets mark armed ships. They stay on screen until destroyed and retain damage between attacks. Each wave fills vacant slots and gives remaining shots to survivors. After 45 seconds the ship automatically targets the last fighters while mining and reinforcements stop. The boss transition waits for the last kill. Each has one cyan hologram drawn outside the collision, targeting and reward systems. At peak energy from sector 30 onward, some flights contain five armed ships and five holograms.

Every 30 sectors the first lane attack introduces a new pattern. Later attacks alternate that pattern with earlier ones. Every 60th sector and the final fight feature an Overdrive boss with 20% extra health, two more flares per burst and a shorter interval between homing missiles.

## Hangar

Open **Hangar → Fleet** from the title screen or after a win. Browse with the arrows or swipe the ship list. The three original ships remain free. The original Striker is labeled Classic to distinguish it from the new Striker. Each of the 11 additional ships costs coins once and includes five paint options. Apply paint or equip a ship to save it on this device. All ships share upgrades.

Fleet stats show hull hearts with plating, movement speed and base damage relative to the original ships. Abilities trigger automatically in flight, with a two-beats-per-second fallback without music. Moon Base uses its own defenses and the shared Hull upgrades. All 14 ships use the pixel renderer in ship.js. The 11 additional ships have individual silhouettes, thruster mounts and five paint ramps.

- Hull plating adds up to two hearts and visible wing plates. Launch shields absorb up to two hits per sector.
- Each capacitor level adds two seconds to weapon pickups, up to 19 seconds.
- Laser, Rockets, Plasma and Arc each gain 15% of base damage per level against drones and bosses, up to five levels each.

Open `?practice=hangar` to test purchases with 2,000,000 temporary coins and fight Scorch without touching the campaign save.

## Mobile boss preview

Open `?practice=scorch` and tap **Play with music** for a three-second countdown. The fight waits for the song clock to advance. If the browser blocks playback, tap **Play music** to retry with the alternate player. During the fight, **Pause → Retry & resume** also switches players. In-app browsers can restrict sound, so try Safari or Chrome if needed.

## Instrument timing

Music → Weapon sync selects which detected drum attacks add shots between beats. By weapon maps lasers and rockets to kick, plasma to snare and Arc to hi-hat. Beat only restores the grid. Drum detection estimates onsets from a mixed recording. Other instruments can trigger hits. Mining enemies, wall drops, and the ammo display stay on the original beat grid.

Boss fights start with rapid fire from the equipped ship’s primary and fresh drops. The boss moves in beat time, attacks on drum accents or beats and signals lane attacks in advance. Tempo upgrades give an 8% damage bonus per upgrade during these fights.
Scorch in sector 6 and every later full boss stops at 10% and reboots once to 75%. Blue missiles are decoys. Red missiles track your ship until the targeting ring turns pale, then fly toward that spot. Dodge sideways to avoid losing half a heart. Practice with `?practice=scorch` or jump to the last hit before the reboot with `?practice=scorch&phase=2`. Start at one HP with `?practice=scorch&phase=finale` to see the destruction sequence. No practice mode writes to the campaign save.


Run `node scripts/chart-drums.cjs` with FFmpeg installed to refresh the built-in charts after audio changes. Run `node scripts/check-drums.cjs` to check the synthetic timing and routing fixtures. Uploaded songs are analyzed locally.

## Run locally

From the repository root, run `python3 -m http.server 8080 --directory public`. Open <http://localhost:8080> and choose Start Game → Travel. There are no dependencies or build steps. Progress is saved separately for each browser and site.

## Deploy

Use the repository root as the Vercel project root. The static output directory is `public`. The configuration in `vercel.json` sets the output folder. HTTPS enables offline caching after the first successful load.

## Soundtrack and assets

The audio files in `public/tracks/` match the beat maps in `public/charts.js`. Update both together when replacing a recording. Update the asset list and cache version in `public/offline.js` when adding or changing assets. Bundled media is served to players as part of the game. The font licenses are in `public/fonts/`.

## Campaign reference

[Interactive sector guide](https://star-drill.vercel.app/guide.html) · [Difficulty chart](public/Star-Drill-difficulty.png) · [All 666 sectors (CSV)](public/Star-Drill-sectors.csv)

### Flight loadouts and Mega Weapon

The Hangar lists each hull’s primary, passive defense if fitted, stats and signature ability. Drops temporarily replace the primary. The Interceptor shoots down one close projectile every 3.8 seconds. Flak clears up to four every six seconds. Both ignore decoys and cannot stop lane beams.

In space, swipe up on the field or press ↑ at full charge. The Mega Weapon wipes out fighters, blasts the rock face and clears incoming fire. In boss fights it deals 16% of maximum health, respecting the reboot threshold. Each beat adds 1.65%, each fighter kill adds 3% and time adds 1% per second (3% without a beat grid). A charge carries into the boss and resets on a new flight. Moon Base keeps its tap controls.
