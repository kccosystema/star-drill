'use strict';
// Each reward occupies two columns and two rows. The two halves share armor.
const specials=(()=>{
  const styles=[
    ['#58f2ff','#087ddf','#061843'],
    ['#ff87bb','#e92065','#450b32'],
    ['#ffdf5c','#ff7517','#48172b']
  ];
  const slots=[[4,7],[11,15],[20,23]];
  function make(lane,kind,delay,cycle){
    const col=slots[lane][cycle%2];
    return {col,kind,cycle,row:Math.max(state.front[col],state.front[col+1])+delay,
      hp:kind===2?4:3,flash:0};
  }
  function reset(){
    run.blocks=slots.map((_,i)=>make(i,i,[1,3,2][i],0));
    run.life=maxLife();run.shield=state.mods[1];run.guardFlash=0;run.blasts=[];
  }
  function at(i){
    return run.blocks.find(b=>b.col===i||b.col+1===i);
  }
  function align(){
    // Falling terrain may shed ordinary rock on either side of a core.
    // Keep both halves together when the surrounding wall advances.
    for(const b of run.blocks){
      const left=b.col,right=left+1;
      const depth=Math.max(state.front[left],state.front[right]);
      if(depth>=b.row){
        b.row=depth;
        state.front[left]=state.front[right]=depth;
      }
    }
  }
  function center(b){
    return [(b.col+1)*cell,edge(b.col)-(b.row-state.front[b.col]+1)*cell];
  }
  function strike(b,volley,crack){
    if(volley.has(b))return;
    volley.add(b);
    const [x,y]=center(b),color=styles[b.kind][0];
    particles(x,y,color,12);
    if(--b.hp){
      b.flash=.16;
      tone(b.hp===1?760:470,220,.095,.07,'triangle');
      return;
    }
    const lane=run.blocks.indexOf(b);
    for(const i of [b.col,b.col+1]){
      while(state.front[i]<=b.row+1)crack(i,false,true);
    }
    run.blocks[lane]=make(lane,(b.kind+1)%3,12+lane*2,b.cycle+1);
    reward(b,x,y,()=>{
      // Cut a circular crater down to the reachable face of each column.
      // Other armored cores can take one hit from the blast, never the
      // entire column's worth of hits. A bare bomb may chain once.
      for(let i=0;i<N;i++){
        const dx=i+.5-(b.col+1);
        if(Math.abs(dx)>7.5)continue;
        const extent=Math.sqrt(7.5**2-dx*dx);
        const limit=Math.floor(b.row+1+extent);
        while(state.front[i]<limit){
          const prev=state.front[i];crack(i,false);
          if(state.front[i]===prev)break;
        }
      }
    });
  }
  function reward(b,x,y,blast){
    run.rewardNotice=elapsed+.95;
    const color=styles[b.kind][0];
    particles(x,y,color,32);
    rings.push({x,y,life:.24});
    if(b.kind===0){
      run.shield=2;run.guardFlash=.4;
      announce('Shield · 2 hits',950);
      tone(330,1150,.32,.11,'sine');
    }else if(b.kind===1){
      if(run.life<maxLife()){run.life++;healthHUD();announce('+1 heart',950)}
      else{state.coins+=50;announce('Full health · +50 coins',1100)}
      tone(530,800,.15,.09);tone(790,1300,.19,.08,'sine',.12);
    }else{
      const before=state.mined;
      blast();
      run.blasts.push({x,y,age:0});
      announce('Blast · '+(state.mined-before+4)+' blocks',900);
      tone(145,30,.52,.18,'sawtooth');tone(80,27,.68,.26,'sine');
    }
  }
  function absorb(){
    if(!run.shield)return false;
    run.shield--;run.guardFlash=.32;run.invuln=1.2;
    particles(state.x,shipY,'#67eaff',28);
    tone(880,240,.23,.12,'triangle');
    if(!run.shield)announce('Shield depleted',720);
    return true;
  }
  function tick(dt){
    run.guardFlash=Math.max(0,run.guardFlash-dt);
    for(const b of run.blocks)b.flash=Math.max(0,b.flash-dt);
    for(const v of run.blasts)v.age+=dt;
    run.blasts=run.blasts.filter(v=>v.age<.72);
  }
  function polygon(ctx,fill,...points){
    ctx.fillStyle=fill;ctx.beginPath();
    for(let j=0;j<points.length;j+=2)ctx.lineTo(points[j],points[j+1]);
    ctx.closePath();ctx.fill();
  }
  function icon(ctx,kind,light,base){
    if(kind===0){
      polygon(ctx,'#f2ffff',-15,-12,0,-17,15,-12,15,1,11,9,0,17,-11,9,-15,1);
      polygon(ctx,base,-11,-9,0,-13,11,-9,11,1,7,7,0,12,-7,7,-11,1);
      polygon(ctx,light,-10,-9,0,-12,0,11,-7,6,-10,0);
      polygon(ctx,'#fff',-8,-7,-2,-10,-2,-6,-8,-3);
    }else if(kind===1){
      const rows=['011101110','111111111','111111111','111111111','011111110','001111100','000111000','000010000'];
      rows.forEach((row,j)=>[...row].forEach((p,i)=>{
        if(p==='1'){ctx.fillStyle=j===0?'#ffbaca':j>=5?'#ff3669':'#ff5980';ctx.fillRect(i*4-18,j*4-15,4,4)}
      }));
      ctx.fillStyle='white';ctx.fillRect(-12,-10,7,4);ctx.fillRect(-13,-6,4,4);
    }else{
      ctx.fillStyle='#ffcf62';ctx.fillRect(0,-11,6,8);ctx.fillRect(4,-14,8,4);
      ctx.fillStyle='#fff';ctx.fillRect(10,-19,3,12);ctx.fillRect(6,-15,12,3);
      ctx.fillStyle='#060825';ctx.strokeStyle=light;ctx.lineWidth=3;
      ctx.beginPath();ctx.arc(-3,3,13,0,Math.PI*2);ctx.fill();ctx.stroke();
      ctx.fillStyle='#fff';ctx.fillRect(-10,-4,6,3);ctx.fillRect(-12,-1,3,5);
      ctx.fillStyle=base;ctx.fillRect(1,9,5,3);
    }
  }
  function draw(t,ctx=field.getContext("2d")){
    for(const b of run.blocks){
      const [x,y]=center(b);
      if(y<-35)continue;
      drawBlock(ctx,b,x,Math.round(y),t);
    }
  }
  function drawBlock(ctx,b,x,y,t){
      const [light,base,dark]=styles[b.kind];
      ctx.save();ctx.translate(x,y);
      halo(ctx,0,0,42,light+'bd');
      ctx.fillStyle='#07061c';ctx.fillRect(-24,-24,48,48);
      ctx.fillStyle=base;ctx.fillRect(-22,-22,44,44);
      ctx.fillStyle=dark;ctx.fillRect(-19,-19,38,38);
      ctx.fillStyle=light;ctx.fillRect(-21,-22,42,3);
      icon(ctx,b.kind,light,base);
      if(b.hp>1){
        const r=28+Math.sin(t*4+b.col);
        ctx.beginPath();
        for(let k=0;k<8;k++){
          const a=Math.PI*(k+.5)/4;
          ctx.lineTo(Math.cos(a)*r*1.09,Math.sin(a)*r*1.09);
        }
        ctx.closePath();ctx.fillStyle=light+'24';ctx.fill();
        ctx.strokeStyle='#07071e';ctx.lineWidth=6;ctx.stroke();
        ctx.strokeStyle=b.flash?'white':light;ctx.lineWidth=3;ctx.stroke();
        const layers=b.kind===2?3:2;
        ctx.fillStyle='#080824';ctx.fillRect(-layers*8-2,21,layers*14+4,10);
        for(let k=0;k<layers;k++){
          ctx.fillStyle=k<b.hp-1?'#fff':'#413961';ctx.fillRect(-layers*8+k*16+2,23,12,6);
        }
      }else{
        ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.strokeRect(-21,-21,42,42);
      }
      if(b.flash){ctx.fillStyle='rgba(255,255,255,'+b.flash*3+')';ctx.fillRect(-21,-21,42,42)}
      ctx.restore();
  }
  function guard(x,y,size,t){
    if(!run.shield&&!run.guardFlash)return;
    const r=size*(.75+.025*Math.sin(t*5));
    ctx.save();ctx.translate(x,y);
    ctx.globalAlpha=run.shield?1:run.guardFlash/.32;
    let fill=ctx.createRadialGradient(0,0,r*.52,0,0,r);
    fill.addColorStop(0,'#27ceff06');fill.addColorStop(1,'#24ceff6b');
    ctx.fillStyle=fill;ctx.strokeStyle=run.guardFlash?'#fff':'#6ceeff';
    ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,r,0,Math.PI*2);ctx.fill();ctx.stroke();
    for(let i=0;i<run.shield;i++){
      ctx.lineWidth=5;ctx.strokeStyle='#ceffff';ctx.beginPath();
      ctx.arc(0,0,r+6,t*1.5+i*Math.PI,t*1.5+i*Math.PI+1.55);ctx.stroke();
    }
    ctx.restore();
  }
  function explosions(){
    for(const v of run.blasts){
      const f=v.age/.72;
      ctx.save();ctx.translate(v.x,v.y);
      ctx.globalAlpha=(1-f)*(reduceMotion ? .36 : 1);
      const r=cell*8*(1-(1-f)**3);
      halo(ctx,0,0,Math.max(1,r*1.48),'#ff5c0cef');
      if(!reduceMotion){
        ctx.lineCap='round';
        for(let i=0;i<34;i++){
          const angle=2.4*i,reach=r*(.72+.58*hash(i,84));
          const dx=Math.cos(angle),dy=Math.sin(angle);
          ctx.strokeStyle=i%2?'#fff5b3':'#ff9823';
          ctx.lineWidth=2+4*hash(i,154);
          ctx.beginPath();ctx.moveTo(dx*reach*.78,dy*reach*.78);
          ctx.lineTo(dx*reach,dy*reach);ctx.stroke();
        }
      }
      for(let i=0;i<12;i++){
        const angle=i*2.4;
        halo(ctx,Math.cos(angle)*r*.6,Math.sin(angle)*r*.6,cell*(1+i%3)*(1-f)+1,i%2?'#ffbd11ff':'#ff6623ff');
      }
      for(const [scale,w,color] of [[1,14,'#ff741960'],[1,5,'#ffe992'],[.69,3,'#ffaf36']]){
        ctx.beginPath();ctx.arc(0,0,r*scale,0,Math.PI*2);
        ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke();
      }
      halo(ctx,0,0,cell*5*(1-f),'#fffbd5ff');
      ctx.restore();
    }
  }
  return {reset,align,at,strike,reward,absorb,tick,draw,drawBlock,guard,explosions};
})();
