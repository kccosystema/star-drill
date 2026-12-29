'use strict';
// Score the next few seconds from the exact point of the killing blow.
const finale=(()=>{
  const tau=2*Math.PI;
  let noise;
  function start(b){
    const from=soundtrack.readTime(),loop=soundtrack.loopLength||b.track.energy.length/20;
    const hits=[];
    function add(ms,power,kind){
      const at=(ms/1000-from+loop)%loop;
      if(at<6.4)hits.push({at,power,kind});
    }
    b.track.events.forEach(([ms,strength])=>add(ms,strength,'beat'));
    b.track.drums[0].forEach(ms=>add(ms,70,'kick'));
    b.track.drums[1].forEach(ms=>add(ms,88,'snare'));
    hits.sort((a,b)=>a.at-b.at);
    // Prefer a heavy beat doubled by a drum onset. Leave room for the shockwave.
    const score=h=>h.power+(h.kind==='beat'?12:0)+
      (hits.some(k=>k.kind!==h.kind&&Math.abs(k.at-h.at)<.045)?26:0)-Math.abs(h.at-3.85)*25;
    const peak=hits.filter(h=>h.at>=3.25&&h.at<=4.5).sort((a,b)=>score(b)-score(a))[0]?.at??3.85;
    const cues=[];
    let last=-1;
    for(const h of hits){
      const after=h.at>peak;
      if(h.at>peak+1.12||Math.abs(h.at-peak)<.32||h.at-last<(after ? .19:.26-.041*h.at))continue;
      last=h.at;
      const i=cues.length,side=i%2?1:-1;
      const dx=side*(after?125+hash(i,12)*124:26+hash(i,7)*99);
      const dy=after?(hash(i,9)-.36)*335:(hash(i,2)-.5)*144;
      const r=(h.kind==='snare'?86:62)*(after?1.22:.72+.15*h.at);
      cues.push({...h,dx,dy,r});
    }
    cues.push({at:peak,dx:0,dy:0,r:252,core:true});
    cues.sort((a,b)=>a.at-b.at);
    const hull=document.createElement('canvas');hull.width=hull.height=288;
    fleet.commander(b,hull.getContext('2d'),144,144,280,0,true);
    b.end={peak,cues,hull,last:from,loop,t:0,next:0,stall:0};
    run.invuln=run.burn=0;gains=[];rings=[];sparks=[];
  }
  function boom(core){
    if(!state.sound||!audio)return;
    if(!noise){
      noise=audio.createBuffer(1,audio.sampleRate,audio.sampleRate);
      const samples=noise.getChannelData(0);
      for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1;
    }
    const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain();
    const t=audio.currentTime,d=core ? .97:.29;
    src.buffer=noise;filter.type='lowpass';
    filter.frequency.setValueAtTime(core?3900:2100,t);
    filter.frequency.exponentialRampToValueAtTime(90,t+d);
    gain.gain.setValueAtTime(core ? .48:.12,t);gain.gain.exponentialRampToValueAtTime(.001,t+d);
    src.connect(filter).connect(gain).connect(audio.destination);src.start(t);src.stop(t+d);
    tone(core?158:112,32,core?1.12:.33,core ? .46:.16,'sine');
  }
  function step(f,dt){
    const pos=soundtrack.readTime();
    const delta=pos-f.last;
    if(soundtrack.playing&&!f.silent){
      f.stall=delta===0?f.stall+dt:0;
      if(delta>0||delta<-f.loop/2){f.t+=delta<0?delta+f.loop:delta;f.last=pos}
      if(f.stall>.45)f.silent=true;
    }else f.t+=dt;
    while(f.next<f.cues.length&&f.cues[f.next].at<=f.t){
      const cue=f.cues[f.next++];
      if(f.t-cue.at<.12)boom(cue.core);
    }
    if(f.t>=f.peak+1.86)finishScreen();
  }
  function burst(c,i,t){
    const life=c.core?1.82:.77,u=(t-c.at)/life;
    if(u<0||u>=1)return;
    const r=c.r*(reduceMotion ? .55:1),a=1-u;
    ctx.save();ctx.translate(c.dx,c.dy);
    ctx.globalAlpha=a;
    const radius=r*(.14+.94*(1-a**4));
    halo(ctx,0,0,radius*1.85,'#ff451dc9');
    // Billowing pixel-edged clouds cool from white to amber to dark crimson.
    for(let j=0;j<14;j++){
      const angle=j*2.4+i,dist=radius*(.35+hash(i+j,5)*.5);
      const x=Math.cos(angle)*dist,y=Math.sin(angle)*dist-u*r*.23;
      const w=radius*(.18+hash(j,8)*.34)*(1-u*.56);
      for(const [k,color] of [[1,'#842039'],[.79,'#ec3d17'],[.56,'#ffa215'],[.33,'#fff2a0']]){
        if(k<u*.92)continue;
        const s=w*k;
        ctx.fillStyle=color;ctx.fillRect(x-s,y-s*.62,s*2,s*1.24);ctx.fillRect(x-s*.62,y-s,s*1.24,s*2);
      }
    }
    ctx.globalCompositeOperation='lighter';ctx.globalAlpha=a*a;
    halo(ctx,0,0,radius*1.38,'#fffaa2ff');
    if(!reduceMotion){
      const fog=r*(.45+u*3);
      if(fleet.smoke.naturalWidth)ctx.drawImage(fleet.smoke,-fog,-fog,2*fog,2*fog);
      ctx.strokeStyle='#ffb74d';ctx.lineWidth=c.core?7:2;
      ctx.beginPath();ctx.arc(0,0,r*(.22+u*2.85),0,tau);ctx.stroke();
      if(c.core){
        ctx.strokeStyle='#78dfff';ctx.lineWidth=6;
        ctx.beginPath();ctx.ellipse(0,0,100+u*1280,10+u*215,-.13,0,tau);ctx.stroke();
        ctx.fillStyle='#fffedd';ctx.fillRect(-W,-8*a,W*2,16*a);
      }
      const n=c.core?112:22;
      for(let j=0;j<n;j++){
        const angle=tau*j/n+i,speed=r*(1.4+hash(j,i)*2.8);
        const d=speed*(1-a*a),x=Math.cos(angle),y=Math.sin(angle);
        ctx.strokeStyle=j%4?'#ffad42':'#fffde9';ctx.lineWidth=2+hash(j,2)*4;
        ctx.beginPath();ctx.moveTo(x*d,y*d+u*u*90);
        ctx.lineTo(x*(d+r*.26*a),y*(d+r*.26*a)+u*u*90);ctx.stroke();
      }
    }
    ctx.restore();
  }
  function draw(b){
    const {t,peak,cues,hull}=b.end,age=t-peak;
    const drift=reduceMotion?0:1-Math.max(0,1-t/1.65)**3;
    const x=b.x+(W/2-b.x)*drift,y=H*(b.y+(.36-b.y)*drift);
    ctx.save();ctx.translate(x,y);ctx.scale(Math.min(1,H/745),Math.min(1,H/745));
    if(age<0){
      const charge=clamp(1+age/.68,0,1);
      if(!reduceMotion)ctx.rotate(Math.sin(t*17)*.048);
      fleet.commander(b,ctx,0,0,280,reduceMotion?0:t,true,charge);
      halo(ctx,0,0,38+charge*155,'#fff18fe6');
      if(!reduceMotion&&charge){
        ctx.strokeStyle='#fffcba';ctx.lineWidth=4;
        ctx.beginPath();ctx.arc(0,0,250*(1-charge)+18,0,tau);ctx.stroke();
      }
    }else if(!reduceMotion){
      // Scatter actual pieces of the armor, each with its own spin and velocity.
      ctx.globalAlpha=Math.max(0,1-(age/1.85)**3);
      for(let j=0;j<64;j++){
        const sx=j%8*36,sy=Math.floor(j/8)*36;
        const v=1+age*(1.4+hash(j,19)*3);
        ctx.save();ctx.translate((sx-126)*v,(sy-126)*v+age*age*94);
        ctx.rotate(age*(hash(j,4)-.5)*16);
        ctx.drawImage(hull,sx,sy,36,36,-18,-18,36,36);ctx.restore();
      }
      ctx.globalAlpha=1;
    }
    cues.forEach((c,i)=>burst(c,i,t));
    ctx.restore();
  }
  return {start,step,draw};
})();
