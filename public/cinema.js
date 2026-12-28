'use strict';
const cinema=(()=>{
 const screen=$('cinema'),canvas=$('movie'),g=canvas.getContext('2d');
 const ink='#0c0929',white='#fff8de',gold='#ffbe37',red='#ff496c',mint='#49ffde',blue='#519bff',violet='#9b61ee';
 const colors=['#313f98','#822974','#124b85','#723092','#005f81','#353571','#73385a','#225dae','#3d3184','#813949','#175871','#473284'];
 let number=1,frame=0,elapsedMs=0,lastTime=0,shot=-1,playing=false,story,chapter;
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)}
 function disk(x,y,r,c){
   for(let i=-r;i<=r;i++){const w=Math.round(Math.sqrt(r*r-i*i));box(x-w,y+i,w*2+1,1,c)}
 }
 function ball(x,y,r,c){disk(x,y,r+1,ink);disk(x,y,r,c)}
 function line(x,y,a,b,c,w=2){g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function word(str,y,size,c){g.textAlign='center';g.fillStyle=c;g.font=size+'px Russo';g.fillText(str,0,y)}
 function label(x,y,w,h,c){box(x-2,y-2,w+4,h+4,ink);box(x,y,w,h,c);box(x,y,w,2,'#ffffff88')}
 function actor(id,t,u){
   const blink=Math.sin(t*4)>.949, swing=Math.round(Math.sin(t*5)*3);
   const eye=(x,y)=>{box(x-2,y,5,blink?1:6,ink);if(!blink)box(x-1,y,2,2,white)};
   const stars=(x,y,c)=>{box(x-4,y,9,1,c);box(x,y-4,1,9,c)};
   switch(id){
    case 'moon':case 'earth':case 'sun':case 'coin':case 'planet':{
      const sun=id==='sun',coin=id==='coin',earth=id==='earth',moon=id==='moon';
      if(sun)for(let i=0;i<16;i++){
        const a=i*.3927+t*.3,r=34+Math.sin(i*3+t*5)*3;
        line(0,0,r*Math.cos(a),r*Math.sin(a),gold,4);
      }
      const c=moon?'#aea7d9':earth?'#2579ef':sun?'#ff9124':coin?'#df7620':violet;
      ball(0,0,25,c);disk(-3,-3,21,moon?'#ebe5ff':earth?'#4ddcff':sun||coin?'#ffda44':'#f197ec');
      if(moon){
        for(const [x,y,r] of [[-13,-12,5],[13,7,4],[-13,8,3],[9,-15,2]])disk(x,y,r,'#aca5cc');
        if(number<81||number>=95&&number<=116){
          const crack=[[0,-25],[-6,-13],[3,-4],[-2,3],[5,12],[0,25]];
          for(let j=1;j<crack.length&&j<=1+u*7;j++)line(...crack[j-1],...crack[j],ink,2+u*3);
          if(u>.4)stars(1,-4,mint);
        }else box(8,-2,5,6,gold);
      }else if(earth){
        for(let j=0;j<15;j++){
          const y=(j%5-2)*7,x=Math.round(Math.sin(t*.6+j*9)*Math.sqrt(380-y*y));
          box(x-4,y-3,8,6,j%2?'#57e678':'#38bf75');
        }
        box(-11,-21,21,3,white);box(-9,19,18,3,white);
      }else if(coin){disk(0,0,17,'#ff9e25');word('$',10,27,white);stars(15,-15+swing,white)}
      else if(sun){
        ball(0,0,13,white);disk(swing,0,8,ink);disk(swing+3,-3,2,mint);
        if(blink)box(-15,-14,30,28,gold);
      }else{
        for(let j=-16;j<20;j+=8)box(-15,j,31,3,'#c457b4');
        g.rotate(-.31);g.beginPath();g.ellipse(0,0,40,8,0,0,2*Math.PI);g.strokeStyle=gold;g.lineWidth=4;g.stroke();
      }
      break;
    }
    case 'vega':case 'lux':{
      const queen=id==='vega',hair=queen?'#ff227c':'#31deff',shade=queen?'#911257':'#3934cb';
      const skin=queen?'#8df890':'#acb5ff',sway=Math.round(4*Math.sin(t*4));
      // Stage, chrome pole and platform boots
      label(-31,33,62,4,shade);
      box(19,-37,5,70,gold);box(20,-37,2,70,white);
      g.translate(sway,0);
      for(const d of [-1,1]){
        const foot=d*10-sway;
        line(d*5,9,foot,26,ink,9);line(d*5,9,foot,26,skin,5);
        label(foot-4,21,8,10,shade);box(foot-6,29,12,4,hair);
      }
      ball(0,-12,18,shade);ball(-11,-6,11,shade);
      // One hand slides on the pole, the other waves.
      for(const [x,y,d] of [[21-sway,-9+swing,1],[-25,-10-swing*3,-1]]){
        line(d*7,-3,x,y,ink,8);line(d*7,-3,x,y,skin,5);ball(x,y,3,skin);
      }
      label(-9,-6,18,9,hair);label(-7,3,14,9,shade);
      box(-8,6,17,3,gold);stars(swing,0,white);
      g.translate(0,swing*.5);
      for(let d of [-1,1]){
        line(6*d,-24,d*12,-34+swing,skin,2);ball(d*12,-34+swing,3,gold);
        box(d*14-2,-18,5,6,skin);disk(d*15,-11,2,gold);
      }
      ball(0,-17,13,skin);disk(-5,-26,9,hair);disk(6,-27,8,hair);
      box(-12,-26,20,5,hair);box(-12,-23,5,4,hair);
      for(const d of [-1,1]){
        ball(d*6,-16,4,ink);disk(d*6,-16,blink?0:2,queen?gold:mint);
        box(d*7-3,-21,7,2,ink);
      }
      box(-5,-10,10,3,'#97254d');box(-3,-10,2,2,white);box(2,-10,2,2,white);
      line(9,-12,13,-9,ink,1);box(10,-12,1,4,ink);
      if(queen){box(-6,-34,13,4,gold);for(let x=-6;x<=6;x+=6)box(x,-37,2,5,gold)}
      stars(-19,-24+swing,white);stars(28,14-swing,gold);break;
    }
    case 'dj':
      g.translate(0,swing);ball(0,-4,23,ink);ball(0,-2,20,white);
      label(-12,10,24,12,white);
      for(let x=-8;x<=8;x+=5)box(x,15,2,7,ink);
      for(const d of [-1,1]){
        ball(d*9,-3,7,ink);disk(d*9,-3,3,red);
        label(d*22-4,-10,9,17,violet);box(d*22,-8,3,12,mint);
      }
      box(-2,5,5,4,ink);label(-29,24,58,7,violet);
      for(let x=-24;x<26;x+=5)box(x,28,3,-4-3*Math.sin(t*8+x),mint);break;
    case 'disc':
      ball(0,0,28,ink);g.rotate(t*3);
      for(let r=12;r<28;r+=4){
        g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.strokeStyle='#494681';g.lineWidth=1;g.stroke();
        for(let d of [-1,1])box(d*r-1,0,2,5,mint);
      }
      ball(0,0,10,red);disk(0,0,3,white);break;
    case 'pole':
      label(-3,-31,6,62,gold);box(-2,-30,2,61,white);
      for(let d of [-1,1])ball(0,30*d,6,gold);
      for(let i=0;i<42;i++){
        const a=i*.3+t*4;if(Math.cos(a)>0)box(21*Math.sin(a),i-21,4,3,'#ff47aa');
      }
      stars(0,swing*7,white);break;
    case 'ufo':
      g.rotate(.16*Math.sin(t*3));
      ball(0,-4,21,violet);disk(0,-4,17,ink);
      label(-9,-17,18,26,'#8e1661');box(-2,-14,4,17,gold);box(-6,-9,12,4,gold);
      label(-28,4,56,16,'#53268b');label(-35,7,70,8,'#f52987');
      for(let i=-3;i<=3;i++)disk(i*9,11,3,Math.sin(i+t*6)>0?white:mint);
      for(let i=-2;i<=2;i++)box(i*8,21,3,7+4*Math.sin(i+t*9),mint);break;
    case 'jar':
      label(-21,-22,42,49,'#53d4ea');box(-18,-19,36,43,'#214c87');
      for(let i=0;i<12;i++)ball(i%4*8-12,19-Math.floor(i/4)*6,4,gold);
      label(-22,-28,44,7,violet);word('TIPS',1,13,white);ball(swing,-19+swing,4,gold);break;
    case 'radio':case 'bank':case 'clock':case 'sign':{
      if(id==='sign'){label(-34,-15,68,30,red);box(-32,-13,64,26,ink);word(number===120?'CLOSED':'OPEN',6,15,swing>1?white:mint);break}
      const radio=id==='radio';
      if(radio)line(13,-10,26,-30,white);
      if(id!=='clock'){label(-28,-20,56,42,radio?red:'#6577b4');box(-24,-16,48,34,ink)}
      if(radio){
        ball(-11,0,11,blue);disk(-11,0,6+swing,ink);
        for(let j=0;j<5;j++)box(j*4+4,13,3,-12-9*Math.sin(t*8+j),gold);
      }else{
        const r=id==='clock'?24:14;ball(0,0,r,id==='clock'?white:blue);
        for(let i=0;i<12;i++)disk(Math.round((r-3)*Math.sin(i*.524)),Math.round((r-3)*Math.cos(i*.524)),1,ink);
        line(0,0,Math.cos(t)*r*.52,Math.sin(t)*r*.52,ink,3);
        line(0,0,Math.cos(t*6)*r*.8,Math.sin(t*6)*r*.8,red);
      }break;
    }
    case 'ticket':
      g.rotate(.18);label(-19,-26,38,52,white);
      for(let y=-11;y<19;y+=5)box(-14,y,19+(y+11)%10,2,'#4b4683');
      box(-14,-21,27,5,red);ball(10,13,8,red);box(9,8,2,6,white);box(9,16,2,2,white);break;
    case 'ship': g.rotate(1.3);drawShip(g,0,0,55,state.hull,t);break;
    case 'key': g.rotate(-.42);ball(-13,0,12,gold);disk(-13,0,6,ink);box(-2,-3,31,7,gold);box(23,2,6,9,gold);box(14,2,5,7,gold);stars(0,-4,white);break;
    case 'hat':label(-18,-22,36,38,'#4d3983');box(-18,6,36,9,red);label(-28,15,56,7,'#8066ed');stars(6,-25+swing,gold);break;
    case 'note':
      for(let d of [-1,1]){let x=13*d,y=d*swing*2;ball(x,y+9,9,d===1?mint:red);box(x+4,y-20,5,30,white);box(x+7,y-20,9,5,white)}break;
    case 'ring':
      for(let i=0;i<64;i++){const a=i*.098+t;disk(Math.round(Math.cos(a)*27),Math.round(Math.sin(a)*21),3,i%4?gold:white)}
      ball(0,0,9,blue);disk(3,-3,4,mint);break;
    case 'hook':case 'fork':
      g.rotate(.16*Math.sin(t*3));label(-3,-33,6,41,'#93c5ff');
      if(id==='hook'){ball(0,3,9,gold);box(-2,10,5,13,white);box(-19,20,22,5,white);box(-20,10,5,12,white)}
      else{box(-15,6,30,7,white);for(let i=-15;i<16;i+=9)box(i,10,4,21,white)}
   }
 }
 function draw(u){
   const t=reduceMotion?1.3:u*3.8,accent=colors[(number?chapter:shot)%colors.length];
   const bg=g.createLinearGradient(0,0,0,144);
   bg.addColorStop(0,'#070720');bg.addColorStop(.8,accent);bg.addColorStop(1,'#090822');
   g.fillStyle=bg;g.fillRect(0,0,240,144);
   for(let i=0;i<112;i++){
     const depth=1+i%3;
     const x=(hash(i,number)*240+240-t*depth*3)%240,y=hash(i,chapter+72)*140;
     box(x,y,depth===3?2:1,1,i%3?'#a0c5ff':'#fffdeb');
     if(i%17===0){box(x-2,y,5,1,white);box(x,y-2,1,5,white)}
   }
   const side=shot%2?1:-1;
   const ax=number?120+side*36:120;
   halo(g,ax,61,74,accent+'ed');
   const c=shot%2?'#ffac62':'#68f9fc';
   for(let x=0;x<240;x+=2){
     const y=Math.round(119+((x-95)/35)**2+Math.sin(t*.4)*2);
     box(x,y-3,2,7,c+'77');box(x,y,2,1,c);box(x,y+1,2,24,'#111338');
     box(x,138+Math.round(Math.sin(x*.06+t)*3+Math.sin(x*.2+t)*2),2,13,'#08081e');
   }
   const enter=reduceMotion?1:Math.min(1,u*3.6);
   const ease=1-(1-enter)**3;
   if(!number&&shot===2){
     // Let the two hemispheres drift away from the pole.
     const split=reduceMotion?1:clamp((u-.25)*2,0,1);
     for(const d of [-1,1]){
       g.save();g.translate(120+d*split*48,62+split*9);
       g.rotate(d*split*.55);g.scale(1.7,1.7);
       g.beginPath();g.rect(0,-40,45*d,80);g.clip();actor('planet',t,u);g.restore();
     }
     for(let i=0;i<19;i++)box(120+split*(hash(i,2)-.5)*150,60+split*(hash(i,3)-.5)*120,3,3,i%2?gold:mint);
   }
   if(!number&&shot===11){
     for(let i=0;i<4;i++)for(let j=0;j<8;j++){
       if(i<2&&t>1+i*.65&&(j===3||j===4))continue;
       g.drawImage(tiles[2+i],173+i*17,j*18,17,17);
     }
     if(t%.65<.22)box(130,60,50+17*Math.min(2,Math.floor(t)),3,mint);
   }
   g.save();g.translate(ax+side*87*(1-ease),60+4*Math.sin(t*1.9+number));
   const zoom=1.23+.1*Math.sin(t*.85);
   g.scale(zoom,zoom);actor(story[shot].actor,t,reduceMotion ? .9 : u);g.restore();
   if(!number){
     if(shot===1||shot===5)for(const d of [-1,1]){
       g.save();g.translate(120+d*(65+t*3),85-t*9);g.scale(.62,.62);actor(shot===1?(d===1?'lux':'dj'):'ufo',t,u);g.restore();
     }
     if(shot===9||shot===10)for(let i=0;i<24;i++){
       const h=3+Math.abs(Math.sin(t*5+i*.5))*13;
       box(i*10+2,140-h,6,h,i%2?mint:violet);
     }
   }else{
     g.save();g.translate(120-side*(94-ease*37),83+Math.sin(t*2)*6);
     g.rotate(side*1.19);drawShip(g,0,0,34,state.hull,t,!reduceMotion);g.restore();
   }
   if(!reduceMotion&&u<.09)box(0,0,240*(1-u/.09),144,'#080720');
 }
 const intro=[
   ['planet','Eight hundred years ago, Planet Velvet sold out its last show.'],
   ['vega','Vega Mortis and the Dead Hots took the stage.'],
   ['pole','On the first spin, their dance pole cracked the planet in half.'],
   ['disc','Everyone died. The record kept spinning.'],
   ['lux','By the second chorus, the alien strippers were dancing again.'],
   ['ufo','Eight centuries later, the zombies need a new home.'],
   ['earth','Vega picked Earth. “Great night life. Very sturdy core.”'],
   ['jar','Her plan? Steal every coin on Earth. Count each tip as a vote.'],
   ['vega','“By sunrise, I’ll be queen. And the whole planet will spin for me.”'],
   ['radio','Mission Control calls the only pilot still awake. You.'],
   ['note','Your mining ship can turn their music into ammunition.'],
   ['ship','Drill through the blockade. Beat the bosses. Save Earth before sunrise.']
 ].map(([actor,caption])=>({actor,caption,duration:Math.max(3200,caption.length*75)}));
 function opening(){
   playing=true;
   $('filmNav').hidden=true;
   $('fastForward').hidden=false;
   text('leaveFilm','Skip intro');
   text('filmTitle','Dead Air');
   screen.showModal();seek(0);
 }
 $('fastForward').onclick=()=>{
   elapsedMs=story.slice(0,shot+1).reduce((sum,s)=>sum+s.duration,0);
   lastTime=performance.now();
 };
 function advance(now){
   if(!screen.open)return;
   if(!document.hidden)elapsedMs+=Math.min(80,now-lastTime);
   lastTime=now;
   let index=0,local=elapsedMs;
   while(index<story.length-1&&local>=story[index].duration)local-=story[index++].duration;
   const u=local/story[index].duration;
   if(index!==shot){
     shot=index;text('subtitle',story[shot].caption);
     if(!number){
       text('filmNo','Prologue  /  '+(shot+1)+' of '+story.length);
       text('fastForward',shot===story.length-1?'Continue ›':'Next ›');
     }
     const f=[330,392,440,494,523][(number||shot)%5];
     tone(f*(shot?1.5:1),f*2,.22,.055,'triangle');
   }
   draw(Math.min(1,u));
   $('reel').style.transform='scaleX('+Math.min(1,(shot+u)/story.length)+')';
   if(u>=1){
     if(playing)screen.close();
     else text('rewind','↻ Replay');
     return;
   }
   frame=requestAnimationFrame(advance);
 }
 function seek(n){
   cancelAnimationFrame(frame);
   number=n;chapter=Math.floor((n-1)/10);
   const post=['vega','lux','dj','disc','pole','ufo'];
   const next=post[(n-1-episodes.length)%post.length];
   story=n===0?intro:episodes[n-1]||[
    {actor:next,caption:'Tour stop '+(n-episodes.length)+'. The Dead Hots sell out again.'},
    {actor:'ship',caption:'Next gig in Sector '+(n+1)+'. Bring your own gravity.'}
   ];
   if(n){
   story.forEach(s=>s.duration=Math.max(3200,s.caption.length*76));
   text('filmTitle',chapters[chapter]||'Back on tour');
   text('filmNo','Flight log  /  '+String(n).padStart(3,'0'));
   }
   text('rewind','↻ Restart');
   $('prevFilm').disabled=n<=1;
   $('nextFilm').disabled=n>=state.sector-1;
   shot=-1;elapsedMs=0;lastTime=performance.now();
   advance(lastTime);
 }
 function open(auto=false){
   if(screen.open||state.sector<2)return;
   playing=auto;
   $('filmNav').hidden=auto;
   text('leaveFilm',auto?'Skip ›':'Close');
   screen.showModal();seek(state.sector-1);
 }
 $('leaveFilm').onclick=()=>screen.close();
 $('prevFilm').onclick=()=>seek(number-1);
 $('nextFilm').onclick=()=>seek(number+1);
 $('rewind').onclick=()=>seek(number);
 $('archive').onclick=$('replayFilm').onclick=()=>open();
 screen.onclose=()=>{cancelAnimationFrame(frame);$('fastForward').hidden=true;
   if(!number)training.afterIntro();
   else if(playing&&run.phase==='win'&&!practice)dock.open()};
 return {open,opening};
})();
