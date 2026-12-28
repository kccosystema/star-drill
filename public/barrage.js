'use strict';
// Scorch's guns use the recording's onset timestamps. The beat grid controls
// movement and phrasing, never a cooldown on the individual drum hits.
const barrage=(()=>{
  const colors=['#ff5324','#ff2c92','#fa9626'];
  const sprites=[];
  function sprite(i){
    const color=colors[i];
    const c=document.createElement('canvas');c.width=c.height=64;
    const g=c.getContext('2d');
    halo(g,32,32,32,color+'c0');
    for(const [r,fill] of [[11,'#29082f'],[9,color],[6,i===1?'#ffade6':'#ffe764'],[3,'#fff']]){
      g.fillStyle=fill;g.beginPath();
      if(i===1){g.moveTo(32,32-r*1.45);g.lineTo(32+r,32);g.lineTo(32,32+r*1.45);g.lineTo(32-r,32)}
      else g.arc(32,32,r,0,2*Math.PI);
      g.fill();
    }
    return c;
  }
  function track(b,dt,grid){
    const raw=grid?.t??run.time;
    // Audio can wrap, stall on pause or span several hits in a single frame.
    const last=b.lastAudio??0;
    const now=raw<last&&last-raw<.3?last:raw;
    const delta=now<last?now:now-last;
    b.seconds=(b.seconds||0)+delta;
    b.lastAudio=now;
    b.impacts??=[];
    b.impacts=b.impacts.filter(v=>b.seconds-v.at<.32);
    for(const type of [0,1]){
      const lane=firstBossTrack.drums[type];
      const start=percussion.upper(lane,1000*Math.max(now-.32,now<last?0:last));
      const end=percussion.upper(lane,now*1000);
      for(let i=start;i<end;i++){
        const age=now-lane[i]/1000;
        const side=i%2?1:-1;
        b.impacts.push({at:b.seconds-age,side,type});
        if(b.seconds-age<.7)continue;
        fire(b,type,i,age,side);
      }
    }
    // Bass rests leave space for larger, clearly separated downbeat fans.
    if((grid?grid.down:b.fallback!==Math.floor(now*3.33))&&now>.85){
      const index=grid?.beat??Math.floor(now*3.33);
      b.fallback=index;
      if(index%4===0||b.seconds-(b.lastVolley||0)>.4)fire(b,2,index,0,1);
    }
  }
  function fire(b,type,index,age,side){
    const at=b.seconds-age,hard=b.hp<=b.max/2;
    const count=[hard?6:4,hard?9:7,hard?12:10][type];
    const travel=[1.08,1.34,1.53][type]-(hard ? .09 : 0);
    const turn=at*2.55;
    const gap=W*.5+Math.sin((at+travel)*1.72)*211;
    b.flash=1;b.lastVolley=at;run.volley++;
    for(let i=0;i<count;i++){
      const f=i/(count-1),d=i%2?-1:1;
      const wing=type===1?0:type===0?side:d;
      const x=b.x+wing*b.width*.38;
      const y=b.y+(wing ? .08 : .14)*b.width/H;
      let target,bend;
      if(type===0){
        // Every kick alternates banks. Successive hits braid two streams.
        target=324+Math.sin(turn+f*2.8+side*1.3)*277;
        bend=side*72*Math.cos(turn+f);
      }else if(type===1){
        target=30+f*(W-60)+50*Math.sin(turn);
        bend=(f-.5)*300;
      }else{
        target=f*W;
        bend=d*(70+50*Math.cos(turn));
      }
      // All patterns share a moving opening at the player's flight line.
      const clearance=hard?44:56;
      if(Math.abs(target-gap)<clearance)target=gap+(target<gap?-1:1)*clearance;
      run.projectiles.push({type,x,y,x0:x,y0:y,bend,target,travel,at,
        delay:0,alive:true,age:0,metal:true});
    }
  }
  function move(p,sx){
    const oldX=p.x,oldY=p.y*H;
    p.age=run.boss.seconds-p.at;
    const u=p.age/p.travel;
    p.x=p.x0+(p.target-p.x0)*u+p.bend*Math.sin(Math.PI*u);
    p.y=p.y0+(shipY/H-p.y0)*u;
    p.angle=Math.atan2(p.target-p.x0+p.bend*Math.PI*Math.cos(Math.PI*u),shipY-p.y0*H);
    // Swept collision prevents missed hits on slow devices.
    const dx=p.x-oldX,dy=p.y*H-oldY;
    const k=clamp(((sx-oldX)*dx+(shipY-oldY)*dy)/(dx*dx+dy*dy||1),0,1);
    if(Math.hypot(oldX+dx*k-sx,oldY+dy*k-shipY)<Math.min(17,H*.035)){
      p.alive=false;damage();
    }
  }
  function paint(p){
    ctx.save();ctx.translate(p.x,p.y*H);ctx.rotate(-p.angle);
    if(!reduceMotion){
      ctx.fillStyle=colors[p.type]+'66';
      ctx.beginPath();ctx.moveTo(-6,0);ctx.lineTo(0,-39);ctx.lineTo(6,0);ctx.fill();
    }
    ctx.drawImage(sprites[p.type]??=sprite(p.type),-32,-32);ctx.restore();
  }
  function accents(b){
    if(!b.impacts||reduceMotion)return;
    ctx.save();
    ctx.globalCompositeOperation='lighter';
    for(const hit of b.impacts){
      const u=(b.seconds-hit.at)/.32;
      const x=b.x+(hit.type?0:hit.side*b.width*.38);
      const y=b.y*H+(hit.type ? .14 : .08)*b.width;
      ctx.globalAlpha=(1-u)**2;
      const color=hit.type?'#fa4dff':'#ffae32';
      halo(ctx,x,y,65,color+'c0');
      ctx.lineWidth=3;ctx.strokeStyle=color;
      ctx.beginPath();ctx.arc(x,y,12+u*(hit.type?136:72),0,Math.PI*2);ctx.stroke();
      for(let i=-3;i<=3;i++){
        const a=i*.43+hit.side*.3;
        ctx.beginPath();ctx.moveTo(x+Math.sin(a)*24,y+Math.cos(a)*24);
        ctx.lineTo(x+Math.sin(a)*(56+u*101),y+Math.cos(a)*(56+u*101));ctx.stroke();
      }
    }
    ctx.restore();
  }
  return {track,move,paint,accents};
})();
