// Small sprite grids, one SVG path per palette color.
const arsenalArt = (() => {
  function icon(rows, palette) {
    const paths = {};
    rows.forEach((row, y) => {
      for (const run of row.matchAll(/([^.])\1*/g)) {
        const color = palette[run[1]] || '#100f32';
        const w = run[0].length;
        paths[color] = (paths[color] || '') + 'M' + run.index + ' ' + y + 'h' + w + 'v1h-' + w + 'z';
      }
    });
    return '<svg viewBox="0 0 ' + rows.length + ' ' + rows.length + '" shape-rendering="crispEdges" aria-hidden="true">' +
      Object.keys(paths).map(c => '<path fill="' + c + '" d="' + paths[c] + '"/>').join('') + '</svg>';
  }

  const laser = icon([
    '.................cwc',
    '................cwwc',
    '...............cwwc.',
    '...........kk.cwwc..',
    '..........kwhkwwc...',
    '..........khhckc....',
    '..........kcbhck....',
    '.......kkkkbcbhck...',
    '......kwwhkkbcbck...',
    '.....kwhhhbbkcbk....',
    '....kwhbddhhbkk.....',
    '...kwwbdccbhcbk.....',
    '..kskwbchccbbbk.....',
    '.ksdkbbccbbdbk......',
    '.kddshkbdbddk.......',
    '.kdkkhhkbddk........',
    '....kshbkkk.........',
    '.....ksbk...........',
    '......kk............',
    '....................'
  ], { w:'#fff', h:'#9dffff', c:'#00ecff', b:'#2880ff', d:'#383fa0', s:'#7385d5' });

  const rockets = icon([
    '...............kkkkk',
    '............kkkwrrrk',
    '..........kkwrrroork',
    '.........kwwrrrooord',
    '........kwwwrroooodk',
    '.......kwwwwwrooodk.',
    '....kkkwwkkwwwsoddk.',
    '..kkookwkcckwwssdk..',
    '.kworrkwkbbkwsssk...',
    'korrddkwwkkwssssk...',
    'kddkkkdswwwssssok...',
    '.kk..kkdsssssorok...',
    '....krrkdsddrrodk...',
    '..ooyyrdkdkorrdk....',
    '.oywwydk..korodk....',
    '.oywydo...koordk....',
    'oyyyoo....krrdk.....',
    'oyoo......kddk......',
    'oo........kkk.......',
    'o...................'
  ], { w:'#fffbdc', s:'#a0b6e8', c:'#4af9ff', b:'#3f79eb', y:'#ffe335',
       o:'#ff7721', r:'#ff343b', d:'#a2204a' });

  const plasma = icon([
    '..............p.....',
    '...........pppp.....',
    '........pppffp......',
    '......ppffpp........',
    '.....pfppppppp....p.',
    '....pfpphhffmpp...f.',
    '...pfpfwwwhhfmpp..f.',
    '..pfpfwwwhhmhfmp..p.',
    '..pffhwhhwwhhfmp.pp.',
    '.pfpfhhwwwwhhfmp.fp.',
    '.pfpfhhwwwwhhfmpfp..',
    '.pfpmfhhwwhhfmppfp..',
    '.p.ppmfhwhhhfmpfp...',
    '.f..ppmfffmmpffp....',
    '.f...ppmmmmffpp.....',
    '.p....pppffpp.......',
    '.......ffpp.........',
    '.....pfpp...........',
    '....ppp.............',
    '....p...............'
  ], { w:'#fff', h:'#ffb8fb', f:'#ff55f4', m:'#ac40ff', p:'#7a26e7' });

  const arc = icon([
    '..........kkkkkkkk..',
    '.........kwwwwwwgk..',
    '........kwhhhhggk...',
    '.......kwhhhgggk....',
    '..h...kwhhggggk..g..',
    '.g...kwhhggggk..g...',
    '.g..kwhhggggk...hhg.',
    'gggkwhhggggkkkkkkkg.',
    '..kwhhhhhhgggggggk..',
    '.kwhhhhhggggggggk...',
    '.kkkkkkkhggggffk..g.',
    '......kwhggffkk..g..',
    '.....kwhggffk..hhh..',
    '....kwhggffk....g...',
    '....khggfkk....g....',
    '...khgfkk...........',
    '..khgfk.............',
    '.kgfkk..............',
    '.gkk................',
    'g...................'
  ], { w:'#f8ffbc', h:'#c1ff74', g:'#40ff79', f:'#0db977' });

  const heartRows = [
    '..kkkkk..kkkkk..',
    '.khhhhkkkkhhhdk.',
    'khwwhhrkkrhhhrdk',
    'khwhhrrrrrrrrrdk',
    'khhrrrrrrrrrrrdk',
    'khrrrrrrrrrrrddk',
    'krrrrrrrrrrrrddk',
    'krrrrrrrrrrrddlk',
    '.krrrrrrrrrddlk.',
    '..krrrrrrrddlk..',
    '...krrrrrddlk...',
    '....krrrddlk....',
    '.....krddlk.....',
    '......kdlk......',
    '.......kk.......',
    '................'
  ];
  const heart = icon(heartRows, { w:'#fff5f7', h:'#ff9094', r:'#ff3b55', d:'#dc1840', l:'#952144' });
  const empty = icon(heartRows, { k:'#6a6a9d', w:'#1a1a40', h:'#1a1a40', r:'#1a1a40', d:'#1a1a40', l:'#1a1a40' });
  const skull = icon([
    '.....kkkkkk.....',
    '...kkwwwwwwkk...',
    '..kwwwwwhhhhlk..',
    '.kwwhhhhhhhhhlk.',
    '.kwhhhhhhhhhhlk.',
    '.khhhhhhhhhhhsk.',
    '.khkkkhhhhkkksk.',
    '.khkkkkhhkkkksk.',
    '.klkkkkhhkkkksk.',
    '..klhhhhhhhhsk..',
    '...klhhkkhhsk...',
    '....khhhhhhk....',
    '....kskllksk....',
    '....kskssksk....',
    '....kkkkkkkk....',
    '................'
  ], { w:'#fff', h:'#eeeaff', l:'#c2bfea', s:'#9893c9' });
  const improve = icon([
    '.......kk.......',
    '.....kkwwkk.....',
    '...kkwwhhwwkk...',
    '.kkwwhhgghhwwkk.',
    'kwwhhggffgghhwwk',
    'khhggffkkffgghhk',
    'kggffkkwwkkffggk',
    'kffkkwwhhwwkkffk',
    'kkkwwhhgghhwwkkk',
    'kwwhhggffgghhwwk',
    'khhggffkkffgghhk',
    'kggffkk..kkffggk',
    'kffkk......kkffk',
    'kkk..........kkk',
    '................',
    '................'
  ], { w:'#dbfffb', h:'#97ffda', g:'#41feba', f:'#169699' });

  return { laser, rockets, plasma, arc, heart, empty, skull, improve };
})();
