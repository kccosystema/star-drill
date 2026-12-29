'use strict';
// Positions are sampled from musical time, not integrated from frame rate.
// Attack windows limit density without moving a salvo off its drum hit.
const bossStage=(()=>{
  const colors=[['#ff7944','#ffe685'],['#bc62ff','#4bfaff'],['#21caff','#9dffda']];
  function step(b,dt,grid){
    const clock=grid?.phase??run.time*2;
    if(b.origin===undefined)b.origin=clock;
    if(clock<b.clock-.8)b.origin=clock-b.phase;
    b.clock=clock;
    b.phase=clock-b.origin;
    const n=Math.floor(clock),u=clock-n;
    const beat=grid?grid.down:n!==b.lastBeat;
    b.lastBeat=n;
    const kick=grid?.kick||(!grid&&beat);
    const snare=grid?.snare||(!grid&&beat&&n%2===1);
    b.kick=kick?1:Math.max(0,(b.kick||0)-dt*5);
    b.snare=snare?1:Math.max(0,(b.snare||0)-dt*6);
    b.flash=Math.max(0,(b.flash||0)-dt*5);
    b.hit=Math.max(0,b.hit-dt);
    const hard=b.hp<=b.max/2;
    const phrase=b.phase*Math.PI/4*(1+.18*run.danger);
    const thump=reduceMotion?0:Math.sin(Math.PI*u)*(1-u)**2;
    const sx=[Math.sin(phrase),Math.sin(phrase*1.5),Math.sin(phrase)*.82+Math.sin(phrase*3)*.18][b.kind];
    const sy=[Math.cos(phrase*2),Math.sin(phrase*3),-Math.cos(phrase)][b.kind];
    b.width=Math.min(b.metal?[240,252,276][b.kind]:170,H*.49);
    b.x=W/2+sx*(hard?180:151);
    b.y=(H<475 ? .31 : .238)+.035*sy+.045*thump-.40*Math.max(0,1-run.time/.9)**2;
    if(beat&&run.time>.35&&!reduceMotion){
      b.waves.push({x:b.x,y:b.y*H,at:run.time,strong:hard||grid?.strength>.65});
    }
    b.waves=b.waves.filter(w=>run.time-w.at<.72);
    if(b.metal){barrage.track(b,dt,grid);return}
    if(run.time<1.12||run.time<b.nextAttack)return;
    const accent=[kick,snare,kick||snare][b.kind];
    if(!accent&&!(beat&&run.time>=b.nextAttack+.16))return;
    attackWave(grid);
    b.flash=1;
    b.nextAttack=run.time+Math.max(.86,1.45-.28*run.energy-.26*run.danger-(hard ? .21 : 0));
  }
  function stage(b){
    const hard=b.hp<=b.max/2;
    const [main,hot]=hard?['#ff3869','#ffbd44']:colors[b.kind];
    const x=b.x,y=b.y*H,r=b.width*.55;
    const t=reduceMotion?0:b.phase;
    const kick=reduceMotion?0:b.kick,snare=reduceMotion?0:b.snare;
    ctx.save();
    // Spectrum rails stay behind shots and lane warnings.
    const grad=ctx.createLinearGradient(0,0,0,H*.64);
    grad.addColorStop(0,main+'45');grad.addColorStop(1,main+'00');
    ctx.fillStyle=grad;ctx.fillRect(0,0,W,H*.64);
    for(let i=0;i<32;i++){
      const h=H*.52/32;
      const wave=.5+.5*Math.cos(i*.63-t*3.14);
      const len=4+Math.floor((9+30*run.energy+32*snare)*wave);
      ctx.fillStyle=(i%4?main:hot)+'65';
      ctx.fillRect(0,i*h,len,h*.58);ctx.fillRect(W-len,i*h,len,h*.58);
    }
    ctx.globalCompositeOperation='lighter';
    for(const w of b.waves){
      const p=clamp((run.time-w.at)/.72,0,1);
      ctx.globalAlpha=(1-p)*.55;ctx.strokeStyle=w.strong?hot:main;
      ctx.lineWidth=1+(1-p)*4;
      ctx.beginPath();ctx.arc(w.x,w.y,r*(.73+p*1.5),0,Math.PI*2);ctx.stroke();
    }
    ctx.globalAlpha=1;
    halo(ctx,x,y,r*1.95,main+'72');
    ctx.translate(x,y);
    // Two counter-rotating segmented rings bracket the vulnerable core.
    for(let layer=0;layer<2;layer++){
      const count=layer?12:6;
      const radius=r*(.88+.18*layer+.08*kick);
      ctx.strokeStyle=layer?main+'b0':hot+'99';ctx.lineWidth=layer?3:5;
      for(let i=0;i<count;i++){
        const a=i*2*Math.PI/count+(layer?-1:1)*t*Math.PI/12;
        ctx.beginPath();ctx.arc(0,0,radius,a,a+Math.PI*1.34/count);ctx.stroke();
      }
    }
    ctx.rotate(t*Math.PI/8);
    for(let i=0;i<48;i++){
      const size=i%4===0?18+kick*23:4+snare*9;
      ctx.fillStyle=i%4===0?hot+'b0':main+'80';
      ctx.fillRect(-2,r*1.14,4,size);ctx.rotate(Math.PI/24);
    }
    ctx.restore();
    fleet.commander(b,ctx,x,y,b.width,t*.8,hard,reduceMotion?0:b.hit/.15);
    if(b.metal)barrage.accents(b);
    else if(!reduceMotion&&b.flash>0){
      for(const d of [-1,1]){
        ctx.save();ctx.globalAlpha=b.flash;
        halo(ctx,x+d*r*.69,y+r*.2,r*.56,hot+'eb');
        ctx.restore();
      }
    }
  }
  function nova(b){
    if(reduceMotion)return;
    const p=clamp(run.time/.8,0,1);
    ctx.save();ctx.translate(b.x,b.y*H);
    ctx.globalAlpha=1-p;
    halo(ctx,0,0,50+p*300,'#fff5aafa');
    for(let i=0;i<40;i++){
      ctx.rotate(Math.PI/20);
      ctx.fillStyle=i%2?'#ff8355':'#fff6aa';
      ctx.fillRect(-2,p*(110+hash(i,7)*245),4,(1-p)*56);
    }
    ctx.strokeStyle='#fff4c9';ctx.lineWidth=6*(1-p)+1;
    ctx.beginPath();ctx.arc(0,0,30+360*p,0,Math.PI*2);ctx.stroke();
    ctx.restore();
  }
  return {step,stage,nova};
})();
