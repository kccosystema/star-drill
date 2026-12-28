'use strict';
// The MP3 playback position is also the clock for combat and the music blocks.
const soundtrack=(()=>{
  const dialog=$('musicDialog'), cache=new Map();
  const mod=(x,n)=>(x%n+n)%n;
  let custom=null, preview=null, session=null, voice=null, generation=0, decoding=0;
  let gain=null, fromPause=false, taps=[], pulse=0, waiting=false;
  // Keep the original IDs for existing saves. Boss 1 is reserved for battles.
  const rotation=[3,4,5,6,0,1];
  const normal=()=>custom||tracks[state.song??rotation[(state.sector-1)%rotation.length]];
  function cue(boss=false){
    const song=boss?tracks[2]:normal();
    const chapter=state.song==null?Math.floor((state.sector-1)/rotation.length):state.sector-1;
    let start=0,end;
    if(boss){
      start=song.events[56+96*((state.sector-1)%4)][0]/1000;
      end=song.events[384][0]/1000;
    }
    else if(song!==custom){
      const [a,b]=song.sections[chapter%song.sections.length];
      start=song.events[a][0]/1000;
      end=song.events[b][0]/1000;
    }
    return {song,start,end,boss,at:start,beat:-1,step:-1};
  }
  function duration(){
    const c=cue();
    return c.end?c.end-c.start:24+Math.min(6,state.sector-1);
  }
  function status(msg,error=false){
    text('audioStatus',msg);
    $('audioStatus').classList.toggle('error',error);
  }
  function decoded(song){
    if(song.data)return Promise.resolve(song.data);
    if(cache.has(song))return cache.get(song);
    const loading=(async()=>{
      const res=await fetch(song.url);
      if(!res.ok)throw Error('Soundtrack unavailable');
      const raw=await res.arrayBuffer();
      // Downsample the decoded PCM to keep two full songs in mobile memory.
      return new OfflineAudioContext(2,1,32000).decodeAudioData(raw);
    })();
    cache.set(song,loading);
    loading.catch(()=>cache.delete(song));
    return loading;
  }
  function prime(){
    const song=normal();
    for(const cached of cache.keys())if(cached!==song&&cached!==tracks[2])cache.delete(cached);
    decoded(song).catch(()=>{});
  }
  function readTime(){
    if(!voice)return session?.at||0;
    // Use the sample reaching the speakers when the browser reports it.
    const played=audio.getOutputTimestamp?.().contextTime;
    const stamp=played>0&&audio.currentTime-played<.4?played:audio.currentTime-(audio.outputLatency||0);
    const position=voice.cue.at+Math.max(0,stamp-voice.started);
    const {loopStart,loopEnd}=voice.node;
    return position<loopEnd?position:loopStart+mod(position-loopStart,loopEnd-loopStart);
  }
  function sectionTime(){
    if(!voice||!session?.end||session.boss||audio.state!=='running')return null;
    return readTime()-session.start;
  }
  function stop(){
    generation++;waiting=false;
    if(voice){
      voice.cue.at=readTime();
      const {node,fade}=voice;
      const now=audio.currentTime;
      fade.gain.cancelScheduledValues(now);
      fade.gain.setValueAtTime(fade.gain.value,now);
      fade.gain.linearRampToValueAtTime(0,now+.042);
      node.stop(now+.045);
      voice=null;
    }
    if(session)session.beat=session.step=-1;
    pulse=0;
    text('previewSong','▶\uFE0E');
    $('previewSong').setAttribute('aria-label','Preview track');
    $('loadingSong').hidden=true;
  }
  async function start(c,isPreview){
    stop();
    if(document.hidden)return;
    const token=generation;
    waiting=!isPreview;
    setTimeout(()=>{if(token===generation&&waiting)$('loadingSong').hidden=false},230);
    try{
      enableSound(true);
      const buffer=await decoded(c.song);
      if(token!==generation||document.hidden)return;
      if(!audio)throw Error('Web Audio unavailable');
      if(!gain){gain=audio.createGain();gain.connect(audio.destination)}
      gain.gain.value=Number($('volume').value)/100;
      const node=audio.createBufferSource(),fade=audio.createGain();
      const now=audio.currentTime;
      fade.gain.value=0;fade.gain.linearRampToValueAtTime(1,now+.075);
      node.buffer=buffer;node.loop=true;node.connect(fade).connect(gain);
      node.loopStart=c.boss?c.start:0;
      node.loopEnd=c.boss?c.end:buffer.duration;
      c.at=mod(c.at,buffer.duration);
      voice={cue:c,node,buffer,fade,started:now};
      node.start(0,c.at);
      if(isPreview){text('previewSong','Ⅱ');$('previewSong').setAttribute('aria-label','Pause preview')}
      else if(!run.boss)decoded(tracks[2]).catch(()=>{});
    }catch{
      if(token!==generation)return;
      if(isPreview)status('Cannot preview this song in this browser.',true);
      else announce('Audio unavailable · Silent flight');
    }finally{
      if(token===generation){waiting=false;$('loadingSong').hidden=true}
    }
  }
  function begin(boss){
    session=cue(boss);
    if(!boss)run.secs=duration();
    start(session,false);
    rhythm.chart(session);
    labels();
  }
  function play(){
    if(session&&active()&&!voice&&!waiting)start(session,false);
  }
  function labels(){
    const song=normal();
    text('songLabel',song.name+(song.bpm?'  ·  '+Math.round(song.bpm)+' BPM':''));
    text('currentTrack',run.boss?tracks[2].name:song.name);
    $('music').classList.add('hasSong');
    $('songMode').value=custom?'custom':state.song==null?'auto':String(state.song);
    $('personal').hidden=!custom;
    $('clearSong').hidden=!custom;
    $('manual').hidden=!custom;
    $('bossTrack').disabled=!!run.boss;
    text('bossTrack',preview?.boss?'Preview sector song':'Preview Boss 1');
    $('fileName').textContent=preview?.song.name||song.name;
    $('previewSong').title='Preview '+$('fileName').textContent;
  }
  function selectTrack(){
    preview=cue();
    labels();prime();healthHUD();
    status(custom?'Local file · Used for regular sectors.':state.song==null?'Six songs rotate through regular sectors.':'Regular sectors use '+normal().name+'. Boss fights use Boss 1.');
  }
  function setTempo(bpm,at){
    if(!custom)return;
    custom.bpm=bpm;custom.offset=mod(at,60/bpm);
    chartLocal(custom);
    $('bpm').value=Number(bpm.toFixed(1));
    $('syncTrack').checked=true;
    labels();status('Manual sync · '+$('bpm').value+' BPM');
  }
  async function load(file){
    if(!file)return;
    stop();
    const token=++decoding;
    try{
      enableSound(true);
      status('Listening for the beat…');
      const data=await audio.decodeAudioData(await file.arrayBuffer());
      if(decoding!==token)return;
      const beat=detectBeat(data);
      custom={name:file.name,data,bpm:beat.confidence>=.4?beat.bpm:0,offset:beat.offset};
      chartLocal(custom);
      stop();selectTrack();
      $('bpm').value=custom.bpm?Number(custom.bpm.toFixed(1)):'';
      $('syncTrack').checked=!!custom.bpm;
      status(custom.bpm?'Beat detected · '+$('bpm').value+' BPM':'No steady beat detected. Tap along to set one.');
    }catch{
      if(decoding===token)status('Could not read this track. Try an MP3 or WAV file.',true);
    }
  }
  function open(){
    if(dialog.open||run.phase==='win'||run.phase==='loss')return;
    fromPause=$('dialog').open;
    pause=true;keys.clear();pointer=null;stop();taps=[];
    preview=run.boss?cue(true):cue();
    labels();
    if(!custom)status(state.song==null?'Six songs rotate through regular sectors. Boss fights switch to Boss 1.':'Regular sectors use '+normal().name+'. Boss fights use Boss 1.');
    dialog.showModal();dialog.scrollTop=0;
  }
  function bind(){
    $('music').onclick=$('pickMusic').onclick=open;
    $('loadTrack').onclick=()=>$('songFile').click();
    $('songFile').onchange=e=>{load(e.target.files[0]);e.target.value=''};
    $('musicDone').onclick=()=>dialog.close();
    dialog.onclose=()=>{
      ++decoding;
      stop();preview=null;
      if(active()&&!run.boss){
        if(session.song!==normal()){
          const next=cue();
          run.secs=duration();
          run.time=Math.min(run.time,run.secs-1);
          next.at+=run.time;
          session=next;
          rhythm.chart(session);
        }else if(custom)rhythm.chart(session);
      }
      if(!fromPause){pause=false;play()}
    };
    $('previewSong').onclick=()=>{
      taps=[];
      if(voice)stop();else start(preview,true);
    };
    $('bossTrack').onclick=()=>{
      stop();preview=preview.song===tracks[2]?cue():cue(true);
      labels();start(preview,true);
    };
    $('songMode').onchange=()=>{
      stop();++decoding;
      const mode=$('songMode').value;
      if(mode!=='custom'){
        if(custom&&!custom.bpm)$('syncTrack').checked=true;
        custom=null;state.song=mode==='auto'?null:Number(mode);save();
      }
      selectTrack();
    };
    $('clearSong').onclick=()=>{
      stop();++decoding;
      if(custom&&!custom.bpm)$('syncTrack').checked=true;
      custom=null;selectTrack();
    };
    $('volume').oninput=()=>{if(gain)gain.gain.value=Number($('volume').value)/100};
    $('bpm').onchange=()=>{
      const val=Number($('bpm').value);
      if(val>=45&&val<=240)setTempo(val,custom.offset);
      else{$('bpm').value=custom.bpm||'';status('Choose a tempo from 45 to 240 BPM.',true)}
    };
    $('syncTrack').onchange=e=>{
      if(e.target.checked&&custom&&!custom.bpm){e.target.checked=false;status('Set BPM or tap along to four beats.')}
      if(active())rhythm.chart(session);
    };
    $('tapTempo').onclick=()=>{
      if(!voice||preview.song!==custom){preview=cue();labels();start(preview,true);taps=[]}
      const t=audio.currentTime;
      if(t-taps.at(-1)>1.35)taps=[];
      if(t-taps.at(-1)<.24)return;
      taps.push(t);taps=taps.slice(-9);
      if(taps.length<4){status('Keep tapping · '+taps.length+' of 4');return}
      setTempo(clamp(Math.round(600*(taps.length-1)/(t-taps[0]))/10,45,240),readTime());
    };
    reset();
  }
  function reset(){
    stop();session=null;prime();labels();
  }
  function clock(rate){
    if(!session||!voice||audio.state!=='running'||!$('syncTrack').checked){pulse=0;return null}
    const song=session.song,t=readTime();
    if(!song.bpm||voice.buffer.duration<120/song.bpm)return null;
    const period=60/song.bpm;
    let phase=(t-(song.offset||0))/period,energy=.5,strength=.55;
    if(song.events){
      const e=song.events;
      let i=clamp(Math.floor(phase),0,e.length-1);
      while(i>0&&e[i][0]>t*1000)i--;
      while(i+1<e.length&&e[i+1][0]<=t*1000)i++;
      phase=i+(t*1000-e[i][0])/((e[i+1]?.[0]??e[i][0]+period*1000)-e[i][0]);
      const j=Math.floor(t*20),k=t*20-j;
      energy=((1-k)*song.energy[j]+k*(song.energy[j+1]??song.energy[j]))/100||0;
      strength=e[i][1]/100;
    }
    const subdivision=2**Math.max(0,Math.ceil(Math.log2(rate*period-.00001)));
    const beat=Math.floor(phase),step=Math.floor(phase*subdivision);
    const down=beat!==session.beat&&beat>=0&&(session.beat>=0||phase-beat<.15);
    const fire=step!==session.step&&step>=0;
    session.beat=beat;session.step=step;
    pulse=reduceMotion?0:Math.max(0,1-(phase-beat)*4)*(.44+.56*strength);
    // Schedule a telegraphed attack on a future drum hit, preserving enough
    // warning time for dodging even at unusually slow or fast custom tempos.
    function untilBeat(seconds,minimum){
      let target=Math.max(beat+1,Math.round(phase+seconds/period));
      while(song.events[target]){
        const delay=song.events[target][0]/1000-t;
        if(delay>=minimum)return delay;
        target++;
      }
      return seconds;
    }
    return {period,down,fire,beat,energy,strength,phase,t,untilBeat};
  }
  return {bind,begin,play,stop,reset,labels,duration,clock,readTime,sectionTime,
    get pulse(){return pulse},get playing(){return !!voice},get waiting(){return waiting}};
})();
