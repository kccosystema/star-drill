const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=f=>fs.readFileSync(__dirname+'/../public/'+f+'.js','utf8');
const state={paint:{},ownedShips:[],mods:Array(7).fill(0),sector:1,x:324};
const noop=()=>{};
let volleys,mined;
const context={
  state,run:{},Image:class{},W:648,H:1200,shipY:1000,cell:24,N:27,
  clamp:(n,l,h)=>Math.max(l,Math.min(n,h)),campaign:{moon:()=>false},
  particles:noop,announce:noop,tone:noop,edge:()=>450,active:()=>true,
  rings:[],rhythm:{volley:()=>volleys++},fireWeapon:noop,
  formations:{moving:false},mine:cols=>mined+=cols.length,
  hitDrone:(d,p)=>d.hp-=p,hurtBoss:p=>context.run.boss.hp-=p
};
const {yard,maxLife,weaponBonus}=vm.runInNewContext(read('fleet')+'\n'+
  read('game').split('const maxLife=')[1].split('if(!sectorSongs')[0].replace(/^/,'const maxLife=')+
  '({yard:shipyard,maxLife,weaponBonus})',context);
assert.equal(yard.roster.length,14);
assert.equal(yard.paints.length,5);
for(let i=3;i<yard.roster.length;i++){
  state.hull=i;
  assert(!yard.owned(i));
  assert.equal(maxLife(),yard.current().hp);
  for(const boss of [false,true]){
    const r=context.run={time:1,shield:0,drones:[{x:324,y:.5,hp:1000}],projectiles:[{x:325,y:.7}],boss:boss?{x:324,width:170,y:.2,hp:10000}:null};
    volleys=mined=0;
    const beat=(kick=false,snare=false)=>{r.time+=.5;yard.combatStep(.5,{down:true,kick,snare})};
    const dmg=()=>boss?10000-r.boss.hp:1000-r.drones[0].hp;
    const step=n=>{for(let j=0;j<n;j++)beat()};
    switch(yard.current().name){
      case 'Bob':step(4);assert.equal(r.signature.boost,1);break;
      case 'Challenger':assert.equal(weaponBonus(1),weaponBonus(0)*1.5);break;
      case 'Dispatcher':step(3);assert.equal(volleys,1);break;
      case 'Executioner':beat(true);assert(r.signature.fx[0].x<324);beat(false,true);assert(r.signature.fx[0].x>324);break;
      case 'Imperial':step(60);assert.equal(r.shield,2);break;
      case 'Insurgent':step(5);assert(dmg()>50);if(!boss)assert.equal(mined,5);break;
      case 'Omen':step(4);assert(dmg()>50);if(!boss)assert.equal(mined,2);break;
      case 'Pancake':step(8);assert.equal(r.projectiles.length,0);break;
      case 'Spitfire':step(2);assert.equal(r.signature.fx.length,2);assert(dmg()>0);break;
      case 'Striker':step(3);assert.equal(r.signature.fx.length,2);if(!boss)assert.equal(mined,4);break;
      case 'Zenith':step(7);assert.equal(dmg(),0);beat();assert(dmg()>180);break;
      default:assert.fail(yard.current().name);
    }
  }
}
console.log('11 ship abilities passed in mining and boss modes');
