'use strict';
const armory=(()=>{
  const modal=$('arsenal'),catalog=$('catalog');
  const order=tracks.map((s,i)=>i).filter(i=>i!==2).sort((a,b)=>(a===10?-1:b===10?1:soundtrack.ammo(tracks[a])-soundtrack.ammo(tracks[b])));
  const costs=[0,300,600,950,1450,2150,3000,4000,5200,6800,8800,11000];
  let preview=-1,wasPaused;
  const price=i=>costs[order.indexOf(i)];
  const upgrade=i=>Math.round((price(i)*.45+700)*state.library[i]/50)*50;
  function cover(s,i){
    const hue=[187,273,323,34,147,213][i%6];
    const bars=Array.from({length:13},(_,j)=>{
      const h=6+Math.round(s.energy[Math.floor(s.energy.length*(.2+.04*j))]*.28);
      return '<rect x="'+(3+4*j)+'" y="'+(28-h/2)+'" width="2.5" height="'+h+'"/>';
    }).join('');
    return '<svg class="sleeve" viewBox="0 0 56 56" aria-hidden="true" style="--h:'+hue+'"><circle cx="28" cy="28" r="19"/><g>'+bars+'</g></svg>';
  }
  function paint(){
    const scroll=catalog.scrollTop;
    text('bank',fmt(state.coins));text('collection',Object.keys(state.library).length+' / 12 owned');
    $('fleet').innerHTML=tiers.map((name,i)=>'<button data-ship="'+i+'" aria-pressed="'+(state.hull===i)+'"><canvas width="90" height="90"></canvas>'+name+'</button>').join('');
    $('fleet').querySelectorAll('canvas').forEach((el,i)=>drawShip(el.getContext('2d'),45,45,76,i,0,false));
    catalog.innerHTML=order.map((id,k)=>{
      const song=tracks[id],level=state.library[id],on=soundtrack.normal()===song;
      const cost=level?upgrade(id):price(id);
      const rarity=['Common','Rare','Epic','Legendary'][Math.floor(k/3)];
      const total=soundtrack.ammo(song),secs=miningSeconds;
      return '<article class="record '+(on?'equipped':'')+'" data-id="'+id+'">'+
        '<button class="listen" aria-label="Preview '+song.name+'">'+cover(song,id)+'<span>'+(preview===id?'Ⅱ':'▶︎')+'</span></button>'+
        '<div class="songInfo"><small class="rank'+Math.floor(k/3)+'">'+rarity+' · '+Math.floor(secs/60)+':'+String(secs%60).padStart(2,'0')+'</small><strong>'+song.name+'</strong><span>'+Math.round(song.bpm)+' BPM · '+total+' beats</span></div>'+
        '<div class="recordAction"><b>'+fmt(total*(level||1))+' shots</b><button class="choose" '+(on?'disabled':'')+'>'+(on?'Equipped':level?'Equip':'◆ '+fmt(cost))+'</button></div>'+
        (on&&level&&level<3?'<button class="upgradeTempo">'+(level===1?'Double':'Triple')+' time · '+total*(level+1)+' shots <b>◆ '+fmt(cost)+'</b></button>':'')+'</article>';
    }).join('');
    catalog.scrollTop=scroll;
  }
  function open(){
    if(active()||modal.open)return;
    wasPaused=pause;pause=true;pointer=null;keys.clear();
    preview=-1;
    text('storeStatus','Base shots in 45s of mining. Tempo upgrades also work on bosses.');
    modal.showModal();paint();catalog.scrollTop=0;
    const row=catalog.querySelector('.equipped');
    if(row)catalog.scrollTop=Math.max(0,row.offsetTop-8);
  }
  function bind(){
    $('openArsenal').onclick=open;
    $('closeArsenal').onclick=()=>modal.close();
    modal.onclose=()=>{
      soundtrack.stop();preview=-1;pause=wasPaused;updateUI();render();
    };
    $('fleet').onclick=e=>{
      const btn=e.target.closest('button');if(!btn)return;
      state.hull=Number(btn.dataset.ship);save();paint();updateUI();render();
      text('storeStatus',tiers[state.hull]+' selected · Same flight stats');
    };
    catalog.onclick=e=>{
      const btn=e.target.closest('button');if(!btn)return;
      const id=Number(btn.closest('article').dataset.id),s=tracks[id];
      if(btn.matches('.listen')){
        soundtrack.stop();preview=preview===id?-1:id;
        if(preview!==-1)soundtrack.listen(id);
        text('storeStatus',preview===-1?'Preview stopped':'Playing '+s.name+' · '+Math.round(s.bpm)+' BPM');
        paint();return;
      }
      const faster=btn.matches('.upgradeTempo');
      const cost=faster?upgrade(id):state.library[id]?0:price(id);
      if(state.coins<cost){text('storeStatus','Earn '+fmt(cost-state.coins)+' more coins to unlock this.');return}
      state.coins-=cost;state.library[id]=faster?state.library[id]+1:state.library[id]||1;
      preview=-1;soundtrack.equip(id);paint();updateUI();
      text('storeStatus',s.name+' equipped · '+state.library[id]+'× fire rate');
    };
  }
  return {bind,open};
})();
