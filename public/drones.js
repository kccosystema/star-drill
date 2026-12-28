// Compact fighter sprites, mirrored around the glowing sensor on the centerline.
globalThis.drawDrone = (() => {
  const metal = {d:"#151238", s:"#474777", b:"#8c9ad3", l:"#e4efff", w:"#fff"};
  const models = [
    {
      ink:{a:"#a90838", r:"#ef103c", o:"#ff4243", f:"#ff9290", h:"#fffe91", e:"#ffad23"},
      jets:[4],
      hull:[
        "...ess...l",
        "...llb..lo",
        "ssssdd..fo",
        "bllbbddfora",
        "bffooorrooa",
        "ooorrraddra",
        "rrraaddlbda",
        "addddslldoa",
        "heeddbbdooa",
        "wheeaddoora",
        "hheeddoorra",
        "eedddbraa",
        "ddllbdba",
        "blbbdda",
        "bboora",
        "foora",
        "oor",
        "ra"
      ]
    },
    {
      ink:{a:"#5817b5", r:"#8428fc", o:"#b769ff", f:"#fab3ff", h:"#ffa4ed", e:"#ff0e92"},
      wings:[
        "......f",
        "....foo",
        "...foor",
        "..foora",
        ".foorra",
        "foorrra",
        "orroord",
        "orrorda",
        "rraordr",
        "raadadr",
        "aad...a",
        "rd",
        "a"
      ],
      hull:[
        "....l",
        "b..lo",
        "rlfor",
        "ofora",
        "rrrad",
        "aaddb",
        "dddblo",
        "heedba",
        "wheedr",
        "hheedr",
        "eeedro",
        "dddooa",
        "lborld",
        "ooral",
        "raa.l",
        "a"
      ]
    },
    {
      ink:{a:"#ac3d0a", r:"#ff7a0c", o:"#ffd325", f:"#fffcad", h:"#ff9a95", e:"#ff1740"},
      jets:[7],
      hull:[
        "......hhe",
        ".....sllbb",
        ".lb..ddddd",
        ".lfobbfooor",
        "sbooroforra",
        "ddroooorrdd",
        "llbrooadbbl",
        "bllbaddlssb",
        "dddddssdooo",
        "hheedllboor",
        "wheedbbdooa",
        "hheeddsbrra",
        "eeedd.dlbbd",
        "dddoa.dblbd",
        "rooor.dsbsd",
        "rrra...hhe",
        "ooor",
        "ora",
        "r"
      ]
    },
    {
      // Fork: bifurcated lime mandibles.
      ink:{a:"#05654b",r:"#22c479",o:"#9aff43",f:"#dfffad",h:"#faffcd",e:"#ff3459"},
      jets:[6],
      hull:[".....oo","....oro","...srrrd","..rfoora","drroofrrd","rrarddaro","addlbaadrr","eedllbroor","whesdorffa","heeaaroooa","dd..aorrd","....dorf","....aoo",".....oo",".....o"]
    },{
      // Rail: a narrow violet cannon with animated outriggers.
      ink:{a:"#432987",r:"#8144d5",o:"#d963ff",f:"#f6bdff",h:"#ffe8df",e:"#ff277e"},
      jets:[2],
      wings:[".....f","....oo","...orr","..orad","roofa","rara","ard","daa","..ad"],
      hull:[".r","ao","rfb","ord","llba","brrrs","dffrd","eeero","hheel","eeero","ddra","bld","bs","wl","wl","eo","e","h"]
    },{
      // Skater: a turquoise crescent.
      ink:{a:"#114885",r:"#1a97dc",o:"#00e8ff",f:"#9ffcff",h:"#ffeca0",e:"#ff7813"},
      jets:[4],
      hull:["..o","..ora","llorf","rraaor","bbrrrro","eedblsfo","wheddbroo","heearaorro","eeddorrofof","a..aarrrooo","....ddaaarr",".......daao",".........ao","..........o"]
    }
  ];
  const W = 23, H = 25;
  const frames = new Map();

  function paint(model, phase) {
    const frame = document.createElement("canvas");
    frame.width = W * 2;
    frame.height = H;
    const g = frame.getContext("2d");
    const inks = {...metal, ...model.ink};
    const pulse = Math.sin(phase * Math.PI / 4);
    const pixels = [];
    function stamp(x, y, rows) {
      rows.forEach((row, j) => {
        for (let i = 0; i < row.length; i++) {
          if (row[i] === ".") continue;
          const tint = row[i] === "h" && pulse > .5 ? metal.w : inks[row[i]];
          pixels.push([11 + x + i, 12 + y + j, tint]);
          if (x + i) pixels.push([11 - x - i, 12 + y + j, tint]);
        }
      });
    }
    if (model.wings) stamp(4, -7 + Math.round(pulse), model.wings);
    stamp(0, -Math.floor(model.hull.length / 2), model.hull);
    if (model.jets) {
      for (const x of model.jets) {
        stamp(x - 1, -11, [pulse > 0 ? ".e" : "", "ehe", "hwh"]);
      }
    }

    // One pixel of dark armor keeps the silhouette visible over bright blocks.
    g.fillStyle = "#080621";
    for (const [x,y] of pixels) g.fillRect(x - 1, y - 1, 3, 3);
    for (const [x,y,color] of pixels) {
      g.fillStyle = color;
      g.fillRect(x, y, 1, 1);
      g.fillStyle = "#fff";
      g.fillRect(x + W, y, 1, 1);
    }
    const glow = g.createRadialGradient(11.5,12.5,0,11.5,12.5,6);
    glow.addColorStop(0, inks.e + "00");
    glow.addColorStop(.4, inks.e + (pulse > 0 ? "8f" : "50"));
    glow.addColorStop(1, inks.e + "00");
    g.fillStyle = glow;
    g.fillRect(5,6,13,13);
    return frame;
  }

  return function drawDrone(ctx, x, y, width, kind, t = 0, hit = 0) {
    const phase = Math.floor(t * 12) % 8;
    const id = kind * 8 + phase;
    if (!frames.has(id)) frames.set(id, paint(models[kind], phase));
    const image = frames.get(id);
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(width / W, width / W);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(image, 0, 0, W, H, -W / 2, -H / 2, W, H);
    if (hit > 0) {
      ctx.globalAlpha *= .72 * Math.min(hit, 1);
      ctx.drawImage(image, W, 0, W, H, -W / 2, -H / 2, W, H);
    }
    ctx.restore();
  };
})();
