'use strict';
// Scorch's one-shot interruption has its own clock. Combat and music stay frozen.
const reboot=(()=>{
  let clip,voice;
  function load(){
    if(!clip&&audio)fetch('taunt.mp3').then(r=>r.arrayBuffer()).then(a=>audio.decodeAudioData(a))
      .then(buffer=>clip=buffer).catch(()=>{}); // Caption also works without audio.
  }
  function silence(){
    if(voice){voice.stop();voice=null}
  }
  function start(b){
    b.scene={time:0};b.hp=b.max*.1;b.hit=0;
    b.waves=[];b.impacts=[];b.flash=b.kick=b.snare=0;
    run.projectiles=[];run.fire=[];run.lanes=[];
    sparks=[];gains=[];rings=[];run.burn=0;
    desired=state.x;
    soundtrack.stop();tone(250,32,.8,.21,'sawtooth');
    healthHUD();
  }
  function step(b,dt){
    const scene=b.scene,prev=scene.time,t=scene.time+=dt;
    if(!voice&&state.sound&&clip&&audio&&t>=.38&&t<.38+clip.duration){
      voice=audio.createBufferSource();voice.buffer=clip;
      voice.connect(audio.destination);voice.start(0,t-.38);
    }
    if(!state.sound)silence();
    if(t>=2.55){
      if(prev<2.55)tone(130,1250,1.2,.105,'triangle');
      b.hp=Math.round(b.max*(.1+.65*clamp((t-2.55)/1.17,0,1)));
      healthHUD();
    }
    if(t<4.55)return;
    silence();
    b.scene=null;b.missiles=true;b.nextHunter=b.seconds+.75;
    b.hp=Math.round(b.max*.75);
    tone(130,35,.65,.22,'triangle');soundtrack.play();
    announce('Dodge red missiles!',1900);
  }
  function draw(b){
    const t=b.scene.time,charge=clamp((t-2.55)/1.17,0,1);
    const zoom=reduceMotion?1:1-(1-clamp(t/.55,0,1))**3;
    const cx=W/2,cy=H*.367;
    const size=Math.min(W*.83,H*.45),scale=Math.min(1,H/860);
    ctx.save();
    ctx.fillStyle='#07051be8';ctx.fillRect(0,0,W,H);
    ctx.translate(cx,cy);
    halo(ctx,0,0,size*.86,'#f4173e90');
    for(let i=0;i<48;i++){
      const a=i*Math.PI/24;
      const r=size*(.41+((hash(i,8)+(reduceMotion?0:t*.38))%1)*.62);
      ctx.save();ctx.rotate(a);
      ctx.fillStyle=i%4?'#ff334348':'#ff904d88';ctx.fillRect(-1,r,3,14+60*charge);
      ctx.restore();
    }
    for(const d of [-1,1]){
      ctx.save();ctx.rotate(reduceMotion?0:t*d*.54);
      ctx.strokeStyle=d>0?'#ff334b':'#ff9949';ctx.lineWidth=d>0?3:6;
      for(let i=0;i<8;i++){
        ctx.beginPath();ctx.arc(0,0,size*(.475+d*.032),i*Math.PI/4,i*Math.PI/4+.55);ctx.stroke();
      }
      ctx.restore();
    }
    drawBoss(ctx,(b.x-cx)*(1-zoom),(b.y*H-cy)*(1-zoom),b.width+(size-b.width)*zoom,0,reduceMotion?0:t*2,true,0);
    const pulse=reduceMotion?0:Math.abs(Math.sin(t*14)*Math.cos(t*8));
    ctx.globalCompositeOperation='lighter';
    halo(ctx,0,0,size*(.12+pulse*.08+charge*.19),'#ff631beb');
    ctx.restore();
    ctx.save();ctx.translate(cx,H*.606);ctx.scale(scale,scale);
    ctx.fillStyle='#060417ef';ctx.fillRect(-290,-60,580,232);
    ctx.fillStyle='#ff3946';ctx.fillRect(-290,-60,580,4);
    ctx.textAlign='center';ctx.font='700 22px Oxanium';ctx.fillStyle='#ffb265';
    ctx.fillText('S C O R C H   //   '+(t<2.55?'TRANSMISSION':'CORE REBOOT'),0,-18);
    ctx.font='47px Russo';ctx.fillStyle='#fff5e1';
    if(t<2.65){
      if(t>.28)ctx.fillText('YOU WILL NEVER',0,44);
      if(t>1.24){ctx.fillStyle='#ff4855';ctx.font='67px Russo';ctx.fillText('DEFEAT ME!',0,117)}
    }else{
      ctx.fillText('ARMOR  '+Math.ceil(100*b.hp/b.max)+'%',0,40);
      for(let i=0;i<32;i++){
        ctx.fillStyle=i<Math.round(32*b.hp/b.max)?'#ff414e':'#43223d';
        ctx.fillRect(-240+15*i,58,12,19);
      }
      ctx.font='28px Russo';ctx.fillStyle='#ffca91';ctx.fillText('DODGE RED MISSILES',0,128);
    }
    ctx.restore();
  }
  return {start,load,step,draw,silence};
})();
