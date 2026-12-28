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
      }else if(coin){disk(0,0,17,'#ff9e25');word('G',10,27,white);stars(15,-15+swing,white)}
      else if(sun){
        ball(0,0,13,white);disk(swing,0,8,ink);disk(swing+3,-3,2,mint);
        if(blink)box(-15,-14,30,28,gold);
      }else{
        for(let j=-16;j<20;j+=8)box(-15,j,31,3,'#c457b4');
        g.rotate(-.31);g.beginPath();g.ellipse(0,0,40,8,0,0,2*Math.PI);g.strokeStyle=gold;g.lineWidth=4;g.stroke();
      }
      break;
    }
    case 'goose':case 'duck':{
      const c=id==='duck'?gold:white;
      box(-12,19,5,11,'#ff8533');box(-18,27,10,4,gold);
      ball(5,9,18,c);box(16,4,16,6,c);box(21,0,7,5,c);
      box(-15,-15,12,26,c);ball(-10,-15,13,c);
      box(-31,-14,15,6,'#ff9435');box(-29,-8+Math.max(0,swing),11,3,gold);
      eye(-14,-19);box(-19,-24,10,2,ink);
      g.save();g.translate(5,8);g.rotate(swing*.12);box(0,-6,20,10,'#abbde5');box(0,-8,16,9,c);g.restore();
      label(-18,-32,18,6,blue);box(-23,-28,15,4,ink);box(-12,-32,4,5,gold);
      label(-12,5,9,10,'#2755c4');stars(-8,9,gold);break;
    }
    case 'egg':case 'glass':case 'jar':{
      if(id==='egg'){
        g.rotate(Math.sin(t*14)*.12);ball(0,3,21,white);disk(0,-9,17,white);disk(0,-18,10,white);
        disk(-9,-10,4,violet);disk(7,8,5,blue);disk(9,-13,3,mint);
        line(-19,0,-4,4,ink);line(-4,4,3,-3,ink);line(3,-3,19,0,ink);
        stars(0,0,swing>0?mint:gold);
      }else{
        label(-21,-22,42,49,'#53d4ea');box(-18,-19,36,43,'#214c87');
        ball(swing,4,12,blue);disk(1+swing,0,6,mint);
        box(-15,-15,3,27,white);label(-22,-28,44,7,violet);
      }break;
    }
    case 'cat':case 'pilot':case 'bug':{
      const cat=id==='cat',bug=id==='bug';
      if(cat)for(let d of [-1,1])for(let j=0;j<13;j++)box(d*16-j/2,-28+j,j+1,2,gold);
      if(bug)for(let d of [-1,1]){
        line(d*9,-12,d*18,-24+swing,mint);disk(d*18,-24+swing,3,gold);
        for(let j=0;j<3;j++)line(d*8,j*8,d*29,j*9-3+swing,white);
      }
      label(-15,10,30,18,bug?'#339477':blue);label(-20,-16,40,33,cat?gold:bug?mint:white);
      if(!cat&&!bug){label(-17,-12,34,21,'#68dfee');box(-12,-10,17,3,white)}
      eye(-9,-5);eye(9,-5);box(-2,3,5,3,cat?red:ink);
      if(cat){for(let i of [-1,1])for(let j=0;j<2;j++)line(i*11,5+j*4,i*27,3+j*9,white,1);box(-3,17,6,11,red)}
      if(id==='pilot'){box(-13,7+swing/2,27,6,'#663339');box(-16,4,5,7,ink);box(12,4,5,7,ink)}
      break;
    }
    case 'fish':case 'whale':{
      const fish=id==='fish';
      for(let i=0;i<12;i++)box(17+i,-i+swing,3,i*2+2,fish?gold:blue);
      g.scale(1.25,.86);ball(-3,0,21,fish?'#ff8b39':blue);box(-18,9,31,7,white);
      eye(-13,-3);box(-2,2,11,5,fish?gold:'#304ebe');
      if(fish){for(let i=-16;i<17;i+=8)ball(i,-17,6,white)}
      else for(let i=0;i<9;i++){
        const k=(i/9+t*.98)%1;disk(3+Math.round((i%2?1:-1)*k*10),Math.round(-20-56*k*(1-k)),2,mint);
      }
      break;
    }
    case 'snail':
      label(-28,10,53,9,mint);ball(5,-3,18,'#ff7586');
      for(let i=0;i<84;i++)box(5+i*.16*Math.cos(i*.15+t),-3+i*.16*Math.sin(i*.15+t),3,3,gold);
      for(let x of [-29,-20]){box(x,-5+swing,3,18,mint);ball(x,-8+swing,5,white);eye(x,-11+swing)}
      break;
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
   const t=reduceMotion?1.3:u*3.8,accent=colors[chapter%colors.length];
   const bg=g.createLinearGradient(0,0,0,144);
   bg.addColorStop(0,'#070720');bg.addColorStop(.8,accent);bg.addColorStop(1,'#090822');
   g.fillStyle=bg;g.fillRect(0,0,240,144);
   for(let i=0;i<112;i++){
     const depth=1+i%3;
     const x=(hash(i,number)*240+240-t*depth*3)%240,y=hash(i,chapter+72)*140;
     box(x,y,depth===3?2:1,1,i%3?'#a0c5ff':'#fffdeb');
     if(i%17===0){box(x-2,y,5,1,white);box(x,y-2,1,5,white)}
   }
   const side=shot?1:-1;
   const ax=120+side*36;
   halo(g,ax,61,74,accent+'ed');
   const c=shot?'#ffac62':'#68f9fc';
   for(let x=0;x<240;x+=2){
     const y=Math.round(119+((x-95)/35)**2+Math.sin(t*.4)*2);
     box(x,y-3,2,7,c+'77');box(x,y,2,1,c);box(x,y+1,2,24,'#111338');
     box(x,138+Math.round(Math.sin(x*.06+t)*3+Math.sin(x*.2+t)*2),2,13,'#08081e');
   }
   const enter=reduceMotion?1:Math.min(1,u*3.6);
   const ease=1-(1-enter)**3;
   g.save();g.translate(ax+side*87*(1-ease),60+4*Math.sin(t*1.9+number));
   const zoom=1.23+.1*Math.sin(t*.85);
   g.scale(zoom,zoom);actor(story[shot].actor,t,reduceMotion ? .9 : u);g.restore();
   g.save();g.translate(120-side*(94-ease*37),83+Math.sin(t*2)*6);
   g.rotate(side*1.19);drawShip(g,0,0,34,state.hull,t,!reduceMotion);g.restore();
   if(!reduceMotion&&u<.09)box(0,0,240*(1-u/.09),144,'#080720');
 }
 function advance(now){
   if(!screen.open)return;
   if(!document.hidden)elapsedMs+=Math.min(80,now-lastTime);
   lastTime=now;
   const index=elapsedMs<story[0].duration?0:1;
   const u=(elapsedMs-(index?story[0].duration:0))/story[index].duration;
   if(index!==shot){
     shot=index;text('subtitle',story[shot].caption);
     const f=[330,392,440,494,523][number%5];
     tone(f*(shot?1.5:1),f*2,.22,.055,'triangle');
   }
   draw(Math.min(1,u));
   $('reel').style.transform='scaleX('+Math.min(1,(shot+u)/2)+')';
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
   const post=['moon','cat','whale','snail','fish','duck'];
   const next=post[(n-121)%post.length];
   story=episodes[n-1]||[
    {actor:next,caption:'Postcard '+(n-120)+' arrives at the lunar post office.'},
    {actor:'goose',caption:'Dot stamps it for Sector '+(n+1)+'. “Forward the entire Moon.”'}
   ];
   story.forEach(s=>s.duration=Math.max(3200,s.caption.length*76));
   text('filmTitle',chapters[chapter]||'Postcards from orbit');
   text('filmNo','Flight log  /  '+String(n).padStart(3,'0'));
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
 screen.onclose=()=>{cancelAnimationFrame(frame);if(playing)$('resume').focus()};
 return {open};
})();
