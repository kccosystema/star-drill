'use strict';
// The exposed face of the mine is the rhythm track. Only one stack is
// marked at once, so dodging and playing the music use the same movement.
const rhythm=(()=>{
  let notes=[],head=0,last=0,feedback=0,stats,target=null;
  const hud=$('rhythmHUD');
  const lead=1.83,late=.36;
  function reset(){
    stats={chain:0,best:0,perfect:0,good:0,miss:0,points:0,kills:0,pickups:0};
    clear();
  }
  function clear(){
    notes=[];target=null;head=0;last=feedback=0;
    hud.hidden=true;
    hud.classList.remove('hot');
  }
  function chart(c){
    clear();
    const s=c.song;
    if(!s.bpm||!$('syncTrack').checked)return;
    const end=(c.end??s.data?.duration??Infinity)-late;
    // Prefer strong, accented beats. Thin out fast runs and restrict lateral
    // jumps so even the busiest song gives time to cross to the next block.
    let col=13,prev=c.start;
    for(let i=0;i<s.events.length;i++){
      const [ms,strength,lane]=s.events[i],time=ms/1000;
      if(time>end)break;
      const energy=s.energy[Math.floor(time*20)]||0;
      const gap=notes.length?(energy>67?1.44:1.76):1.92;
      if(time-prev<gap)continue;
      if(time-prev<gap+.47&&strength<42&&i%4!==0)continue;
      if(notes.length){
        const side=(lane<0?i:lane)%2?1:-1;
        const step=(i%3)+5;
        const proposed=col+step*side;
        col=proposed<4||proposed>22?col-step*side:proposed;
      }
      notes.push({time,col,lead:Math.min(time-prev-.05,lead)});
      prev=time;
    }
    // Do not judge the section skipped when changing songs in the pause menu.
    const at=s.data?c.at%s.data.duration:c.at;
    while(head<notes.length&&notes[head].time<at+.94)head++;
    last=at;
    hud.hidden=!notes.length;
    hud.classList.toggle('hot',stats.chain>=4);
    text('rating','');text('combo',stats.chain+'×');text('points',fmt(stats.points));
  }
  function feedbackFor(label,color){
    text('rating',label);text('combo',stats.chain+'×');text('points',fmt(stats.points));
    $('rating').style.color=color;
    feedback=elapsed+.62;
    hud.classList.toggle('hot',stats.chain>=4);
  }
  function blockY(col){
    if(run.boss)return run.boss.y*H+run.boss.width*.31+cell*1.65;
    return Math.round(Math.min(edge(col-1),edge(col),edge(col+1)))-cell*1.5;
  }
  function shatter(n,perfect){
    const x=n.x,y=blockY(n.col);
    stats[perfect?'perfect':'good']++;
    stats.chain++;stats.best=Math.max(stats.best,stats.chain);
    const multi=1+Math.min(3,Math.floor(stats.chain/3));
    stats.points+=(perfect?100:60)*multi;
    const repair=stats.chain%6===0&&run.life<4;
    if(repair)run.life++;
    state.coins+=multi*(perfect?5:3);
    feedbackFor(repair?'+1 HP':perfect?'Perfect':'Good',repair?'#69ffc1':perfect?'#ffe568':'#95edff');
    tone([523,659,784,988][stats.chain%4],perfect?1320:800,.14,.085,'triangle');
    particles(x,y,'#ffdd50',32);
    rings.push({x,y,life:.24});
    if(!run.boss){
      // Remove the actual 3x3 group and any ledge directly underneath.
      const cols=[];
      const row=Math.max(...state.front.slice(n.col-1,n.col+2));
      for(let i=n.col-1;i<=n.col+1;i++)
        for(let r=state.front[i];r<row+3;r++)cols.push(i);
      mine(cols,true);
    }
    bonusShot(state.weapon,(perfect?18:12)+multi*2);
    updateUI();
  }
  function step(grid){
    if(elapsed>feedback)text('rating','');
    if(!grid||!notes.length){target=null;hud.hidden=true;return}
    hud.hidden=false;
    const t=grid.t;
    if(t<last-.5){
      head=0;
      for(const n of notes)n.near=false;
    }
    last=t;
    target=null;
    while(head<notes.length){
      const n=notes[head],left=n.time-t;
      if(left>n.lead)return;
      n.x=run.boss?run.boss.x:(n.col+.5)*cell;
      const delta=Math.abs(state.x-n.x);
      n.left=left;
      if(left>0){
        // Credit a pilot who lines up just before the beat then dodges away.
        if(left<.24&&delta<=55)n.near=true;
        target=n;return;
      }
      if(left>=-late&&(delta<=60||n.near)){
        head++;
        shatter(n,delta<=39&&left>=-.13);
        return;
      }
      if(left>=-late){target=n;return}
      stats.chain=0;stats.miss++;head++;
      feedbackFor('Miss','#ff94ab');
    }
  }
  // A pixel-art note inside a three-cell block. The two chevrons converge
  // on its edges at the exact drum hit. The beam turns mint when aimed.
  function draw(){
    const ready=run.phase==='ready'&&$('syncTrack').checked;
    const n=ready?{col:13,x:W/2,left:1.2,lead}:target;
    if(!n||(!active()&&!ready))return;
    const x=n.x,y=blockY(n.col);
    const aimed=Math.abs(state.x-x)<=60&&!ready;
    const ink=aimed?'#61ffd4':'#ffe059';
    const tint=aimed?'#159b8a':'#df8214';
    const progress=clamp(1-n.left/n.lead,0,1);
    const r=run.boss?Math.min(35,H*.067):35;
    ctx.save();
    ctx.translate(Math.round(x),Math.round(y));
    if(!ready){
      const depth=shipY-y;
      const strip=ctx.createLinearGradient(0,r,0,depth);
      strip.addColorStop(0,ink+'36');strip.addColorStop(1,ink+'09');
      ctx.fillStyle=strip;ctx.fillRect(-43,r,86,depth-r);
      ctx.strokeStyle=ink+'77';ctx.lineWidth=2;
      ctx.setLineDash([8,12]);
      for(const sign of [-1,1]){
        ctx.beginPath();ctx.moveTo(sign*43,r);ctx.lineTo(sign*43,depth);ctx.stroke();
      }
      ctx.setLineDash([]);
      if(!aimed){
        ctx.strokeStyle=ink;ctx.lineWidth=4;
        ctx.beginPath();ctx.moveTo(-39,depth-9);ctx.lineTo(-39,depth+1);ctx.lineTo(39,depth+1);ctx.lineTo(39,depth-9);ctx.stroke();
      }
    }
    ctx.scale(r/35,r/35);
    halo(ctx,0,0,73+9*soundtrack.pulse,ink+'db');
    function panel(size,cut,color){
      ctx.fillStyle=color;
      ctx.fillRect(-size,-size+cut,size*2,(size-cut)*2);
      ctx.fillRect(-size+cut,-size,(size-cut)*2,size*2);
    }
    panel(39,6,'#130c30');panel(35,5,tint);panel(34,5,ink);
    panel(29,4,'#161436');
    ctx.fillStyle='#393564';
    for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)ctx.fillRect(i*18-8,j*18-8,16,16);
    ctx.fillStyle='#211c4e';ctx.fillRect(-24,-23,48,45);
    ctx.fillStyle='#fff';ctx.fillRect(-27,-34,54,3);
    for(let i=-1;i<=1;i++){
      ctx.fillStyle='#080927';ctx.fillRect(i*18-7,23,14,4);
      ctx.fillStyle=progress>=(i+1)/3?ink:'#534d74';ctx.fillRect(i*18-7,22,14,4);
    }
    // Double quaver, with separate shadow pixels to stay clear over the laser.
    const note=(dy,color)=>{
      ctx.fillStyle=color;
      ctx.fillRect(-11,-14+dy,6,25);ctx.fillRect(13,-19+dy,6,25);
      for(let a=0;a<5;a++)ctx.fillRect(-11+a*6,-15-a+dy,6,8);
      for(const [a,b] of [[-13,11],[11,6]]){
        ctx.fillRect(a-6,b-6+dy,14,12);ctx.fillRect(a-9,b-4+dy,17,8);
      }
    };
    note(3,tint);note(0,'#fffce5');
    for(const sign of [-1,1]){
      ctx.save();ctx.scale(sign,1);
      ctx.translate(43+24*(1-progress),0);
      for(const [width,color] of [[12,'#150e31'],[6,ink]]){
        ctx.strokeStyle=color;ctx.lineWidth=width;
        ctx.beginPath();ctx.moveTo(12,-14);ctx.lineTo(0,0);ctx.lineTo(12,14);ctx.stroke();
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function kill(){
    stats.kills++;stats.points+=50;text('points',fmt(stats.points));
  }
  function result(){
    const total=stats.perfect+stats.good+stats.miss;
    text('totalPoints',stats.points.toLocaleString('en-US'));
    text('kills',stats.kills);
    $('noteReport').hidden=!total;
    if(!total)return;
    text('hitRate',Math.round(100*(stats.perfect+stats.good)/total)+'%');
    text('topChain',stats.best+'×');
    for(const k of ['perfect','good','miss'])text(k,stats[k]);
  }
  return {chart,step,draw,reset,kill,result,clear,get stats(){return stats},get block(){return target}};
})();
