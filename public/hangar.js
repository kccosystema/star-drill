'use strict';
const dock=(()=>{
  const panel=$('dock'),list=$('modules');
  const parts=[
    ['Hull plating',2,18000,arsenalArt.heart,n=>shipyard.current().hp+n],
    ['Launch shield',2,14000,'<svg viewBox="0 0 18 18" shape-rendering="crispEdges"><path fill="#6ffaff" d="M1 4L9 1 17 4V10L14 15 9 18 4 15 1 10Z"/><path fill="#1168cf" d="M3 5L9 3 15 5V10L12 14 9 16 6 14 3 10Z"/><path fill="#16d8f9" d="M9 3L15 5V10L12 14 9 16Z"/><path fill="#ccffff" d="M5 6H7V10H5Z"/></svg>',n=>n],
    ['Capacitor',4,10000,icons.bolt,n=>11+n*2+'s'],
    ...weapons.map((w,i)=>[w.name,5,[9000,10500,12000,13500][i],arsenalArt[w.type],n=>100+15*n+'%']),
    ...upgrades.map(u=>[u.name,u.max,u.cost,icons[u.key],n=>'Lv. '+n])
  ];
  // The shop and Hangar share system costs. Other parts scale by installed rank.
  const priceFor=i=>i<7?parts[i][2]*4**state.mods[i]:cost(i-7);
  let tab=0,post=false;
  function say(line){text('meiLine',line)}
  let selected=0,paintId=0;
  const {roster,paints,colors,owned}=shipyard;
  function browse(i){
    selected=(i+roster.length)%roster.length;
    paintId=state.paint[selected]||0;
    fleet();
    const strip=$('dockFleet'),button=strip.children[selected];
    strip.scrollLeft=button.offsetLeft-(strip.clientWidth-button.clientWidth)/2;
  }
  function fleet(){
    if(tab!==3)return;
    const ship=roster[selected],paid=owned(selected),current=selected===state.hull;
    const chosen=current&&(state.paint[selected]||0)===paintId;
    const g=$('hullView').getContext('2d');
    g.clearRect(0,0,340,340);
    drawShip(g,170,170,280,selected,0,false,state.mods[0],paintId);
    text('shipIndex',String(selected+1).padStart(2,'0')+' / '+roster.length);
    text('hullName',ship.name);
    text('hullRole',ship.role);
    const guard=ship.guard==='Flak'?'Flak · Clears up to 4 close shots every 6s':ship.guard?'Interceptor · Stops one close shot every 3.8s':'';
    text('loadout',weapons[ship.primary].name+' primary'+(guard?'  /  '+guard:''));
    text('abilityName',ship.skill);
    text('abilityInfo',ship.description);
    $('paintRack').hidden=selected<3;
    $('paintRack').innerHTML=paints.map((p,k)=>'<button data-paint="'+k+'" aria-label="'+p+'" aria-pressed="'+(k===paintId)+'" style="--paint:'+colors[k]+'"></button>').join('')+'<span>'+paints[paintId]+'</span>';
    $('hullStats').innerHTML=[['Health',ship.hp+state.mods[0],8],['Speed',ship.speed+'%',140],['Damage',ship.power+'%',125]].map(([stat,value,max])=>
      '<div>'+stat+'<b>'+value+'</b><i style="--bar:'+parseInt(value)/max*100+'%"></i></div>').join('');
    const short=ship.price-state.coins;
    const action=$('chooseHull');
    action.disabled=chosen||(!paid&&short>0);
    action.innerHTML=chosen?'Equipped':paid?(current?'Apply paint':'Equip '+ship.name):
      'Buy & equip <i class="coin">'+icons.coin+'</i> '+ship.price.toLocaleString('en-US');
    text('purchaseStatus',!paid&&short>0?short.toLocaleString('en-US')+' more coins needed':selected<3?'Original fleet · Included':paid?'Owned · Free paint changes':'Permanent unlock · All five colors included');
    const strip=$('dockFleet'),scroll=strip.scrollLeft;
    strip.innerHTML=roster.map((h,i)=>'<button data-frame="'+i+'" aria-pressed="'+(selected===i)+'"><canvas width="100" height="100"></canvas>'+h.name+'<span>'+(state.hull===i?'Flying':owned(i)?'Owned':fmt(h.price))+'</span></button>').join('');
    strip.querySelectorAll('canvas').forEach((el,i)=>drawShip(el.getContext('2d'),50,50,92,i,0,false,state.mods[0]));
    strip.scrollLeft=scroll;
  }
  $('prevHull').onclick=()=>browse(selected-1);
  $('nextHull').onclick=()=>browse(selected+1);
  $('paintRack').onclick=e=>{
    const btn=e.target.closest('[data-paint]');if(!btn)return;
    paintId=Number(btn.dataset.paint);fleet();
  };
  $('chooseHull').onclick=()=>{
    const ship=roster[selected];
    if(!owned(selected)){
      if(state.coins<ship.price)return;
      state.coins-=ship.price;state.ownedShips.push(selected);
    }
    state.hull=selected;pickups.reset();state.paint[selected]=paintId;
    run.life=post?Math.min(run.life,maxLife()):maxLife();
    save();updateUI();paint();fleet();chime(false);
    text('purchaseStatus',!storage?'Save unavailable · This session only':ship.name+' equipped'+(selected>=3?' · '+paints[paintId]:''));
  };
  function paint(){
    text('dockFunds',fmt(state.coins));
    $('shipTab').setAttribute('aria-pressed',!tab);$('gunTab').setAttribute('aria-pressed',tab===1);$('sysTab').setAttribute('aria-pressed',tab===2);
    $('fleetTab').setAttribute('aria-pressed',tab===3);
    panel.classList.toggle('browsing',tab===3);
    $('showroom').hidden=tab!==3;
    $('scope').hidden=list.hidden=tab===3;
    if(tab===3)return;
    say('Shared upgrades · '+tiers[state.hull]+' equipped');
    text('scope',['Permanent upgrades for your whole fleet','Damage against drones and bosses','Shared mining and combat upgrades'][tab]);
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
    pause=true;keys.clear();pointer=null;tab=3;
    text('dockLog',dockDemo?'Practice • Test coins':post?run.boss.name+' defeated  +'+fmt(run.reward):'Sector '+state.sector);
    text('undock',dockDemo?'Test against Scorch':post?'Star Map':!$('titleScreen').hidden?'Title screen':'Return to ship');

    paint();panel.showModal();browse(state.hull);panel.scrollTop=0;
  }
  $('fleetTab').onclick=()=>{tab=3;paint();browse(state.hull)};
  $('shipTab').onclick=()=>{tab=0;paint()};
  $('gunTab').onclick=()=>{tab=1;paint()};
  $('sysTab').onclick=()=>{tab=2;paint()};
  $('dockFleet').onclick=e=>{
    const btn=e.target.closest('[data-frame]');if(!btn)return;
    browse(Number(btn.dataset.frame));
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
      pause=$('dialog').open||!$('titleScreen').hidden;
    }
  };
  $('visitDock').onclick=$('serviceDock').onclick=open;
  return {open};
})();
if(dockDemo)dock.open();
