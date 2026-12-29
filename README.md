# Star Drill

A mobile rhythm shooter. Select a ship and song from The Dead Beat on the title screen, then tap Start Game. First-time pilots see the opening and launch straight into flight. Flight school and opening replay are available from Pause. Returning pilots launch into their saved sector. Drag to fly and dodge incoming fire. During mining, every beat fires one volley. The wall descends every eight beats, then six, then four. Catch a falling weapon to equip it for 11 seconds. Survive 40 beats to recover one heart.

On desktop, steer with A/D or the arrow keys, press Space for Overdrive, and press P to pause. DJ Decomposition’s shop offers 17 sector songs and three cosmetic ship choices. Equip a song or buy it with coins and upgrade to double or triple time without altering playback. Each sector starts with 45 seconds of mining. Boss fights end when the boss or pilot runs out of health. Scorch opens with Scorched Earth (All That Remains, Six). Starting in sector 2, bosses cycle through Venom Spit (Slipknot, Spit It Out), Hull Breach (Slipknot, Surfacing) and Last Call. These four recordings are exclusive to boss fights and their previews. All boss music loops. Open /?practice=scorch to test sector 1’s boss without changing campaign progress. The arsenal shows base shot counts for the mining phase. Custom audio stays on the player's device.

Every new sector draws a free track from the entire sector catalog, excluding the last draw and the last equipped song. Retries and reloads keep the selection. The free draw grants no ownership. Buy a track once to equip it whenever you like through The Dead Beat. **Use free** restores that sector’s original draw. The next sector starts a new draw even if you selected a track manually.

## Campaign dialogue

The script contains explicit adult comedy. The in-flight radio carries Viper-69’s chatter and exchanges with the opposing commanders every sixth sector through 96, plus the finale at 100. Existing ship designs and attack patterns are reused. The last sector ends with Queen Zombella’s final transmission and the option to continue in encore sectors. Use `/#intro` to replay the opening before launching your saved sector. Pause → Flight log replays completed sectors.

Wins save the next sector and rewards immediately. Defeats keep the current sector. Choose **Title Screen** from the flight results or the Hangar. Leaving practice returns to the campaign title.

## Hangar

Select **Hangar** after a win to buy permanent upgrades from Fook Mei. The Systems tab shares the original upgrade levels. All three ships share equipment.

- Hull plating adds up to two hearts and visible wing plates. Launch shields absorb up to two hits per sector.
- Each capacitor level adds two seconds to weapon pickups, up to 19 seconds.
- Laser, Rockets, Plasma and Arc each gain 15% of base damage per level against drones and bosses, up to five levels each.

Open `?practice=hangar` to test purchases with 2,500 temporary coins and fight Scorch without touching the campaign save.

## Mobile boss preview

Open `?practice=scorch` and tap **Play with music** for a three-second countdown. The fight waits for the song clock to advance. If the browser blocks playback, tap **Play music** to retry with the alternate player. During the fight, **Pause → Retry & resume** also switches players. In-app browsers can restrict sound, so try Safari or Chrome if needed.

## Instrument timing

Music → Weapon sync selects which detected drum attacks add shots between beats. By weapon maps lasers and rockets to kick, plasma to snare and Arc to hi-hat. Beat only restores the grid. Drum detection estimates onsets from a mixed recording. Other instruments can trigger hits. Mining enemies, wall drops, and the ammo display stay on the original beat grid.

Boss fights start with a rapid laser and fresh drops. The boss moves in beat time, attacks on drum accents or beats and signals lane attacks in advance. Tempo upgrades give an 8% damage bonus per upgrade during these fights.
In Sector 1, Scorch stops at 10% and reboots once to 75%. Blue missiles are decoys. Red missiles track your ship until the targeting ring turns pale, then fly toward that spot. Dodge sideways to avoid losing half a heart. Practice with `?practice=scorch` or jump to the last hit before the reboot with `?practice=scorch&phase=2`. Start at one HP with `?practice=scorch&phase=finale` to see the destruction sequence. No practice mode writes to the campaign save.


Run `node scripts/chart-drums.cjs` with FFmpeg installed to refresh the built-in charts after audio changes. Run `node scripts/check-drums.cjs` to check the synthetic timing and routing fixtures. Uploaded songs are analyzed locally.

## Run locally

From the repository root, run `python3 -m http.server 8080 --directory public`. Open <http://localhost:8080> and drag to begin. There are no dependencies or build steps. Progress is saved separately for each browser and site.

## Deploy

Use the repository root as the Vercel project root. The static output directory is `public`. The configuration in `vercel.json` sets the output folder. HTTPS enables offline caching after the first successful load.

## Soundtrack and assets

The audio files in `public/tracks/` match the beat maps in `public/charts.js`. Update both together when replacing a recording. Update the asset list and cache version in `public/offline.js` when adding or changing assets. Bundled media is served to players as part of the game. The font licenses are in `public/fonts/`.
