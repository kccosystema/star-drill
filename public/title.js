'use strict';
// The attract screen uses the flight sprites but never advances the campaign.
const titleMenu=(()=>{
  const screen=$('titleScreen');
  document.body.classList.remove('booting');
  if(practice)return {show:()=>location.replace(location.pathname)};
  const canvas=$('attract'),g=canvas.getContext('2d'),main=document.querySelector('main');
  let w,h,frame,lastDraw=-100;

  function resizeTitle(){
    w=screen.clientWidth;h=screen.clientHeight;
    const d=Math.min(devicePixelRatio||1,2,2000/Math.max(w,h));
    canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
    g.setTransform(d,0,0,d,0,0);g.imageSmoothingEnabled=false;
    paint(0);
  }
  function paint(t){
    const unit=Math.min(w/390,h/780),cx=w/2;
    const shipX=cx+Math.sin(t*.82)*unit*42,shipY=h*.818;
    g.fillStyle='#080920';g.fillRect(0,0,w,h);
    halo(g,cx,h*.25,Math.max(430*unit,h*.72),'#592fa69e');
    halo(g,cx,h*.86,h*.48,'#163fa57d');
    for(let i=0;i<Math.min(640,180*w/h+130);i++){
      const s=1+hash(i,4)**4*3*unit,x=hash(i,16)*w,y=(hash(i,6)*h+t*(s+2)*6)%h;
      g.globalAlpha=.52+.33*Math.sin(t*2+i);
      g.fillStyle=i%2?'#9cbcff':'#ffffff';g.fillRect(x,y,s,s);
      if(i%13===0){g.fillRect(x+s*.25,y-s,s*.5,s*3);g.fillRect(x-s,y+s*.25,s*3,s*.5)}
    }
    g.globalAlpha=1;
    const side=Math.min(w*.445,h*.48),size=Math.max(12,22*unit);
    const target=[];
    // Split fire digs a V into the descending wall.
    const span=Math.ceil(cx/size),scroll=t*.78;
    for(let i=-span;i<=span;i++){
      const x=cx+i*size,dist=Math.abs(x-cx)/side;
      const depth=.086+.32*Math.min(1,dist**2)+.058*Math.sin(i*1.32+t*.57)+hash(i,8)*.05;
      const front=Math.floor(depth*h/size-scroll);
      const bottom=(front+scroll)*size;
      if(Math.abs(i)===Math.max(1,Math.round(side/size)))target.push([x,bottom]);
      for(let j=0,y=bottom;y>0;j++,y-=size){
        const row=front-j;
        const id=[5,4,3,2,4,3][(Math.floor((row+Math.sin(i*.5)*1.5)/4)+60000)%6];
        g.globalAlpha=.36+.11*Math.sin(i*.46);
        g.drawImage(tiles[id],x-size*.5,y-size,size,size);
        if(hash(i,row)<.055)g.drawImage(jewel,x-size*.5,y-size,size,size);
      }
    }
    g.globalAlpha=1;
    for(const [tx,ty] of target){
      const sideSign=Math.sign(tx-cx),x=shipX+sideSign*unit*21;
      g.save();g.globalCompositeOperation='lighter';
      const power=.55+.26*Math.cos(t*9);
      g.globalAlpha=power;
      g.beginPath();g.moveTo(x,shipY);g.lineTo(tx,ty);
      for(const [width,color] of [[16,'#0641ad55'],[6,'#1386ff'],[2,'#8ffaff']]){
        g.lineWidth=width*unit;g.strokeStyle=color;g.stroke();
      }
      halo(g,tx,ty,58*unit,'#63faffda');
      for(let j=0;j<26;j++){
        const age=(t*1.35+hash(j,5))%1;
        g.fillStyle=j%2?'#70ffff':'#ffc441';g.globalAlpha=1-age;
        g.fillRect(tx+Math.sin(j*4)*age*76*unit,ty+(age*age*84+age*29*Math.cos(j))*unit,4*unit,4*unit);
      }
      g.restore();
    }
    for(const d of [-1,1]){
      const x=cx+d*Math.min(w*.386,h*.46)+Math.cos(t*1.3+d)*11*unit;
      const y=h*(.66+.042*Math.sin(t*1.8+d*4));
      g.globalAlpha=.65;drawDrone(g,x,y,54*unit,d===1?1:0,t,0);
      for(let j=0;j<3;j++){
        const a=(t*.48+j/3)%1;
        halo(g,x-d*a*55*unit,y+unit*(25+a*264),14*unit,'#ff315fec');
        g.fillStyle='#ff8950';g.fillRect(x-d*a*55*unit-2,y+unit*(23+a*264),4,8);
      }
    }
    g.globalAlpha=1;
    halo(g,cx,h*.41,Math.min(w*.59,h*.48),'#0a0827ec');
    halo(g,shipX,shipY,122*unit,'#176af4bd');
    drawShip(g,shipX,shipY,100*unit,state.hull,t,true,state.mods[0]);
    const fade=g.createLinearGradient(0,0,0,h);
    fade.addColorStop(0,'#07082659');fade.addColorStop(.43,'#08042444');
    fade.addColorStop(.81,'#0606200a');fade.addColorStop(1,'#040317aa');
    g.fillStyle=fade;g.fillRect(0,0,w,h);
  }
  function loop(ms){
    if(!document.hidden&&!$('arsenal').open&&ms-lastDraw>=32){
      lastDraw=ms;paint(ms*.001);
    }
    frame=requestAnimationFrame(loop);
  }
  if(testSector){
    text('startGame',testBoss?'FIGHT BOSS':campaign.moon(testSector)?'DEFEND BASE':'PLAY SECTOR');
    text('titleMusic','‹ Sector guide');
  }
  function select(){
    if(testSector){
      text('launchSector','TEST '+testSector+' · NO SAVE');
      text('launchTrack','♫  '+(testBoss?soundtrack.bossSong():soundtrack.normal()).name);
      if(reduceMotion)paint(0);
      return;
    }
    text('launchSector','SECTOR '+String(state.sector).padStart(2,'0')+'  /  '+tiers[state.hull].toUpperCase());
    text('launchTrack','♫  '+soundtrack.normal().name);
    if(reduceMotion)paint(0);
  }
  function begin(){
    if(screen.hidden||$('dock').open||$('arsenal').open)return;
    enableSound(true);
    cancelAnimationFrame(frame);window.removeEventListener('resize',resizeTitle);
    screen.hidden=true;main.inert=false;pause=false;
    canvas.width=canvas.height=1;
    if(testSector)launch();else starMap.open();
  }
  $('startGame').onclick=begin;
  $('titleDock').onclick=()=>dock.open();
  $('dock').addEventListener('close',()=>{if(!screen.hidden)select()});
  shipyard.art.addEventListener('load',()=>{if(!screen.hidden)paint(0)});
  $('titleMusic').onclick=()=>testSector?returnToGuide():armory.open();
  $('arsenal').addEventListener('close',()=>{if(!screen.hidden)select()});
  document.addEventListener('keydown',e=>{
    if(screen.hidden||$('dock').open||$('arsenal').open||e.target.closest('button'))return;
    if(e.code==='Enter'||e.code==='Space'){e.preventDefault();begin()}
  });
  function show(){
    if(!screen.hidden)return;
    pause=true;main.inert=true;screen.hidden=false;
    resizeTitle();select();
    window.addEventListener('resize',resizeTitle);
    if(!reduceMotion)frame=requestAnimationFrame(loop);
  }
  show();
  return {show};
})();
