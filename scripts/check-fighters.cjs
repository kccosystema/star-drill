const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(__dirname+'/../public/'+f+'.js','utf8');
const noop=()=>{};
const env={state:{x:324,coins:0,xp:0},soundtrack:{pulse:0},W:648,H:1150,
  clamp:(x,l,h)=>Math.max(l,Math.min(h,x)),particles:noop,levelUp:noop,tone:noop,
  pickups:{spawn:noop},rings:[],rhythm:{kill:noop},releaseOrb(){env.shots++}};
const api=vm.runInNewContext(read('worlds').split('const worlds')[0]+'\n'+read('fighters')+
  '\n;({spawnFlight,updateDrones,hitDrone,campaign})',env);
const kinds=new Set();
for(const sector of [1,3,4,7,13,19,25,31,664]){
  const cap=sector<4?3:sector<30?4:5;
  env.state.sector=sector;
  for(let volley=1;volley<=6;volley++){
    const r=env.run={energy:.85,danger:api.campaign.difficulty(sector),volley,drones:[],lanes:[]};
    env.shots=0;
    api.spawnFlight(cap,324,null);
    const originals=r.drones.slice();
    for(const d of originals){kinds.add(d.kind);api.hitDrone(d,5,'#fff')}
    for(let frame=0;frame<45*60;frame++){
      if(frame&&frame%120===0)api.spawnFlight(cap,324,null);
      api.updateDrones(1/60,null);
      assert.equal(r.drones.length,cap);
      for(const d of originals){
        assert(r.drones.includes(d)&&d.hp===d.max-5);
        assert(d.x>0&&d.x<648&&d.y>0&&d.y<.7);
      }
    }
    assert(env.shots+r.lanes.length>cap*3);
    api.hitDrone(originals[0],100,'#fff');
    api.updateDrones(.01,null);
    assert.equal(r.drones.length,cap-1);
    api.spawnFlight(cap,324,null);
    assert.equal(r.drones.length,cap);
    assert(!r.drones.includes(originals[0]));
  }
}
assert.equal(kinds.size,6);
console.log('All six fighter types persisted for 45 seconds, rearmed and kept damage until killed.');
