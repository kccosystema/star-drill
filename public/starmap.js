'use strict';
// A scrollable route. Only the frontier can start a flight, so viewing a
// distant system never changes the saved sector, song draw or rewards.
const starMap=(()=>{
  const screen=$('starMap'),scroll=$('mapScroll'),route=$('route');
  const canvas=$('cosmos'),g=canvas.getContext('2d'),main=document.querySelector('main');
  const names=('Solara Nix Caldera Vesper Aster Echo Zephyr Tundra Halo Orion '+
    'Mirage Ember Drift Cobalt Polaris Petra Helix Lux Rime Altair '+
    'Io Kestrel Terra Nyx Phobos Nova Triton Emberfall Iris Arcturus '+
    'Vega Umbra Cinder Aegis Haven Cygnus Indra Frost Oriel Sirius '+
    'Luma Mistral Pyre Shale Kepler Atlas Talos Meridian Vela Rigel '+
    'Kairo Aeon Lynx Opal Tide Rune Vortex Azure Syra Antares '+
    'Violet Dune Flint Mica Havenfall Chroma Zenith Tempest Quartz Castor '+
    'Pulse Onyx Thorne Titan Falcon Hydra Aether Aurora Zircon Aldebaran '+
    'Draco Peri Reef Astra Lotus Crux Radiant Boreas Cirrus Capella '+
    'Umbriel Solstice Lyra Eclipse Aquila Opus Charon Horizon Prism Infinity').split(' ');
  const roots='Aero Borea Caeli Drax Eos Fero Gali Heli Iska Juno Kori Lira Mero Nyra Oru Pyra Quill Rhea Solen Tora Ursa Vela Wren Xeno Yara Zeta'.split(' ');
  const tails='nus ria des lon xis vor na tos li dra mar ius tha phi mon tis ra el ka on va os'.split(' ');
  const name=n=>!n?'Earth':n===campaign.total?'Terminus':names[n-1]||roots[(n-101)%roots.length]+tails[Math.floor((n-101)/roots.length)];
  const num=n=>String(n).padStart(2,'0');
  const images=new Map();
  let w,h,step,top,last,frame,depart=null,focus=0,inspect=0,wide,mid;
  // Render small pixel globes at six frames per second, with projected bands, terrain and limb lighting.
  function planet(n,t){
    const frame=Math.floor(t*6)%144;
    const cached=images.get(n);
    if(cached?.frame===frame)return cached.img;
    const img=cached?.img||document.createElement('canvas');
    if(!cached)img.width=img.height=80;
    else img.getContext('2d').clearRect(0,0,80,80);
    const c=img.getContext('2d'),pal=worlds.info(n||6).colors,ring=n%4===2||n%10===0&&n>0;
    function rings(front){
      c.save();c.translate(40,40);c.rotate(-.32);
      for(let r=33;r<40;r++){
        c.strokeStyle=pal[[1,3,4,3,2,1,3][r-33]];c.lineWidth=1.4;
        c.beginPath();c.ellipse(0,0,r,r*.26,0,front?0:Math.PI,front?Math.PI:Math.PI*2);c.stroke();
      }
      c.restore();
    }
    if(ring)rings(false);
    for(let j=-23;j<=23;j++)for(let i=-23;i<=23;i++){
      const x=i/23,y=j/23,z2=1-x*x-y*y;
      if(z2<0)continue;
      const z=Math.sqrt(z2),u=Math.atan2(x,z)+frame*Math.PI/72,v=Math.asin(y);
      const band=j+2.5*z+Math.sin(u*4+n)*1.5;
      const noise=Math.sin(6*u+n+Math.sin(v*7))+Math.cos(v*11+n+u*2)+Math.sin(14*u+v*17+n)*.55;
      let light=2.3*z-1.42*x-1.72*y;
      light+=n%3===1||ring?Math.sin(band*.66)*.7+.32*Math.sin(band*2):noise*.67;
      if(z<.29)light+=1;
      let color=pal[clamp(Math.floor(light+hash(i+n,j)*.52),0,4)];
      if(!n&&noise>.48&&light>0)color=light>2?'#8add72':'#25826f';
      if(!n&&Math.abs(y)>.83)color='#a7e6ff';
      c.fillStyle=color;c.fillRect(40+i,40+j,1,1);
    }
    if(ring)rings(true);
    if(images.size>20)images.delete(images.keys().next().value);
    images.set(n,{img,frame});return img;
  }
  function x(n){return mid+Math.sin(n*1.61-.55)*Math.min((wide?w*.61:w)*.237,156)}
  function y(n){return top+(last-n)*step-scroll.scrollTop}
  function center(n,smooth=false){
    scroll.scrollTo({top:top+(last-n)*step-focus,behavior:smooth&&!reduceMotion?'smooth':'instant'});
  }
  function details(n){
    inspect=n;
    const current=n===state.sector;
    text('worldSector',n===0?'HOME WORLD':'SECTOR '+num(n)+'  /  '+(current?(state.completed?'CLEARED':'NEXT'):n<state.sector?'CLEARED':'LOCKED'));
    text('worldName',name(n));
    text('biome',n?worlds.info(n).name+' · '+(campaign.moon(n)?'Moon defense':campaign.surge(n)?'Overdrive boss':campaign.major(n)?'Boss':'Mini-boss'):'Launch base');
    text('travel',current?(state.completed?'Replay ›':'Travel  ›'):'Locate  ◎');
    text('mapTrack','♫  '+soundtrack.normal().name);
  }
  function layout(){
    if(screen.hidden)return;
    w=screen.clientWidth;h=screen.clientHeight;wide=w>h&&h<590;
    const d=Math.min(2,devicePixelRatio||1);
    canvas.width=w*d;canvas.height=h*d;g.setTransform(d,0,0,d,0,0);g.imageSmoothingEnabled=false;
    step=clamp(h*(wide ? .28 : .177),90,155);
    mid=w*(wide ? .31 : .5);focus=wide?h*.43:h*.47;
    top=h*.55;
    route.style.height=(h*1.35+step*last)+'px';
    for(const btn of route.children){
      const n=Number(btn.dataset.world);
      const side=x(n)<mid?1:-1;
      btn.style.width=Math.min(205,w*.57)+'px';
      btn.style.left=x(n)+side*(Math.min(205,w*.57)/2-43)+'px';btn.style.top=(top+(last-n)*step)+'px';
    }
    center(inspect);paint(performance.now());
  }
  function trace(n){
    const a=y(n-1),b=y(n);
    g.beginPath();g.moveTo(x(n-1),a);
    g.bezierCurveTo(x(n-1),a-step*.43,x(n),b+step*.43,x(n),b);
  }
  function world(n,t){
    const active=n===state.sector,locked=n>state.sector;
    const radius=Math.min(step*.245,w*.079)*(active?1.28:1);
    const side=x(n)<mid?1:-1;
    g.save();g.translate(x(n),y(n));
    const accent=active?'#52fff0':worlds.info(n||6).colors[2];
    halo(g,0,0,radius*2.25,accent+(active?'88':'4d'));
    if(active||inspect===n){
      g.strokeStyle=active?'#53fff1':'#bbbef2';g.lineWidth=1.6;
      for(let k=0;k<4;k++){
        const a=t*.55+k*Math.PI/2;
        g.beginPath();g.arc(0,0,radius+9+Math.sin(t*2)*2,a,a+1.22);g.stroke();
      }
    }
    g.globalAlpha=locked ? .69 : 1;
    const size=radius*80/23;
    g.drawImage(planet(n,t),-size/2,-size/2,size,size);
    g.globalAlpha=1;
    g.translate(side*(radius*1.58+13),-6);
    g.textAlign=side>0?'left':'right';
    g.shadowColor='#05071e';g.shadowBlur=5;
    g.fillStyle=active?'#63fff1':locked?'#b0b6da':'#75ffbb';
    g.font='700 12px Oxanium';
    g.fillText(!n?'ORIGIN':(active||locked?'':'✓ ')+'SECTOR '+num(n),0,0);
    g.font=(active?'19':'16')+'px Russo';g.fillStyle=locked?'#ced0ed':'white';
    g.fillText(name(n),0,22,Math.min(w*.4,170));
    if(n&&campaign.moon(n)){
      g.fillStyle='#77f9ff';g.font='700 11px Oxanium';g.fillText('☾ DEFENSE',0,36);
    }else if(n&&campaign.major(n)){
      g.fillStyle='#ffd774';g.font='700 11px Oxanium';g.fillText(campaign.surge(n)?'★ OVERDRIVE':'★ BOSS',0,36);
    }
    if(locked){
      g.translate(side*(n>=100?93:80),-6);g.fillStyle='#b0b6da';g.fillRect(-4,0,8,6);
      g.strokeStyle='#b0b6da';g.lineWidth=1.4;g.beginPath();g.arc(0,0,2.5,Math.PI,Math.PI*2);g.stroke();
    }
    g.restore();
  }
  function paint(now){
    const t=reduceMotion?0:now*.001;
    g.clearRect(0,0,w,h);
    const shift=scroll.scrollTop;
    for(let i=0;i<310;i++){
      const a=hash(i,51)*w,b=(hash(i,25)*h-shift*(.05+.04*(i%3))%h+h)%h;
      const size=i%19?1:2;
      g.fillStyle=i%4?'#bbceff':'#83ffff';g.globalAlpha=.56+.32*Math.sin(t*1.8+i);
      g.fillRect(a,b,size,size);
      if(i%31===0){g.fillRect(a-3,b,7,1);g.fillRect(a,b-3,1,7)}
    }
    g.globalAlpha=1;
    const lo=Math.max(0,Math.floor(last+(top-shift-h)/step)),hi=Math.min(last,Math.ceil(last+(top-shift)/step));
    for(let n=Math.max(1,lo);n<=hi;n++){
      const locked=n>state.sector;
      trace(n);g.lineWidth=locked?1.6:3;g.strokeStyle=locked?'#8e94ca99':'#47fce5';
      g.setLineDash(locked?[4,7]:[]);g.stroke();g.setLineDash([]);
      if(!locked){g.lineWidth=9;g.strokeStyle='#31f5e628';g.stroke()}
    }
    for(let n=lo;n<=hi;n++)world(n,t);
    const n=state.sector;
    const progress=depart===null?0:clamp((now-depart)/1250,0,1);
    const travel=progress*progress*(3-2*progress);
    const u=.29+travel*.71,v=1-u;
    const dx=x(n)-x(n-1);
    const sx=x(n-1)+dx*u*u*(3-2*u),sy=y(n-1)-step*(3*v*v*u*.43+3*v*u*u*.57+u*u*u);
    g.save();g.translate(sx,sy+Math.sin(t*3)*2);
    g.rotate(Math.atan2(dx*6*u*v,step*(1.29-1.74*u*v)));
    halo(g,0,0,38,'#31cfffbb');
    drawShip(g,0,0,clamp(step*.32,31,47),state.hull,t,true,state.mods[0]);g.restore();
    if(progress>.76){
      const a=(progress-.76)/.24;
      g.globalAlpha=a;halo(g,sx,sy,Math.max(w,h)*a*2,'#afffff');g.globalAlpha=1;
    }
  }
  function loop(now){
    if(screen.hidden)return;
    if(!document.hidden)paint(now);
    if(depart!==null&&now-depart>=1250&&!document.hidden){launchSector();return}
    if(!reduceMotion)frame=requestAnimationFrame(loop);
  }
  scroll.addEventListener('scroll',()=>{
    if(!screen.hidden&&reduceMotion)paint(0);
  });
  function close(){
    cancelAnimationFrame(frame);screen.hidden=true;main.inert=false;
    screen.classList.remove('inTransit');screen.inert=false;depart=null;
    window.removeEventListener('resize',layout);
  }
  function launchSector(){
    close();pause=false;launch();
  }
  function travel(){
    if(depart!==null)return;
    details(state.sector);center(state.sector);
    enableSound(true);
    if(reduceMotion){launchSector();return}
    depart=performance.now();screen.inert=true;screen.classList.add('inTransit');
    tone(90,610,1.14,.08,'triangle');
  }
  function open(){
    pause=true;main.inert=true;screen.hidden=false;
    const n=state.sector;
    last=campaign.total;
    const cleared=state.completed?last:n-1;
    text('chartCount',cleared+' / '+last+' CLEARED');
    $('routeFill').style.width=(cleared/last*100)+'%';
    route.replaceChildren();
    for(let i=last;i>=0;i--){
      const btn=document.createElement('button');
      btn.dataset.world=i;
      btn.setAttribute('aria-label',name(i)+(i&&campaign.major(i)?' · Boss':'')+' · '+(i===n?'Travel to sector '+i:i<n?'Cleared':'Locked'));
      if(i===n)btn.setAttribute('aria-current','step');
      route.append(btn);
    }
    details(n);layout();window.addEventListener('resize',layout);
    $('travel').focus({preventScroll:true});
    frame=requestAnimationFrame(loop);
  }
  route.onclick=e=>{
    const btn=e.target.closest('[data-world]');if(!btn||depart!==null)return;
    const n=Number(btn.dataset.world);
    if(n===state.sector)travel();
    else{details(n);center(n,true)}
  };
  $('locate').onclick=()=>{details(state.sector);center(inspect,true)};
  $('travel').onclick=()=>inspect===state.sector?travel():$('locate').click();
  $('mapBack').onclick=()=>{if(depart===null){close();titleMenu.show()}};
  $('mapTrack').onclick=()=>armory.open();
  $('mapHelp').onclick=()=>training.open();
  $('arsenal').addEventListener('close',()=>{if(!screen.hidden)details(inspect)});
  return {open};
})();
