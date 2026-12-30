'use strict';
// Append new hulls only. Campaign saves use these indices, including the three originals.
const shipyard=(()=>{
  const paints=['Orange','Blue','Green','Purple','Red'];
  const colors=['#ffab48','#56baff','#57ef93','#c88aff','#ff5873'];
  const roster=[
    ...['Scout','Classic','Elite'].map(name=>[name,'Original',0,4,100,100,'Standard drive','Flies with your shared Hangar upgrades.']),
    ['Bob','Scout',12000,4,132,96,'Afterburner','Every 4 beats, accelerate for 1 second.'],
    ['Challenger','Heavy assault',25000,6,83,104,'Siege rockets','Homing rockets deal 50% more damage.'],
    ['Dispatcher','Interceptor',36000,4,120,98,'Rapid burst','Every 3 beats, fire an extra weapon volley.'],
    ['Executioner','Gunner',55000,5,95,105,'Twin cannons','Kicks fire the left gun. Snares fire the right.'],
    ['Imperial','Bulwark',80000,6,78,95,'Regeneration','Recover a shield every 20 beats, up to two.'],
    ['Insurgent','Demolitions',105000,5,88,112,'Blast rounds','Every 5 beats, detonate a wide shot on impact.'],
    ['Omen','Railgun',135000,4,110,108,'Piercing rail','Every 4 beats, pierce enemies and drill two blocks deep.'],
    ['Pancake','Shield cruiser',165000,5,94,100,'Shockwave','Every 8 beats, clear nearby projectiles and hit nearby drones.'],
    ['Spitfire','Gunship',195000,4,108,105,'Twin rotary guns','Both wing guns fire together every 2 beats.'],
    ['Striker','Interceptor',230000,4,125,108,'Split lance','Every 3 beats, fire two piercing lasers.'],
    ['Zenith','Heavy sniper',300000,5,86,118,'Star breaker','Charge for 8 beats, then fire a heavy piercing beam.']
  ].map(([name,role,price,hp,speed,power,skill,description])=>({name,role,price,hp,speed,power,skill,description}));
  const current=()=>roster[state.hull];
  const owned=i=>i<3||state.ownedShips.includes(i);
  const art=new Image();
  art.src='hulls.webp';
  function draw(g,x,y,w,i,time,thrust,paint=state.paint[i]||0){
    if(!art.naturalWidth)return false;
    const color=colors[paint];
    g.save();g.translate(x,y);
    if(thrust){
      const h=i===3 ? .24:.41;
      const length=w*(.35+(reduceMotion?0:.05*Math.sin(time*29)+soundtrack.pulse*.12));
      halo(g,0,w*h,w*.42,color+'ac');
      for(const [scale,fill] of [[1,color],[.63,'#fffbe7']]){
        g.fillStyle=fill;g.beginPath();g.moveTo(-w*.09*scale,w*h);
        g.lineTo(0,w*h+length*scale);g.lineTo(w*.09*scale,w*h);g.fill();
      }
    }
    g.imageSmoothingEnabled=true;
    g.drawImage(art,paint*192,(i-3)*192,192,192,-w/2,-w/2,w,w);
    g.restore();return true;
  }
  function combatStep(dt,grid){
    if(state.hull<3)return;
    const b=run.boss,id=current().name;
    const s=run.signature??={beats:0,fx:[],boost:0,gun:0};
    s.boost=Math.max(0,s.boost-dt);s.gun=Math.max(0,s.gun-dt);
    s.fx=s.fx.filter(f=>(f.life-=dt)>0);
    if(b&&run.time<.9)return;
    const down=grid?grid.down:Math.floor(run.time*2)>Math.floor((run.time-dt)*2);
    if(down)s.beats++;
    const color=colors[state.paint[state.hull]||0],x=clamp(state.x,40,W-40);
    function shoot(offset,power,depth=1,wide=false){
      if(!active()||b?.scene)return;
      const tx=clamp(x+offset,12,W-12),col=Math.floor(tx/cell);
      const y=b?b.y*H:edge(col),range=wide?112:43;
      const damage=power*weaponBonus(0);
      s.fx.push({x:tx,y:depth>1?0:y,life:.18,width:depth>1?10:4,color});
      tone(depth>1?270:740,120,.09,.018);
      if(wide){
        s.fx.push({x:tx,y,life:.45,pulse:true,blast:true,color});
        particles(tx,y,color,35);rings.push({x:tx,y,life:.24});
      }
      if(b){
        if(Math.abs(tx-b.x)<b.width*.45+(wide?80:0))hurtBoss(damage,tx,depth>1,0);
      }else{
        for(const d of run.drones){
          if(Math.abs(tx-d.x)<range)hitDrone(d,damage,color);
        }
        const cols=wide?[col-2,col-1,col,col+1,col+2].filter(i=>i>=0&&i<N):[col];
        for(let j=0;j<depth;j++){
          mine(cols,true);
          if(formations.moving)formations.update(0);
        }
      }
    }
    if(id==='Executioner'&&!s.gun){
      const kick=grid?.kick,snare=grid?.snare;
      if(kick||snare){
        if(kick)shoot(-30,10);
        if(snare)shoot(30,10);
        s.gun=.10;s.lastHit=run.time;
      }else if(down&&run.time-(s.lastHit??-2)>1.1)shoot(s.beats%2?-30:30,10);
    }
    if(!down||!active()||b?.scene)return;
    switch(id){
      case 'Bob': if(s.beats%4===0)s.boost=1; break;
      case 'Dispatcher':
        if(s.beats%3===0){rhythm.volley(true);fireWeapon()}
        break;
      case 'Imperial':
        if(s.beats%20===0&&run.shield<2){run.shield++;run.guardFlash=.32;announce('+1 shield',650)}
        break;
      case 'Insurgent': if(s.beats%5===0)shoot(0,52,1,true); break;
      case 'Omen': if(s.beats%4===0)shoot(0,54,2); break;
      case 'Pancake':
        if(s.beats%8===0){
          const near=p=>Math.hypot(x-p.x,(shipY-p.y*H)*.55)<315;
          run.projectiles=run.projectiles.filter(p=>!near(p));
          for(const d of run.drones)if(near(d))hitDrone(d,35,color);
          s.fx.push({x,y:shipY,life:.45,pulse:true,color});
          tone(380,70,.3,.06);
        }
        break;
      case 'Spitfire': if(s.beats%2===0){shoot(-34,14);shoot(34,14)}break;
      case 'Striker': if(s.beats%3===0){shoot(-24,21,2);shoot(24,21,2)}break;
      case 'Zenith': if(s.beats%8===0)shoot(0,180,4);break;
    }
  }
  function effects(x,y){
    const s=run.signature;
    if(!s||!active()||run.threat)return;
    ctx.save();
    if(s.boost)halo(ctx,x,y+36,76,'#65efffc9');
    if(current().name==='Zenith'&&s.beats%8)halo(ctx,x,y-35,7+5*(s.beats%8),'#abfbffed');
    for(const f of s.fx){
      ctx.globalAlpha=Math.min(1,f.life*7);
      ctx.beginPath();
      if(f.pulse){
        const expansion=reduceMotion?1:1-f.life/.45;
        ctx.ellipse(f.x,f.y,(f.blast?112:315)*expansion,(f.blast?112:572)*expansion,0,0,Math.PI*2);
      }
      else{ctx.moveTo(f.x,y-12);ctx.lineTo(f.x,f.y)}
      ctx.lineWidth=f.width||6;ctx.strokeStyle=f.color;ctx.stroke();
      ctx.lineWidth=2;ctx.strokeStyle='#fff';ctx.stroke();
    }
    ctx.restore();
  }
  return {roster,paints,colors,current,owned,art,draw,combatStep,effects};
})();
