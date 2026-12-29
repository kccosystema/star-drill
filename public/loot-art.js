'use strict';
// Rasterize each of the existing 20px weapon glyphs into a 36px beveled token.
// Keep the stepped silhouette and dark outer keyline visible over the mine.
const drawPickup = (() => {
  const sprites = [];
  function makeSprite(type, light, shade) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 36;
    const g = canvas.getContext('2d');
    function face(inset, cut, color) {
      g.fillStyle = color;
      const width = 36 - inset * 2;
      g.fillRect(inset, inset + cut, width, width - 2 * cut);
      for (let i = 0; i < cut; i += 2) {
        const x = inset + cut - i;
        g.fillRect(x, inset + i, 36 - 2 * x, 2);
        g.fillRect(x, 34 - inset - i, 36 - 2 * x, 2);
      }
    }
    const rim = g.createLinearGradient(0, 2, 0, 34);
    rim.addColorStop(0, '#ffffff');
    rim.addColorStop(.25, light);
    rim.addColorStop(.58, light);
    rim.addColorStop(1, shade);
    const well = g.createLinearGradient(0, 4, 0, 32);
    well.addColorStop(0, '#090822');
    well.addColorStop(.64, '#211b47');
    well.addColorStop(1, '#3a3066');
    face(0, 10, '#060720');
    face(2, 8, rim);
    face(5, 6, well);
    g.fillStyle = light;
    g.fillRect(11, 32, 14, 1);
    g.fillStyle = '#ffffff';
    g.fillRect(2, 13, 1, 8);
    g.fillRect(33, 13, 1, 8);
    g.fillRect(10, 2, 9, 2);
    g.fillRect(16, 32, 4, 2);
    g.translate(8, 8);
    // The icon atlas emits one path per palette color.
    for (const [, fill, path] of arsenalArt[type].matchAll(/<path fill="([^"]+)" d="([^"]+)"/g)) {
      g.fillStyle = fill;
      g.fill(new Path2D(path));
    }
    return canvas;
  }
  return function drawPickup(ctx, x, y, size, i, time) {
    const light = i === 1 ? '#ffdb54' : weapons[i].color;
    const shade = ['#137bff', '#ff8615', '#9435ff', '#00b983'][i];
    const sprite = sprites[i] ??= makeSprite(weapons[i].type, light, shade);
    const pulse = .5 + .5 * Math.sin(time * 6 + i);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size / 36, size / 36);
    const bloom = ctx.createRadialGradient(0, 0, 12, 0, 0, 30 + 3 * pulse);
    bloom.addColorStop(0, light + 'cc');
    bloom.addColorStop(.53, shade + '60');
    bloom.addColorStop(1, shade + '00');
    ctx.fillStyle = bloom;
    ctx.fillRect(-34, -34, 68, 68);
    const trail = ctx.createLinearGradient(0, -47, 0, -9);
    trail.addColorStop(0, light + '00');
    trail.addColorStop(1, light + 'ba');
    ctx.fillStyle = trail;
    ctx.fillRect(-9, -47, 18, 38);
    for (const side of [-1, 1]) {
      ctx.fillRect(side * 11 - 1, -37, 2, 28);
      const t = (time * 1.15 + side * .24 + i * .17) % 1;
      ctx.fillStyle = light;
      ctx.fillRect(side * 6 - 1, -13 - 24 * t, 2, 3);
      ctx.fillStyle = trail;
    }
    ctx.imageSmoothingEnabled = false;
    if(fleet.drops.naturalWidth){
      ctx.drawImage(fleet.drops,96*i,0,96,96,-20,-20,40,40);
      ctx.globalAlpha=.48+.52*soundtrack.pulse;
      ctx.drawImage(fleet.drops,96*i,96,96,96,-20,-20,40,40);
      ctx.globalAlpha=1;
      ctx.drawImage(sprite,8,8,20,20,-10,-11,20,20);
    }else ctx.drawImage(sprite,-18,-18);
    for (const side of [-1, 1]) {
      const sx = side * 17 - 1, sy = side * 12 - 1;
      const r = 1 + Math.round(1.6 * (side === 1 ? pulse : 1 - pulse));
      ctx.fillStyle = light;
      ctx.fillRect(sx - r, sy, 2 * r + 2, 2);
      ctx.fillRect(sx, sy - r - 1, 2, 2 * r + 4);
      ctx.fillStyle = '#fff';
      ctx.fillRect(sx, sy, 2, 2);
    }
    ctx.restore();
  };
})();
