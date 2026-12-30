'use strict';
// Moving sectors use individual blocks. The same projected faces drive rendering,
// targeting, blasts and loot, including when several layers cross one beam.
const formations=(()=>{
  const cycle=['wall','rows','rings','wave','chevron','rows','wave','wall','rings','chevron'];
  const bandCount=20;
  let mode,blocks,visible,faces,time,centerY,stretch,descent;
  let bottoms;
  function reset(){
    mode=cycle[(state.sector-1)%cycle.length];
    blocks=[];visible=[];faces=[];time=descent=0;bottoms=new Float32Array(N);
    if(mode==='wall')return;
    const circular=mode==='rings';
    for(let band=0;band<(circular?5:bandCount);band++){
      const radius=300-band*61;
      const count=circular?Math.round(Math.PI*2*radius/cell):N+12;
      // Leave two adjacent slots in both rows for each armored core.
      const cores=new Map();
      if(circular){
        if(band===0||band===3){
          for(let k=0;k<6;k++)cores.set(Math.round((k+.5)*count/6)-1,k%3);
        }else if(band===1)cores.set(Math.round(count*.24),2);
      }else if(band%4===0){
        for(let k=0;k<3;k++)cores.set(9+8*k,(k+band/4)%3);
      }
      for(let col=0;col<count;col++){
        if(cores.has(col-1))continue;
        const kind=cores.get(col);
        for(let row=0;row<(kind===undefined?2:1);row++){
          const seed=hash(col+row*83,state.sector+band*27);
          const angle=(col+(kind===undefined ? .5 : 1))*2*Math.PI/count;
          blocks.push({band,col,row,kind,angle,r:radius+(kind===undefined?(row? -12:12):0),
            id:(band*2+(circular?3:1))%7,gem:kind===undefined&&seed<.055,
            hp:kind===undefined?1:kind===2?4:3,flash:0,back:0});
        }
      }
    }
  }
  function update(dt){
    if(mode==='wall'||run.boss)return;
    if(run.phase==='ready'||run.phase==='mine'){
      time+=dt*(1+.23*run.danger)*(run.phase==='ready' ? .55 : .76+run.energy*.54+.32*soundtrack.pulse)*(reduceMotion ? .55 : 1);
    }
    const drop=run.drop*Math.min(cell,H*.045);
    // Slide one row down on each musical drop. Recycle whole pairs so
    // armored blocks never split apart as a band leaves the field.
    const drops=rhythm.stats.drops;
    descent+=clamp(drops-descent,0,dt*5);
    const passed=Math.max(0,Math.floor((descent-1)/2));
    stretch=Math.min(1,H*.405/324);
    centerY=H*.435-324*stretch+drop;
    visible.length=0;faces.fill(null);bottoms.fill(0);
    for(const b of blocks){
      if(b.back>time)continue;
      if(b.back){
        b.back=0;
        if(b.kind!==undefined)b.kind=(b.kind+1)%3;
        b.hp=b.kind===undefined?1:b.kind===2?4:3;
      }
      b.flash=Math.max(0,b.flash-dt);
      const core=b.kind!==undefined;
      if(mode==='rings'){
        const a=b.angle+(b.band%2?-1:1)*time*(.105+.039*b.band);
        const s=Math.sin(a);
        if(s<0)continue;
        b.x=W/2+Math.cos(a)*b.r;
        b.y=centerY+s*b.r*stretch;
        b.rotation=core?0:a-Math.PI/2;
      }else{
        const shift=mode!=='rows'||b.band%3===2?0:Math.sin(time*.46+b.band*2.6)*cell*4;
        b.x=(b.col-6+(core?1:.5))*cell+shift;
        const index=passed+(b.band-passed%bandCount+bandCount)%bandCount;
        // Adjacent pairs share a height so a double-width core stays intact.
        const lane=Math.floor((b.col-1)/2);
        let offset=0;
        if(mode==='wave')offset=2.1*Math.sin(lane*.72-time*1.6)-1.55;
        if(mode==='chevron')offset=.45-.68*Math.abs(lane-9-3.8*Math.sin(time*.82));
        b.y=H*.435+(descent-2*index-(core?1:b.row+.5)+offset)*Math.min(cell,H*.044);
        b.rotation=0;
      }
      const half=core?24:12;
      b.scaleY=mode==='rings'?stretch:Math.min(1,H*.044/cell);
      if(b.y+half<0||b.x+half<0||b.x-half>W)continue;
      visible.push(b);
      // Project each tilted tile onto the beam grid. Cover tiny visual seams.
      const cos=Math.cos(b.rotation),sin=Math.sin(b.rotation);
      const radius=half*(Math.abs(cos)+Math.abs(sin));
      const left=Math.max(0,Math.ceil((b.x-radius)/cell-.5));
      const right=Math.min(N-1,Math.ceil((b.x+radius)/cell-.5)-1);
      for(let i=left;i<=right;i++){
        const dx=(i+.5)*cell-b.x;
        // Intersect the vertical beam with both pairs of rotated edges.
        let dy=half;
        if(Math.abs(sin)>.0001&&Math.abs(cos)>.0001){
          dy=Math.min((half-Math.sign(sin)*dx*cos)/Math.abs(sin),
                      (half+Math.sign(cos)*dx*sin)/Math.abs(cos));
        }
        const bottom=b.y+dy*b.scaleY;
        if(bottom>bottoms[i]){
          bottoms[i]=bottom;faces[i]=b;
        }
      }
    }
  }
  function draw(t,ctx=field.getContext("2d")){
    if(mode==='rings'){
      ctx.save();ctx.beginPath();ctx.rect(0,centerY,W,H);ctx.clip();
      for(let i=0;i<5;i++){
        ctx.beginPath();ctx.ellipse(W/2,centerY,300-61*i,(300-61*i)*stretch,0,0,Math.PI);
        ctx.strokeStyle=worlds.info(state.sector).colors[3]+'42';ctx.lineWidth=3;ctx.stroke();
      }
    }
    for(const b of visible){
      if(b.back)continue;
      ctx.save();ctx.translate(b.x,b.y);
      ctx.scale(1,b.scaleY);
      if(b.kind!==undefined){specials.drawBlock(ctx,b,0,0,t);ctx.restore();continue}
      if(b.rotation)ctx.rotate(b.rotation);
      ctx.drawImage(worlds.tile(b.id,b.col+b.band),-12,-12);
      if(b.gem)ctx.drawImage(jewel,-12,-12);
      ctx.restore();
    }
    if(mode==='rings')ctx.restore();
  }
  function mine(cols,burst){
    const struck=new Set();
    let total=0,rare=false,source;
    function hit(b,main){
      if(!b||b.back||struck.has(b))return;
      struck.add(b);
      const {x,y,kind}=b,core=kind!==undefined;
      if(--b.hp){
        b.flash=.16;particles(x,y,'#80eaff',12);
        tone(b.hp===1?760:470,220,.095,.07,'triangle');return;
      }
      b.back=time+(core?24:12);
      source??=b;
      const count=core?4:1,amount=value()*(b.gem?5:count);
      total+=amount;rare||=b.gem;
      rhythm.stats.points+=amount;state.mined+=count;state.xp+=b.gem?3:count;
      particles(x,y,worlds.info(state.sector).colors[3],main?19:4);
      if(main&&!core)rings.push({x,y,life:.24});
      if(core)specials.reward(b,x,y,()=>{
        for(const other of visible){
          if((other.x-x)**2+(other.y-y)**2<=(7.5*cell)**2)hit(other,false);
        }
      });
    }
    for(const i of cols)hit(faces[i],!burst);
    for(const i of cols)if(!burst&&Math.random()<(state.parts[0]-1)*.14){
      hit(faces[i===0?1:i===N-1?N-2:i+(Math.random()<.5?-1:1)],false);
    }
    if(source)payMining(total,rare,source.x,source.y);
  }
  return {reset,update,draw,mine,face:i=>faces[i],edge:i=>bottoms[i],get moving(){return mode!=='wall'},
    get label(){return mode==='rings'?'Orbit rings':mode==='rows'?'Sliding rows':mode==='wave'?'Tidal wave':mode==='chevron'?'Shifting V':''}};
})();
