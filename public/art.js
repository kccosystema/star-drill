// Use the same small palette sprites throughout the cockpit and the mine.
const $ = id => document.getElementById(id);
const icons = (() => {
  function pixels(rows, colors) {
    let path = '';
    rows.forEach((row,y) => [...row].forEach((key,x) => {
      if (colors[key]) path += '<path fill="#'+colors[key]+'" d="M'+x+' '+y+'h1v1h-1z"/>';
    }));
    return '<svg aria-hidden="true" shape-rendering="crispEdges" viewBox="0 0 '+Math.max(...rows.map(r=>r.length))+' '+rows.length+'">'+path+'</svg>';
  }
  const gold = {w:'fff9b7',y:'ffe43a',o:'ffa616',d:'df640e',r:'a83329'};
  const coin = pixels([
    '....yyyyyy....','..yywwwwwwyo..','.ywwwyyyyyyyo.','.ywyoodddoyyo.',
    'ywyodyyyyooyyo','ywyoyywwyyoyyo','ywyoyywwyyoyyo','yyyoyywwyyoyyo',
    'yyyoyyyyyyoyyo','oyyooyyyyoyyod','.oyyyooooyyyo.','.doyyyyyyyyo..',
    '..dooyyyyood..','....dddddd....'
  ],gold);
  const bolt=pixels([
    '.........kkkkkk..','........kwwwwwk..','.......kwyyyyk...',
    '......kwyyyyk....','.....kwyyyyk.....','....kwyyyyk......',
    '...kwyyyyykkkkkk.','..kwyyyyyyyyyyk..','.kwwwwyyyyyyyk...',
    '.kkkkkoyyyyyk....','.....koyyyyk.....','....koyyyyk......',
    '....koyyyk.......','...koyyk.........','..koyyk..........',
    '..kyk............','..kk.............'
  ],{...gold,k:'39152c'});
  const power = pixels([
    '............pppp..','...........pwwwwp.','...........pwhhhp.',
    '........pppwhhhhp.','.......pwwpphhhp..','......pwhhhpppp...',
    '.....pwhhhhmmp....','....pwhhmmmmp.....','...fpphmmmmp......',
    '..fywfppmmp.......','.fyoyyffpp........','.ffooyyyf.........',
    '...ffooff.........','..h..fff..........','.w..h.............',
    'h..p..............','..m...............'
  ],{p:'8b2c99',w:'fff7fc',h:'ff83bc',m:'ff3077',f:'dc4828',y:'ffe565',o:'ff921f'});
  const speed = pixels([
    '........gggggggg..','.......gwwwwwwg...','......gwwlllyg....',
    '.....gwllllyg.....','....gwllllyg......','...gwlllllg.......',
    '..gwllllllggggggg.','.gwlllllllllllly..','.ggggggglllllly...',
    '......glllllly....','.....gllllly......','....glllly........',
    '...gllly..........','..glly............','.gly..............',
    '.g................'
  ],{g:'24b488',w:'ecffac',l:'93fc4f',y:'4ed83a'});
  const split = pixels([
    '........w........','.......cwc.......','.h.....cwc.....h.',
    'cwh....cwc....hwc','.cwh...cwc...hwc.','..cwh..cwc..hwc..',
    '...bwh.cwc.hwb...','....ch.cwc.hc....','....cwhcwchwc....',
    '.....bwbwbwb.....','.....chhwhhc.....','......cwwwc......',
    '......cwwwc......','......bcwcb......','.......cwc.......',
    '.......bcb.......','........b........'
  ],{c:'10caff',h:'7cffff',w:'ffffff',b:'326fff'});
  const stack=pixels([
    '......oyyyyyyyyyo..','.....ywwwwyyyyywyo.','.....oyyyyyyyyyyod.',
    '.....doyoyoyoyoyod.','.....drrrrrrrrrrrd.','.....oyyyyyyyyyyod.',
    '.....doyoyoyoyoyod.','...yyyyyyyrrrrrrrd.','.yywwwwwwyyooyyyod.',
    'oywwyyyyyyyyooyyod.','oyyyyyyyyyyyodrrrd.','doyoyoyoyoyodoyyod.',
    'drrrrrrrrrrrdoyyod.','oyyyyyyyyyyyodrrd..','doyoyoyoyoyod......',
    '.drrrrrrrrrd.......'
  ],gold);
  return {coin,bolt,power,speed,split,stack};
})();

function wordmark(){
  const glyphs = {
    S:['0111111','1100000','1100000','0111110','0000011','0000011','1111110'],
    T:['11111111','00011000','00011000','00011000','00011000','00011000','00011000'],
    A:['0111110','1100011','1100011','1111111','1100011','1100011','1100011'],
    R:['1111110','1100011','1100011','1111110','1111000','1101110','1100011'],
    D:['1111110','1100011','1100011','1100011','1100011','1100011','1111110'],
    I:['11','11','11','11','11','11','11'],
    L:['11','11','11','11','11','11','1111111','1111111']
  };
  let paths=['',''],offset=0;
  [...'STARDRILL'].forEach((l,i)=>{
    const letter=glyphs[l];
    if(i===4)offset+=1;
    letter.forEach((row,y)=>[...row.matchAll(/1+/g)].forEach(m=>{
      paths[+(i>=4)]+='M'+(m.index+offset)+' '+y+'h'+m[0].length+'v1h-'+m[0].length+'z';
    }));
    offset+=Math.max(...letter.map(r=>r.length))+1;
  });
  // Stack the cockpit lettering for the arcade title.
  $('titleLetters').innerHTML=paths.map((d,i)=>{
    const face=i?'gold22':'ice22',shade=i?'#ce411b':'#5555c7';
    return '<g transform="translate('+(i?-32:0)+' '+(i?8.48:0)+')">'+
      '<path d="'+d+'" transform="translate(0 .78)" fill="#100827" stroke="#100827" stroke-width="1.65"/>'+
      '<path d="'+d+'" fill="#100827" stroke="#100827" stroke-width="1.65"/>'+
      '<path d="'+d+'" transform="translate(0 .74)" fill="'+shade+'" stroke="'+shade+'" stroke-width=".32"/>'+
      '<path d="'+d+'" fill="url(#'+face+')" stroke="#fff" stroke-width=".065"/></g>';
  }).join('');
  $('logo').setAttribute('viewBox','-1 -1 '+(offset+2)+' 10');
  $('logo').innerHTML='<defs><linearGradient id="silver" x2="0" y2="1"><stop stop-color="white"/><stop offset=".52" stop-color="white"/><stop offset=".53" stop-color="#dde4ff"/><stop offset="1" stop-color="#b8c8ff"/></linearGradient><linearGradient id="sun" x2="0" y2="1"><stop stop-color="#fff690"/><stop offset=".52" stop-color="#ffe43e"/><stop offset=".53" stop-color="#ffcc1e"/><stop offset="1" stop-color="#ffa11c"/></linearGradient></defs><g transform="skewX(-11) translate(1 0)">'+paths.map((d,i)=>'<path transform="translate(0 1)" fill="'+(i?'#c44123':'#6355bf')+'" stroke="#0c0927" stroke-width="1" paint-order="stroke" d="'+d+'"/><path fill="url(#'+(i?'sun':'silver')+')" d="'+d+'"/>').join('')+'</g>';
}
wordmark();
