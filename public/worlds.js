'use strict';
const campaign={
  total:666,
  moon:n=>n%6===5,
  major:n=>n%6===0,
  // Keep most of the climb smooth, with a permanent step after each system.
  difficulty:n=>.78*(n-1)/665+.22*Math.floor(n/60)/11,
  surge:n=>n%60===0||n===666,
  roster:n=>[1,3,7,13,19,25].filter(start=>start<=n).length,
  encounter:n=>Math.floor(n/6)-1
};
const worlds=(()=>{
  const types=[
    ['Solar','180f35 66254a c45b37 ffad32 fff7a2'],
    ['Ice','081938 17467c 338fcc 7ae7ff e3ffff'],
    ['Lava','210c25 651933 c2311e ff631c ffdf58'],
    ['Crystal','150d37 502282 9341cb eb82ff ffe9ff'],
    ['Jungle','041e31 075048 16956b 67dd6d e6fb86'],
    ['Ocean','061739 12297e 1267ab 20d5cc b9ffef'],
    ['Storm','121039 292d79 505ae4 91bfff e7f8ff'],
    ['Dune','201135 77334a bd6d44 ecb773 fff2c1']
  ].map(([name,hex])=>({name,colors:hex.split(' ').map(c=>'#'+c)}));
  const fixed={8:1,11:7,12:2,15:1,19:1,21:2,23:4,28:2,33:2,38:1,43:2,55:5,62:7,83:5,85:4,88:1,99:3,666:2};
  function type(n){
    return fixed[n]??((n-1+3*Math.floor((n-1)/8))%8);
  }
  const info=n=>types[type(n)];
  const cache=new Map();
  function texture(k,i,phase){
    const c=document.createElement('canvas');c.width=c.height=24;
    const g=c.getContext('2d'),p=types[k].colors;
    function rect(color,x,y,w,h){g.fillStyle=color;g.fillRect(x,y,w,h)}
    function poly(color,...a){
      g.fillStyle=color;g.beginPath();g.moveTo(a[0],a[1]);
      for(let j=2;j<a.length;j+=2)g.lineTo(a[j],a[j+1]);g.fill()
    }
    rect(p[0],0,0,24,24);rect(p[1],1,1,22,22);
    rect(p[i%3===0?1:2],2,2,19,18);
    if(k===1||k===3){
      const x=6+(i*5)%12;
      poly(p[3],1,2,21,2,x,11,1,19);
      poly(p[1],x,11,22,3,21,21);
      poly(p[2],2,20,x,11,21,21);
      poly(p[4],1,1,17,1,3,5,1,13);
      poly(p[4],x,11,21,2,x+2,12,6,19);
      if(k===1){rect(p[4],3,1,6,3);rect(p[4],6,4,2,3)}
      else poly(p[3],11,3,17,11,11,20,6,11);
    }else if(k===2){
      rect(p[3],2,2,20,20);
      poly('#40142b',1,1,14,1,11,8,3,12);
      poly('#692138',21,1,23,16,14,12,13,8);
      poly('#301831',3,21,6,12,11,15,17,22);
      const h=phase*2;
      poly(p[4],1,13,9,9,14,1,11,10,21,16,10,12,5,19);
      poly(p[3],7,19,5,10+h,9,12,12,2+h,18,14,16,20);
      poly(p[4],9,19,11,12+h,15,17,14,20);
    }else if(k===4){
      poly(p[3],3,20,4,9,19,3,18,15);
      poly(p[1],3,20,19,3,16,17);
      for(let z=0;z<3;z++)rect(p[4],6+z*4,12-z*3,2,2);
    }else if(k===6){
      poly(p[4],14,2,5,13,11,13,8,22,20,9,13,9);
    }else if(k===0){
      rect(p[3],5,4,13,14);rect(p[3],3,7,17,8);rect(p[4],7,7,9,8);
      rect('#fff',9,8,5,5);
    }else{
      for(let x=2;x<21;x+=2)for(let j=0;j<2;j++){
        const y=6+j*8+Math.round(Math.sin(x*.28+i+phase*1.57)*2);
        rect(p[3+j],x,y,2,2);
      }
    }
    rect(p[4],2,1,19,1);rect(p[3],1,2,1,14);
    rect(p[0],1,22,22,1);
    return c;
  }
  let current,art,terrain,frame=0,oldH;
  function landscape(n,k){
    const c=document.createElement('canvas');c.width=324;c.height=Math.ceil(H/2);
    const g=c.getContext('2d'),h=c.height,p=types[k].colors;
    const grad=g.createLinearGradient(0,0,0,h);
    for(const [a,col] of [[0,'#04061c'],[.35,p[0]],[.65,p[1]],[1,'#050820']])grad.addColorStop(a,col);
    g.fillStyle=grad;g.fillRect(0,0,324,h);
    const cx=63+hash(n,20)*194,cy=h*.62;
    halo(g,cx,cy,150,p[3]+'91');
    g.fillStyle=p[4]+'ad';g.beginPath();g.arc(cx,cy,27+hash(n,34)*27,0,Math.PI*2);g.fill();
    for(let i=0;i<190;i++){
      g.fillStyle=i%4?'#cdeaff77':'#ffffffba';
      g.fillRect(hash(i,n)*324,hash(i,n+1)*cy,1,1);
    }
    // Each sky has a fixed seed so retries retain the same horizon.
    if(k===1){
      for(let x=0;x<324;x+=2){
        const y=h*(.5+.045*Math.sin(n+x*.023)+.02*Math.cos(x*.05));
        const veil=g.createLinearGradient(0,y-65,0,y+6);
        veil.addColorStop(0,'#493eff00');veil.addColorStop(.86,'#37ffcf52');veil.addColorStop(1,'#91ffff00');
        g.fillStyle=veil;g.fillRect(x,y-65,2,72);
      }
    }
    if(k===2){
      const vent=cx<162?224:92;
      halo(g,vent,h*.531,65,'#ff4100ee');
      for(let x=-82;x<=82;x+=2){
        const y=h*.53+Math.max(0,Math.abs(x)-11)*1.31;
        g.fillStyle='#36112c';g.fillRect(vent+x,y,2,h*.24);
        g.fillStyle=Math.abs(x)<12?p[4]:p[3];
        g.fillRect(vent+x,y,2,2+Math.pow(hash(x,n),4)*37);
      }
    }
    for(let d=0;d<3;d++){
      for(let x=0;x<324;x+=2){
        const f=x*.082+n+d*7;
        const peak=Math.abs(Math.sin(f*.36)+.55*Math.sin(f*.73)+.21*Math.sin(f*2.13));
        const height=k===5||k===7?Math.sin(f*.45)*.25:k===3?hash(Math.floor(x/13),n+d)*1.6:peak;
        const y=Math.round(h*(.71+d*.099-height*.086));
        g.fillStyle=[p[1],p[0],'#06071c'][d];g.fillRect(x,y,2,h-y);
        const rim=k===1?Math.max(1,(peak-.78)*22):k===2?3:1;
        g.fillStyle=k===1?p[4]+'ad':p[3]+(k===2?'cc':'7a');g.fillRect(x,y,2,rim);
        if(k===2&&hash(x,n+d)>.85)g.fillRect(x,y,1,hash(x,d)*25);
        if(k===4&&x%6===0){
          g.fillStyle=p[0];g.fillRect(x,y-19,2,21);
          for(let m=0;m<5;m++)g.fillRect(x-m,y-20+3*m,2*m+2,3);
        }
      }
    }
    return c;
  }
  function draw(n,t){
    const k=type(n),p=types[k].colors;
    if(n!==current||H!==oldH){
      current=n;oldH=H;terrain=landscape(n,k);
      if(!cache.has(k))cache.set(k,Array.from({length:4},(_,f)=>paddedTextures(k,f)));
      art=cache.get(k);
    }
    frame=Math.floor(t*6)%4;
    ctx.drawImage(terrain,0,0,W,H);
    fleet.drift(n,t);
    const upward=k===0||k===2||k===5;
    for(let i=0;i<66;i++){
      const speed=22+hash(i,n)*74;
      const y=(hash(i,112)*H+t*speed*(upward?-1:1)%H+H)%H;
      const x=hash(i,33)*W+Math.sin(i+t)*18;
      ctx.fillStyle=p[4]+(i%3?'87':'d4');
      if(k===5){ctx.strokeStyle=p[3]+'72';ctx.beginPath();ctx.arc(x,y,2+i%5,0,Math.PI*2);ctx.stroke()}
      else ctx.fillRect(x,y,2+i%4,k===6?16:k===2?7:2+i%4);
    }
    if(k===6&&soundtrack.pulse>.6&&!reduceMotion){
      ctx.strokeStyle='#adc9ff80';ctx.lineWidth=3;ctx.beginPath();
      const x=hash(Math.floor(t*2),n)*W;
      for(let j=0;j<15;j++)ctx.lineTo(x+hash(j,n)*61,j*.039*H);
      ctx.stroke();
    }
    ctx.fillStyle='#04082055';ctx.fillRect(0,0,W,H);
  }
  function paddedTextures(k,f){return Array.from({length:7},(_,i)=>texture(k,i,f))}
  function tile(i,offset){return art[(frame+offset)&3][i]}
  return {info,draw,tile,type};
})();

// Atlas rows pair unlit and illuminated variants for each fleet and paint scheme.
const fleet=(()=>{
  function asset(url){const img=new Image();img.src=url;return img}
  const drops=asset('drops.webp');
  const ships=asset('fleets.webp'),rocks=asset('rocks.webp'),chunks=asset('chunks.webp'),smoke=asset('smoke.webp');
  const families={Solar:0,Ice:1,Lava:0,Crystal:1,Jungle:2,Ocean:1,Storm:0,Dune:2};
  function row(n){return 4*families[worlds.info(n).name]+2*(Math.floor((n-1)/8)%2)}
  function hull(g,x,y,w,col,n,pulse){
    if(!ships.naturalWidth)return false;
    const sy=row(n)*192;
    g.save();
    g.translate(x,y);
    g.drawImage(ships,col*192,sy,192,192,-w/2,-w/2,w,w);
    g.globalAlpha*=reduceMotion ? .75:Math.min(1,.32+pulse);
    g.drawImage(ships,col*192,sy+192,192,192,-w/2,-w/2,w,w);
    g.restore();
    return true;
  }
  function commander(b,g,x,y,w,t,hard,hit){
    if(b.fleetModel!=null&&hull(g,x,y,w,b.fleetModel,b.sector,Math.max(hit,b.kick,b.snare,soundtrack.pulse)))return;
    if(b.model!==undefined&&!b.metal)drawDrone(g,x,y,w,b.model,t,hit);
    else drawBoss(g,x,y,w,b.kind,t,hard,hit);
  }
  function drift(n,t){
    if(!rocks.naturalWidth)return;
    ctx.save();ctx.globalAlpha=.48;
    for(let i=0;i<7;i++){
      const w=24+hash(n,i)*52;
      ctx.save();
      ctx.translate(hash(i,n)*W,(hash(i,44)*(H+100)+t*(9+w*.28))%(H+100)-50);
      ctx.rotate(i+t*.12);
      ctx.drawImage(rocks,64*((i+n)%13),0,64,64,-w/2,-w/2,w,w);
      ctx.restore();
    }
    ctx.restore();
  }
  function debris(p){
    if(!chunks.naturalWidth)return;
    const w=2*p.size;
    ctx.drawImage(chunks,64*[1,0,1,3,2,0,0,3][worlds.type(state.sector)],64*p.fragment,64,64,p.x-w/2,p.y-w/2,w,w);
  }
  return {commander,hull,drift,debris,smoke,drops};
})();
