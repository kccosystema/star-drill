'use strict';
function spawnFlight(count,aim,grid){
  const unlocked=campaign.roster(state.sector);
  // One slot per armed fighter and its echo. A wave can only fill vacant
  // slots or recharge survivors, never replace a ship or reset its health.
  const capacity=state.sector<4?3:state.sector<30?4:5;
  const width=(W-44)/capacity;
  const slots=Array.from({length:capacity},(_,i)=>22+(i+.5)*width);
  const free=slots.filter(x=>!run.drones.some(d=>d.slot===x));
  const ready=run.drones.filter(d=>d.hp>0&&d.shot&&!d.follow)
    .sort((a,b)=>(b.age-b.fired)-(a.age-a.fired));
  const warmup=.98-.49*run.energy;
  const charge=grid?grid.untilBeat(warmup,.34):warmup;
  for(let i=0;i<count;i++){
    const spacing=W/count;
    if(!free.length){
      const d=ready.shift();
      if(!d)break;
      d.shot=false;d.windup=d.age;
      d.charge=d.age+charge+(d.kind===4 ? .56:0);
      continue;
    }
    const target=(aim+i*spacing)%W;
    free.sort((a,b)=>Math.abs(a-target)-Math.abs(b-target));
    const slot=free.shift();
    const echoX=slots[(slots.indexOf(slot)+Math.floor(capacity/2))%capacity];
    // Introduce one specialist at a time and keep the rest of the wave readable.
    const special=unlocked>3&&i===0&&run.volley%2===0;
    const kind=special?3+((Math.floor(run.volley/2)-1+state.sector-1)%(unlocked-3)):(run.volley+i+state.sector)%Math.min(3,unlocked);
    const sign=(i+run.volley)%2?1:-1;
    const start=clamp(slot+sign*width*.32,52,W-42);
    const hp=12+Math.round(23*run.danger)+[0,2,4,2,4,0][kind];
    run.drones.push({x:start,y:.39,slot,echoX,kind,start,sign,age:0,hit:0,charge:kind===4?charge+.56:charge,
      hp,max:hp,windup:0,phase:i*1.7+slot*.01,shot:false});
  }
}
function updateDrones(dt,grid){
  const power=run.energy,danger=run.danger;
  for(const d of run.drones){
    if(d.hp<=0)continue;
    d.age+=dt;d.hit=Math.max(0,d.hit-dt);
    d.phase+=dt*(1.25+power*2.35+soundtrack.pulse*.7);
    const approach=clamp(d.age/Math.min(d.charge,.64-.29*power),0,1);
    d.x=clamp(d.start+(d.slot-d.start)*approach+Math.sin(d.phase)*d.sign*(17+24*power),38,W-38);
    d.y=.365+.12*approach+.023*Math.sin(d.phase+1.2)+.013*soundtrack.pulse;
    if(d.kind===4){
      d.x=d.start+(d.slot-d.start)*approach;
      d.y=.415;
    }else if(d.kind===5){
      const sweep=(1-Math.cos(Math.max(0,d.age-.16)*Math.PI/1.75))/2;
      d.x=40+(W-80)*(d.sign>0?sweep:1-sweep);
      d.y=.56+.055*Math.sin(sweep*Math.PI);
    }
    if(!d.shot&&d.age>=d.charge-(grid?.down ? .06 : 0)){
      const target=clamp(d.slot*.78+state.x*.22,34,W-34);
      const duration=1.32-.46*power-.22*danger;
      if(d.kind===3){
        for(const dir of [-1,1])releaseOrb(d.x,d.y,target+dir*82,duration);
      }else if(d.kind===4){
        run.lanes.push({x:d.slot,width:78,warn:.82,delay:0,life:.24});
      }else if(d.kind===5){
        releaseOrb(d.x,d.y,d.x,duration);
        d.follow=d.age+(grid?grid.untilBeat(.46,.3):.46);
      }else releaseOrb(d.x,d.y,target,duration);
      d.shot=true;d.fired=d.age;
    }
    if(d.follow&&d.age>=d.follow){
      releaseOrb(d.x,d.y,d.x,1.08-.26*power);
      d.follow=0;
    }
  }
  run.drones=run.drones.filter(d=>d.hp>0);
}
// Pair each live fighter with a hologram. Its trail and shot are painted only,
// so it cannot damage the pilot, block a shot, attract rockets or pay coins.
function drawEcho(d,t){
  const w=Math.min(59,H*.105),side=d.sign;
  const x=d.echoX+16*Math.sin(t*3+d.slot);
  const y=(.312+.021*Math.cos(d.phase))*H+w*.16*Math.cos(t*4+d.slot);
  ctx.save();ctx.translate(x,y);
  ctx.fillStyle='#041331d9';ctx.beginPath();ctx.arc(0,0,w*.58,0,Math.PI*2);ctx.fill();
  ctx.globalAlpha=.92;
  if(!fleet.hull(ctx,0,0,w,d.kind,state.sector,1))drawDrone(ctx,0,0,w,d.kind,t,0);
  ctx.fillStyle='#30ecff66';
  for(let j=-.43*w;j<w*.46;j+=6)ctx.fillRect(-w*.45,j,w*.9,2);
  ctx.globalAlpha=1;ctx.strokeStyle='#61edff';ctx.lineWidth=3;
  ctx.beginPath();ctx.arc(0,0,w*.57,0,Math.PI*2);ctx.stroke();
  if(!reduceMotion){
    const travel=(d.age-d.charge+.13)/.91;
    if(travel>0&&travel<1){
      ctx.globalAlpha=1-travel*travel;
      ctx.translate(side*travel*60,travel*H*.47+w/2);
      ctx.strokeStyle='#60faff';ctx.lineWidth=3;
      ctx.beginPath();ctx.ellipse(0,0,7,13,0,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle='#43eeff77';ctx.fillRect(-2,-45,4,31);
    }
  }
  ctx.restore();
}
function drawFlight(t){
  for(const d of run.drones)if(d.hp>0)drawEcho(d,t);
  for(const d of run.drones){
    if(d.hp<=0)continue;
    const y=d.y*H,w=Math.min(H*.128,72);
    halo(ctx,d.x,y,w*.95,'#0c041efe');
    ctx.save();
    ctx.fillStyle='#0d0928c9';ctx.beginPath();ctx.ellipse(d.x,y,w*.58,w*.45,0,0,Math.PI*2);ctx.fill();
    if(!fleet.hull(ctx,d.x,y,w,d.kind,state.sector,Math.max(.5,d.hit/.14,soundtrack.pulse)))drawDrone(ctx,d.x,y,w,d.kind,t,d.hit/.14);
    // Red brackets stay visible while the armed fighter is alive.
    ctx.strokeStyle='#ff4164';ctx.lineWidth=4;
    for(const side of [-1,1]){
      ctx.beginPath();ctx.moveTo(d.x+side*w*.36,y-w*.41);
      ctx.lineTo(d.x+side*w*.56,y-w*.22);ctx.lineTo(d.x+side*w*.56,y+w*.18);ctx.stroke();
    }
    if(d.hp<d.max){
      ctx.fillStyle='#0b1128';ctx.fillRect(d.x-w*.36,y-w*.63,w*.72,6);
      ctx.fillStyle='#ff6778';ctx.fillRect(d.x-w*.36,y-w*.63,w*.72*d.hp/d.max,5);
    }
    if(!d.shot){
      ctx.fillStyle='#ff2152';
      const a=w*.23;
      ctx.fillRect(d.x-a,y+w*.51,2*a,4);
      ctx.fillStyle='#fffbce';ctx.fillRect(d.x-a,y+w*.51,2*a*Math.min(1,(d.age-d.windup)/(d.charge-d.windup)),4);
    }
    ctx.restore();
  }
}
function lockDrone(x,range){
  let nearest=null;
  for(const d of run.drones){
    if(d.hp<=0||Math.abs(d.x-x)>range)continue;
    nearest=d;range=Math.abs(d.x-x);
  }
  return nearest;
}
function hitDrone(d,power,color){
  if(!d||d.hp<=0)return;
  d.hp-=power;d.hit=.14;
  particles(d.x,d.y*H,color,d.hp>0?6:26);
  if(d.hp<=0){
    rings.push({x:d.x,y:d.y*H,life:.24});
    pickups.spawn(d.x,d.y*H);
    state.coins+=12+state.sector;state.xp+=5;rhythm.kill();
    tone(180,48,.16,.09,'triangle');
    levelUp();
  }
}
