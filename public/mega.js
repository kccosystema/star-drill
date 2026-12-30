'use strict';
// One capacitor per sortie. Bank the charge across the incoming threat sequence.
const mega=(()=>{
  const meter=document.getElementById('mega');
  function available(){
    return active()&&!pause&&!run.moon&&!run.threat&&!soundtrack.waiting&&
      (!run.boss||(!run.boss.scene&&run.time>=.9));
  }
  function sync(){
    meter.hidden=!active()||!!run.moon||!!run.threat||!!run.boss?.scene||soundtrack.waiting;
    const value=Math.floor(run.charge);
    if(meter.dataset.value===String(value))return;
    meter.dataset.value=value;
    meter.classList.toggle('full',value===100);
    meter.style.setProperty('--level',value+'%');
    meter.querySelector('span').textContent=value===100?'↑ SWIPE UP':value+'%';
  }
  function step(dt,grid){
    run.wave=Math.max(0,run.wave-dt);
    run.intercept=Math.max(0,run.intercept-dt);
    if(!available())return;
    const kills=rhythm.stats.kills;
    if(run.charge<100){
      run.charge=Math.min(100,run.charge+dt*(grid?1:3)+(grid?.down?1.65:0)+Math.max(0,kills-run.lastKills)*3);
      if(run.charge===100){
        tone(520,1040,.22,.06,'sine');
        announce('Mega ready · Swipe up or press ↑',1300);
      }
    }
    run.lastKills=kills;
    const guard=shipyard.current().guard;
    if(!guard||run.intercept>0)return;
    const flak=guard==='Flak',x=clamp(state.x,40,W-40);
    const near=run.projectiles.filter(p=>p.alive&&p.delay<=0&&(!p.missile||p.hunter)&&
      p.y*H<shipY&&shipY-p.y*H<195&&Math.abs(p.x-x)<(flak?123:84))
      .sort((a,b)=>Number(!!b.hunter)-Number(!!a.hunter)||b.y-a.y);
    if(!near.length)return;
    for(const p of near.slice(0,flak?4:1)){
      p.alive=false;
      particles(p.x,p.y*H,'#69ffcb',12);
      run.fire.push({kind:3,tx:p.x,y:p.y,life:.16,span:.16,fx:true});
    }
    run.projectiles=run.projectiles.filter(p=>p.alive);
    run.intercept=flak?6:3.8;
    tone(910,240,.09,.03,'triangle');
  }
  function fire(){
    if(!available()||run.charge<100)return false;
    run.charge=0;run.wave=.72;run.origin=clamp(state.x,40,W-40);
    sync();
    tone(110,32,.62,.15,'sawtooth');tone(1240,110,.45,.06,'triangle');
    run.projectiles=[];run.lanes=[];
    run.invuln=Math.max(run.invuln,.72);
    const b=run.boss;
    if(b)hurtBoss(b.max*.16, b.x,true);
    else{
      for(const d of run.drones)hitDrone(d,d.hp,'#70faff');
      if(!run.sweep){
        const center=Math.floor(state.x/cell);
        for(let radius=5;radius>=1;radius-=2){
          const cols=Array.from({length:N},(_,i)=>i).filter(i=>Math.abs(i-center)<=radius);
          mine(cols,true);
        }
      }
      run.lastKills=rhythm.stats.kills;
    }
    return true;
  }
  function draw(sx,y){
    if(!run.wave||meter.hidden)return;
    const u=1-run.wave/.72,x=run.origin;
    ctx.save();
    ctx.globalAlpha=Math.min(1,run.wave*3)*(reduceMotion ? .45 : 1);
    ctx.translate(x,y);ctx.globalCompositeOperation='lighter';
    const width=reduceMotion?52:24+58*Math.sin(Math.PI*u);
    const light=ctx.createLinearGradient(-width*2,0,width*2,0);
    for(const [at,c] of [[0,'#802aff00'],[.25,'#835cffaa'],[.42,'#35eeff'],[.5,'#ffffff'],[.58,'#35eeff'],[.75,'#835cffaa'],[1,'#802aff00']])light.addColorStop(at,c);
    ctx.save();ctx.translate(sx-x,0);ctx.transform(1,0,(sx-x)/y,1,0,0);
    ctx.fillStyle=light;ctx.fillRect(-width*2,-y,width*4,y);ctx.restore();
    if(!reduceMotion)for(let j=0;j<3;j++){
      const r=(u-j*.09)*H*1.55;
      if(r<=0)continue;
      ctx.strokeStyle=['#afffff','#32d3ff','#995cff'][j];ctx.lineWidth=8-j*2;
      ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.stroke();
    }
    halo(ctx,sx-x,0,115,'#6efbffcc');ctx.restore();
  }
  return {step,fire,draw,sync,available};
})();
