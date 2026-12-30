'use strict';
const upgrades = [
  {key:'power', name:'Power', initial:1, max:8, cost:5000, effect:'Increase damage and shatter nearby blocks.'},
  {key:'speed', name:'Echo', initial:1, max:10, cost:7500, effect:'Add an extra shot between beats more often.'},
  {key:'split', name:'Split Beam', initial:0, max:4, cost:25000, effect:'Add two mining beams and boost boss damage.'},
  {key:'stack', name:'Coin Value', initial:1, max:10, cost:15000, effect:'Earn 1 more coin per block.'}
];
const field=$('space'), ctx=field.getContext('2d'), portrait=$('portrait').getContext('2d');
const mobileView=matchMedia('(max-width:790px), (max-height:560px) and (max-width:1100px), (pointer:coarse) and (max-width:1100px)');
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
const N=27, W=648, cell=W/N, clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
const initialFront=[0,0,1,1,0,0,0,1,1,2,2,3,4,4,3,3,2,1,1,0,0,1,1,1,0,0,1];
// Practice is a separate, non-persistent flight, even on a returning player's device.
const dockDemo=new URLSearchParams(location.search).get('practice')==='hangar';
const practice=dockDemo||new URLSearchParams(location.search).get('practice')==='scorch';
// Guide tests use real campaign rules, including the selected sector's music.
const testParams=new URLSearchParams(location.search);
const requested=testParams.get('test')||'';
const testSector=!practice&&/^[1-9]\d{0,2}$/.test(requested)&&Number(requested)<=campaign.total?Number(requested):0;
const testBoss=!!testSector&&testParams.get('fight')==='boss';
function returnToGuide(){
  soundtrack.stop();
  location.replace('guide.html#s'+testSector);
}
const saveKey='stardrill-save-1';
const startingState={
  mods:[0,0,0,0,0,0,0], coins:125, level:1, xp:0, mined:0, parts:upgrades.map(v=>v.initial),
  front:initialFront.slice(), scroll:0, timer:0, sound:true, x:W/2, sector:1,fireMode:'auto',weapon:0,song:null,draw:null,library:{10:1},hull:0,ownedShips:[],paint:{}
};
let state=structuredClone(startingState), storage=true;
try {
  const saved=!practice&&JSON.parse(localStorage.getItem(saveKey));
  if(saved?.front?.length===N && saved.parts?.length===upgrades.length) Object.assign(state,saved);
} catch {storage=false}
if(testSector){
  state.sector=testSector;state.completed=false;
  state.front=initialFront.slice();state.scroll=0;
  state.draw=state.song=null;
}
if(dockDemo)state.coins=2000000;
if(!Array.isArray(state.ownedShips))state.ownedShips=[];
if(!state.paint||typeof state.paint!=='object')state.paint={};
if(!Number.isInteger(state.hull)||!shipyard.roster[state.hull]||!shipyard.owned(state.hull))state.hull=0;
if(state.sector>campaign.total){state.sector=campaign.total;state.completed=true}
const maxLife=()=>(campaign.moon(run.boss?.sector||state.sector)&&!practice?4:shipyard.current().hp)+state.mods[0];
const weaponBonus=i=>(1+.15*state.mods[i+3])*shipyard.current().power/100*
  (i===1&&shipyard.current().name==='Challenger'?1.5:1);
if(!sectorSongs.includes(state.draw)){
  soundtrack.drawSector();
  save();
}else if(!sectorSongs.includes(state.song)||(!state.library[state.song]&&state.song!==state.draw)){
  state.song=state.draw;
}
state.x=W/2;
state.timer=0;
function save(){
  if(practice||testSector)return;
  try {localStorage.setItem(saveKey,JSON.stringify(state)); storage=true}
  catch {storage=false}
}
let H, shipY, stratumHeight, desired=state.x, hits=0, elapsed=0, lastSave=0, nextAudio=0, flash=0;
let pause=false, pointer=null, keys=new Set(), noticeTimer;
let sparks=[], gains=[], rings=[], popupSide=1;
const tiers=shipyard.roster.map(h=>h.name);
const tier=()=>state.level>=10 ? 2 : state.level>=5 ? 1 : 0;
const boosted=()=>state.timer>35;
const reach=()=>state.parts[2]+tier()+(boosted()?2:0);
const speed=()=> (2+.2*(state.parts[1]-1))*(boosted()?2:1);
const value=()=>3+state.parts[3];
const goal=()=>25*state.level*(state.level+3);
function cost(i){
  const raw=upgrades[i].cost*Math.pow([3,2.25,6,2.25][i],state.parts[i]-upgrades[i].initial);
  const unit=raw<1000?5:raw<10000?100:1000;
  return Math.round(raw/unit)*unit;
}
function fmt(n,short=false){
  const k=short?1000:10000;
  if(n<k)return n.toLocaleString('en-US');
  const scale=n>=1e9?1e9:n>=1e6?1e6:1000;
  return +(n/scale).toFixed(short&&n/scale>=10?0:short?1:2)+({1000:'K',1000000:'M',1000000000:'B'}[scale]);
}
function hash(x,y){
  let h=Math.imul(x,374761393)+Math.imul(y,668265263);
  h=Math.imul(h^(h>>>13),1274126177);
  return ((h^(h>>>16))>>>0)/4294967296;
}
function resize(){
  const box=field.getBoundingClientRect();
  H=W*box.height/box.width;
  formations.update(0);
  const mobile=mobileView.matches;
  stratumHeight=mobile?clamp(H/250,2.7,6):3.65;
  const controls=$('actions').getBoundingClientRect().top-box.top;
  shipY=mobile?Math.max(.62*H,Math.min(.724*H,(controls-box.width*.11)*W/box.width)):H*.696;
  const scale=Math.min(2,window.devicePixelRatio||1);
  field.width=Math.round(box.width*scale);
  field.height=Math.round(box.height*scale);
  ctx.setTransform(field.width/W,0,0,field.height/H,0,0);
  ctx.imageSmoothingEnabled=false;
  render();
}
let audio;
function enableSound(force=false){
  if((!state.sound&&!force)||!window.AudioContext)return;
  if(!audio){
    try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch{}
    try{audio=new AudioContext()}catch{return}
  }
  if(audio.state!=='running')audio.resume().catch(()=>{});
}
function tone(freq,end,duration,volume,type='sine',delay=0){
  if(!audio || !state.sound || (pause&&!$('shopDialog').open&&!$('dock').open&&$('starMap').hidden&&!$('school').open))return;
  if(soundtrack.playing)volume*=.46;
  const osc=audio.createOscillator(), gain=audio.createGain(), time=audio.currentTime+delay;
  osc.type=type;
  osc.frequency.setValueAtTime(freq,time);
  osc.frequency.exponentialRampToValueAtTime(end,time+duration);
  gain.gain.setValueAtTime(.0001,time);
  gain.gain.exponentialRampToValueAtTime(volume,time+.007);
  gain.gain.exponentialRampToValueAtTime(.0001,time+duration);
  osc.connect(gain).connect(audio.destination);
  osc.start(time);osc.stop(time+duration);
}
function chime(up){
  (up?[392,523,659,784,1047]:[587,880]).forEach((f,i)=>tone(f,f,.26,.07,'triangle',i*.078));
}
function announce(text,duration=1500){
  $('notice').textContent=text;
  $('notice').style.opacity=1;
  clearTimeout(noticeTimer);
  noticeTimer=setTimeout(()=>$('notice').style.opacity=0,duration);
}
function text(id,s){
  const node=$(id);
  if(node.textContent!==String(s))node.textContent=s;
}
function updateUI(){
  healthHUD();
  document.querySelector('main').classList.toggle('defense',!!run.moon);
  document.querySelector('main').classList.toggle('playing',run.phase!=='ready');
  text('funds',fmt(state.coins));
  const available=upgrades.filter((u,i)=>state.parts[i]<u.max&&cost(i)<=state.coins).length;
  $('ready').hidden=!available;
  text('ready',available);
  text('cash',fmt(state.coins));
  text('meters',fmt(Math.floor(state.mined/4)));
  text('level','LV. '+state.level);
  text('name',tiers[state.hull]);
  text('xp',fmt(state.xp,true)+' / '+fmt(goal(),true)+' XP');
  $('xpbar').style.width=100*state.xp/goal()+'%';
  $('hint').style.opacity=run.phase==='ready'?1:0;
  for(const [i,u] of upgrades.entries()){
    const btn=$('u'+i),max=state.parts[i]>=u.max;
    text('lv'+i,'LV. '+state.parts[i]);
    text('price'+i,max?'MAX':fmt(cost(i),true));
    btn.querySelector('i.coin').hidden=max;
    btn.setAttribute('aria-disabled',max||state.coins<cost(i));
    btn.title=max?'Maximum level':u.effect+' Cost: '+cost(i).toLocaleString('en-US');
  }
  const b=$('boost');
  b.disabled=state.timer>0;
  text('boostSeconds',b.disabled?Math.ceil(boosted()?state.timer-35:state.timer)+'s':'');
  b.classList.toggle('active',boosted());
  b.classList.toggle('cooling',b.disabled&&!boosted());
  text('boostLabel',boosted()?'Active '+Math.ceil(state.timer-35)+'s':b.disabled?'Charging '+Math.ceil(state.timer)+'s':'Overdrive');
  b.firstElementChild.style.transform='scaleX('+(boosted()?(state.timer-35)/8:b.disabled?1-state.timer/35:0)+')';
  $('sound').classList.toggle('muted',!state.sound);
  $('sound').title=state.sound?'Mute game effects':'Enable game effects';
  $('sfx').querySelector('strong').textContent=state.sound?'On':'Off';
  $('sound').setAttribute('aria-label',$('sound').title);
}
function buy(i){
  if(pause&&!$('shopDialog').open&&!$('dock').open)return;
  const u=upgrades[i], btn=$('u'+i);
  const message=msg=>$('shopDialog').open?text('shopNote',msg):announce(msg);
  if(state.parts[i]>=u.max)return message('Maximum level reached');
  if(state.coins<cost(i)){
    tone(200,110,.14,.04);
    return message('Need '+fmt(cost(i)-state.coins)+' more coins');
  }
  state.coins-=cost(i); state.parts[i]++;
  text('shopNote','');
  chime(false);
  btn.classList.remove('flash');
  void btn.offsetWidth;
  btn.classList.add('flash');
  save();updateUI();
}
function overdrive(){
  if(state.timer>0||pause||run.boss?.scene||soundtrack.waiting)return;
  launch();
  if(!active())return;
  state.timer=43;
  tone(82,660,.55,.1,'triangle');
  chime(true);save();updateUI();
}
$('enemyIcon').innerHTML=arsenalArt.skull;
$('upgrades').querySelector('i').innerHTML=arsenalArt.improve;
$('weaponsHelp').innerHTML=weapons.map(w=>'<div>'+arsenalArt[w.type]+'<span><b style="color:'+w.color+'">'+w.name+'</b> '+w.info+'</span></div>').join('');

$('upgrades').onclick=()=>{
  if(!pause&&run.phase==='ready'&&(state.sector>1||dockDemo))return dock.open();
  if(pause||run.phase==='win'||run.phase==='loss')return;
  keys.clear();pointer=null;pause=true;soundtrack.stop();
  text('shopNote','');
  $('shopDialog').append($('hangar'));
  $('shopDialog').showModal();
  cockpit(elapsed);
};
$('done').onclick=()=>$('shopDialog').close();
$('shopDialog').onclose=()=>{
  document.querySelector('.layout').insertBefore($('hangar'),$('actions'));
  pause=false;if(active())soundtrack.play();
};
$('parts').innerHTML=upgrades.map(({key,name},i)=>
  '<button class="part" id="u'+i+'"><i class="art">'+icons[key]+'</i><span class="detail"><span class="title">'+name+'</span><span class="lv" id="lv'+i+'"></span></span><span class="price"><i class="coin"></i><span id="price'+i+'"></span></span></button>').join('');
document.querySelectorAll('.coin').forEach(el=>el.innerHTML=icons.coin);
document.querySelector('.bolt').innerHTML=icons.bolt;
upgrades.forEach((u,i)=>$('u'+i).onclick=()=>buy(i));
$('boost').onclick=overdrive;
$('sound').onclick=()=>{
  state.sound=!state.sound;
  enableSound();tone(700,900,.18,.06);updateUI();save();
};
$('sfx').onclick=()=>$('sound').click();
$('guide').onclick=()=>{
  $('dialog').dataset.mode='guide';
  $('instructions').hidden=false;
  $('reset').hidden=true;
  text('dialogTitle','How to play');text('resume','Back');
  $('dialog').scrollTop=0;
};
// Mobile browsers that support fullscreen require a user gesture. Try just
// once, and respect an explicit exit or an installed app's display mode.
let triedFullscreen=false;
field.addEventListener('pointerup',e=>{
  if(e.pointerType!=='touch'||!mobileView.matches||triedFullscreen||!active())return;
  triedFullscreen=true;
  if(document.fullscreenEnabled&&!document.fullscreenElement&&!matchMedia('(display-mode: standalone)').matches){
    document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{});
  }
});
function fullLabel(){
  $('full').hidden=!document.fullscreenEnabled;
  $('full').querySelector('strong').textContent=document.fullscreenElement?'Exit':'Enter';
}
$('full').onclick=async()=>{
  triedFullscreen=true;
  try{
    if(document.fullscreenElement)await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  }catch{$('full').hidden=true}
};
document.addEventListener('fullscreenchange',fullLabel);
function modal(help){
  if((pause&&!$('dialog').open)||run.phase==='loss'||run.phase==='win')return;
  soundtrack.stop();
  fullLabel();
  $('repairTrack').hidden=run.boss?.track!==firstBossTrack||!!run.boss.scene;
  $('visitDock').hidden=true;
  $('serviceDock').hidden=run.phase!=='ready'||(state.sector<2&&!dockDemo);
  text('runInfo',tiers[state.hull]+' · Level '+state.level+' · '+fmt(Math.floor(state.mined/4))+' m');
  $('dialog').dataset.mode=help?'help':'pause';
  pause=true; keys.clear();pointer=null;save();
  text('dialogTitle',help?'How to play':'Paused');
  $('instructions').hidden=!help;
  $('reset').hidden=help||practice||!!testSector;
  text('reset','Start over');
  text('resume','Resume');
  text('saveStatus',testSector?'Testing sector '+testSector+' · Campaign unchanged':practice?'Practice does not change your campaign.':storage?'Coins, upgrades and your current sector save on this device. Reloading restarts the sector.':'Saving unavailable in this browser.');
  if(!$('dialog').open)$('dialog').showModal();
  $('dialog').scrollTop=0;
}
$('testGuide').hidden=!testSector;
$('testGuide').onclick=returnToGuide;
$('flightHome').onclick=()=>testSector?returnToGuide():leaveFlight('title');
$('flightMap').onclick=()=>leaveFlight('map');
$('nextFlight').onclick=()=>testSector?location.reload():leaveFlight(run.phase==='win'&&run.boss.sector===campaign.total?'map':'launch');
$('flightDock').onclick=()=>dock.open();
$('pause').onclick=()=>modal(false);
$('help').onclick=()=>modal(true);
$('resume').onclick=()=>$('dialog').dataset.mode==='guide'?modal(false):$('dialog').close();
$('resultHome').onclick=()=>$('dialog').close('title');
$('dialog').onclose=()=>{
  const home=$('dialog').returnValue==='title';
  $('dialog').returnValue='';
  if(home&&practice){titleMenu.show();return}
  if(run.phase==='loss'||run.phase==='win')resetFlight();
  if(home){titleMenu.show();return}
  pause=false;if(active())soundtrack.play();
};
$('reset').onclick=()=>{
  if($('reset').textContent==='Start over'){
    $('dialog').dataset.mode='reset';
    text('dialogTitle','Start over?');
    text('saveStatus','This will erase your coins, levels and upgrades on this device.');
    text('resume','Cancel');
    text('reset','Erase progress');
    $('resume').focus();
    return;
  }
  state={...structuredClone(startingState),sound:state.sound};
  soundtrack.drawSector();
  resetFlight();
  $('dialog').close();
};
document.addEventListener('pointerdown',()=>enableSound());
// Some mobile browsers only unlock playback when a touch ends.
document.addEventListener('touchend',()=>{if(audio&&audio.state!=='running')enableSound(true)},{passive:true});
function steer(x){
  launch();
  $('hint').style.opacity=0;
  desired=clamp(x,cell/2,W-cell/2);
}
let swipe;
function trackSwipe(e){
  if(!swipe||pointer!==e.pointerId||pause)return;
  const dx=Math.abs(e.clientX-swipe.x),dy=swipe.y-e.clientY;
  if(!mega.available()||run.charge<100||e.timeStamp-swipe.at>480||dy<0||dx>38){
    swipe={x:e.clientX,y:e.clientY,at:e.timeStamp};
  }else if(dy>=48&&dy>dx*1.6){
    swipe=null;
    mega.fire();
  }
}
field.addEventListener('pointerup',trackSwipe);
function drag(e){
  if(pointer!==e.pointerId||pause)return;
  trackSwipe(e);
  const box=field.getBoundingClientRect();
  steer((e.clientX-box.left)*W/box.width);
}
field.onpointerdown=e=>{
  if(run.moon){if(!e.button)moon.tap(e);return}
  if(pointer!==null||e.button!==0)return;
  pointer=e.pointerId;swipe={x:e.clientX,y:e.clientY,at:e.timeStamp};
  field.setPointerCapture(pointer);drag(e);
};
field.onpointermove=drag;
field.onlostpointercapture=()=>pointer=null;
document.addEventListener('keydown',e=>{
  if(!$('titleScreen').hidden||$('dock').open||!$('starMap').hidden||$('school').open||$('arsenal').open||e.altKey||e.metaKey||e.ctrlKey||$('musicDialog').open)return;
  if(e.code==='KeyP'&&!e.repeat){
    if($('shopDialog').open)$('shopDialog').close();else if(pause)$('dialog').close();else modal(false);
    return;
  }
  if(pause||run.moon)return;
  enableSound();
  if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){
    e.preventDefault();keys.add(e.code);launch();
  }
  if(e.code==='ArrowUp'){e.preventDefault();if(!e.repeat)mega.fire()}
  if(e.code==='Space'){
    e.preventDefault();if(!e.repeat)overdrive();
  }
});
document.addEventListener('keyup',e=>keys.delete(e.code));
window.addEventListener('blur',()=>keys.clear());
window.addEventListener('pagehide',save);
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden){soundtrack.stop();save();if(active()&&!pause)modal(false)}else if(run.carryMusic)soundtrack.play()});

// A deterministic strata map means returning pilots see the same mine.
const palette=[
  ['#fff88e','#ffd62d','#ffad0b','#d7720e'],
  ['#bcffa1','#6eea62','#40c66d','#228b58'],
  ['#9ffff6','#36e8db','#12bfc7','#087f9c'],
  ['#a4dcff','#589eff','#4174eb','#3041aa'],
  ['#e3b2ff','#b06bff','#8b4edd','#5f2dac'],
  ['#ffa0cd','#ff6096','#ee3d7b','#a9285e'],
  ['#ffc789','#ff9241','#ff6f28','#b63621']
];
function rock(i,j){
  const ridge=1.15*Math.sin(i*.29+j*.05)+.5*Math.sin(i*.55-j*.12)+hash(i,7)*.91;
  return Math.floor((j+1.35+ridge)/stratumHeight+70)%palette.length;
}
function gem(i,j){
  return hash(i+235,j+45)<.041;
}
const tiles=palette.map(([light,main,mid,dark])=>{
  const c=document.createElement('canvas');c.width=c.height=24;
  const g=c.getContext('2d');
  g.fillStyle=dark;g.fillRect(3,1,18,22);g.fillRect(1,3,22,18);
  g.fillStyle=mid;g.fillRect(2,3,20,16);g.fillRect(3,2,18,18);
  g.fillStyle=main;g.fillRect(3,2,17,15);g.fillRect(2,4,19,12);
  g.fillStyle=light;g.fillRect(3,1,18,3);g.fillRect(1,4,2,13);
  g.fillStyle='#ffffff80';g.fillRect(4,4,5,2);g.fillRect(4,6,2,2);
  g.fillStyle='#ffffff36';g.fillRect(4,17,16,1);
  return c;
});
function diamond(){
  const c=document.createElement('canvas');c.width=c.height=24;
  const g=c.getContext('2d');
  function poly(color,...p){
    g.fillStyle=color;g.beginPath();g.moveTo(p[0],p[1]);
    for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);
    g.fill();
  }
  poly('#131338',0,9,5,2,19,2,24,9,12,23);
  poly('#75c0ff',2,9,6,4,18,4,22,9,12,20);
  poly('#eefaff',2,9,6,4,18,4,22,9);
  poly('#ffffff',7,9,12,4,17,9,12,20);
  poly('#acefff',2,9,7,9,12,20);
  poly('#739afa',6,4,12,4,7,9);
  poly('#9edaff',12,4,18,4,17,9);
  return c;
}
const jewel=diamond();
function edge(i){
  if(formations.moving)return formations.edge(i);
  return H*.435+(run.drop||0)*Math.min(cell,H*.045)+(state.scroll-state.front[i])*cell}
// Spread secondary lasers across the available rock. Prefer the lower
// face of a ledge so the beams sweep back and forth as it breaks away.
function targetCols(){
  const center=Math.floor(state.x/cell), spread=reach(), cols=[center];
  if(!spread)return cols;
  const range=Math.min(12,spread*3);
  const start=clamp(center-range,0,N-1-2*range);
  const primarySlot=Math.round((center-start)*spread/range);
  for(let j=0;j<=spread*2;j++){
    const at=Math.round(start+j*range/spread);
    if(j===primarySlot)continue;
    const candidates=[at,at-1,at+1].filter(i=>i>=0&&i<N&&!cols.includes(i));
    if(!candidates.length){
      const nearest=Array.from({length:N},(_,i)=>i).filter(i=>!cols.includes(i)).sort((a,b)=>Math.abs(a-at)-Math.abs(b-at));
      candidates.push(nearest[0]);
    }
    const rank=i=>formations.moving?-edge(i)/cell+Math.abs(at-i)*.7:state.front[i]+Math.abs(at-i)*.7-(gem(i,state.front[i]) ? .5 : 0);
    cols.push(candidates.sort((a,b)=>rank(a)-rank(b))[0]);
  }
  return cols;
}
function particles(x,y,color,count){
  if(reduceMotion)count=Math.min(2,count);
  for(let k=0;k<count&&sparks.length<320;k++){
    const t=Math.random()*.52+.24;
    sparks.push({x,y,vx:(Math.random()-.5)*245,vy:Math.random()*205-65,
      fragment:k%7===1?Math.floor(Math.random()*5):null,size:Math.random()*6+3,life:t,max:t,color:k%3?color:'#fffee1'});
  }
}
function mine(cols,burst=false){
  if(run.sweep)return;
  if(formations.moving)return formations.mine(cols,burst);
  const front=state.front;
  let total=0, rare=false;
  const volley=new Set();
  function crack(i,main,core=false){
    const b=specials.at(i);
    if(!core&&b&&front[i]>=b.row){
      specials.strike(b,volley,crack);
      return;
    }
    const x=(i+.5)*cell, y=edge(i)-cell*.5, row=front[i];
    const isGem=!core&&gem(i,row), amount=value()*(isGem?5:1);
    rare||=isGem;
    total+=amount;
    rhythm.stats.points+=amount;state.mined++;state.xp+=isGem?3:1;
    particles(x,y,worlds.info(state.sector).colors[3],main?19:4);
    if(main)rings.push({x,y,life:.24});
    front[i]++;
  }

  for(const i of cols)crack(i,!burst);
  const splash=burst?0:(state.parts[0]-1)*.14;
  for(const i of cols){
    if(Math.random()>=splash)continue;
    const left=front[i-1]??Infinity, right=front[i+1]??Infinity;
    crack(i+(left===right ? (Math.random()<.5?-1:1) : left<right?-1:1),false);
  }
  // Steep walls shed debris as the camera advances. Only the laser
  // and its splash pay out, so steering to a diamond is worthwhile.
  for(const side of [-1,1]){
    for(let k=1;k<N;k++){
      const j=side>0?k:N-1-k;
      const limit=front[j-side]-(1+Math.round(hash(j,front[j])));
      if(front[j]<limit){
        particles((j+.5)*cell,edge(j)-cell*.5,worlds.info(state.sector).colors[2],4);
        front[j]=limit;
      }
    }
  }
  specials.align();
  if(!total)return;
  payMining(total,rare,(cols[0]+.5)*cell,edge(cols[0]));
}
function payMining(total,rare,originX,originY){
  pickups.spawn(originX,originY);
  state.coins+=total;
  flash=1;
  if(elapsed>=nextAudio){
    tone(185,50,.135,.048,'triangle');nextAudio=elapsed+.12;
    if(rare)tone(990,1340,.24,.04);
  }
  const lastGain=gains[gains.length-1];
  if(lastGain&&lastGain.life>.66){
    lastGain.amount+=total;lastGain.rare||=rare;
  }else{
    popupSide*=-1;
    const x=clamp(state.x,125,W-125)+popupSide*64;
    gains.push({x,y:Math.min(shipY-65,originY+139),amount:total,rare,life:1});
  }
  levelUp();updateUI();
}
function levelUp(){
  while(state.xp>=goal()){
    const prev=tier();
    state.xp-=goal();state.level++;
    if(!(run.rewardNotice>elapsed))announce('Level '+state.level+(tier()>prev?'  •  '+['Scout','Striker','Elite'][tier()]+' rank!':'!'));
    chime(true);
  }
  updateUI();
}
function tick(dt){
  if(run.boss?.scene){reboot.step(run.boss,dt);return}
  elapsed+=dt;
  if(soundtrack.waiting)return;
  if(state.timer>0){
    state.timer=Math.max(0,state.timer-dt);
    if(!state.timer||Math.floor(elapsed*10)!==Math.floor((elapsed-dt)*10))updateUI();
  }
  const dx=Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
  const travel=dt*W*shipyard.current().speed/100*(run.signature?.boost?1.5:1);
  if(dx)steer(desired+dx*travel*.88);
  state.x+=clamp(desired-state.x,-travel*2.3,travel*2.3);
  if(run.phase==='ready')formations.update(dt);
  stepCombat(dt);
  const distance=Math.max(...state.front)-Math.min(5,H*.18/cell);
  if(!soundtrack.playing||!$('syncTrack').checked||!soundtrack.normal().bpm)state.scroll+=(Math.max(0,distance)-state.scroll)*(1-Math.exp(-dt*3.6));
  // Keep deep, boosted tunnels visible until the next descending row.
  state.scroll=Math.max(state.scroll,distance-Math.min(3,H*.09/cell));
  for(let i=0;i<N;i++){
    state.front[i]=Math.max(state.front[i],Math.floor(state.scroll+hash(i,344)*2));
  }
  specials.align();specials.tick(dt);
  flash=Math.max(0,flash-dt*4);
  for(const p of sparks){
    p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=390*dt;p.life-=dt;
  }
  for(const p of gains){p.life-=dt;p.y-=dt*63}
  for(const r of rings)r.life-=dt;
  gains=gains.filter(p=>p.life>0);
  sparks=sparks.filter(p=>p.life>0);
  rings=rings.filter(r=>r.life>0);
  if(active()&&elapsed-lastSave>1.5){save();lastSave=elapsed}
}

const stars=Array.from({length:143},(_,i)=>({
  x:hash(i,67)*W, y:hash(i,89), size:hash(i,91)*2.5+.5, color:['#ffffff','#acafff','#627dff','#bc86ff'][i%4]
}));
function halo(g,x,y,r,base){
  const grad=g.createRadialGradient(x,y,0,x,y,r);
  grad.addColorStop(0,base);grad.addColorStop(1,base.slice(0,7)+'00');
  g.fillStyle=grad;g.fillRect(x-r,y-r,2*r,2*r);
}
function sky(t){
  ctx.fillStyle='#080b21';ctx.fillRect(0,0,W,H);
  halo(ctx,W*.5,H*.72,360,'#19245388');
  ctx.fillStyle='#889fff0c';
  for(let i=0;i<W;i+=cell*2)ctx.fillRect(i+cell/2,0,1,H);
  for(let j=(state.scroll%2)*cell;j<H;j+=cell*2)ctx.fillRect(0,j,W,1);
  for(const s of stars){
    const y=(s.y*H+(reduceMotion?0:t*5*s.size))%H;
    ctx.globalAlpha=.52+.31*Math.sin(t*1.7+s.x);
    ctx.fillStyle=s.color;ctx.fillRect(s.x,y,s.size,s.size);
    if(s.size>2.83){
      ctx.fillRect(s.x+1,y-4,1,11);ctx.fillRect(s.x-4,y+1,11,1);
    }
  }
  ctx.globalAlpha=1;
}
function wall(t,ctx=field.getContext("2d")){
  for(let i=0;i<N;i++){
    const x=i*cell;
    let y=Math.round(edge(i));
    for(let j=state.front[i];y>0;j++,y-=cell){
      const id=rock(i,j);
      ctx.drawImage(worlds.tile(id,i+j),x,y-cell);
      if(gem(i,j)){
        ctx.drawImage(jewel,x,y-cell);
        const shine=Math.sin(t*3+j*36+i*12);
        if(shine>.6){
          ctx.fillStyle='#fff';
          ctx.fillRect(x+4,y-21,11,2);ctx.fillRect(x+9,y-25,2,10);
        }
      }
    }
  }
}
function beam(x,y,tx,ty,t,isCenter){
  ctx.save();
  ctx.globalCompositeOperation='lighter';
  ctx.lineCap='round';
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);
  const size=(isCenter?1:.6)+soundtrack.pulse*.37+flash*.2+(state.parts[0]-1)*.055;
  for(const [w,color,hot] of [[29,'#144cff28','#ff37002b'],[15,'#008cff6b','#ff601151'],[6.5,'#02dfff','#ffaf20'],[3,'#ecffff','#fffbe2']]){
    ctx.lineWidth=w*size;ctx.strokeStyle=boosted()?hot:color;ctx.stroke();
  }
  halo(ctx,tx,ty,36+flash*14,boosted()?'#ff8a21ed':'#32eaffc9');
  ctx.fillStyle='white';
  ctx.fillRect(tx-14,ty-1,28,2);
  ctx.fillRect(tx-4,ty-5,8,10);
  for(let i=0;i<10;i++){
    const u=(hash(i,33)+t*(.6+hash(i,55)))%1;
    ctx.fillStyle=i%2?'#ffffff':'#80faff';
    ctx.fillRect(x+(tx-x)*u+7*Math.sin(i*10+t*3),y+(ty-y)*u,2,5);
  }
  ctx.restore();
}
function effects(){
  for(const r of rings){
    ctx.globalAlpha=r.life*3;
    ctx.strokeStyle='#fffcd5';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(r.x,r.y,3+(.24-r.life)*135,0,Math.PI*2);ctx.stroke();
  }
  for(const p of sparks){
    ctx.fillStyle=p.color;ctx.globalAlpha=Math.min(1,p.life*4);
    if(p.fragment!==null)fleet.debris(p);
    else ctx.fillRect(p.x,p.y,p.size*Math.sqrt(p.life/p.max),p.size*Math.sqrt(p.life/p.max));
  }
  ctx.textAlign='center';ctx.lineJoin='round';
  for(const p of gains){
    ctx.globalAlpha=Math.min(1,p.life*2.6);
    ctx.fillStyle=p.damage?(p.rare?'#ffdd38':'#ffffff'):p.rare?'#b8fdff':'#ffe369';
    ctx.font=(p.rare?'bold 28px':'bold 23px')+' Oxanium';
    ctx.strokeStyle='#0a0925';ctx.lineWidth=5;
    ctx.strokeText((p.damage?'−':'+')+fmt(p.amount,true),p.x,p.y);
    ctx.fillText((p.damage?'−':'+')+fmt(p.amount,true),p.x,p.y);
  }
  ctx.globalAlpha=1;
}
function cockpit(t){
  const g=portrait;
  g.clearRect(0,0,200,200);
  halo(g,100,99,100,'#2094ffaa');
  g.strokeStyle='#4295ad88';g.lineWidth=2;
  g.setLineDash([9,8]);g.beginPath();g.arc(100,100,89,0,Math.PI*2);g.stroke();
  g.setLineDash([]);g.fillStyle='#75deff';
  for(let i=0;i<4;i++){
    g.fillRect(98,6,4,13);g.translate(100,100);g.rotate(Math.PI/2);g.translate(-100,-100);
  }
  drawShip(g,100,98,138,state.hull,t,false,state.mods[0]);
}
// Draw victory flight independently of the paused combat simulation.
const warpStars=Array.from({length:460},(_,i)=>{
  const a=hash(i,44)*Math.PI*2;
  return {x:Math.cos(a),y:Math.sin(a),phase:hash(i,23),speed:.46+hash(i,93)*.37,
    size:.4+hash(i,61)**3*2.3,color:['#9affff','#5daaff','#a781ff','#ffffff','#4388ff'][i%5]};
});
function hyperspeed(){
  const t=reduceMotion?0:run.warp;
  const lift=reduceMotion?1:1-(1-Math.min(1,t/1.15))**3;
  const beat=reduceMotion?0:soundtrack.warpPulse();
  const span=Math.min(W,H),reach=Math.hypot(W,H)*.74;
  const wide=clamp((W/H-.64)*1.45,0,1);
  const x=W/2+span*.036*Math.sin(t*.96),y=H*(.33-.18*wide)+span*.015*Math.sin(t*1.41);
  ctx.save();
  ctx.globalAlpha=lift;
  ctx.fillStyle='#03041b';ctx.fillRect(0,0,W,H);
  ctx.globalCompositeOperation='lighter';
  halo(ctx,x,y,reach*.74,'#331876ba');
  halo(ctx,x,y,span*.5,'#134ce6a0');
  halo(ctx,x,y,span*(.21+.035*beat),'#10bdffcc');
  // Project a constant stream of stars from depth, stretching nearer ones.
  ctx.translate(x,y);
  for(const star of warpStars){
    const z=(star.phase+t*star.speed)%1;
    const r=span*.025+reach*z**3.6;
    const tail=r*(1-(.14+.39*z+beat*.07)*lift);
    const dx=star.x*r,dy=star.y*r;
    if(Math.abs(dx)>.99*W||Math.abs(dy)>1.25*H)continue;
    ctx.lineWidth=star.size*(.26+z*z);
    ctx.strokeStyle=star.color;ctx.globalAlpha=lift*(.1+.82*z*z);
    ctx.beginPath();ctx.moveTo(star.x*tail,star.y*tail);ctx.lineTo(dx,dy);ctx.stroke();
  }
  for(let i=0;i<4;i++){
    const p=(t*.52+i/4)%1,r=span*(.045+.88*p**3);
    ctx.globalAlpha=lift*(1-p)*(.38+beat*.24);
    ctx.strokeStyle=i%2?'#65eaff':'#b398ff';
    ctx.lineWidth=1+3*p;
    for(let j=0;j<6;j++){
      const start=j*Math.PI/3+i*1.4+t*.27;
      ctx.beginPath();ctx.arc(0,0,r,start,start+.78);ctx.stroke();
    }
  }
  ctx.globalAlpha=lift;
  halo(ctx,0,0,span*(.115+.025*beat),'#abffff');
  ctx.scale(1,.045);halo(ctx,0,0,span*.44,'#4adaff');ctx.scale(1,1/.045);
  ctx.translate(-x,-y);
  const size=Math.min(119+tier()*9,H*.176);
  const sx=state.x+(W/2-state.x)*lift+span*.049*Math.sin(t*1.57);
  const cruise=Math.min(.555-.175*wide, .49+clamp((innerHeight-620)/300,0,1)*.065);
  const sy=shipY+(H*cruise-shipY)*lift+span*.012*Math.sin(t*2.3);
  ctx.translate(sx,sy);ctx.rotate(.06*Math.sin(t*1.57));
  halo(ctx,0,0,size*1.14,'#108cffb0');
  for(const side of (state.hull?[0,-1,1]:[0])){
    const len=size*(side ? .85 : 1.62)*(1+.08*Math.sin(t*27)+beat*.16);
    const px=side*size*.235,py=size*.37;
    const flame=ctx.createLinearGradient(px,py,px,py+len);
    flame.addColorStop(0,'#dcffff');flame.addColorStop(.24,'#21ccff');flame.addColorStop(1,'#513bff00');
    const w=size*(side ? .048 : .096);
    ctx.fillStyle=flame;ctx.beginPath();ctx.moveTo(px-w,py);ctx.lineTo(px+w,py);
    ctx.lineTo(px+side*len*.055,py+len);ctx.fill();
  }
  ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;
  drawShip(ctx,0,0,size,state.hull,t,true,state.mods[0]);
  ctx.restore();
}
function render(){
  mega.sync();
  if(run.warp!==undefined){
    if(!reduceMotion&&run.warp<1.15)sky(0);
    hyperspeed();return;
  }
  const t=reduceMotion?0:elapsed;
  const b=run.boss;
  if(run.moon){moon.draw(t);return}
  worlds.draw(b?.sector||state.sector,t);
  if(b?.scene){reboot.draw(b);return}
  const showcase=practice&&(!b||(run.phase==='boss'&&run.time===0));
  if(showcase){
    bossStage.stage({kind:0,hp:1,max:1,width:Math.min(292,H*.5),x:W/2,y:.315,
      phase:t*1.5,kick:0,snare:0,hit:0,flash:0,waves:[]});
  }else if(run.threat)threat.draw();
  else if(!b){if(formations.moving)formations.draw(t);else wall(t)}
  else if(b.end)finale.draw(b);
  else if(run.phase==='win')bossStage.nova(b);
  else bossStage.stage(b);
  const shipSize=Math.min(86+tier()*10,H*.14);
  const sx=clamp(state.x,shipSize*.5,W-shipSize*.5),
        sy=shipY+Math.sin(t*3)*3;
  const beat=b?0:soundtrack.pulse;
  if(beat>0){
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    ctx.globalAlpha=beat*.8;
    const color=weapons[state.weapon].color;
    halo(ctx,sx,sy,shipSize*1.6,color+'66');
    ctx.lineWidth=3;ctx.strokeStyle=color;
    ctx.beginPath();ctx.arc(sx,sy,shipSize*(1.04-.55*beat),0,Math.PI*2);ctx.stroke();
    ctx.restore();
  }

  if(!showcase)paintShots(sx,sy-shipSize*.42,t);
  effects();
  if(!b&&!showcase&&!run.threat){if(!formations.moving)specials.draw(t);specials.explosions()}
  halo(ctx,sx,sy-shipSize*.42,48,boosted()?'#ffad24b0':'#1ecfff98');
  if(run.phase==='ready'){
    ctx.save();
    ctx.lineWidth=4;ctx.lineJoin='round';ctx.lineCap='round';
    ctx.strokeStyle='#abcaef';ctx.globalAlpha=.65+.21*Math.sin(3*t);
    for(const s of [-1,1]){
      const x=sx+s*(shipSize*.9+Math.sin(t*3)*4);
      ctx.beginPath();ctx.moveTo(x,sy-9);ctx.lineTo(x+s*9,sy);ctx.lineTo(x,sy+9);ctx.stroke();
    }
    ctx.restore();
  }
  mega.draw(sx,sy);
  shipyard.effects(sx,sy);
  if(run.life>0){
    if(run.invuln>0)ctx.globalAlpha=.65+.32*Math.sin(t*21);
    drawShip(ctx,sx,sy,shipSize,state.hull,t,true,state.mods[0]);
    ctx.globalAlpha=1;specials.guard(sx,sy,shipSize,t);
    ctx.globalAlpha=1;
  }
  drawFlight(t);
  pickups.draw(t);
  drawHazards(t);
  if(b?.missiles)for(const p of run.projectiles)if(p.hunter)barrage.paint(p);
  if(b?.metal&&run.life>0&&active()){
    ctx.save();
    ctx.strokeStyle='#011027';ctx.lineWidth=5;
    ctx.beginPath();ctx.arc(sx,sy,8,0,Math.PI*2);ctx.stroke();
    ctx.fillStyle=run.invuln>0?'#ffcd66':'#67ffff';ctx.fill();ctx.restore();
  }
  if(!mobileView.matches)cockpit(t);
}
formations.reset();
specials.reset();
rhythm.reset();
pickups.reset();
soundtrack.bind();
if(practice){
  document.body.classList.add('practice');
  $('hint').lastChild.textContent='Drag to steer';
  $('musicLaunch').hidden=false;
  $('openArsenal').hidden=true;
}
armory.bind();
let last=performance.now();
function frame(now){
  const dt=Math.max(0,Math.min((now-last)/1000,.1));last=now;
  if(run.warp!==undefined&&!document.hidden&&!reduceMotion&&!$('dock').open){
    run.warp+=dt;
    render();
  }else if(!pause&&!document.hidden){
    // Substep long frames so a projectile cannot cross the hitbox in one update.
    const steps=Math.max(1,Math.ceil(dt*60));
    for(let k=0;k<steps&&!pause;k++)tick(dt/steps);
    render();
  }
  requestAnimationFrame(frame);
}
updateUI();
new ResizeObserver(resize).observe(field);
resize();
requestAnimationFrame(frame);

// Some touch browsers suppress the synthetic click after a fast swipe, or
// when a second thumb taps Overdrive while the first is still steering.
document.querySelectorAll('main button:not(#musicLaunch):not(#retryTrack):not(#silentFight)').forEach(button=>{
  button.addEventListener('touchend',event=>{
    if(!event.cancelable||button.disabled||!event.changedTouches.length)return;
    const {clientX:x,clientY:y}=event.changedTouches[0];
    if(!button.contains(document.elementFromPoint(x,y)))return;
    event.preventDefault();
    button.click();
  },{passive:false});
});
