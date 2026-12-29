'use strict';
const dock=(()=>{
  const panel=$('dock'),list=$('modules');
  const parts=[
    ['Hull plating',2,18000,arsenalArt.heart,n=>4+n],
    ['Launch shield',2,14000,'<svg viewBox="0 0 18 18" shape-rendering="crispEdges"><path fill="#6ffaff" d="M1 4L9 1 17 4V10L14 15 9 18 4 15 1 10Z"/><path fill="#1168cf" d="M3 5L9 3 15 5V10L12 14 9 16 6 14 3 10Z"/><path fill="#16d8f9" d="M9 3L15 5V10L12 14 9 16Z"/><path fill="#ccffff" d="M5 6H7V10H5Z"/></svg>',n=>n],
    ['Capacitor',4,10000,icons.bolt,n=>11+n*2+'s'],
    ...weapons.map((w,i)=>[w.name,5,[9000,10500,12000,13500][i],arsenalArt[w.type],n=>100+15*n+'%']),
    ...upgrades.map(u=>[u.name,u.max,u.cost,icons[u.key],n=>'Lv. '+n])
  ];
  // The shop and Hangar share system costs. Other parts scale by installed rank.
  const priceFor=i=>i<7?parts[i][2]*4**state.mods[i]:cost(i-7);
  let tab=0,post=false;
  function say(line){text('meiLine',line)}
  function fleet(){
    $('dockFleet').innerHTML=tiers.map((name,i)=>'<button data-frame="'+i+'" aria-pressed="'+(state.hull===i)+'"><canvas width="100" height="100"></canvas>'+name+'</button>').join('');
    $('dockFleet').querySelectorAll('canvas').forEach((el,i)=>drawShip(el.getContext('2d'),50,50,88,i,0,false,state.mods[0]));
  }
  function paint(){
    text('dockFunds',fmt(state.coins));
    $('shipTab').setAttribute('aria-pressed',!tab);$('gunTab').setAttribute('aria-pressed',tab===1);$('sysTab').setAttribute('aria-pressed',tab===2);
    $('dockFleet').hidden=!!tab;
    text('scope',['Permanent upgrades for all three ships','Damage against drones and bosses','Shared mining and combat upgrades'][tab]);
    list.innerHTML=parts.map(([name,max,,icon,stat],i)=>{
      if((i<3?0:i<7?1:2)!==tab)return '';
      const n=i<7?state.mods[i]:state.parts[i-7],full=n>=max,price=priceFor(i);
      const unit=[' hearts',n?' hits':' hit',' per pickup'][i]||'';

      const fee=full?'MAX':'<i class="coin">'+icons.coin+'</i>'+fmt(price);
      return '<button class="module" data-part="'+i+'" aria-disabled="'+(full||state.coins<price)+'">'+
        '<i>'+icon+'</i><span><strong>'+name+'</strong><small>'+stat(n)+(full?'':' → '+stat(n+1))+unit+'</small>'+
        '<span class="ranks" aria-label="Level '+n+' of '+max+'">'+Array.from({length:max},(_,j)=>'<b class="'+(j<n?'lit':'')+'"></b>').join('')+'</span></span>'+
        '<span class="fee">'+fee+'</span></button>';
    }).join('');
  }
  function open(){
    if(panel.open||active())return;
    post=run.phase==='win';
    if(post){run.carryMusic=false;soundtrack.stop()}
    $('dockHome').hidden=!post;
    pause=true;keys.clear();pointer=null;tab=0;
    text('dockLog',dockDemo?'Practice • Test coins':post?run.boss.name+' defeated  +'+fmt(run.reward):'Sector '+state.sector);
    text('undock',dockDemo?'Test against Scorch':post?'Star Map':'Return to ship');
    say('Select a ship or install permanent upgrades.');
    fleet();paint();panel.showModal();panel.scrollTop=0;
  }
  $('shipTab').onclick=()=>{tab=0;paint()};
  $('gunTab').onclick=()=>{tab=1;paint()};
  $('sysTab').onclick=()=>{tab=2;paint()};
  $('dockFleet').onclick=e=>{
    const btn=e.target.closest('[data-frame]');if(!btn)return;
    state.hull=Number(btn.dataset.frame);save();updateUI();fleet();
    say(tiers[state.hull]+' equipped · Upgrades retained');
  };
  list.onclick=e=>{
    const btn=e.target.closest('[data-part]');if(!btn)return;
    const i=Number(btn.dataset.part),[name,max]=parts[i],n=i<7?state.mods[i]:state.parts[i-7],price=priceFor(i);
    if(n>=max)return say(name+' · Maximum level');
    if(state.coins<price)return say(fmt(price-state.coins)+' more coins needed for '+name);
    if(i>=7)buy(i-7);
    else{
      state.coins-=price;state.mods[i]++;
      save();updateUI();chime(false);
    }
    paint();fleet();
    say(storage?name+' upgraded':'Upgrade installed · Save unavailable');
    const installed=list.querySelector('[data-part="'+i+'"]');
    installed.focus({preventScroll:true});installed.classList.add('installed');
  };
  $('dockHome').onclick=()=>panel.close('title');
  $('undock').onclick=()=>panel.close('continue');
  $('closeDock').onclick=()=>panel.close('back');
  panel.oncancel=()=>{panel.returnValue='back'};
  panel.onclose=()=>{
    if(post){
      if(panel.returnValue==='back')$('flightDock').focus();
      else leaveFlight(panel.returnValue==='title'?'title':'map');
    }else{
      run.life=maxLife();run.shield=state.mods[1];updateUI();render();
      pause=$('dialog').open;
    }
  };
  $('visitDock').onclick=$('serviceDock').onclick=open;
  return {open};
})();
if(dockDemo)dock.open();
