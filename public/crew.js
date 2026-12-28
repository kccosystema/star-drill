'use strict';
// Small pixel portraits, drawn in a 48-unit square around the speaker.
const crew=(()=>{
  function portrait(g,role,t){
    const ink='#0d0b29',gold='#ffac29',ice='#75fff6',white='#fffcdc';
    const blink=Math.sin(t*3.8)>.97;
    function p(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
    function pair(x,y,w,h,c){p(x,y,w,h,c);p(-x-w,y,w,h,c)}
    function bevel(w,y,h,r,c){
      p(-w+r,y,2*(w-r),h,c);p(-w,y+r,2*w,h-2*r,c);
      if(r>1)p(-w+1,y+1,w*2-2,h-2,c);
    }
    g.save();g.translate(0,Math.round(1.4*Math.sin(t*6)));
    if(role==='dj'){
      bevel(20,-21,32,6,ink);bevel(18,-20,29,6,'#6354bf');
      p(-12,-20,24,2,'#d2c8ff');bevel(16,-17,26,5,ink);
      bevel(15,-16,25,5,'#3ba976');bevel(14,-16,21,5,'#98f849');
      p(-9,-15,14,2,'#efff92');p(-11,-13,5,2,'#dfff9f');
      bevel(11,5,13,3,ink);bevel(10,6,11,3,'#6add4b');
      pair(4,4,9,3,'#cffb64');
      pair(2,-6,11,9,ink);pair(4,-7,7,11,ink);
      pair(5,-4,5,blink?1:5,'#fb298b');
      pair(6,-4,3,blink?1:2,white);
      pair(2,-8,6,2,'#336f42');pair(1,3,2,3,ink);
      p(-9,8,18,6,ink);
      for(let i=-8;i<=6;i+=3)p(i,8,2,3,white);
      p(-6,13,12,1,'#ff53a2');
      pair(15,-7,8,16,ink);pair(16,-6,6,14,gold);pair(16,-4,3,10,'#ff622c');
      pair(20,-4,2,8,'#fffa95');pair(13,-3,3,10,'#7b52c9');
      for(let j=-7;j<=7;j++){
        const h=2+Math.round(2*(1+Math.sin(t*9+j)));
        p(j*3-1,23-h,2,h,j%3?ice:'#ff5eab');
      }
    }else if(['venom','siren','widow'].includes(role)){
      const venom=role==='venom',siren=role==='siren';
      const hair=venom?'#60227c':siren?'#026a90':'#332346';
      const light=venom?'#e45bfa':siren?ice:'#ee3259';
      const skin=venom?'#ace659':siren?'#c2f7ff':'#e2daff';
      bevel(19,-21,41,6,ink);bevel(17,-19,38,5,hair);
      bevel(21,15,9,4,ink);pair(9,16,9,3,light);
      bevel(14,-14,31,6,ink);bevel(12,-12,27,5,skin);
      pair(3,-4,8,5,ink);pair(5,-3,4,blink?1:3,light);
      pair(7,-6,5,2,ink);pair(12,5,3,5,gold);
      p(-6,6,12,siren?7:3,ink);p(-3,siren?11:9,6,2,'#fa3960');
      if(venom){
        pair(13,-23,3,10,gold);pair(10,-17,4,6,gold);
        pair(3,6,2,5,white);p(-2,-16,4,8,light);
      }else if(siren){
        pair(14,-14,4,24,light);p(-13,-15,26,5,light);p(-11,-10,11,3,light);
        p(-4,6,8,2,white);pair(19,-3,2,7,ice);pair(22,-6,2,13,ice);
      }else{
        p(-12,-15,16,4,hair);p(-12,-11,11,4,hair);
        p(-13,-7,12,10,ink);p(-10,-5,7,6,light);p(-8,-4,3,3,white);
        pair(14,-17,2,19,light);p(3,-16,4,6,light);
      }
    }else{
      const doc=role==='doctor',skin=doc?'#f7b381':'#b57557',shadow=doc?'#b9614f':'#69353e';
      bevel(20,12,11,4,ink);bevel(18,14,9,3,doc?'#cef3ff':'#ff752f');
      p(-6,11,12,12,ink);pair(13,15,5,3,gold);
      bevel(16,-19,32,5,ink);bevel(14,-16,30,4,shadow);
      bevel(12,-13,26,4,skin);pair(12,-3,3,8,skin);
      bevel(15,-18,11,4,'#98abce');bevel(14,-19,9,3,white);
      pair(11,-13,4,10,'#cedafa');
      if(doc){
        for(let i=-2;i<=2;i++)p(i*6-3,-22+Math.abs(i),4,6,white);
        p(-14,-7,27,3,ink);bevel(11,-6,6,1,ink);
        p(-11,-5,9,6,'#36456a');p(-9,-4,5,3,ice);
        p(3,-6,9,9,ink);p(5,-4,5,5,'#fc3559');p(6,-3,2,2,white);
      }else{
        pair(3,-6,8,3,ink);pair(4,-3,6,3,white);pair(5,-3,3,3,ink);
        p(-14,-9,6,3,white);p(11,-7,3,3,shadow);
        pair(14,-6,4,10,ink);pair(15,-4,2,6,ice);
        p(14,3,2,6,ink);p(6,8,10,2,ink);
      }
      p(-1,-2,2,6,shadow);pair(0,5,7,3,white);pair(5,7,3,3,'#b6c4d9');
      p(-4,9,8,2,ink);p(-3,12,6,2,'#dbeaff');
    }
    g.restore();
  }
  return {portrait};
})();
