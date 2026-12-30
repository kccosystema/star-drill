// Star Drill fleet. Each row starts on the keel and runs to the starboard tip.
globalThis.drawShip = (() => {
  const colors = {
    k: "#0a1031", d: "#19265c", s: "#455998", b: "#779cda",
    l: "#c2dbff", w: "#f5ffff", B: "#2c47d9", i: "#168aff",
    c: "#0cdcff", h: "#94ffff", f: "#ff6416", g: "#ffb21e", y: "#fff4a3"
  };
  const models = [
    {
      glint: 10,
      jets: [[0, 29, 3]],
      rows: [
        "w",
        "wk",
        "ww",
        "wlk",
        "wlk",
        "wwbk",
        "wllk",
        "bswlk",
        "ddwlk",
        "cBdwlk",
        "hcdwlk",
        "hhBswlk",
        "hcidwlbk",
        "ccidwwlbk",
        "iiBdwblwbk",
        "BBdwlklwwlk...k",
        "ddswbkblwwlk..ck",
        "wlwldssblwwlk.ik",
        "wwlsdgkBblwwlldk",
        "llbdgykBBblwwlsk",
        "bbsdffkBiBblwllk",
        "ssdskdsiicBblwwk",
        "ddkbldslbiicBblk",
        "bbkwllkdlbiiBBsk",
        "llkwlbkkdsbiBddk",
        "bskwbsk..ksbsdgk",
        "dddsdk....kddgyk",
        "ssbkk......kdfgk",
        "hhc.........kdlk",
        ".............klk",
        "..............bk"
      ]
    },
    {
      glint: 11,
      jets: [[0, 30, 3], [-8, 33, 2], [8, 33, 2]],
      rows: [
        "w",
        "wk",
        "ww",
        "wlk",
        "wbk",
        "wllk",
        "lwlk...........c",
        "blwbk..........h",
        "Blwbk..........ck",
        "dBwllk.........ik",
        "cdwlbk........wBk",
        "hicwllk.......wlk",
        "hhidwlk.......wlk",
        "hcidwwlk....kwlbk",
        "ccidwlblk...gwlBik",
        "ciidwbgwlk.kywlBik",
        "iBBswfgwlbkygwlBik",
        "BdswldywllkggwlBlk",
        "ddlwbdflwwbgfwllbk",
        "lwwlksdbiwwBlwwlbk",
        "wwlbdbsBicwwlllbsk",
        "llbdBsdBBicwwllbs",
        "sbdicBgyBlcBwwlbk",
        "BdiciByfgBwBiwwsk",
        "sdiBBdgfglwBciwk",
        "ddBddbfkdlwlcibk",
        "sbblldbbblwlBssk",
        "wwlssklwlbwlBbk",
        "sssskkllblwBdk",
        "hhc...bssllik",
        "......kssk.lk",
        "......dbbd..k",
        ".......hc...b",
        "............s",
        "............i"
      ]
    },
    {
      glint: 13,
      jets: [[0, 35, 4], [-10, 33, 2], [10, 33, 2]],
      rows: [
        "y",
        "gk",
        "gy",
        "fgk",
        "lyk",
        "wwgk.....y",
        "wwgk.....g",
        "cllgk....f",
        "ilwgk....w",
        "Blwygk..lwk",
        "slwwgk..lwk",
        "dBwwygk.bwk......c",
        "cdlwwgk.lbik.....h",
        "hiBwwggblwcB.....c",
        "hhidwlygllci.....i",
        "hhidwlygBfcck..kwlk",
        "ccidwwygfgBik..gwlbk",
        "cciBdwyggwwBlkgfwlbk",
        "iiiBdwygfwwwgygfwlbk",
        "iBddlwygBlwwgffwlllk",
        "BdlwwyggcBlwwwwllwwk",
        "dlwwygffccBlwwllwwyk",
        "ywyygfBBiccBlwwwwlgk",
        "ygggfllBBiccBlwwlygf",
        "fffflwllBBiccBwwygf",
        "ddwwBlwwlBBiccBygf",
        "ilwiBdllgwwBBicgyg",
        "hlciBdbgflwwlBBgyg",
        "iiBddsgfglwwlBicyg",
        "BdbslgfgdlwlBiicyg",
        "dlwggffdkblBcccByg",
        "wwbygksdksbsciidyg",
        "llgfg.kkkhhcBiBsyg",
        "ssbkk...klkkksksyg",
        "hhhc.........slgyg",
        "..............lwgg",
        "...............lyg",
        "................yg",
        ".................g"
      ]
    }
  ];
  function prepare({rows, glint}) {
    const size = rows.length;
    const image = document.createElement("canvas");
    image.width = image.height = size;
    const g = image.getContext("2d");
    const mid = (size - 1) / 2;
    rows.forEach((row, y) => {
      for (let col = 0; col < row.length; col++) {
        const color = colors[row[col]];
        if (!color) continue;
        g.fillStyle = color;
        g.fillRect(mid - col, y, 1, 1);
        if (col) g.fillRect(mid + col, y, 1, 1);
      }
    });
    g.fillStyle = colors.w;
    g.fillRect(mid - 1, glint, 1, 2);
    g.fillRect(mid, glint, 1, 1);
    return image;
  }
  return function drawShip(ctx, x, y, width, tier, time = 0, thrust = true, plating = 0) {
    if(tier>=3&&shipyard.draw(ctx,x,y,width,tier,time,thrust))return;
    const model = models[tier] || models[0];
    if (!model.image) model.image = prepare(model);
    const size = model.rows.length;
    const scale = width / size;
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.translate(x, y - width / 2);
    ctx.scale(scale, scale);
    if (thrust) {
      for (const [offset, top, radius] of model.jets) {
        const pulse = Math.sin(21 * time + offset) + Math.sin(38 * time + offset * 2);
        const length = Math.round(radius * (3.2 + 0.45 * pulse));
        const glow = ctx.createRadialGradient(offset, top + radius, 0, offset, top + radius, 4 * radius);
        glow.addColorStop(0, "#27ffffee");
        glow.addColorStop(.4, "#1485ff70");
        glow.addColorStop(1, "#3c33ff00");
        ctx.fillStyle = glow;
        ctx.fillRect(offset - 4 * radius, top - 3 * radius, 8 * radius, 8 * radius);
        for (let i = 0; i <= length; i++) {
          for (let j = -radius; j <= radius; j++) {
            const edge = Math.abs(j) / radius + i / length;
            if (edge > 1.05) continue;
            ctx.fillStyle = edge < .48 ? colors.w : edge < .78 ? colors.c : colors.i;
            ctx.fillRect(offset + j - .5, top + i, 1, 1);
          }
        }
      }
    }
    ctx.drawImage(model.image, -size / 2, 0);
    for(let i=0;i<plating;i++)for(const side of [-1,1]){
      const u=side*(size*.27+i*3),v=size*.64+i*2;
      ctx.fillStyle='#171738';ctx.fillRect(u-2,v-4,5,9);
      ctx.fillStyle='#ff9021';ctx.fillRect(u-1,v-3,3,7);
      ctx.fillStyle='#fff4aa';ctx.fillRect(u,v-3,1,5);
    }
    ctx.restore();
  };
})();
