'use strict';
// Positions use a 648-unit horizontal axis and fractional vertical coordinates.
// Attack timing and dodging distances stay consistent on tall and wide screens.
const bosses=['Specter','Titan','Reaper','Fang'];
const weapons=[
  {name:'Laser',color:'#57efff',type:'laser',rate:1,info:'Track the glowing core for high sustained damage.'},
  {name:'Rockets',color:'#ff9861',type:'rockets',rate:.78,info:'Homing missiles track the nearest fighter or boss.'},
  {name:'Plasma',color:'#ed96ff',type:'plasma',rate:.79,info:'Slow, heavy blasts. Lead the boss to land a critical hit.'},
  {name:'Arc',color:'#70ffad',type:'arc',rate:1.14,info:'Chain lightning deflects nearby orbs. Dodge beam attacks.'}
];
function sortie(){
  return {phase:'ready',charge:0,wave:0,intercept:0,lastKills:0,time:0,secs:miningSeconds,life:4,invuln:0,burn:0,attack:1.4,volley:0,arc:0,
    projectiles:[],lanes:[],fire:[],boss:null,drones:[],drop:0,blast:0,motion:0,energy:.35,danger:0};
}
let run=sortie();
function active(){return run.phase==='mine'||run.phase==='boss'}
function launch(){
  if(run.phase!=='ready'||pause)return;
  if(practice||testBoss){
    run.danger=practice?0:campaign.difficulty(state.sector);
    finishMining();return;
  }
  run.phase='mine';run.danger=practice?0:campaign.difficulty(state.sector);
  soundtrack.begin(false);
  if(campaign.moon(state.sector))moon.start();
  else if(formations.moving)announce(formations.label,1500);
  else if($('syncTrack').checked)announce(state.fireMode==='grid'?'Each beat fires your weapon':'Drum hits add extra shots',2100);
  hits=.85;
  updateUI();
}
// Freeze the rendered rock layer, including rare blocks, without awarding mining loot.
const threat=(()=>{
  function begin(){
    const image=document.createElement('canvas');
    image.width=W;image.height=Math.ceil(H);
    const layer=image.getContext('2d');
    if(formations.moving)formations.draw(elapsed,layer);
    else{wall(elapsed,layer);specials.draw(elapsed,layer)}
    run.threat={image,time:0};
    run.phase='mine';run.time=run.secs;
    run.projectiles=[];run.lanes=[];run.fire=[];run.drones=[];run.blast=0;
    run.burn=0;run.invuln=0;
    gains=[];rings=[];sparks=[];
    $('notice').style.opacity=0;
    pickups.boss();rhythm.clear();soundtrack.stop();updateUI();
    tone(135,25,.78,.22,'sawtooth');
  }
  function step(dt){
    const a=run.threat,prev=a.time;
    a.time+=dt;
    for(const at of [.15,.32,.49]){
      if(prev<at&&a.time>=at)tone(115,28,.35,.11,'triangle');
    }
    for(const at of [.8,1.35,1.9]){
      if(prev<at&&a.time>=at)tone(410,730,.36,.055,'square');
    }
    if(a.time>=2.55){run.threat=null;enterBoss()}
  }
  function shatter(image,t){
    if(reduceMotion){
      ctx.globalAlpha=Math.max(0,1-t*2);
      ctx.drawImage(image,0,0,W,H);return;
    }
    ctx.scale(1,H/image.height);
    const cy=image.height*.32;
    for(let y=0;y<image.height;y+=cell){
      for(let x=0;x<W;x+=cell){
        const dx=x+cell/2-W/2,dy=y+cell/2-cy;
        const seed=hash(x,y+1),age=t-Math.hypot(dx,dy)*.0006-seed*.085;
        if(age>=.62)continue;
        const u=Math.max(0,age/.62),size=cell*(1-u*u);
        ctx.globalAlpha=1-u*u;
        ctx.drawImage(image,x,y,cell,cell,x+(dx*.7+140*(seed-.5))*u,
          y+(dy*.6+170*(hash(y,x)-.5))*u+160*u*u,size,size);
      }
    }
    ctx.globalAlpha=1;
    if(t<.67){
      const radius=12+t*1550;
      const glow=ctx.createRadialGradient(W/2,cy,radius*.45,W/2,cy,radius);
      glow.addColorStop(0,'#ff591100');glow.addColorStop(.75,'#ff591199');
      glow.addColorStop(.92,'#fff9c7ed');glow.addColorStop(1,'#ff8d2400');
      ctx.fillStyle=glow;ctx.fillRect(0,0,W,image.height);
    }
    for(let i=0;i<115;i++){
      const angle=i*2.4,s=t*(160+hash(i,45)*915);
      ctx.fillStyle=i%3?'#ff9744':'#fff2aa';ctx.globalAlpha=Math.max(0,1-t*.94);
      ctx.fillRect(W/2+s*Math.cos(angle),cy+s*Math.sin(angle),4,8);
    }
  }
  function draw(){
    const {image,time:t}=run.threat;
    ctx.save();
    if(t<1.4){ctx.save();shatter(image,t);ctx.restore()}
    if(t>=.75){
      const opacity=Math.min(1,(t-.75)*7,(2.55-t)*6);
      ctx.globalAlpha=opacity;ctx.translate(W/2,H*.42);
      const pulse=reduceMotion?0:.5+.5*Math.cos((t-.8)*Math.PI*2/.55);
      halo(ctx,0,0,340,'#ff254c65');
      ctx.fillStyle='#190b20f5';ctx.fillRect(-324,-82,648,164);
      for(const sign of [-1,1]){
        ctx.fillStyle='#ff475d';ctx.fillRect(-324,sign*82-2,648,4);
        ctx.fillStyle='#fa5844';
        for(let i=-10;i<=10;i++){
          ctx.save();ctx.translate(i*34+(reduceMotion?0:sign*(t*105%34)),sign*71);
          ctx.transform(1,0,-.65,1,0,0);ctx.fillRect(-9,-5,18,10);ctx.restore();
        }
      }
      ctx.textAlign='center';ctx.font='48px Russo';ctx.fillStyle='#fff4dc';
      ctx.shadowColor='#ff312d';ctx.shadowBlur=8+12*pulse;
      ctx.fillText('INCOMING THREAT',0,2);
      ctx.shadowBlur=0;ctx.fillStyle='#ff9671';ctx.font='22px Russo';
      ctx.fillText('♪  '+soundtrack.bossSong().name.toUpperCase(),0,43);
    }
    ctx.restore();
  }
  return {begin,step,draw};
})();

function finishMining(){
  run.sweep=0;run.wave=0;
  if(!practice&&!campaign.major(state.sector)&&!campaign.moon(state.sector))threat.begin();
  else enterBoss();
}
function enterBoss(){
  const sector=state.sector,major=practice||campaign.major(sector);
  const rank=practice?0:campaign.encounter(sector);
  const kind=major?rank%3:(sector-1)%3;
  const model=(sector-1+Math.floor(sector/6))%campaign.roster(sector);
  const leader=rank===0?'Scorch':sector===campaign.total?'Nemesis':bosses[(rank-1)%4];
  const name=major?leader:['Wasp','Manta','Hornet','Fork','Rail','Skater'][model];
  const difficulty=practice?0:campaign.difficulty(sector);
  const surge=major&&!practice&&campaign.surge(sector);
  const hp=major?Math.round((2520+3800*rank/110)*(surge?1.2:1)):
    campaign.moon(sector)?540+Math.round(1280*difficulty):2550+Math.round(3500*difficulty);
  run.signature=null;run.phase='boss';run.time=0;run.motion=0;run.drones=[];run.attack=1.55;run.volley=0;
  run.lanes=[];run.projectiles=[];run.fire=[];
  gains=[];sparks=[];rings=[];
  run.boss={sector,surge,fleetModel:major?(rank===0?null:6+(rank-1)%4):model,name,short:name,kind,model,hp,max:hp,metal:major,track:soundtrack.bossSong(),damageTicks:0,phase:0,kick:0,snare:0,flash:0,waves:[],nextAttack:1,x:W/2,y:-.16,width:[240,252,276][kind],hit:0};
  if(run.boss.metal){
    enableSound(true);
    const phase=practice&&new URLSearchParams(location.search).get('phase');
    if(phase==='2')run.boss.hp=hp*.1+1;
    if(phase==='finale'){run.boss.hp=1;run.boss.missiles=true;run.boss.nextHunter=1}
  }
  pickups.boss();
  soundtrack.begin(true);
  hits=0;flash=0;
  if(!practice&&campaign.moon(sector)){
    if(!run.moon)moon.start();
    moon.beginBoss();
  }else if(!practice){
    tone(340,70,.72,.12,'triangle');
    announce((surge?'Overdrive boss · ':major?'Boss · ':'Mini-boss · ')+name,1400);
  }
  updateUI();
}
function conclude(win){
  const encore=win&&run.boss?.metal;
  if(encore){soundtrack.finishLoading();finale.start(run.boss)}
  else if(!win)soundtrack.stop();
  rhythm.clear();
  if(run.boss)run.boss.waves=[];
  run.phase=win?'win':'loss';run.time=0;
  run.fire=[];run.projectiles=[];run.lanes=[];
  if(win){
    run.carryMusic=soundtrack.playing;
    const reward=practice||testSector?0:250*state.sector+50*run.life;
    state.coins+=reward;run.reward=reward;
    if(!practice&&!testSector){state.xp+=120*state.sector;levelUp();if(state.sector===campaign.total)state.completed=true;else{state.sector++;soundtrack.drawSector()}}
    if(!encore){
      particles(run.boss.x,run.boss.y*H,'#ffac21',140);
      chime(true);
    }
  }else{
    particles(state.x,shipY,'#ff8545',100);
    tone(400,52,.55,.16,'triangle');
  }
  $('notice').style.opacity=0;
  state.timer=0;
  updateUI();save();
}
function resetFlight(){
  $('debrief').hidden=true;document.querySelector('main').classList.remove('finished');
  run=sortie();formations.reset();formations.update(0);specials.reset();pickups.reset();soundtrack.reset();rhythm.reset();keys.clear();pointer=null;desired=state.x=W/2;
  state.timer=0;
  hits=flash=0;gains=[];rings=[];sparks=[];
  $('notice').style.opacity=0;
  save();updateUI();render();
}
function finishScreen(){
  const win=run.phase==='win';
  $('visitDock').hidden=!win||practice;
  pause=true;keys.clear();pointer=null;
  $('dialog').dataset.mode=run.phase;
  text('dialogTitle',win?(practice?'Scorch defeated':'Sector cleared'):'Ship destroyed');
  $('instructions').hidden=true;
  $('reset').hidden=true;
  text('resume',practice?'Fight Scorch again':(win?'Next sector':'Retry sector')+'  '+String(state.sector).padStart(2,'0'));
  const b=run.boss;
  const result=win?b.name+' defeated! +'+fmt(run.reward)+' bonus coins.':
    (b?b.name+' had '+Math.ceil(100*b.hp/b.max)+'% health left.':'Dodge the red shots as they fall.')+' Your upgrades and coins are safe.';
  text('saveStatus',practice?'Practice complete. Your campaign is unchanged.':result);
  rhythm.result();
  if(practice){run.carryMusic=false;soundtrack.stop();$('dialog').showModal();return}
  if(win)run.warp=0;

  const final=!testSector&&win&&b.sector===campaign.total;
  text('outcome',final?'All 666 sectors cleared':win?b.name+' defeated':run.moon?'Base destroyed':'Ship destroyed');
  const stats=rhythm.stats;
  text('flightStats',(testSector?'Test · Sector '+testSector:win?'+'+fmt(run.reward)+' coins':b?Math.ceil(100*b.hp/b.max)+'% enemy hull':'Sector '+state.sector)
    +'  ·  '+fmt(stats.points)+' pts  ·  '+(run.moon?run.moon.hits+' intercepted':stats.kills+' drones  ·  '+stats.shots+' volleys  ·  '+stats.pickups+' pickups'));
  $('flightDock').hidden=!win||!!testSector;
  $('flightMap').hidden=!win||final||!!testSector;
  if(testSector)text('flightHome','Sector Guide');
  text('nextFlight',testSector?'Retry Test ›':final?'Star Map ›':win?'Next Sector ›':'Retry ›');
  document.querySelector('main').classList.add('finished');
  $('debrief').hidden=false;
}
function leaveFlight(destination){
  if($('debrief').hidden)return;
  resetFlight();
  if(destination==='title')titleMenu.show();
  else if(destination==='map')starMap.open();
  else{enableSound(true);pause=false;launch()}
}
function healthHUD(){
  const b=run.boss;
  const remaining=b?Math.ceil(100*b.hp/b.max):run.sweep?run.drones.filter(d=>d.hp>0).length:Math.ceil(run.secs-run.time);
  const track=$('distance').parentElement;
  track.setAttribute('role','progressbar');
  track.setAttribute('aria-label',b?b.name+' health':run.sweep?'Fighters remaining':run.moon?'Defense time remaining':'Mining time remaining');
  track.setAttribute('aria-valuemax',b?b.max:run.sweep||run.secs);
  track.setAttribute('aria-valuenow',b?Math.ceil(b.hp):Math.max(0,remaining));
  text('sector',b?b.short:run.sweep?'Fighters':'Sector '+String(state.sector).padStart(2,'0'));
  text('remaining',Math.max(0,remaining)+(b?'%':run.sweep?'':'s'));
  $('sectorHUD').classList.toggle('inBattle',!!b);
  $('distance').style.setProperty('--remaining',clamp(b?b.hp/b.max:run.sweep?remaining/run.sweep:1-run.time/run.secs,0,1));
  const ticks=b?.damageTicks||0;
  const hull=run.life*6-ticks;
  if($('hull').dataset.lives!==hull+'/'+maxLife()){
    $('hull').innerHTML=arsenalArt.heart.repeat(run.life)+arsenalArt.empty.repeat(Math.max(0,maxLife()-run.life));
    if(ticks)$('hull').children[run.life-1].style.clipPath='inset(0 '+ticks*100/6+'% 0 0)';
    $('hull').dataset.lives=hull+'/'+maxLife();
    $('hull').setAttribute('aria-label',b?.metal?hull+' of '+maxLife()*6+' hull points':run.life+' of '+maxLife()+' lives');
  }
}
function releaseOrb(x,y,targetX,duration,delay=0){
  run.projectiles.push({x,y,vx:(targetX-x)/duration,vy:(shipY/H-y)/duration,delay,age:0,alive:true});
}
// Six columns, one string per pulse. New patterns debut on the first lane
// wave every 30 sectors and previous patterns rotate between repeats.
const lanePatterns=[
  ['Sweep right','1','2','3'],
  ['Sweep left','6','5','4'],
  ['Pincer','16','25','34'],
  ['Shockwave','34','25','16'],
  ['Switchback','2','4','2'],
  ['Leapfrog','5','3','1'],
  ['Odd and even','135','246'],
  ['Crossfire','15','26','34'],
  ['Gates','12','56','12'],
  ['Split step','34','16','34'],
  ['Scissors','14','25','36'],
  ['Backspin','36','25','14'],
  ['Flank rush','126','156','25'],
  ['Squeeze','16','1256','34'],
  ['Double helix','15','24','35','26'],
  ['Ricochet','1','3','5','3'],
  ['Alternator','13','46','24','35'],
  ['Broken shield','124','356','235'],
  ['Carousel','14','25','36','14'],
  ['Undertow','56','45','34','23'],
  ['Trapdoor','25','1346','25'],
  ['Last stand','16','25','34','16']
];
function laneVolley(num,grid,aim,lane){
  const tier=Math.min(lanePatterns.length,Math.floor(state.sector/30));
  if(!tier){
    lane(aim,106);
    if(state.sector>=3&&run.energy>.6)lane((aim+310)%W,96);
    return;
  }
  const wave=Math.floor(num/5);
  const index=wave%2===0?tier-1:(state.sector+Math.floor(wave/2))%tier;
  const [name,...steps]=lanePatterns[index];
  const pulse=clamp(grid?.period||.5,.38,.7);
  if(!wave)announce(name,950);
  steps.forEach((columns,j)=>{
    for(const column of columns)lane((Number(column)-.5)*W/6,84,j*pulse);
  });
  return (steps.length-1)*pulse+1.05;
}
function attackWave(grid){
  const b=run.boss, num=run.volley++, hard=b&&b.hp<=b.max/2;
  const difficulty=campaign.difficulty(state.sector);
  // Each orb's course intersects the player's flight line at targetX.
  function orb(x,y,targetX,delay=0,travel=1.05){
    const duration=Math.max(.61,travel*(1.29-.45*run.energy)*(1-.17*difficulty)*(hard ? .94 : 1));
    releaseOrb(x,y,targetX,duration,delay);
  }
  function lane(x,width,delay=0){
    const duration=(hard ? .98 : 1.18)-difficulty*.10-run.energy*.23;
    const warn=grid?grid.untilBeat(duration+delay,.74+delay)-delay:duration;
    run.lanes.push({x,width,delay,warn,life:.32});
  }
  const aim=clamp(state.x,36,W-36);
  if(!b){
    const count=1+Number(run.energy>.43)+Number(run.energy>.83)+Number(state.sector>=4)+Number(state.sector>=30&&num%3===1);
    if(num%5===4){
      const recovery=laneVolley(num,grid,aim,lane);
      if(recovery)return recovery;
    }else spawnFlight(count,aim,grid);
    return Math.max(1.06,3.12-1.49*run.energy-.63*difficulty);
  }
  const start=b.y+.076;
  const subdivision=(grid?.period||.5)/4;
  const fan=(n,gap,target=aim)=>{
    for(let j=0;j<n;j++)orb(b.x,start,target+(j-(n-1)/2)*gap,0,1.09);
  };
  if(b.kind===0){
    if(num%3===2){
      lane(aim,132);if(hard)lane((aim+W*.5)%W,112);
    }else fan(hard?5:3,hard?117:149);
  }else if(b.kind===1){
    if(num%3===0){
      for(let i=0;i<3;i++)lane(55+((i*208+num*47)%555),86,.12*i);
    }else{
      for(let j=-2;j<=2;j++){
        const target=aim+j*119;
        orb(b.x+j*33,start,target,subdivision*(j+2),.98);
      }
      if(hard)orb(b.x,start,aim,subdivision*5,1.1);
    }
  }else{
    if(num%3===0){
      const skip=(num*3+2)%6;
      for(let i=0;i<6;i++)if(i!==skip&&i!==(skip+1)%6)lane(54+i*108,98);
    }else if(num%3===1){
      fan(5,109);
      if(hard)lane(aim,98,.39);
    }else{
      for(const s of [-1,1])for(let i=0;i<3;i++)orb(b.x+s*72,start,aim+s*(i*147+48),subdivision*i,1.08);
    }
  }
  return Math.max(1.08,[2.05,2.01,1.99][b.kind]-.63*run.energy-(hard ? .20 : 0)-difficulty*.16);
}
function damage(){
  if(run.invuln>0||!active())return;
  if(specials.absorb())return;
  if(run.boss?.metal){
    run.boss.damageTicks+=run.boss.missiles?3:1;
    if(run.boss.damageTicks>=6){run.life--;run.boss.damageTicks=run.life?run.boss.damageTicks-6:0}
    run.invuln=.82-.14*run.danger;run.burn=.14;
  }else{
    run.life--;run.invuln=1.2;run.burn=.28;
  }
  tone(172,38,.35,.13,'sawtooth');
  particles(state.x,shipY,'#ff435e',22);
  healthHUD();
  if(!run.life)conclude(false);
}
function resolveHazards(dt){
  const sx=clamp(state.x,40,W-40);
  for(const p of run.projectiles){
    if(p.metal){barrage.move(p,sx);continue}
    p.age+=dt;
    if(p.delay>0){p.delay-=dt;continue}
    p.x+=p.vx*dt;p.y+=p.vy*dt;
    if(Math.abs(p.y*H-shipY)<Math.min(30,H*.054)&&Math.abs(p.x-sx)<33){
      p.alive=false;damage();
    }
  }
  run.projectiles=run.projectiles.filter(p=>p.alive&&p.y<1.08&&p.x>-50&&p.x<W+50);
  for(const l of run.lanes){
    if(l.delay>0){l.delay-=dt;continue}
    if(l.warn>0){
      l.warn-=dt;
      if(l.warn<=0)tone(170,60,.24,.08,'triangle');
    }else{
      l.life-=dt;
      if(Math.abs(sx-l.x)<l.width/2+6)damage();
    }
  }
  run.lanes=run.lanes.filter(l=>l.life>0);
}
// Standard shots are aimed. Rockets have guidance, plasma has splash,
// and Arc can discharge into a hostile orb once per second.
function fireWeapon(){
  const i=state.weapon, b=run.boss;
  if(b&&run.time<.9)return;
  const sx=clamp(state.x,40,W-40);
  if(i===3&&run.arc<=0){
    const target=run.projectiles.filter(p=>(!p.missile||p.hunter)&&p.delay<=0&&Math.abs(p.x-sx)<140&&p.y*H<shipY&&p.y>.31)
      .sort((a,b)=>b.y-a.y)[0];
    if(target){
      target.alive=false;
      run.projectiles=run.projectiles.filter(p=>p.alive);
      run.arc=1.14;
      particles(target.x,target.y*H,'#68ff9c',18);
      run.fire.push({kind:3,x:sx,tx:target.x,y:target.y,life:.2,span:.2,fx:true});
    }
  }
  const cols=targetCols();
  const p={kind:i,x:sx,tx:state.x,y:b?b.y:edge(cols[0])/H,cols,life:[0,.39,.30,0][i]};
  if(i===1&&!b&&!run.sweep){
    const protectedTarget=formations.moving?formations.face(cols[0])?.kind!==undefined:specials.at(cols[0]);
    const near=protectedTarget?cols[0]:Array.from({length:N},(_,n)=>n).filter(n=>Math.abs(n-cols[0])<=6&&(formations.moving?formations.face(n)?.gem:gem(n,state.front[n])))
      .sort((a,b)=>Math.abs(a-cols[0])-Math.abs(b-cols[0]))[0]??cols[0];
    p.tx=(near+.5)*cell;p.y=edge(near)/H;
    p.cols=[near,near===N-1?near-1:near+1,...cols.slice(1)];
  }
  if(!b){
    p.target=lockDrone(p.tx,run.sweep||i===1?W:i===2?82:i===3?98:43);
    if(p.target){p.tx=p.target.x;p.y=p.target.y}
  }
  p.span=p.life;
  if(!p.life)impact(p);
  else{
    run.fire.push(p);
    tone(i===1?165:360,55,.19,.05,'triangle');
  }
}
function impact(p){
  const b=run.boss,i=p.kind;
  if(!b){
    const target=p.target;
    if(target&&target.hp>0){
      const scale=weaponBonus(i)*(1+.1*(state.parts[0]-1)+.05*state.parts[2]);
      hitDrone(target,[10,23,27,15][i]*scale,weapons[i].color);
      if(i===3||i===2)for(const d of run.drones){
        if(d!==target&&Math.abs(d.x-target.x)<(i===3?230:120))hitDrone(d,8*scale,weapons[i].color);
      }
    }
    if(run.sweep)return;
    let cols=p.cols;
    const x=cols[0];
    if(i===2)cols=[...new Set([x,clamp(x-1,0,N-1),clamp(x+1,0,N-1),...cols.slice(1)])];
    if(i===3)cols.push(clamp(x+(x>=13?-2:2),0,N-1));
    mine(cols);
    return;
  }
  const err=Math.abs(p.tx-b.x);
  const hit=i===1||err<[.42,1,.54,.48][i]*b.width;
  if(!hit)return;
  const core=i!==1&&err<b.width*.15;
  const power=1+.095*(state.parts[0]-1)+.06*state.parts[2]+tier()*.09;
  const tempoBonus=1+.08*((state.library[state.song]||1)-1);
  const points=[9,24,22,11][i]*weaponBonus(i)*power*tempoBonus*(core?1.75:1)*(boosted() ? .88 : 1);
  const x=i===1?b.x:clamp(p.tx,b.x-b.width*.39,b.x+b.width*.39);
  hurtBoss(points,x,core,i);
}
function hurtBoss(points,x,core,i=state.weapon){
  const b=run.boss,before=b.hp;
  if(b.scene)return;
  if(b.metal&&!b.missiles&&before-points<=b.max*.1){reboot.start(b);return}
  b.hp=Math.max(0,b.hp-points);b.hit=.15;
  particles(x,b.y*H+18,core?'#ffe557':weapons[i].color,core?21:9);
  rings.push({x,y:b.y*H,life:.24});
  const recent=gains.at(-1);
  if(recent?.damage&&recent.life>.42){
    recent.amount+=Math.round(points);recent.rare||=core;
  }else gains.push({x:clamp(x+(core?36:0),30,W-30),y:b.y*H-10,amount:Math.round(points),damage:true,rare:core,life:.62});
  tone(core?512:240,115,.085,.021,'triangle');
  if(b.hp<=0)conclude(true);
  else if(b.hp<=b.max*.5&&before>b.max*.5)announce('Enraged!',740);
  healthHUD();
}
function stepCombat(dt){
  if(run.phase==='ready'||soundtrack.waiting)return;
  if(run.threat){threat.step(dt);return}
  run.time+=dt;
  if(!active()){
    if(run.boss?.end)finale.step(run.boss.end,dt);
    else if(run.time>.8&&!pause)finishScreen();
    return;
  }
  if(!run.boss){
    if(!run.sweep)run.time=soundtrack.sectionTime()??run.time;
    if(run.time>=run.secs){
      const alive=run.drones.filter(d=>d.hp>0).length;
      if(!alive){finishMining();return}
      if(!run.sweep){
        run.sweep=alive;
        run.lastVolley=run.time;
        rhythm.clear();
        announce('Last fighters · Auto-lock',1200);
      }
    }
  }
  const rate=speed()*weapons[state.weapon].rate;
  const grid=soundtrack.clock(rate);
  run.energy=grid?clamp(grid.energy*.79+grid.strength*.21,0,1):.5;
  run.danger=practice?0:campaign.difficulty(state.sector);
  run.motion+=dt*(.66+run.energy*.68+.20*soundtrack.pulse);
  const b=run.boss;
  if(run.moon){moon.step(dt,grid);return}
  if(b)bossStage.step(b,dt,grid);
  run.drop=Math.max(0,run.drop-dt*2.3);run.blast=Math.max(0,run.blast-dt);
  if(!run.sweep)rhythm.step(grid);
  formations.update(dt);
  if(!active())return;
  pickups.step(dt,grid);
  run.invuln=Math.max(0,run.invuln-dt);
  run.burn=Math.max(0,run.burn-dt);
  run.arc=Math.max(0,run.arc-dt);
  run.attack-=dt;
  // Favor drum accents, keeping the real warning window on every volley.
  const due=grid?grid.down&&run.attack<=(grid.strength>.55 ? .28 : .06):run.attack<=0;
  if(!b&&!run.sweep&&due)run.attack=attackWave(grid)+Math.max(-.22,run.attack);
  if(!b)updateDrones(dt,grid);
  mega.step(dt,grid);
  shipyard.combatStep(dt,grid);
  if(!active()||b?.scene)return;
  let volleys=grid?grid.shots:0;
  if(b){
    // Fixed player cadence, even while the boss is between musical cues.
    volleys=0;
    if(run.time>=.9){
      const rapid=[10,5,6,9][state.weapon]*(1+.023*(state.parts[1]-1))*(boosted()?1.5:1);
      hits+=dt*rapid;
      volleys=Math.floor(hits);hits-=volleys;
    }
  }else if(!grid){
    hits+=dt*rate;
    if(hits>=1){hits--;volleys=1}
  }
  // Keep the song cadence. A silent tail must not stall the last target.
  if(run.sweep){
    if(run.time-run.lastVolley>.8)volleys=Math.max(1,volleys);
    if(volleys)run.lastVolley=run.time;
  }
  while(volleys-->0&&active()&&!b?.scene){
    rhythm.volley(!!b||grid?.accent);fireWeapon();
  }
  if(!active())return;
  for(const p of run.fire){
    if(p.kind===1&&b){p.tx=b.x;p.y=b.y}
    if(!b&&formations.moving&&p.cols)p.y=edge(p.cols[0])/H;
    if(p.target&&p.target.hp>0){p.tx=p.target.x;p.y=p.target.y}
    p.life-=dt;
    if(p.life<=0&&!p.fx)impact(p);
    if(!active()||b?.scene)return;
  }
  run.fire=run.fire.filter(p=>p.life>0);
  resolveHazards(dt);
  healthHUD();
}

function arcBolt(x,y,tx,ty,t){
  ctx.save();ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(x,y);
  const seg=Math.ceil(Math.hypot(ty-y,tx-x)/21);
  for(let j=1;j<seg;j++){
    const s=j/seg;
    ctx.lineTo(x+(tx-x)*s+26*(hash(j,Math.floor(t*19))-.5),y+(ty-y)*s+Math.sin(j*32+t*7)*6);
  }
  ctx.lineTo(tx,ty);
  for(const [width,c] of [[18,'#0bff8338'],[7,'#39ff9a'],[3,'#efffd8']]){
    ctx.lineWidth=width;ctx.strokeStyle=c;ctx.stroke();
  }
  halo(ctx,tx,ty,28,'#45ff87ad');ctx.restore();
}
function paintShots(sx,sy,t){
  if(!active()&&run.phase!=='ready')return;
  const b=run.boss,i=state.weapon;
  if((i===0||i===3)&&(run.blast>0||run.phase==='ready')){
    if(b){
      const hit=b&&Math.abs(b.x-state.x)<b.width*(i===0 ? .42 : .48)&&run.time>=.9;
      const ty=hit?b.y*H:-4;
      if(i===0){
        beam(sx,sy,state.x,ty,t,true);
        for(let j=1;j<=Math.min(3,reach());j++){
          for(const k of [-1,1])beam(sx,sy,state.x+j*k*17,ty,t,false);
        }
      }else arcBolt(sx,sy,state.x,ty,t);
    }else{
      const cols=targetCols();
      const d=lockDrone(state.x,run.sweep?W:i===0?43:98);
      if(d){
        if(i===0)beam(sx,sy,d.x,d.y*H,t,true);
        else arcBolt(sx,sy,d.x,d.y*H,t);
      }
      if(!run.sweep&&i===0)for(const [j,c] of cols.entries())beam(sx,sy,(c+.5)*cell,edge(c)-8,t,!j);
      else if(!run.sweep){
        cols.push(clamp(cols[0]+(cols[0]>=13?-2:2),0,N-1));
        for(const c of cols){
          const tx=(c+.5)*cell,ty=edge(c)-8;
          arcBolt(sx,sy,tx,ty,t);
          sx=tx;sy=ty;
        }
      }
    }
  }
  for(const p of run.fire){
    if(p.fx){arcBolt(sx,sy,p.tx,p.y*H,t);continue}
    const u=Math.max(0,1-p.life/p.span);
    const x=p.x+(p.tx-p.x)*u,y=sy+(p.y*H-sy)*u;
    ctx.save();ctx.translate(x,y);
    if(p.kind===1){
      ctx.rotate(Math.atan2(p.tx-p.x,sy-p.y*H));
      halo(ctx,0,14,38,'#ff7816c0');
      ctx.fillStyle='#ff5a29';ctx.fillRect(-6,7,12,21);
      ctx.fillStyle='#fff77a';ctx.fillRect(-3,8,6,24);
      if(fleet.drops.naturalWidth){
        ctx.drawImage(fleet.drops,0,192,96,96,-19,-23,38,38);
        ctx.globalAlpha=.55+.45*soundtrack.pulse;
        ctx.drawImage(fleet.drops,96,192,96,96,-19,-23,38,38);
        ctx.restore();continue;
      }
      ctx.fillStyle='#ff3f3a';ctx.fillRect(-11,2,22,11);ctx.fillRect(-4,-17,8,9);
      ctx.fillStyle='#ffc7a9';ctx.fillRect(-6,-9,12,18);
      ctx.fillStyle='#ffffff';ctx.fillRect(-4,-6,5,13);
    }else{
      halo(ctx,0,0,53,'#cc28ff');
      if(fleet.drops.naturalWidth)ctx.drawImage(fleet.drops,192,192,96,96,-32,-23,64,79);
      for(const [r,c] of [[18,'#f474ff'],[13,'#ffb4ff'],[9,'#ffffff']]){
        ctx.fillStyle=c;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();
      }
      ctx.rotate(t*15);ctx.strokeStyle='#fd93ff';ctx.lineWidth=3;
      ctx.beginPath();ctx.ellipse(0,0,28,10,0,0,Math.PI*2);ctx.stroke();
    }
    ctx.restore();
  }
}
function drawHazards(t){
  ctx.save();
  for(const l of run.lanes){
    if(l.delay>0)continue;
    const x=l.x-l.width/2;
    if(l.warn>0){
      ctx.fillStyle='#ff204345';ctx.fillRect(x,0,l.width,H);
      ctx.fillStyle='#ff5966';ctx.fillRect(x,0,3,H);ctx.fillRect(x+l.width-3,0,3,H);
      ctx.save();ctx.beginPath();ctx.rect(x,0,l.width,H);ctx.clip();
      ctx.lineWidth=11;ctx.strokeStyle='#ff474738';ctx.beginPath();
      for(let y=-l.width;y<=H+l.width;y+=36){
        const off=y+(t*64)%36;ctx.moveTo(x,off);ctx.lineTo(x+l.width,off-l.width*.55);
      }
      ctx.stroke();ctx.restore();
      warning(l.x,.64*H,t);
    }else{
      ctx.fillStyle='#ff223e99';ctx.fillRect(x,0,l.width,H);
      ctx.fillStyle='#ff5565';ctx.fillRect(x+9,0,l.width-18,H);
      ctx.fillStyle='#fff1d5';ctx.fillRect(x+20,0,l.width-40,H);
    }
  }
  for(const p of run.projectiles){
    if(p.metal){if(!p.hunter)barrage.paint(p);continue}
    const x=p.x,y=p.y*H;
    if(p.delay>0)continue
    ctx.save();ctx.translate(x,y);
    ctx.rotate(-Math.atan2(p.vx,p.vy*H));
    halo(ctx,0,0,36,'#ff2e4df0');
    if(fleet.drops.naturalWidth){
      ctx.save();ctx.rotate(Math.PI);
      ctx.drawImage(fleet.drops,288,192,96,96,-30,-23,60,69);ctx.restore();
    }
    ctx.fillStyle='#ff313b9e';ctx.fillRect(-6,-30,12,28);
    ctx.fillStyle='#ffbc59';ctx.fillRect(-3,-24,6,18);
    for(const [r,c] of [[16,'#420c31'],[13,'#ff1d46'],[9,'#ff8032'],[6,'#ffface']]){
      ctx.beginPath();ctx.arc(0,0,r,0,2*Math.PI);ctx.fillStyle=c;ctx.fill();
    }
    ctx.restore();
  }
  if(run.burn>0){
    ctx.globalAlpha=run.burn*2.4;ctx.strokeStyle='#ff3d51';ctx.lineWidth=20;ctx.strokeRect(0,0,W,H);
  }
  ctx.restore();
}
function warning(x,y,t){
  ctx.save();ctx.translate(clamp(x,24,W-24),y);
  const r=21+Math.sin(t*16)*2;
  ctx.fillStyle='#620d31';ctx.strokeStyle='#ff555d';ctx.lineWidth=4;
  ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.stroke();
  ctx.fillStyle='#fff4cd';ctx.fillRect(-3,-13,6,15);ctx.fillRect(-3,7,6,6);
  ctx.restore();
}
