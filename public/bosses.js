// Pixel masks are half sprites. The leftmost character lies on the centerline.
globalThis.drawBoss = (() => {
  const metal = {
    k: "#090826", d: "#252653", s: "#4d5891", b: "#88a1d4",
    l: "#c9ddff", w: "#fffffe"
  };
  const paints = [
    {a:"#76103d", r:"#d82336", o:"#ff5031", y:"#ff8f21", f:"#ffd372", e:"#ffdf19", h:"#fffda7"},
    {a:"#3a197d", r:"#6533c6", o:"#9b4bff", y:"#d676ff", f:"#ffb2ff", e:"#03fce0", h:"#afffff"},
    {a:"#893125", r:"#d9651b", o:"#ffa91a", y:"#ffdb44", f:"#ffffa1", e:"#ff2079", h:"#ff95b8"}
  ];
  const frames = new Map();
  const cols = 61, rows = 43;
  const cx = 30, cy = 21;

  function scorch({stamp, wave}) {
    // Paired wing covers, undercarriage, and segmented thorax.
    stamp(0, -20, [
      "..kkkkkkkkk",
      ".koyyyyyffyk",
      ".kyoooooyffyk",
      "kkyoorrooyfyyk",
      "kskyorrraoyfyok",
      "kekyorrraaryyok",
      "khkyooorrrroook",
      "kdkyooyyyooorok",
      "sskyyyyrrooorrk",
      "llbkyrraarrrakdkk",
      "bbskraadsssdksllbk",
      "ssdkdsssbbldksbbbdk",
      "kkkbbblllwbkkssssk",
      "sskklwwllbkoooyok",
      "llbbkllbkooyyyrrk",
      "bddddkkoyyfyyrrak",
      "kdddkkyyfforaaarak",
      "dssskroyyrrakhhek",
      "ssskrrorrakheheek",
      "bkkrraakkhheeedk",
      "ddkrakkdseeedsk",
      "ddkakdsskddssbk",
      "ddkdbblbssssbdk",
      "ddkdlwwbbsslkk",
      "dddkblorrdbbsk",
      "ddddkyooorkddk",
      "ssddklyyorakkk",
      "bdddbklyyork",
      "sddblbklyork",
      "ddslwskyyrak",
      "kdsbskyoork",
      "skkdkbyoork",
      "dk..klyork",
      "k...klyork",
      "....kwyork",
      "....klyrk",
      "....klyrk",
      "....kwok",
      "....kwk",
      "....kk"
    ]);
    // Two pincer arms on separate moving hinges.
    stamp(15 + Math.round(1.6 * wave), -12 + Math.round(wave), [
      "......kkk",
      "....kkbllkk",
      "..kksbwwlbsk",
      ".kssbllbbssk",
      "kdssbbdddsdkk",
      "kbbdkkrrrraakk",
      "kbkroyyffyoork",
      "kdroyyyyoorrak",
      ".koyooorrraask",
      ".kyoorrakssbbk",
      ".kyorakksllwlk",
      ".kyrrkskblwllk",
      ".kyrakdsbllbsk",
      ".kosakksbbbdkk",
      ".krrakdkssdkok",
      "kkarakskkkryyk",
      "kekorksaaryyok",
      "khkrokkrroyyok",
      "kekoyrrroyyork",
      ".kkoyrroyyyork",
      "...kyaoyyyoork",
      "....kryffyork",
      "....kyffyoork",
      "....kyfyyoork",
      "...kyfyyoork",
      "..kyfyyoork",
      ".kyfyyoork",
      "kyfyyoork",
      "kfyoork",
      "kyorrk",
      "kork",
      "kk"
    ]);
  }

  function specter({stamp, pixel, phase}) {
    // Undulating tentacles. The dark rim and the suction cups follow each curl.
    for (let arm = 0; arm < 3; arm++) {
      const x0 = [15, 12, 5][arm];
      const y0 = [0, 5, 8][arm];
      for (let i = 0; i <= 15; i++) {
        const u = i / 15;
        const flex = Math.sin(phase - 4 * u + arm * 2);
        const x = x0 + i;
        const y = y0 + Math.round(
          (arm - 1) * 7 * u + 4 * Math.sin(3.8 * u) + 3 * u * flex
        );
        const half = i < 6 ? 4 : i < 12 ? 3 : 2;
        for (let j = -half; j <= half; j++) {
          const key = Math.abs(j) === half || i === 15 ? "k"
            : j === 1 - half ? (i % 3 === 1 ? "f" : "y")
            : j < 1 ? "o" : j === half - 1 ? (i % 4 < 2 ? "e" : "a") : "r";
          pixel(x, y + j, key);
        }
      }
    }
    stamp(0, -20, [
      "kkkkkk",
      "fffyyykkk",
      "yyyyyyyffkk",
      "oyoooooyffyk",
      "oyooooooyffyk",
      "royooooooyffyk",
      "royyooooooyfyk....kk",
      "rroyyooooooyfyk..kwk",
      "aroooyyyoooyfyokkwwk",
      "kaaooooyyyyoyyokbwlk",
      "ekraooyffyyyoorrslbk",
      "hekaroyyoooorrroobsk",
      "ehhkaroorrrrroyyysk",
      "raekarrraaaoyyffyk",
      "raakkaaaoyyyfffyok",
      "oraakryyyffyyookdk",
      "rorrroyyrraakkhehk",
      "yrooyyrakkhheeeek",
      "kyoyyrakhheeeekdk",
      "kryyrakkheeekkrrok",
      "kryrakdkkkkaroyyok",
      "kryrakdssraoyyffok",
      "kroraokdsaoyfooork",
      "kraoyorddaorrrark",
      "kraafooookaakrrk",
      "kraayfookdkbok",
      "kraaayfoosllk",
      "kaaryoyrokbk",
      "krooyyrakkk",
      "rooyorakk",
      "yyorak",
      "rrak",
      "kkk"
    ]);
  }
  function titan({stamp, wave}) {
    stamp(13, -16 + Math.round(2 * wave), [
      "..........kk",
      ".........kyk",
      "........kyfk",
      ".......kyffok",
      "......kyfyyrk",
      ".....kyfyyork",
      "....kofyyoork",
      "...krfyyoorkkk",
      "..krfyyoorkdskk",
      ".kkfyyoorkslbykk",
      "kffyyorkslwwbyokk",
      "kfyorkdsbwwlyyyok",
      "kyorkksbwwlyyyork",
      "korkddlwlloyyorrk",
      "kakdsblbrooyorkdk",
      "kdkdsbbroryorkebk",
      "kbkdssrororkheebk",
      "klkddrororkeeebsk",
      "kkkdrororkeeebsdk",
      "kssblwllbsdkbskk",
      "kbslwwwwlbbkdk",
      "kdsbllllbsbkak",
      "kdkoffsffoork",
      ".kbrfyyyoork",
      ".kerooooork",
      ".kbkaaaaakk",
      ".kekssbssdk",
      "..kdbllllsk",
      "...kssbssdkk",
      "..kkkbllbkkk",
      "..ksbwwwwlbk",
      "..kdsbbbbdsk",
      "...ksheehek",
      "....kkhhkk"
    ]);
    stamp(0, -20, [
      "fk",
      "fyk",
      "fyk......k",
      "fyok....kyk",
      "fyok....kffk",
      "yyook..kyyfok",
      "oyyok.kyyyfok",
      "eyyyrkyyyffok",
      "heyyoroyyfyor",
      "eeoyoyyffyoork",
      "eoyyyyfyyoorrk",
      "yyyyyyyoorkdlk",
      "ffyyooorkdslwk",
      "ooorrakdsblwyk",
      "aaaakdsblwyyyok",
      "dddsslwwyyyooork",
      "lwwwlyyyorrakkdk",
      "lllyyoorakkkheek",
      "bbyyyrakkheeeekdk",
      "yyyyorkheeeekkdsk",
      "yyoorkkehekkdsbkk",
      "ooorkdkkkkdslbyyk",
      "rarkdslbbblwyyok",
      "akdsbllwwlyyyork",
      "kdsblwyyyoorrak",
      "ksbblyyoorrakk",
      "bblwyyorakdsk",
      "llwyyorkdsblk",
      "wwyyorkdsbbk",
      "yyyoakdsbbok",
      "yoorksslyyok",
      "orkdsllwyyrk",
      "rkdsllwyyrk",
      "kdslwwyyrk",
      "kblwyyoork",
      "kyyyorrkk",
      "kyoorkk",
      "kork",
      "kk"
    ]);
  }

  function makeFrame(kind, step, angry) {
    const sprite = document.createElement("canvas");
    // Store a matching silhouette alongside the colored sprite for the hit flash.
    sprite.width = 2 * cols;
    sprite.height = rows;
    const g = sprite.getContext("2d");
    const ink = {...metal, ...paints[kind]};
    if (angry) Object.assign(ink, {e:"#ff294b", h:"#ffcb7a"});
    const phase = step * Math.PI / 8;
    const wave = Math.sin(phase);

    function pixel(x, y, key) {
      g.fillStyle = ink[key];
      g.fillRect(cx + x, cy + y, 1, 1);
      if (x !== 0) g.fillRect(cx - x, cy + y, 1, 1);
    }

    function stamp(x, y, mask) {
      mask.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] !== ".") pixel(x + i, y + j, row[i]);
        }
      });
    }

    [scorch, specter, titan][kind]({stamp, pixel, phase, wave});

    // The weak point is always centered on the collision target.
    for (let y = -6; y <= 6; y++) {
      for (let x = 0; x <= 6; x++) {
        const d = Math.hypot(x,y);
        if (d > 6.4) continue;
        const key = d > 5.6 ? (y < 0 ? "l" : "s")
          : d > 4.6 ? "k" : d > 3.3 ? "e"
          : d > 2 + wave * .8 ? "h" : "w";
        pixel(x, y, key);
      }
    }
    g.drawImage(sprite, 0, 0, cols, rows, cols, 0, cols, rows);
    g.globalCompositeOperation = "source-atop";
    g.fillStyle = metal.w;
    g.fillRect(cols, 0, cols, rows);
    return sprite;
  }
  return function drawBoss(ctx, x, y, width, kind, t = 0, angry = false, hit = 0) {
    const step = Math.floor(t * (angry ? 18 : 10)) % 16;
    const id = kind * 32 + (angry ? 16 : 0) + step;
    if (!frames.has(id)) frames.set(id, makeFrame(kind, step, angry));
    const image = frames.get(id);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(width / cols, width / cols);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(image, 0, 0, cols, rows, -cols / 2, -rows / 2, cols, rows);
    if (hit > 0) {
      const alpha = ctx.globalAlpha;
      ctx.globalAlpha *= Math.min(1, hit) * .48;
      ctx.drawImage(image, cols, 0, cols, rows, -cols / 2, -rows / 2, cols, rows);
      ctx.globalAlpha = alpha;
    }
    const color = angry ? "#ff294b" : paints[kind].e;
    const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 10 + Math.sin(step * Math.PI / 8));
    halo.addColorStop(0, color + "00");
    halo.addColorStop(.23, color + "88");
    halo.addColorStop(1, color + "00");
    ctx.fillStyle = halo;
    ctx.fillRect(-11, -11, 22, 22);
    ctx.restore();
  };
})();
