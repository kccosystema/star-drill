'use strict';
// The MP3 playback position is also the clock for combat and the volley counter.
const miningSeconds=45;
// Keep the original numeric IDs stable for saved purchases.
const sectorSongs=tracks.flatMap((track,id)=>track.bossOnly?[]:[id]);
const bossPlaylist=[firstBossTrack,tracks[18],tracks[19],tracks[2]];
const soundtrack=(()=>{
  const dialog=$('musicDialog'), cache=new Map();
  const mod=(x,n)=>(x%n+n)%n;
  let custom=null, preview=null, session=null, voice=null, generation=0, decoding=0;
  let gain=null, fromPause=false, taps=[], pulse=0, waiting=false;
  // A direct media element lets mobile players explicitly start the MP3,
  // even when Web Audio is suspended or decoding the full track failed.
  let media,preferMedia=false,watch;
  const running=()=>voice?.media?!media.paused&&media.readyState>=2:audio?.state==='running';
  // Count down while the track loads. A pause invalidates all pending starts.
  function countIn(c,token){
    if(!c.countIn)return Promise.resolve();
    const start=performance.now();
    $('countIn').hidden=false;
    return new Promise(resolve=>{
      let previous=0;
      function frame(){
        if(token!==generation){resolve();return}
        const remaining=3-(performance.now()-start)/1000;
        if(remaining<=0){
          c.countIn=false;
          $('countIn').hidden=true;
          $('loadingSong').hidden=false;
          resolve();return;
        }
        const number=Math.ceil(remaining);
        if(previous!==number){
          previous=number;text('countNum',number);
          tone(440,440,.13,.13,'sine');
        }
        $('countNum').style.setProperty('--count',remaining*120+'deg');
        requestAnimationFrame(frame);
      }
      frame();
    });
  }
  function blocked(token){
    if(token!==generation||!active())return;
    const failedNative=voice?.media;
    stop();
    preferMedia=!failedNative;
    waiting=true;
    $('audioRetry').hidden=false;
  }
  function monitor(token,c){
    let last=c.at,progress=performance.now();
    watch=setInterval(()=>{
      if(token!==generation||!active()||document.hidden)return;
      const pos=readTime();
      if(running()&&Math.abs(pos-last)>.001){
        last=pos;progress=performance.now();
        if(waiting&&practice&&run.time===0){
          tone(880,880,.17,.15,'sine');
          announce('GO!',520);
        }
        waiting=false;$('loadingSong').hidden=true;
      }else if(performance.now()-progress>1800)blocked(token);
      else if(performance.now()-progress>350)waiting=true;
    },80);
  }
  async function nativeTrack(c,token,ready){
    if(!media){
      media=new Audio(c.song.url);
      media.loop=true;
    }
    media.volume=Number($('volume').value)/100;
    media.muted=false;
    if(media.error)media.load();
    media.currentTime=c.at;
    voice={media:true,cue:c,buffer:media};
    // Unlock on the original tap. Hold the same element at the first sample
    // until the countdown ends so a slow connection cannot skip the intro.
    await media.play();
    if(token!==generation)return;
    if(c.countIn){
      media.pause();media.currentTime=c.at;
      await ready;
      if(token!==generation)return;
      await media.play();
    }
    if(token===generation)monitor(token,c);
  }
  const normal=()=>custom||tracks[state.song];
  // Stable across preloading, warning, pause and launch. Skip the mining song.
  const miniPlaylist=[17,12,15,10,11,4,13].map(id=>tracks[id]);
  function bossSong(){
    if(practice)return firstBossTrack;
    const n=state.sector;
    if(campaign.major(n))return bossPlaylist[campaign.encounter(n)%bossPlaylist.length];
    if(campaign.moon(n))return normal();
    const i=(n-1)%miniPlaylist.length;
    return miniPlaylist[i]===normal()?miniPlaylist[(i+1)%miniPlaylist.length]:miniPlaylist[i];
  }
  function drawSector(){
    const pool=sectorSongs.filter(id=>id!==state.song&&id!==state.draw);
    state.draw=pool[Math.floor(Math.random()*pool.length)];
    state.song=state.draw;
    ++decoding;custom=null;$('syncTrack').checked=true;
  }
  function cue(boss=false){
    const song=boss?bossSong():normal();
    let start=0,end;
    if(song!==custom)end=song.energy.length/20;
    return {song,start,end,boss,at:start,beat:-1};
  }
  function duration(){return miningSeconds}
  function ammo(song){
    const cutoff=miningSeconds*1000;
    return song.events?.filter(e=>e[0]<cutoff).length||0;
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
    const song=practice||testBoss?bossSong():normal();
    for(const cached of cache.keys())if(cached!==song&&cached!==bossSong())cache.delete(cached);
    decoded(song).catch(()=>{});
  }
  function readTime(){
    if(!voice)return session?.at||0;
    if(voice.media)return media.currentTime;
    // Use the sample reaching the speakers when the browser reports it.
    const played=audio.getOutputTimestamp?.().contextTime;
    const stamp=played>0&&audio.currentTime-played<.4?played:audio.currentTime-(audio.outputLatency||0);
    const position=voice.cue.at+Math.max(0,stamp-voice.started);
    const {loopStart,loopEnd}=voice.node;
    if(!voice.node.loop)return position;
    return position<loopEnd?position:loopStart+mod(position-loopStart,loopEnd-loopStart);
  }
  function sectionTime(){
    if(!voice||!session||!running()||voice.buffer.duration<miningSeconds)return null;
    if(session.boss)return null;
    return readTime()-session.start;
  }
  function stop(){
    generation++;waiting=false;clearInterval(watch);
    $('audioRetry').hidden=true;
    $('countIn').hidden=true;
    if(voice?.media){
      if(media.readyState>=1)voice.cue.at=media.currentTime;
      media.pause();voice=null;
    }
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

    pulse=0;
    text('previewSong','▶\uFE0E');
    $('previewSong').setAttribute('aria-label','Preview track');
    $('loadingSong').hidden=true;
  }
  async function start(c,isPreview){
    stop();
    if(document.hidden)return;
    const token=generation;
    const check=!isPreview&&c.song===firstBossTrack&&active();
    if(check)setTimeout(()=>{if(token===generation&&waiting)blocked(token)},10000);
    waiting=!isPreview;
    const ready=check?countIn(c,token):Promise.resolve();
    setTimeout(()=>{if(token===generation&&waiting&&!c.countIn)$('loadingSong').hidden=false},230);
    try{
      enableSound(true);
      if(check&&(preferMedia||!audio)){
        await nativeTrack(c,token,ready);
        return;
      }
      const [buffer]=await Promise.all([decoded(c.song),ready]);
      if(token!==generation||document.hidden)return;
      if(!audio)throw Error('Web Audio unavailable');
      if(!gain){gain=audio.createGain();gain.connect(audio.destination)}
      gain.gain.value=Number($('volume').value)/100;
      const node=audio.createBufferSource(),fade=audio.createGain();
      const now=audio.currentTime;
      fade.gain.value=0;fade.gain.linearRampToValueAtTime(1,now+.075);
      node.buffer=buffer;node.loop=true;node.connect(fade).connect(gain);
      node.loopStart=0;node.loopEnd=buffer.duration;
      c.at=mod(c.at,buffer.duration);
      voice={cue:c,node,buffer,fade,started:now};
      node.start(0,c.at);
      if(check)monitor(token,c);
      if(isPreview){text('previewSong','II');$('previewSong').setAttribute('aria-label','Pause preview')}
      else if(!run.boss)decoded(bossSong()).catch(()=>{});
    }catch{
      if(token!==generation)return;
      if(check){blocked(token);return}
      if(isPreview)status('Cannot preview this song in this browser.',true);
      else announce('Audio unavailable · Silent flight');
    }finally{
      if(!check&&token===generation){waiting=false;$('loadingSong').hidden=true}
    }
  }
  function begin(boss){
    if(boss&&run.moon&&session&&session.song===normal()){
      session.boss=true;rhythm.boss();labels();return;
    }
    session=cue(boss);
    session.countIn=practice&&boss;
    if(!boss)run.secs=duration();
    start(session,false);
    rhythm.chart(session);
    labels();
  }
  function play(){
    if(run.boss?.scene||run.threat)return;
    if(session&&(active()||run.carryMusic)&&!voice&&!waiting)start(session,false);
  }
  function labels(){
    const song=practice||testBoss?bossSong():normal();
    text('songLabel',song.name+(song.bpm?'  ·  '+Math.round(song.bpm)+' BPM':''));
    text('currentTrack',run.boss&&session?.boss?session.song.name:song.name);
    $('music').classList.add('hasSong');
    $('storeLink').hidden=active()||practice;
    $('storeLink').textContent='The Dead Beat · '+normal().name;
    $('loadTrack').hidden=active()||practice;
    $('syncRow').hidden=!custom||active();
    $('clearSong').hidden=!custom||active();
    $('manual').hidden=!custom||active();
    $('bossTrack').hidden=practice||campaign.moon(state.sector);
    $('bossTrack').disabled=!!run.boss;
    text('bossTrack',preview?.boss?'Preview sector song':'Preview '+bossSong().name);
    $('fileName').textContent=preview?.song.name||song.name;
    $('previewSong').title='Preview '+$('fileName').textContent;
  }
  function selectTrack(){
    preview=cue();
    labels();prime();healthHUD();
    status((custom?'Local file':normal().name)+(campaign.moon(state.sector)?' · Continues into the mini-boss':' · Boss track: '+bossSong().name));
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
      custom.drums=percussion.analyze(data);
      chartLocal(custom);
      stop();selectTrack();
      $('bpm').value=custom.bpm?Number(custom.bpm.toFixed(1)):'';
      $('syncTrack').checked=!!custom.bpm;
      status(custom.bpm?'Beat detected · '+$('bpm').value+' BPM':'No steady beat detected. Tap along to set one.');
    }catch{
      if(decoding===token)status('Could not read this track. Try an MP3 or WAV file.',true);
    }
  }
  function syncLabels(){
    const mode=state.fireMode;
    $('fireMode').value=mode;
    const lane=percussion.lane(mode,state.weapon);
    const hint=mode==='auto'?'Mining only · Laser & rockets follow kicks. Plasma follows snares. Arc follows hi-hats.':
      lane<0?'Steady beat and upgrades only.':'All weapons follow '+['kick drums','snares','hi-hats'][lane]+'. The beat fills quiet gaps.';
    text('drumHint',hint);
    [...$('drumMeters').children].forEach((el,i)=>el.classList.toggle('selected',mode==='auto'||lane===i));
  }
  function meter(){
    if(!dialog.open)return;
    const drums=voice?.cue.song.drums,ms=readTime()*1000;
    [...$('drumMeters').children].forEach((el,i)=>{
      const times=drums?.[i]||[];
      const at=times[percussion.upper(times,ms)-1]??-Infinity;
      const strength=reduceMotion?0:Math.max(0,1-(ms-at)/185);
      el.style.setProperty('--level',strength);
    });
    requestAnimationFrame(meter);
  }
  function open(){
    if(dialog.open||run.phase==='win'||run.phase==='loss')return;
    fromPause=$('dialog').open;
    pause=true;keys.clear();pointer=null;stop();taps=[];
    preview=practice||run.boss&&session?.boss?cue(true):cue();
    labels();
    if(!custom)status(practice?'Practice · Scorch attacks to the drums in Scorched Earth.':active()?'Change your song between flights.':'Unlock songs and boost their fire rate at The Dead Beat.');
    syncLabels();
    dialog.showModal();dialog.scrollTop=0;
    meter();
  }
  function bind(){
    $('musicLaunch').onclick=()=>{
      if(pause||run.phase!=='ready')return;
      preferMedia=true;launch();
    };
    $('retryTrack').onclick=()=>{
      if(!$('audioRetry').hidden)start(session,false);
    };
    $('silentFight').onclick=()=>{session.countIn=false;stop()};
    $('repairTrack').onclick=()=>{
      preferMedia=!preferMedia;
      if(!$('volume').valueAsNumber)$('volume').value=65;
      $('dialog').close();
      start(session,false);
    };
    $('fireMode').onchange=e=>{
      state.fireMode=e.target.value;syncLabels();save();
    };
    $('music').onclick=$('pickMusic').onclick=open;
    $('loadTrack').onclick=()=>$('songFile').click();
    $('songFile').onchange=e=>{load(e.target.files[0]);e.target.value=''};
    $('musicDone').onclick=()=>dialog.close();
    dialog.onclose=()=>{
      ++decoding;
      stop();preview=null;
      if(active()&&!run.boss&&!run.threat){
        if(session.song!==normal()){
          const next=cue();
          run.secs=duration();
          run.time=Math.min(run.time,run.secs-1);
          next.at+=run.time;
          session=next;
          rhythm.chart(session);
        }
      }
      if(!fromPause){pause=false;play()}
    };
    $('previewSong').onclick=()=>{
      taps=[];
      if(voice)stop();else start(preview,true);
    };
    $('bossTrack').onclick=()=>{
      stop();preview=preview.boss?cue():cue(true);
      labels();start(preview,true);
    };
    $('storeLink').onclick=()=>{stop();armory.open()};
    $('clearSong').onclick=()=>{
      stop();++decoding;
      if(custom&&!custom.bpm)$('syncTrack').checked=true;
      custom=null;selectTrack();
    };
    $('volume').oninput=()=>{if(media)media.volume=Number($('volume').value)/100;if(gain)gain.gain.value=Number($('volume').value)/100};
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
    if(!session||!voice||!running()||(!session.end&&!$('syncTrack').checked)){pulse=0;return null}
    const song=session.song,t=readTime();
    if(!song.bpm||voice.buffer.duration<120/song.bpm)return null;
    const period=60/song.bpm;
    let phase=(t-(song.offset||0))/period,energy=.5,strength=.55;
    if(song.events){
      const e=song.events;
      let i=clamp(Math.floor(phase),0,e.length-1);
      while(i>0&&e[i][0]>t*1000)i--;
      while(i+1<e.length&&e[i+1][0]<=t*1000)i++;
      const next=e[i+1]?.[0]??Math.min(e[i][0]+period*1000,song.energy.length*50);
      phase=i+(t*1000-e[i][0])/Math.max(1,next-e[i][0]);
      const j=Math.floor(t*20),k=t*20-j;
      energy=((1-k)*song.energy[j]+k*(song.energy[j+1]??song.energy[j]))/100||0;
      strength=e[i][1]/100;
    }
    const base=custom?1:(state.library[state.song]||1);
    const subdivision=boosted()?base*2:base;
    const beat=Math.floor(phase);
    if(phase<session.phase-.8){session.beat=-1;session.phase=phase-.001}
    const prev=session.phase??(session.start>0?phase-.04:-.001);
    const down=beat>session.beat&&beat>=0;
    let shots=0;
    if(phase>=0){
      const firePhase=Math.min(phase,song.events.length-.0001);
      const previous=Math.max(-.001,prev);
      shots=Math.max(0,Math.floor(firePhase*subdivision)-Math.floor(previous*subdivision));
      // Echo adds a halfway shot to selected beats without moving the downbeat.
      if(phase-beat>=.5/subdivision&&previous<beat+.5/subdivision&&
        (beat*7)%10<state.parts[1]-1)shots++;
    }
    let kick=false,snare=false;
    if(run.boss||run.moon||shipyard.current().name==="Executioner"){
      const now=t*1000;
      const before=session.lastMs??session.start*1000-1;
      const from=now<before?now-30:Math.max(before,now-120);
      const struck=times=>times&&percussion.upper(times,now)>percussion.upper(times,from);
      kick=!!struck(song.drums?.[0]);snare=!!struck(song.drums?.[1]);
      if(run.boss||run.moon)session.lastMs=now;
      if(run.moon&&(kick||snare))session.accent=now;
    }
    if(run.boss||run.moon)shots=0;
    else shots=percussion.fire(session,state.fireMode,state.weapon,t,shots);
    session.beat=Math.max(session.beat,beat);
    session.phase=Math.max(prev,phase);
    pulse=reduceMotion?0:Math.max(0,1-(phase-beat)*4)*(.44+.56*strength);
    if(!reduceMotion&&session.accent!==undefined){
      const age=t*1000-session.accent;
      if(age>=0)pulse=Math.max(pulse,.85-age/115);
    }
    // Schedule a telegraphed attack on a future drum hit, preserving enough
    // warning time for dodging even at unusually slow or fast custom tempos.
    function untilBeat(seconds,minimum){
      let target=Math.max(beat+1,Math.round(phase+seconds/period));
      while(song.events?.[target]){
        const delay=song.events[target][0]/1000-t;
        if(delay>=minimum)return delay;
        target++;
      }
      return seconds;
    }
    return {period,down,shots,kick,snare,beat,energy,strength,phase,t,untilBeat,accent:session.accent===t*1000};
  }
  function equip(id){
    if(!sectorSongs.includes(id)||(id!==state.draw&&!state.library[id]))return;
    ++decoding;stop();custom=null;state.song=id;$('syncTrack').checked=true;
    save();selectTrack();
  }
  function listen(id){
    stop();
    for(const k of cache.keys())if(k!==normal()&&k!==bossSong()&&k!==tracks[id])cache.delete(k);
    const song=tracks[id];
    start({song,start:0,at:song.events[12][0]/1000},true);
  }
  function warpPulse(){
    if(!voice||!running())return 0;
    const kicks=voice.cue.song.drums?.[0];
    if(!kicks)return 0;
    const ms=readTime()*1000;
    const i=percussion.upper(kicks,ms)-1;
    return i<0?0:Math.max(0,1-(ms-kicks[i])/180);
  }
  function finishLoading(){
    clearInterval(watch);waiting=false;
    $('loadingSong').hidden=true;
  }
  return {bossSong,finishLoading,warpPulse,equip,listen,normal,bind,begin,play,stop,reset,labels,duration,ammo,drawSector,clock,readTime,sectionTime,
    get loopLength(){return voice?.media?media.duration:voice?.node.loopEnd},get pulse(){return pulse},get playing(){return !!voice&&running()},get waiting(){return waiting}};
})();
