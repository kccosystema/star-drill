'use strict';
// Boss guns use the recording's onset timestamps. The beat grid controls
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
      const lane=b.track.drums[type];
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
    const count=[hard?6:4,hard?9:7,hard?12:10][type]+Math.floor(run.danger*2)+(b.surge?2:0);
    const travel=[1.08,1.34,1.53][type]-(hard ? .09 : 0)-.11*run.danger;
    const turn=at*(2.55+b.kind*.23);
    const gap=W*.5+Math.sin((at+travel)*1.72)*211;
    b.flash=1;b.lastVolley=at;run.volley++;
    if(b.missiles){launch(b,type,age,side);return}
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
  function launch(b,type,age,side){
    const at=b.seconds-age,hard=b.hp<=b.max/2;
    // One hunter replaces a decoy on a musical accent, never on a free-running timer.
    const hunter=at>=b.nextHunter;
    if(hunter){
      b.nextHunter=at+(hard?1.62:2.12)-.49*run.danger-(b.surge ? .22:0);
      tone(660,880,.17,.14,'triangle');tone(880,1220,.2,.14,'triangle',.17);
    }
    const count=[3,5,7][type];
    for(let i=0;i<count;i++){
      const red=hunter&&i===0;
      const wing=type===0?side:i%2?-1:1;
      const x=b.x+wing*b.width*.38,y=b.y+.08*b.width/H;
      const target=red?state.x:W*(i+.5)/count+66*Math.sin(at*3+i);
      run.projectiles.push({metal:true,missile:true,hunter:red,type,at,age:0,delay:0,alive:true,
        x,y,x0:x,y0:y,target,bend:wing*(red?55:96),travel:red?1.65-.22*run.danger:1.12+type*.12});
    }
  }
  const missiles=[];
  function rocket(red){
    const c=document.createElement('canvas');c.width=96;c.height=148;
    const g=c.getContext('2d');g.translate(48,96);
    const color=red?'#ff1029':'#53caff';
    halo(g,0,0,48,color+'bf');
    function shape(fill,points){
      g.beginPath();for(const [x,y] of points)g.lineTo(x,y);g.closePath();g.fillStyle=fill;g.fill();
    }
    shape(color+'aa',[[-7,-17],[0,-94],[7,-17]]);
    shape('#fff8cc',[[-5,-17],[0,-57],[5,-17]]);
    shape('#070927',[[-18,-25],[-9,-6],[-9,10],[0,31],[9,10],[9,-6],[18,-25]]);
    shape(color,[[-16,-23],[-7,-5],[-7,10],[0,27],[7,10],[7,-5],[16,-23]]);
    g.fillStyle=red?'#ff9880':'#b8d8ea';g.fillRect(-6,-14,12,20);
    g.fillStyle='#fff';g.fillRect(-5,-14,4,19);
    g.fillStyle='#182139';g.fillRect(-6,-8,12,5);
    return c;
  }
  function drawRocket(p){
    const red=p.hunter,s=red?1.23:.55;
    ctx.save();
    if(red&&p.age<p.travel){
      const u=p.age/p.travel,locked=u>=.65;
      const r=locked?25:50-38*u;
      ctx.strokeStyle=locked?'#ffbba1':'#ff304b';ctx.lineWidth=4;
      ctx.beginPath();
      for(let i=0;i<4;i++){
        const a=i*Math.PI/2;
        ctx.moveTo(p.target+Math.cos(a+.14)*r,shipY+Math.sin(a+.14)*r);
        ctx.arc(p.target,shipY,r,a+.14,a+1.43);
      }
      ctx.stroke();
      ctx.setLineDash([9,10]);ctx.strokeStyle='#ff294887';ctx.lineWidth=3;
      ctx.beginPath();ctx.moveTo(p.x,p.y*H);ctx.lineTo(p.target,shipY);ctx.stroke();ctx.setLineDash([]);
      halo(ctx,p.x,p.y*H,70,'#ff001dbf');
      ctx.strokeStyle='#ff223d';ctx.beginPath();ctx.arc(p.x,p.y*H,38,0,Math.PI*2);ctx.stroke();
    }else if(!red)ctx.globalAlpha=.72;
    ctx.translate(p.x,p.y*H);ctx.rotate(-p.angle);ctx.scale(s,s);
    ctx.drawImage(missiles[+red]??=rocket(red),-48,-96);ctx.restore();
  }
  function move(p,sx){
    const oldX=p.x,oldY=p.y*H;
    const elapsed=Math.max(0,run.boss.seconds-p.at-p.age);
    p.age=run.boss.seconds-p.at;
    const u=p.age/p.travel;
    if(p.hunter&&u<.65)p.target+=clamp(sx-p.target,-elapsed*655,elapsed*655);
    p.x=p.x0+(p.target-p.x0)*u+p.bend*Math.sin(Math.PI*u);
    p.y=p.y0+(shipY/H-p.y0)*u;
    p.angle=Math.atan2(p.target-p.x0+p.bend*Math.PI*Math.cos(Math.PI*u),shipY-p.y0*H);
    if(p.missile&&!p.hunter)return;
    // Swept collision prevents missed hits on slow devices.
    const dx=p.x-oldX,dy=p.y*H-oldY;
    const k=clamp(((sx-oldX)*dx+(shipY-oldY)*dy)/(dx*dx+dy*dy||1),0,1);
    if(Math.hypot(oldX+dx*k-sx,oldY+dy*k-shipY)<(p.hunter?Math.min(32,H*.06):Math.min(17,H*.035))){
      p.alive=false;damage();
    }
  }
  function paint(p){
    if(p.missile){drawRocket(p);return}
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
