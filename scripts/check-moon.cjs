// Run with node scripts/check-moon.cjs. Drive actual tap handlers in canvas units.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(__dirname+'/../public/moon.js','utf8');
const noop=()=>{};
for(let sector=5;sector<=665;sector+=6){
  const run={boss:{sector,hp:1800,max:1800,x:324,hit:0},time:0,life:5,danger:sector/666,energy:.8};
  const api=vm.runInNewContext(source+';moon',{
    run,W:648,H:1200,reduceMotion:sector===5,pause:false,active:()=>true,
    soundtrack:{},state:{sector,coins:0,xp:0},rhythm:{clear:noop,stats:{points:0}},
    clamp:(n,a,b)=>Math.min(b,Math.max(a,n)),particles:noop,tone:noop,announce:noop,
    healthHUD:noop,updateUI:noop,levelUp:noop,rings:[],
    field:{getBoundingClientRect:()=>({left:0,top:0,width:648,height:1200})},
    hurtBoss:points=>run.boss.hp-=points
  });
  api.start();api.beginBoss();
  const m=run.moon,b=run.boss,f=m.fight;
  const tap=p=>api.tap({clientX:p.x,clientY:p.y*1200});
  const patterns=new Set();
  for(let frame=1;frame<3600&&b.hp>0;frame++){
    const grid=sector===5?null:{period:.5,kick:frame%30===0,snare:frame%30===14};
    run.time+=1/60;api.step(1/60,grid);
    if(f.open){
      assert.equal(m.incoming.length,0);
      if(frame%10===0)tap(b);
    }else{
      const hp=b.hp;
      tap(b);
      for(const p of [...m.incoming]){
        assert(p.missile);
        if(grid&&p.age<=1/60)assert(grid.kick||grid.snare);
        if(p.age>.45)tap(p);
      }
      assert.equal(b.hp,hp);
      patterns.add(f.pattern);
    }
  }
  assert(b.hp<=0&&run.life===5);
  assert(patterns.size>=2);
  if(sector===665)assert.equal(patterns.size,4);
}
console.log('111 Moon Base encounters passed');
