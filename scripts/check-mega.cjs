const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const noop=()=>{};
const meter={dataset:{},classList:{toggle:noop},style:{setProperty:noop},querySelector:()=>({})};
const run={time:1,charge:0,intercept:0,wave:0,lastKills:0,invuln:0,fire:[],lanes:[{}],projectiles:[],drones:[{hp:50}]};
const env={run,state:{x:324,hull:0},pause:false,soundtrack:{},active:()=>true,
  document:{getElementById:()=>meter},rhythm:{stats:{kills:0}},tone:noop,particles:noop,
  announce:noop,clamp:(x,l,h)=>Math.max(l,Math.min(h,x)),H:1210,W:648,N:27,cell:24,shipY:1000,
  hitDrone:(d,n)=>{d.hp-=n;env.rhythm.stats.kills++},mine:noop,hurtBoss:n=>run.boss.hp-=n};
const source=['fleet','mega'].map(f=>fs.readFileSync(__dirname+'/../public/'+f+'.js','utf8')).join('\n');
const {mega,shipyard}=vm.runInNewContext(source+'\n;({mega,shipyard})',env);
for(let i=0;i<40;i++)mega.step(.5,{down:true});
assert.equal(Math.round(run.charge),86);
assert(!mega.fire());
env.rhythm.stats.kills=5;
mega.step(.01,{down:false});
assert.equal(run.charge,100);
for(const key of ['moon','threat']){
  run[key]=true;assert(!mega.fire());run[key]=false;
}
env.pause=true;assert(!mega.fire());env.pause=false;
assert(mega.fire());assert(!mega.fire());
assert.equal(run.drones[0].hp,0);assert.equal(run.lanes.length,0);
mega.step(1,null);assert.equal(run.charge,3);
run.charge=100;run.boss={hp:1000,max:1000,scene:true};
assert(!mega.fire());run.boss.scene=false;assert(mega.fire());assert.equal(run.boss.hp,840);
for(const [i,ship] of shipyard.roster.entries()){
  assert([0,1,2,3].includes(ship.primary));
  env.state.hull=i;run.intercept=0;
  run.projectiles=Array.from({length:5},()=>({x:324,y:.75,delay:0,alive:true}));
  mega.step(.01,null);mega.step(.01,null);
  assert.equal(run.projectiles.length,ship.guard==='Flak'?1:ship.guard?4:5);
}
console.log('Mega charge, firing, phase guards and 14 defense loadouts passed');
