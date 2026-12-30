'use strict';
// Coordinates stay normalized vertically so rotation doesn't change time to impact.
const moon=(()=>{
  const ground=.855;
  function start(){
    run.moon={incoming:[],elapsed:0,cooldown:1.1,charge:1,lastDrum:-2,kick:0,snare:0,
      pickup:null,nextDrop:5,dropIndex:0,wave:null,serial:0,hits:0,chain:0,blink:0,beam:null};
    rhythm.clear();
    if(!run.boss)announce('Tap bombs & missiles!',1650);
  }
  function ship(i,m){
    const wave=reduceMotion?0:Math.sin(m.elapsed*1.8+i)*23;
    return {x:W*(.235+i*.286)+wave,y:.188+.017*Math.cos(i*3+(reduceMotion?0:m.elapsed*2))};
  }
  function send(m,missile,offset){
    const i=m.serial++,side=i%3;
    const from=ship(side,m);
    const end=90+((i*3+state.sector)%5)*117;
    const duration=(missile?2.65:3.45)-.78*run.danger-.35*run.energy;
    m.incoming.push({missile,x:from.x,y:from.y+.045,x0:from.x,y0:from.y+.045,
      target:end,age:0,duration,bend:offset*(missile?42:19)});
  }
  // Rate-limit dense drum rolls without moving any shot off its musical cue.
  // Reserve enough charge for a short burst after a quieter passage.
  function attack(m,b,dt,grid){
    const kick=!!grid?.kick,snare=!!grid?.snare;
    m.kick=kick?1:Math.max(0,m.kick-dt*6);
    m.snare=snare?1:Math.max(0,m.snare-dt*7);
    if(kick||snare)m.lastDrum=m.elapsed;
    const fallback=grid?grid.down&&m.elapsed-m.lastDrum>1.15:
      Math.floor(m.elapsed*2)!==Math.floor((m.elapsed-dt)*2);
    if(b)return barrage(m,b,dt,grid,kick||snare||fallback);
    const rate=.72+1.12*run.danger+.77*run.energy;
    m.charge=Math.min(2.4,m.charge+dt*rate);
    const limit=5+Math.round(3*run.danger);
    if(m.cooldown>0||m.charge<1||m.incoming.length>=limit||!(kick||snare||fallback))return;
    const pair=kick&&snare&&m.charge>=2&&m.incoming.length+1<limit;
    const missile=snare?(!kick||(!pair&&m.serial%2===1)):fallback&&m.serial%3===1;
    send(m,missile,!pair&&m.serial%2?1:-1);
    if(pair)send(m,true,1);
    m.charge-=pair?2:1;
    m.cooldown=.29-.1*run.danger-.045*run.energy;
    tone(missile?540:260,114,.07,.014,'triangle');
  }

  // Each pair is a launch port and a destination, in lanes relative to center.
  const patterns=[
    ['FAN', [[-1,-2],[1,2]], [[-1,-1],[1,1]], [[0,0]]],
    ['CROSSFIRE', [[-1,2],[1,-2]], [[-1,1],[1,-1]], [[-1,-2],[1,2]]],
    ['SWEEP', [[-1,-2],[0,-1]], [[0,0]], [[0,1],[1,2]]],
    ['PINCH', [[-1,-2],[1,2]], [[-1,0],[1,0]], [[-1,2],[1,-2]]]
  ];
  function beginBoss(){
    const m=run.moon,b=run.boss;
    m.incoming=[];m.beam=null;m.cooldown=1.1;
    m.nextDrop=Math.min(m.nextDrop,m.elapsed+3);
    m.fight={round:0,volley:0,total:3,open:0,taps:0,pattern:Math.floor(b.sector/6)%patterns.length};
    b.y=.296;b.width=Math.min(H*.18,218);
    rhythm.clear();announce('Tap boss when shield drops',1450);
  }
  function barrage(m,b,dt,grid,cue){
    const f=m.fight;
    const enraged=b.hp<=b.max/2;
    if(f.open>0){
      f.open=Math.max(0,f.open-dt);
      if(!f.open){
        f.round++;f.pattern=(f.pattern+1)%patterns.length;
        f.volley=0;m.cooldown=.58;
        tone(270,90,.25,.06,'triangle');
      }
      return;
    }
    if(f.volley===f.total){
      if(m.incoming.length)return;
      // Keep a useful tap window even on very fast or very slow songs.
      f.open=f.window=clamp((grid?.period||.5)*5,2.2,3.2);
      f.taps=0;m.cooldown=0;
      particles(b.x,b.y*H,'#63ffdc',32);
      tone(395,1160,.31,.08,'triangle');
      return;
    }
    if(!reduceMotion)b.x=W/2+Math.sin(run.time*1.65)*62;
    if(m.cooldown>0||!cue)return;
    if(!f.volley)f.total=3+Number(enraged||run.danger>.65);
    const pattern=patterns[f.pattern],mirror=f.round%2?-1:1;
    const ports=pattern[f.volley+1]||[[-1,-2],[0,0],[1,2]];
    const duration=3.05-.66*run.danger-.22*run.energy-(enraged ? .2:0);
    for(const [port,lane] of ports){
      const x=b.x+port*mirror*b.width*.42,y=b.y+b.width*.32/H;
      m.incoming.push({missile:true,x,y,x0:x,y0:y,age:0,duration,
        bend:port*mirror*54,target:W/2+lane*mirror*117});
      particles(x,y*H,'#ff9845',8);
    }
    f.volley++;
    m.cooldown=.68-.23*run.danger-(enraged ? .1:0);
    tone(grid?.snare?480:240,55,.2,.06,'sawtooth');
  }
  function strike(m,b){
    const f=m.fight;
    if(!f.open||m.cooldown>0||f.taps>=6)return;
    f.taps++;m.cooldown=.115;
    m.beam={x:b.x,y:b.y*H,life:.13};
    hurtBoss(Math.ceil(b.max/(10+Math.round(10*run.danger))),b.x,true);
    if(f.taps===6)f.open=Math.min(f.open,.22);
  }

  function supplies(m,dt,grid){
    if(m.wave&&(m.wave.age+=dt)>.55)m.wave=null;
    if(m.pickup){
      m.pickup.age+=dt;
      if(m.pickup.age>=5)m.pickup=null;
    }
    if(m.pickup||m.elapsed<m.nextDrop)return;
    if(grid&&!grid.kick&&!grid.snare&&!grid.down&&m.elapsed<m.nextDrop+.6)return;
    const repair=m.dropIndex%2===0;
    const side=m.dropIndex%4<2?1:-1;
    m.pickup={repair,age:0,x:W/2+side*255,y:.57};
    m.dropIndex++;
    m.nextDrop=m.elapsed+8.5-2*run.danger;
  }

  function collect(m){
    const {repair,x,y}=m.pickup;
    if(repair&&run.life===maxLife()&&run.shield>=2)return;
    if(!repair&&!m.incoming.length)return;
    m.pickup=null;
    rhythm.stats.pickups++;
    if(repair){
      const heal=run.life<maxLife();
      if(heal)run.life++;else run.shield++;
      healthHUD();
      particles(x,y*H,'#52ffbf',26);
      tone(470,940,.24,.08,'triangle');
      announce(heal?'+1 base health':'+1 shield',720);
    }else{
      const targets=m.incoming.splice(0);
      m.wave={x,y,age:0};
      tone(180,32,.34,.13,'sawtooth');
      for(const p of targets){
        particles(p.x,p.y*H,'#ce8bff',18);
        rings.push({x:p.x,y:p.y*H,life:.24});
      }
      announce('Blast · '+targets.length+' stopped',750);
      credit(m,targets);
    }
  }

  function credit(m,targets){
    let reward=0;
    for(const p of targets){
      m.chain++;m.hits++;
      reward+=(p.missile?36:24)+Math.min(m.chain,10)*2;
    }
    state.coins+=reward;state.xp+=3*targets.length;rhythm.stats.points+=reward;
    levelUp();updateUI();
  }

  function step(dt,grid){
    const m=run.moon,b=run.boss;
    m.elapsed+=dt;m.cooldown-=dt;m.blink=Math.max(0,m.blink-dt);
    if(m.beam&&(m.beam.life-=dt)<=0)m.beam=null;
    if(b){
      b.width=Math.min(H*.18,218);b.hit=Math.max(0,b.hit-dt);
    }
    attack(m,b,dt,grid);
    supplies(m,dt,grid);
    for(const p of m.incoming){
      p.age+=dt;
      const u=Math.min(1,p.age/p.duration);
      p.x=p.x0+(p.target-p.x0)*u+Math.sin(Math.PI*u)*p.bend;
      p.y=p.y0+(ground-p.y0)*u*(.64+.36*u);
      if(u===1){
        m.chain=0;m.blink=.32;
        particles(p.target,H*ground,'#ff7251',36);
        if(run.shield)run.shield--;else run.life--;
        tone(145,35,.26,.16,'sawtooth');healthHUD();
        if(!run.life){conclude(false);break}
      }
    }
    m.incoming=m.incoming.filter(p=>p.age<p.duration);
    healthHUD();
  }
  function tap(e){
    if(!active()||pause||soundtrack.waiting)return;
    const m=run.moon,box=field.getBoundingClientRect();
    const x=(e.clientX-box.left)*W/box.width,y=(e.clientY-box.top)*H/box.height;
    let nearest=-1,range=Math.max(48,30*W/box.width);
    const item=m.pickup;
    const pickDist=item?Math.hypot(x-item.x,y-item.y*H):Infinity;
    m.incoming.forEach((p,i)=>{
      const dist=Math.hypot(x-p.x,y-p.y*H);
      if(dist<range){range=dist;nearest=i}
    });
    if(pickDist<range)return collect(m);
    const b=run.boss;
    if(b&&m.fight.open&&Math.hypot(x-b.x,y-b.y*H)<Math.max(range,b.width*.64))return strike(m,b);
    if(nearest<0)return;
    const p=m.incoming.splice(nearest,1)[0],py=p.y*H;
    m.beam={x:p.x,y:py,life:.15};
    particles(p.x,py,'#62ffec',24);rings.push({x:p.x,y:py,life:.24});
    tone(460+m.chain%8*44,1140,.12,.07,'triangle');
    credit(m,[p]);
  }
  function rect(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(x,y,w,h)}
  function oval(c,x,y,w,h){
    ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.fill();
  }
  function colony(m){
    const y=ground*H;
    ctx.save();ctx.translate(0,y);ctx.scale(1,Math.min(1,H/860));
    halo(ctx,W/2,40,380,'#829aff66');
    oval('#bbdcff',324,254,740,267);oval('#696892',324,264,740,270);
    oval('#34385f',324,302,760,281);
    for(let j=0;j<26;j++){
      const x=hash(j,19)*W,h=40+hash(j,33)*160,w=6+hash(j,17)*43;
      oval('#777ca4',x,h,w,w*.22);oval('#1d2548',x,h-3,w,w*.22);
    }
    rect('#191e43',32,-10,584,36);rect('#838fc4',32,-10,584,6);
    for(let i=0;i<5;i++){
      const x=90+117*i,s=i===2?1.28:.88;
      ctx.save();ctx.translate(x,0);ctx.scale(s,s);
      rect('#141634',-31,-65,5,54);rect('#ff617e',-33,-70,9,9);
      oval('#162249',0,-8,47,44);oval('#83efff',0,-9,42,39);
      oval('#1962a1',0,-6,40,35);oval('#46c4eb',-12,-28,15,6);
      for(const dx of [-21,0,21])rect('#313762',dx-2,-39+Math.abs(dx)*.42,5,39);
      rect('#111831',-49,-14,98,39);rect('#c8d7ff',-48,-14,96,8);
      rect('#606ca3',-42,-6,84,22);
      for(let k=-3;k<=3;k++)rect(m.blink?'#ff7251':'#ffe897',k*11-3,0,6,9);
      rect('#151c42',-51,17,102,9);
      ctx.restore();
    }
    ctx.restore();
    if(run.shield){
      ctx.strokeStyle='#5ffbff';ctx.lineWidth=4;ctx.beginPath();
      ctx.ellipse(324,y,352,Math.min(115,H*.13),0,Math.PI,2*Math.PI);ctx.stroke();
    }
    ctx.textAlign='center';ctx.fillStyle='#eef6ff';ctx.font='23px Russo';
    if(m.fight&&H<1200&&!m.fight.open&&active())return;
    ctx.fillText('MOON BASE   /   '+m.hits+' STOPPED'+(run.shield?'   +'+run.shield+' SHIELD':''),324,H*.948);
  }
  function exhaust(p){
    // Sample the same curve as the missile so crossing paths remain readable.
    ctx.save();ctx.lineCap='round';ctx.strokeStyle=p.bend>0?'#ff7843':'#ffcd62';
    let x=p.x,y=p.y*H;
    for(let i=1;i<=9;i++){
      const u=Math.max(0,p.age/p.duration-i*.025);
      ctx.beginPath();ctx.moveTo(x,y);
      x=p.x0+(p.target-p.x0)*u+Math.sin(Math.PI*u)*p.bend;
      y=H*(p.y0+(ground-p.y0)*u*(.64+.36*u));
      ctx.globalAlpha=(10-i)*.068;ctx.lineWidth=11-i;
      ctx.lineTo(x,y);ctx.stroke();
      if(!u)break;
    }
    ctx.restore();
  }
  function paint(p){
    const y=H*p.y,c=p.missile?'#ff8d3b':'#ff437c';
    ctx.save();ctx.translate(p.x,y);ctx.scale(Math.min(1,H/710),Math.min(1,H/710));
    halo(ctx,0,0,68,c+'91');
    ctx.strokeStyle=c;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,36+soundtrack.pulse*3,0,Math.PI*2);ctx.stroke();
    if(p.missile){
      ctx.rotate(-Math.atan2(p.target-p.x0+Math.PI*p.bend*Math.cos(Math.PI*p.age/p.duration),(ground-p.y0)*H));
      rect('#ff6922',-7,-51,14,38);rect('#fff396',-4,-44,8,27);
      rect('#fb5126',-18,-22,36,13);rect('#191938',-12,-23,24,45);
      rect('#ffe6bd',-9,-20,18,35);rect('#ff552a',-9,5,18,11);rect('#ffac49',-5,16,10,8);
    }else{
      rect(c,-2,-57,4,40);oval('#ff87a1',0,-54,5,5);
      oval('#180c28',0,0,25,25);oval('#b61148',0,0,21,21);
      oval('#ff4174',-3,-3,17,17);rect('#fff7cc',-4,-14,8,15);rect('#fff7cc',-4,6,8,7);
    }
    ctx.restore();
  }
  function drawPickup(item){
    const {repair,x,y,age}=item,c=repair?'#61ffb2':'#d299ff';
    ctx.save();ctx.translate(x,y*H);
    const scale=Math.min(1,H/630)*(reduceMotion?1:1+.06*soundtrack.pulse);
    ctx.scale(scale,scale);
    halo(ctx,0,0,74,c+'aa');
    ctx.beginPath();
    for(let i=0;i<6;i++)ctx.lineTo(40*Math.cos(i*Math.PI/3),40*Math.sin(i*Math.PI/3));
    ctx.closePath();ctx.fillStyle=repair?'#053432':'#351258';ctx.fill();
    ctx.strokeStyle=c;ctx.lineWidth=4;ctx.stroke();
    ctx.beginPath();ctx.arc(0,0,47,-Math.PI/2,-Math.PI/2+2*Math.PI*(1-age/5));ctx.stroke();
    if(repair){
      rect(c,-20,-7,40,14);rect(c,-7,-20,14,40);
      rect('#e3fff9',-17,-4,34,8);rect('#e3fff9',-4,-17,8,34);
    }else{
      ctx.beginPath();
      for(let i=0;i<16;i++){
        const r=i%2?10:26;
        ctx.lineTo(r*Math.cos(i*Math.PI/8),r*Math.sin(i*Math.PI/8));
      }
      ctx.closePath();ctx.fillStyle='#ffeaff';ctx.fill();
    }
    ctx.font='19px Russo';ctx.textAlign='center';
    rect('#080c27ed',-48,52,96,27);ctx.fillStyle=c;
    ctx.fillText(repair?'REPAIR':'BLAST',0,73);
    ctx.restore();
  }
  function drawCommander(m,b,t){
    const f=m.fight,open=f.open>0,r=b.width*.59;
    const c=open?'#69ffda':'#ff596d';
    ctx.save();ctx.translate(b.x,b.y*H);
    halo(ctx,0,0,r*1.75,c+'66');
    fleet.commander(b,ctx,0,0,b.width,reduceMotion?0:t,false,b.hit/.15);
    if(active()){
      const arc=(radius,start,length,color,width)=>{
        ctx.beginPath();ctx.arc(0,0,radius,start,start+length);
        ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();
      };
      const turn=Math.PI*2;
      if(open){
        arc(r,-Math.PI/2,turn,'#153345',9);
        arc(r,-Math.PI/2,turn*f.open/f.window,c,7);
        for(let i=0;i<6;i++)rect(i<f.taps?'#fff':c+'55',i*24-70,r+15,20,7);
      }else{
        oval('#ff40651c',0,0,r,r);
        arc(r,0,turn,c+'77',3);
        for(let i=0;i<10;i++)arc(r+5,i*turn/10+(reduceMotion?0:run.time*.7),.46,c,5);
      }
      for(let i=0;i<4;i++){
        const d=r+(open?12:2)+soundtrack.pulse*6;
        rect(c,-12,-d,24,4);rect(c,-2,-d,4,13);ctx.rotate(Math.PI/2);
      }
    }
    ctx.restore();
    if(!active())return;
    ctx.save();ctx.translate(open?b.x:W/2,open?b.y*H+r+52:H<1200?H*.94:b.y*H-r-38);
    const label=open?'TAP BOSS':f.volley===f.total?'CLEAR MISSILES':
      'WAVE '+(f.round+1)+'  /  '+patterns[f.pattern][0];
    ctx.font='24px Russo';ctx.textAlign='center';ctx.textBaseline='middle';
    const w=ctx.measureText(label).width/2+22;
    rect('#070e24ef',-w,-21,w*2,42);
    for(const side of [-1,1])rect(c,side*w-2,-21,4,42);
    ctx.fillStyle=c;ctx.fillText(label,0,1);ctx.restore();
  }
  function draw(t){
    const m=run.moon,b=run.boss;
    sky(t);ctx.save();
    const palette=worlds.info(b?.sector||state.sector).colors;
    halo(ctx,106,H*.44,316,palette[2]+'75');
    oval(palette[2],90,H*.43,117,117);oval(palette[0],110,H*.44,116,116);
    if(!reduceMotion){
      if(m.kick)halo(ctx,W/2,ground*H,320*m.kick,'#ff47784d');
      if(m.snare)halo(ctx,W/2,H*.22,230*m.snare,'#ff962c69');
    }
    colony(m);
    if(b&&b.hp>0)drawCommander(m,b,t);
    else if(!b)for(let i=0;i<3;i++){
      const pos=ship(i,m);
      fleet.hull(ctx,pos.x,pos.y*H,Math.min(H*.12,112),i,state.sector,soundtrack.pulse);
    }
    if(m.beam){
      const a=m.beam;
      ctx.globalAlpha=Math.min(1,a.life*9);
      for(const [width,c] of [[12,'#4bffff66'],[4,'#dbffff']]){
        ctx.strokeStyle=c;ctx.lineWidth=width;ctx.beginPath();ctx.moveTo(324,H*ground-30);
        ctx.lineTo(a.x,a.y);ctx.stroke();
      }
      ctx.globalAlpha=1;
    }
    if(b&&!reduceMotion)for(const p of m.incoming)exhaust(p);
    for(const p of m.incoming)paint(p);
    if(m.wave&&!reduceMotion){
      ctx.save();
      ctx.globalAlpha=1-m.wave.age/.55;ctx.strokeStyle='#e8c7ff';ctx.lineWidth=7;
      ctx.beginPath();ctx.arc(m.wave.x,m.wave.y*H,Math.hypot(W,H)*m.wave.age/.55,0,2*Math.PI);ctx.stroke();
      ctx.restore();
    }
    effects();
    if(m.pickup&&active())drawPickup(m.pickup);
    if(m.blink)rect('#ff3355'+Math.round(m.blink*100).toString(16).padStart(2,'0'),0,H*.78,W,H*.22);
    ctx.restore();
  }
  return {start,step,tap,draw,beginBoss};
})();
