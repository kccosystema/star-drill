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
  // Paint ramps run from the deepest shadow (A) to the rim light (D).
  // Cockpit glass, steel, running lights and exhaust keep the original palette.
  const ramps = [
    ['#97263a','#f35315','#ffab1c','#ffef93'],
    ['#2338ad','#136dff','#21c4ff','#b2ffff'],
    ['#00605a','#00af71','#43ef83','#ceff97'],
    ['#5524ab','#993bff','#e582ff','#ffceff'],
    ['#8d1044','#df1643','#ff4954','#ffac89']
  ];
  // Author one half of each 35-pixel hull. Stamp from back to front, then
  // outline the joined silhouette before prepare() mirrors it along the keel.
  function hull(build) {
    const rows=Array.from({length:35},()=>Array(18).fill('.'));
    const jets=[];
    function stamp(x,y,lines){
      lines.split('/').forEach((line,r)=>{
        [...line].forEach((pixel,c)=>{
          if(pixel!=='.')rows[y+r][x+c]=pixel;
        });
      });
    }
    // Wing ribs follow the leading edge, with a bright bevel and striped belly.
    function wing(start,profile){
      profile.forEach(([top,height],i)=>{
        const paint='wlDCBA';
        for(let j=0;j<height;j++){
          rows[top+j][start+i]=j===height-1?'d':j===height-2?'s':
            j<2?paint[j]:j<height*.58?paint[Math.min(5,j)]:j===Math.ceil(height*.58)?'b':'s';
        }
      });
    }
    function drive(x,y){
      stamp(x-2,y-5,'ksssk/blwlb/sBCBs/dsssd/kchck');
      jets.push([-x,y,2],[x,y,2]);
    }
    function jet(y,r=3){
      stamp(0,y-5,'sssd/lwls/BCAd/ssdk/hhc');
      jets.push([0,y,r]);
    }
    function glass(y){
      stamp(0,y,'dd/ciDk/hciDk/hhiBk/hciBk/cciBk/iiBdk/BBd/ddl');
    }
    const [glint,plate]=build(stamp,wing,drive,jet,glass);
    rows.forEach((row,y)=>row.forEach((p,x)=>{
      if(p==='.'||p==='k')return;
      for(const [a,b] of [[1,0],[-1,0],[0,-1],[0,1]]){
        if(rows[y+b]?.[x+a]==='.')rows[y+b][x+a]='k';
      }
    }));
    models.push({glint,plate,jets,rows:rows.map(r=>r.join(''))});
  }
  // Bob • broad, thin glider
  hull((s,w,d,j,c)=>{
    w(2,[[12,14],[13,12],[14,11],[14,10],[15,9],[15,8],[16,7],[16,7],[17,6],[17,5],[18,4],[18,4],[19,3],[19,3],[20,2]]);
    s(9,16,'wl/bC/AC/AC/sl/ss');
    s(0,2,'w/w/wl/wl/wlB/wlC/llC/wwlC/lswlD/ddwlC/sdwlC/wbwls/lwllk/wwlBD/wllCA/lbbBs/bsBAk/llwwb/wlbbd/llsd/bdsC/sdBC/ssld/dwlb/blls/BCAd');
    c(10);s(5,19,'gy/fg/ds');j(29);
    return [13,[6,20]];
  });
  // Challenger • armored ram and swept tail
  hull((s,w,d,j,c)=>{
    w(4,[[17,13],[18,13],[19,12],[20,11],[21,10],[22,9],[23,8],[24,7],[25,5],[26,4],[27,3],[27,3],[28,2]]);
    s(4,11,'.w/.l/wlb/wls/DCA/CBd/wls/lls/dsd/DCA/CBd/llb/bbs/ssd');
    s(0,1,'wlD/wlC/llB/bbs/dsd/wll/wlC/llB/bbA/sdwC/llwC/wwlDk/lwlCs/lblCb/bswll/sdwDD/llwCC/wwlBA/lllsk/bbswC/sswlC/DCCBA/CCBAs/BAAsd/llls/wllb/bbsd');
    c(12);s(8,26,'yy/gg/ff');d(6,32);j(34);
    return [15,[6,21]];
  });
  // Dispatcher • two long forward prongs
  hull((s,w,d,j,c)=>{
    s(5,1,'...h/...c/...w/...l/...D/..wC/..lC/..bB/..dC/..wC/.wlB/.lCB/.bCA/.sdB/.wwC/.wlB/wlCA/lbBk/sswl/bDCl/wCBs/lBAs/CAdb/Bswl/slwg/dwlg/llgf/bsfd');
    s(0,11,'w/wl/lC/wlB/llCD/bbCBk/sswlC/wwlCB/llwBA/bbwls/sdBCB/wlCBs/llBAk/bwlld/DCCBA/CBAsd/sswlb/bblls/llbd/dsd');
    c(16);d(6,31);j(34);
    return [19,[6,24]];
  });
  // Executioner • twin parallel barrels and outboard pods
  hull((s,w,d,j,c)=>{
    w(5,[[14,16],[15,15],[16,14],[17,13],[18,12],[19,11],[20,10],[21,10],[22,9],[23,8],[24,7],[25,5]]);
    s(3,1,'hhc/cic/lwl/bwb/dld/blb/blb/lwl/bwb/blb/lwl/CDC/BCB/kld/wll/DCl/CBs/BAd/lws/bld/ssb/dCC/dCB/sBA');
    s(0,9,'w/l/wC/lC/wlD/llC/bbB/sslw/dwlC/blwB/llwl/wwlB/bbCA/ssBA/DCCs/CBAd/BAsd/lwls/llbd/ssdk');
    c(12);s(3,2,'Bch/sci/bid/ssd/wlb/lls/dkd/wlb/lls');s(12,23,'..h/.wll/wlllb/lDCDb/bBCBs/ssssd/kchck');
    d(4,33);j(31,2);return [15,[11,25]];
  });
  // Imperial • capital ship with square bow and paired drive blocks
  hull((s,w,d,j,c)=>{
    s(0,1,'wwllb/llBBC/bbACB/sswls/wllls/wlBCB/llACB/dswlD/sswlC/wwllCb/wlllBb/lbbwlC/ssdwCA/llwlCB/wwlDBA/llwCAd/bswlls/BBswlb/sswlDC/wwlCCB/llsBAs/bbslls/ssbwll/DCCBAk/CBBAsb/ssdwll/llwlCB/bbblCA/dsdsss/wllbd/llbd/ssd');
    s(6,9,'.c/.w/.l/.i/wlb/wlB/lCA/bBds/sllC/wwlB/lCBD/bBAs/ssdk');
    s(4,22,'..wll/.wlCB/wlDCC/wlCBs/blBAs/sdbld/wwlbs');
    c(10);s(0,20,'ggd/yyg/gfd');d(6,34);j(32);
    return [13,[7,18]];
  });
  // Insurgent • compact missile bays around an armored central magazine
  hull((s,w,d,j,c)=>{
    s(0,1,'w/wl/wwl/wlCD/llCB/bbBA/dswl/llwlC/wwlCB/llbBA/bdwll/sdwlC/llwCB/wwlBA/llwls/bbbwl/sswlC/llwlD/wwlCC/lwCBA/lbBAk/bswll/sswlC/DCCCB/CCBAk/BAswl/sswll/lllbb/bbssd');
    c(7);s(0,17,'wwl/lBDl/BiCBs/ihciB/hwhcB/ciBis/BiBds/dssb');
    s(5,14,'..y/..g/.wlb/.wCb/wlCBs/llBAs/bdssd/wlygb/llgfs/ssdsd/wlygb/llgfs/ssdsd/lwCCb/bbBAs/ssssd');
    d(7,33);j(34);return [10,[7,20]];
  });
  // Omen • long triangular rail cradle
  hull((s,w,d,j,c)=>{
    w(2,[[5,24],[6,23],[9,21],[11,19],[13,17],[16,15],[18,13],[20,11],[22,8],[24,6],[25,5],[26,3],[26,3],[27,2],[27,2]]);
    s(0,1,'hc/ic/wl/ls/bs/icd/hcd/icd/isd/bsd/icd/hcd/icd/lsd/wwlb/wllC/llwCD/bbwCB/sdwBA/wwlll/llwCC/bbwBA/sswls/llDCB/wwCBs/lBAsd/bbsd/ssll');
    s(4,12,'w/wl/lD/lC/bC/bB/bB/ll/wlC/lCB/CBA/BAk');
    c(16);d(6,32);j(34);return [19,[7,24]];
  });
  // Pancake • curved shield ring with a recessed cockpit
  hull((s,w,d,j,c)=>{
    w(0,[[6,24],[6,24],[6,24],[6,24],[5,25],[5,25],[4,26],[4,25],[5,24],[6,22],[7,21],[8,19],[10,17],[12,14],[14,11],[22,4],[23,2]]);
    s(0,8,'llllll/ssssssl/ddddddsl/kkkdddksl/wwllbkddsl/wllBCBskds/llBCAdkddsk/bbsddkswlls/sswldkblCBs/wlCBAdslBAd/llwlsdsskkb/bbwllbwllbs/ssDCBwwlDCC/wwCBAbblCBs/wlBAsdsBAsk/llwlbwwllbs/bbswllbbbss/ssDCBAdssdk/llCBAs/lwlls/bbssd');
    s(8,5,'y/gw/flw/.blw/..blw/..sblw/....bl');
    s(11,22,'wllCCB/lBCBAs/bBAds');
    c(13);d(6,30);j(33);return [16,[10,22]];
  });
  // Spitfire • blunt gun housings at both wingtips
  hull((s,w,d,j,c)=>{
    w(2,[[12,16],[13,15],[14,14],[15,12],[16,11],[17,10],[18,9],[18,9],[19,8],[19,8],[19,8],[18,10],[18,10],[18,10]]);
    s(12,14,'..h/..c/.wlb/wwllb/lDCCB/bCBAs/ssssd/wlllb/lBCBs/bBAsd/ssssd/llwll/blblb');
    s(0,3,'wC/wB/lB/bB/sl/wl/llC/wlB/bbs/dswl/llwl/wwlC/llCB/bbBA/sswlD/wwlCB/lwlBs/lbBAs/sswll/wllCb/llCBs/bbBAd/sdwl/llwb/BBAs');
    c(12);d(14,30);j(32);return [15,[8,21]];
  });
  // Striker • split lances with illuminated inner rails
  hull((s,w,d,j,c)=>{
    s(8,1,'....h/....c/....i/....w/...wl/...wl/...lC/...iB/...cB/..wlC/..wlB/..lCB/..cBA/..iBk/.wlCD/.wlCB/.llBA/.bswl/wllCB/wlCBA/lDCBs/BCAsd/swlbs/wlCBs/lBAsd/bssl/ssb');
    w(4,[[16,13],[17,13],[17,12],[18,11],[19,11],[20,9],[21,8],[22,7],[22,6],[23,5],[23,6],[24,6]]);
    s(13,21,'.c/.i/.w/wlC/lCB/bsd/ssb/.dC/..C');
    s(3,12,'.h/.c/.i/wlb/lCs/bBs/lsd/wld/llB/bBs/sdC/lwC/bwB/ssb/dsd');
    s(0,8,'w/wl/lC/bB/wlD/wlC/llB/blA/ssl/wwlC/llCB/bbBA/sswlD/wwlCC/lwlBA/bbwlb/ssDCB/llCBs/bbBAs/wllsd/llbd/ssdk');
    c(13);d(7,32);j(34);return [16,[10,23]];
  });
  // Zenith • a single heavy lance and a wide engine bell
  hull((s,w,d,j,c)=>{
    s(0,1,'hc/ic/wlC/llB/bbA/isd/hcd/icd/isd/hcd/icd/bsd/wlD/llC/bbB/ssA/wllC/llCB/bwBAs/swllb/wwlCBs/llCBAs/bbwlls/sswDCB/DCCCBs/CCBAds/sswllb/lwlCBA/bbBAsd/sssd');
    s(5,16,'.y/.g/.f/wlb/wlC/lbB/bsA/swlD/wlCB/wlBA/lwls/bbsd/ssdk');
    c(17);d(6,32);j(34);return [20,[6,24]];
  });

  function prepare({rows, glint, plate},paint) {
    const [A,B,C,D]=ramps[paint]||ramps[0];
    const palette=plate?{...colors,A,B,C,D}:colors;
    const size = rows.length;
    const image = document.createElement("canvas");
    image.width = image.height = size;
    const g = image.getContext("2d");
    const mid = (size - 1) / 2;
    rows.forEach((row, y) => {
      for (let col = 0; col < row.length; col++) {
        const color = palette[row[col]];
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
  return function drawShip(ctx, x, y, width, tier, time = 0, thrust = true, plating = 0, paint = tier>=3 ? state.paint[tier]||0 : 0) {
    const model = models[tier] || models[0];
    model.images ??= [];
    const sprite = model.images[paint] ??= prepare(model,paint);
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
    ctx.drawImage(sprite, -size / 2, 0);
    for(let i=0;i<plating;i++)for(const side of [-1,1]){
      const [px,py]=model.plate||[size*.27,size*.64];
      const u=side*(px+i*(model.plate?2:3)),v=py+i*2;
      ctx.fillStyle='#171738';ctx.fillRect(u-2,v-4,5,9);
      ctx.fillStyle='#ff9021';ctx.fillRect(u-1,v-3,3,7);
      ctx.fillStyle='#fff4aa';ctx.fillRect(u,v-3,1,5);
    }
    ctx.restore();
  };
})();
