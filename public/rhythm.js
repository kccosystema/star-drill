'use strict';
// One grid event spends one beat. Extra volleys between beats are free.
const rhythm=(()=>{
  let stats,ammo,used,untilDrop;
  function clear(){ $('rhythmHUD').hidden=true }
  function reset(){
    stats={kills:0,points:0,shots:0,pickups:0,drops:0,beats:0};
    clear();
  }
  function boss(){text('points','∞')}
  function chart(c){
    used=0;untilDrop=8;ammo=soundtrack.ammo(c.song);
    text('combo','♪');text('rating','');
    text('points',c.boss?'∞':ammo);
    $('rhythmHUD').hidden=!ammo;
  }
  function step(grid){
    if(!grid)return;
    const count=run.boss?Number(grid.down):clamp(grid.beat+1-used,0,ammo-used);
    if(count){
      used+=count;stats.beats+=count;
      if(!run.boss){
        text('points',ammo-used);
        untilDrop-=count;
        if(untilDrop<=0){
          stats.drops++;
          const fraction=used/ammo;
          untilDrop=fraction<.33?8:fraction<.67?6:4;
          run.drop=1;
          const distance=Math.max(...state.front)-Math.min(5,H*.18/cell);
          state.scroll=Math.max(state.scroll,Math.max(0,distance));
        }
        if(Math.floor(used/40)>Math.floor((used-count)/40)&&run.life<maxLife()){
          run.life++;announce('+1 heart',700);
        }
      }
    }
  }
  function volley(accent){stats.shots++;run.blast=accent ? .055 : .119}
  function kill(){stats.kills++;stats.points+=50}
  function result(){
    text('totalPoints',stats.points.toLocaleString('en-US'));
    text('kills',stats.kills);
    text('hitRate',stats.shots);text('topChain',stats.pickups);
  }
  return {reset,chart,boss,clear,step,kill,result,volley,get stats(){return stats}};
})();
