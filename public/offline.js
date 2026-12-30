// Only pre-cache the files that make up Star Drill.
const cacheName='star-drill-mobile-v36';
const files=['./','guide.html','fleet.js','hulls.webp','index.html','moon.js','game.js','formations.js','specials.js','starmap.js','training.js','title.js','charts.js','crew.js','armory.js','tracks/4.mp3','tracks/4b.mp3','tracks/5.mp3','tracks/5b.mp3','tracks/6.mp3','tracks/6b.mp3','pickups.js','loot-art.js','drones.js','fighters.js','rhythm.js','tracks/you.mp3','tracks/me.mp3','tracks/boss.mp3','tracks/one.mp3','tracks/two.mp3','tracks/three.mp3','tracks/neon.mp3','beat.js','percussion.js','drum-maps.js','worlds.js','rocks.webp','fleets.webp','chunks.webp','smoke.webp','drops.webp','music.js','scorch.js','tracks/six.mp3','tracks/orbit.mp3','tracks/crypt.mp3','tracks/riot.mp3','tracks/laser.mp3','tracks/mars.mp3','tracks/fang.mp3','tracks/rift.mp3','finale.js','hangar.js','reboot.js','barrage.js','boss-stage.js','combat.js','ship.js','art.js','arsenal.js','bosses.js',
  'sky.png','star.svg','style.css','fonts/Russo.ttf','fonts/Oxanium.ttf','fonts/Space.ttf',
  'icon-192.png','icon-512.png','app.webmanifest'];
const assets=new Set(files.map(file=>new URL(file,self.registration.scope).href));
self.addEventListener('install',event=>{
  event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(files)).then(()=>self.skipWaiting()));
});
self.addEventListener('activate',event=>{
  event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('star-drill-mobile-')&&k!==cacheName).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
  const req=event.request;
  if(req.method!=='GET'||!assets.has(req.url))return;
  event.respondWith(fetch(req).then(response=>{
    if(response.status>=500)throw new Error('Server unavailable');
    return response;
  }).catch(()=>caches.match(req,{cacheName})));
});
