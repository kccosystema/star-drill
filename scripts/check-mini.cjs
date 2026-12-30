const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=name=>fs.readFileSync(__dirname+'/../public/'+name,'utf8');
const fixtures=['charts.js','scorch.js','music.js'].map(read);
fixtures.unshift(read('worlds.js').split('const worlds')[0]);
const state={},guide=read('guide.html');
const {soundtrack,sectorSongs,campaign}=vm.runInNewContext(fixtures.join('\n')+'\n;({soundtrack,sectorSongs,campaign})',
  {state,practice:false,$:()=>({})});
let count=0;
for(state.sector=1;state.sector<=campaign.total;state.sector++){
  const n=state.sector;
  const entry=guide.split('<details id=s'+n+' ')[1].split('</details>')[0];
  for(state.song of sectorSongs){
    const song=soundtrack.bossSong();
    if(campaign.major(n)){assert(song.bossOnly||song.name==='Scorched Earth');continue}
    if(campaign.moon(n)){assert.equal(song,soundtrack.normal());continue}
    assert.notEqual(song,soundtrack.normal());
    assert(!song.bossOnly&&song.events.length);
    assert(entry.includes(song.name));
    count++;
  }
}
console.log(count+' mining and mini-boss song combinations passed');
