const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const vm=require('node:vm');
const drums=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../public/percussion.js'),'utf8')+'\n;percussion');
for(const bpm of [120,180,220]){
  const rate=32000,marks=[],samples=new Float32Array(rate*6);
  for(let i=0;i<48;i++){
    const start=Math.round(i*rate*15/bpm);
    marks.push(1000*start/rate);
    for(let j=0;j<2600&&j+start<samples.length;j++){
      const t=j/rate;
      samples[start+j]+=Math.sin(2*Math.PI*(64*t+.8*(1-Math.exp(-120*t))))*Math.exp(-50*t);
    }
  }
  const hits=drums.analyze({sampleRate:rate,length:samples.length,numberOfChannels:1,getChannelData:()=>samples});
  assert.equal(hits[0].length,48);
  marks.forEach((ms,i)=>assert(Math.abs(hits[0][i]-ms)<15));
  assert.equal(hits[1].length+hits[2].length,0);
}
// Check off-grid hits, a near-beat hit that should only fire once, and
// steady-grid fallback. Simulate a render loop sampling the audio position.
for(const [mode,weapon,count] of [['auto',0,5],['auto',1,5],['auto',2,3],['auto',3,4],['kick',3,5],['grid',0,2]]){
  const session={start:0,song:{drums:[[7,83,166,249,503],[250],[125,375]]}};
  let shots=0;
  for(let ms=0;ms<1000;ms+=10)shots+=drums.fire(session,mode,weapon,ms/1000,Number(ms%500===0));
  assert.equal(shots,count);
}
console.log('Double-kick timing, instrument routing and grid fallback passed.');
