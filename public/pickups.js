'use strict';
// A pickup's lifetime belongs to the flight. Pausing stops its fall and
// countdown. The regular laser is always available when the charge ends.
const pickups=(()=>{
  const duration=11;
  let drop=null,delay=0,index=0,remaining=0,visible=-1;
  const gauge=$('weaponGauge');
  function reset(){
    drop=null;remaining=0;delay=1.82;
    index=(state.sector-1)%3;
    state.weapon=0;
    display();
  }
  function display(){
    const i=state.weapon,w=weapons[i];
    if(visible!==i){
      visible=i;
      $('weaponIcon').innerHTML=arsenalArt[w.type];
      $('equipment').style.setProperty('--ink',w.color);
      $('equipment').classList.toggle('charged',i!==0);
      text('weaponName',w.name);
      text('weaponEffect',['Continuous beam','Homing missiles','Explosive rounds','Chain lightning'][i]);
    }
    text('weaponTime',i?Math.ceil(remaining)+'s':'');
    gauge.style.transform='scaleX('+(i?remaining/duration:1)+')';
  }
  function boss(){
    delay=Math.min(1.85,delay);
  }
  function spawn(x,y){
    if(!active()||drop||delay>0)return;
    const type=index%3+1;
    index++;
    const start=clamp(y/H,.19,shipY/H-.15);
    drop={x:clamp(x,51,W-51),start,progress:0,type};
    delay=6.55;
    if(run.time<4&&!run.boss)announce('Catch the falling weapon',1350);
  }
  function equip(){
    state.weapon=drop.type;
    remaining=duration;
    hits=1;run.arc=0;
    rhythm.stats.pickups++;
    const w=weapons[state.weapon];
    particles(state.x,shipY,w.color,28);
    rings.push({x:state.x,y:shipY,life:.24});
    tone(440,880,.14,.09,'triangle');tone(880,1320,.2,.08,'sine',.075);
    announce(w.name+' equipped',950);
    drop=null;
    display();
  }
  function yOf(d){
    return d.start*H+(shipY-d.start*H)*d.progress;
  }
  function step(dt,grid){
    if(remaining>0){
      remaining=Math.max(0,remaining-dt);
      if(!remaining)state.weapon=0;
      display();
    }
    delay-=dt;
    // A mining hit or destroyed fighter usually releases the next capsule.
    // Bosses and pilots between shots also get a drop on a nearby downbeat.
    if(!drop&&delay<=(run.boss?0:-.38)&&(!grid||grid.down||delay<-.87)){
      const x=run.boss?clamp(run.boss.x,state.x-125,state.x+125):state.x;
      spawn(x,run.boss?(run.boss.y+.07)*H:edge(Math.floor(state.x/cell)));
    }
    if(!drop)return;
    drop.progress+=dt/1.55;
    const dx=state.x-drop.x,dy=shipY-yOf(drop);
    // Following a nearby musical block draws loot along with the pilot.
    // A pilot who stays put can still collect the drop where it started.
    if(drop.progress>.15&&drop.progress<1&&rhythm.block&&
       Math.abs(state.x-rhythm.block.x)<60&&Math.abs(dx)<214){
      drop.x+=clamp(dx,-dt*200,dt*200);
    }
    if(drop.progress>.65&&Math.abs(dx)<90)drop.x+=dx*Math.min(1,dt*9);
    if(drop.progress>.58&&Math.abs(dx)<71&&Math.abs(dy)<Math.max(42,H*.069))equip();
    else if(yOf(drop)>H+65)drop=null;
  }
  function draw(t){
    if(!active()||!drop)return;
    drawPickup(ctx,drop.x,yOf(drop),Math.min(68,H*.137),drop.type,t);
  }
  return {reset,spawn,step,draw,boss,get drop(){return drop},get remaining(){return remaining}};
})();
