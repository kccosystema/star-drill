'use strict';
const dock=(()=>{
  const panel=$('dock'),list=$('modules');
  const parts=[
    ['Hull plating',2,450,arsenalArt.heart,n=>4+n,'I welded the plates on myself. Try to bring them back.'],
    ['Launch shield',2,350,'<svg viewBox="0 0 18 18" shape-rendering="crispEdges"><path fill="#6ffaff" d="M1 4L9 1 17 4V10L14 15 9 18 4 15 1 10Z"/><path fill="#1168cf" d="M3 5L9 3 15 5V10L12 14 9 16 6 14 3 10Z"/><path fill="#16d8f9" d="M9 3L15 5V10L12 14 9 16Z"/><path fill="#ccffff" d="M5 6H7V10H5Z"/></svg>',n=>n,'Shield charged. Your first hit’s on me.'],
    ['Capacitor',4,280,icons.bolt,n=>11+n*2+'s','Two extra seconds. Make that last burst count.'],
    ...weapons.map((w,i)=>[w.name,5,[300,350,400,450][i],arsenalArt[w.type],n=>100+15*n+'%',[
      'I focused your laser. Put it right through the next core.',
      'New warheads. I signed one for Zombella.',
      'Hotter plasma. Keep it away from my tool cart.',
      'That arc just reset every clock in the bay. Perfect.'
    ][i]]),
    ...upgrades.map((u,i)=>[u.name,u.max,u.cost,icons[u.key],n=>'Lv. '+n,[
      'More power for every gun. Try it on a dense wall.',
      'I added extra shots between beats. Listen for the echo.',
      'Two more beams. You’re going to need a wider windshield.',
      'I adjusted the sorter. Every block pays an extra coin now.'
    ][i]])
  ];
  function briefing(n){
    if(n===1)return 'Scorch is scrap. I’m Fook Mei. Let’s get you ready for the next wave.';
    if(n===100)return 'Earth just called. The whole planet wants to buy you a drink.';
    if(comms.fights[n])return comms.fights[n][1]+' left a dent in my runway. You get first pick of the salvage.';
    return [
      'Your flight recorder just asked for an encore. I pulled its battery.',
      'There’s a heartbeat in the wreckage. I’m sealing the salvage bay.',
      'I traced the signal to the next sector. Take a look at your loadout.',
      'I found something in your exhaust. It’s wearing a tiny headset.'
    ][n%4];
  }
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
    list.innerHTML=parts.map(([name,max,base,icon,stat],i)=>{
      if((i<3?0:i<7?1:2)!==tab)return '';
      const n=i<7?state.mods[i]:state.parts[i-7],full=n>=max,price=i<7?base*2**n:cost(i-7);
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
    text('undock',dockDemo?'Test against Scorch':post?(state.sector===101?'Encore':'Sector '+String(state.sector).padStart(2,'0')):'Return to ship');
    say(briefing(dockDemo?1:state.sector-1));
    fleet();paint();panel.showModal();panel.scrollTop=0;
  }
  $('shipTab').onclick=()=>{tab=0;paint()};
  $('gunTab').onclick=()=>{tab=1;paint()};
  $('sysTab').onclick=()=>{tab=2;paint()};
  $('dockFleet').onclick=e=>{
    const btn=e.target.closest('[data-frame]');if(!btn)return;
    state.hull=Number(btn.dataset.frame);save();updateUI();fleet();
    say(tiers[state.hull]+' ready. I moved all your upgrades over.');
  };
  list.onclick=e=>{
    const btn=e.target.closest('[data-part]');if(!btn)return;
    const i=Number(btn.dataset.part),[name,max,base,,,line]=parts[i],n=i<7?state.mods[i]:state.parts[i-7],price=i<7?base*2**n:cost(i-7);
    if(n>=max)return say(name+' is maxed out. I can’t squeeze any more out of it.');
    if(state.coins<price)return say('You’re '+fmt(price-state.coins)+' coins short for '+name+'. Diamonds pay five times as much.');
    if(i>=7)buy(i-7);
    else{
      state.coins-=price;state.mods[i]++;
      save();updateUI();chime(false);
    }
    paint();fleet();
    say(storage?line:'Installed for now. Your browser couldn’t save it.');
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
      else leaveFlight(panel.returnValue==='title');
    }else{
      run.life=maxLife();run.shield=state.mods[1];updateUI();render();
      pause=$('dialog').open;
    }
  };
  $('visitDock').onclick=$('serviceDock').onclick=open;
  return {open};
})();
if(dockDemo)dock.open();
