'use strict';
// Offline onset analysis on the decoded mix. Keep the hit times independent of
// the tempo grid so triplets, double kicks and human timing survive.
const percussion=(()=>{

  function filter(rate,hz,q){
    const angle=2*Math.PI*Math.min(hz,rate*.43)/rate;
    const alpha=Math.sin(angle)/(2*q),gain=alpha/(1+alpha);
    const a=2*Math.cos(angle)/(1+alpha),b=(1-alpha)/(1+alpha);
    let x1=0,x2=0,y1=0,y2=0;
    return x=>{
      const y=gain*(x-x2)+a*y1-b*y2;
      x2=x1;x1=x;y2=y1;y1=y;
      return y;
    };
  }
  function analyze(buffer,seconds=61){
    const rate=buffer.sampleRate,hop=Math.round(rate*.005);
    const len=Math.min(buffer.length,Math.floor(seconds*rate));
    const left=buffer.getChannelData(0),right=buffer.numberOfChannels>1?buffer.getChannelData(1):left;
    const n=Math.floor(len/hop);
    let loudest=0;
    const bands=[[78,.85],[218,1.35],[2400,1.15],[8300,1.3]].map(([hz,q],k)=>{
      const first=filter(rate,hz,q),second=filter(rate,hz,q);
      const env=new Float32Array(n);
      let rolling=0;
      const width=k===0?4:2,window=new Float32Array(width);
      for(let i=0,at=0;i<n;i++){
        let sum=0;
        for(let end=at+hop;at<end;at++){
          const v=second(first((left[at]+right[at])*.5));
          sum+=v*v;
        }
        rolling+=sum-window[i%width];window[i%width]=sum;
        env[i]=Math.sqrt(Math.max(0,rolling)/width);
      }
      const ref=env.slice().sort()[Math.floor(n*.95)]||1e-6;
      loudest=Math.max(loudest,ref);
      return {env,ref};
    }).map(({env,ref},k)=>{
      ref=Math.max(ref,loudest*[.22,.19,.12,.07][k]);
      for(let i=0;i<n;i++)env[i]/=ref;
      return env;
    });
    const [bass,body,crack,air]=bands;
    const hits=[[],[],[]];
    for(let k=0;k<3;k++){
      const score=new Float32Array(n);
      for(let i=0;i<n;i++){
        const rise=(band,d)=>Math.max(0,band[i]-(band[i-d]||0));
        const lo=rise(bass,5),mid=rise(body,3),hi=rise(crack,2),top=rise(air,2);
        score[i]=k===0?lo*(.88+.18*Math.min(1,hi+mid)):
          k===1?(hi>.18?Math.sqrt(mid*hi)+.14*hi:0):
          Math.max(0,top-.22*mid-.12*lo);
      }
      // Compare against both the local noise floor and the whole recording.
      const threshold=Math.max([.22,.24,.25][k],(score.slice().sort()[Math.floor(.97*n)]||0)*(k===0 ? .62 : .73));
      const spacing=[58,85,49][k];
      let mean=0;
      for(let i=0;i<n;i++){
        const v=score[i];mean+=.016*(v-mean);
        if(v<threshold||v<mean*2.3)continue;
        let peak=true;
        for(let j=Math.max(0,i-6);j<=Math.min(n-1,i+6);j++){
          if(score[j]>v||(score[j]===v&&j<i)){peak=false;break}
        }
        if(!peak)continue;
        const ms=Math.max(0,Math.round((i+1)*hop*1000/rate)-[19,9,6][k]);
        if(ms-(hits[k].at(-1)??-Infinity)>=spacing)hits[k].push(ms);
      }
    }
    return hits;
  }
  function lane(mode,weapon){
    if(mode==='grid')return -1;
    if(mode==='kick')return 0;
    if(mode==='snare')return 1;
    if(mode==='hat')return 2;
    return [0,0,1,2][weapon];
  }
  function upper(times,ms){
    let lo=0,hi=times.length;
    while(lo<hi){
      const mid=(lo+hi)>>1;
      if(times[mid]<=ms)lo=mid+1;else hi=mid;
    }
    return lo;
  }
  // Replace nearby grid shots with their actual attacks. Unmatched grid
  // shots, including tempo upgrades, keep the weapon alive in quiet passages.
  function fire(session,mode,weapon,t,shots){
    const ms=t*1000,track=lane(mode,weapon);
    let from=session.lastMs??session.start*1000-1;
    session.lastMs=ms;
    const times=session.song.drums?.[track];
    if(!times?.length)return shots;
    if(ms<from)from=ms-15;
    const end=upper(times,ms),start=upper(times,Math.max(from,ms-180));
    const count=Math.max(0,end-start);
    if(shots&&((ms-times[end-1]<49)||(times[end]-ms<=49)))shots--;
    if(count)session.accent=ms;
    return shots+count;
  }
  return {analyze,fire,lane,upper};
})();
