// Fit a steady pulse to percussion onsets. The returned phase is measured
// from the start of the decoded track, even when we analyze a later excerpt.
function detectBeat(buffer) {
  const none = { bpm: 0, offset: 0, confidence: 0 };
  const rate = buffer.sampleRate;
  const hop = Math.max(1, Math.round(rate * 0.005));
  const length = Math.min(buffer.length, Math.floor(60 * rate));
  const start = Math.floor(Math.min((buffer.length - length) / 2, 12 * rate));
  const frames = Math.floor(length / hop);
  if (frames < 180 || !buffer.numberOfChannels) return none;

  // Track bass separately so offbeat hi-hats do not dominate the kick.
  const bass = new Float32Array(frames);
  const full = new Float32Array(frames);
  const alpha = 1 - Math.exp(-2 * Math.PI * 160 / rate);
  for (let c = 0; c < Math.min(2, buffer.numberOfChannels); c++) {
    const data = buffer.getChannelData(c);
    let low = 0, at = start;
    for (let i = 0; i < frames; i++) {
      let a = 0, b = 0;
      for (let stop = at + hop; at < stop; at++) {
        const v = data[at];
        low += alpha * (v - low);
        a += low * low;
        b += v * v;
      }
      bass[i] += a;
      full[i] += b;
    }
  }
  const rise = new Float32Array(frames);
  let peak = 0;
  for (let i = 0; i < frames; i++) {
    const lo = Math.sqrt(bass[i]), hi = Math.sqrt(full[i]);
    rise[i] = 2 * Math.max(0, lo - Math.sqrt(bass[i-2] || 0))
                 + Math.max(0, hi - Math.sqrt(full[i-2] || 0));
    peak = Math.max(peak, rise[i]);
  }
  if (peak < 0.0001) return none;

  const times = [], strengths = [];
  let total = 0;
  for (let i = start ? 10 : 0; i < frames; i++) {
    const v = rise[i];
    if (v < peak * 0.075) continue;
    let localMax = true;
    for (let j = Math.max(0, i-10); j <= Math.min(frames-1, i+10); j++) {
      if (rise[j] > v || (j < i && rise[j] === v)) {
        localMax = false;
        break;
      }
    }
    if (!localMax) continue;
    times.push(i * hop / rate);
    const strength = (v / peak) ** 0.85;
    strengths.push(strength);
    total += strength;
  }
  if (times.length < 4) return none;

  // Fold the onsets into one beat at each trial tempo. Soft binning handles
  // human timing variations. Penalize faster grids with lots of empty beats.
  const bins = 48;
  const grid = new Float32Array(bins);
  let best = 0, period = 0, phase = 0;
  const step = Math.max(0.04, 2 * rate / length);
  for (let bpm = 65; bpm <= 190; bpm += step) {
    grid.fill(0);
    const scale = bpm * bins / 60;
    // Gently favor familiar tempos when the kick alternates with a softer snare.
    const prior = Math.exp(-0.42 * Math.log2(bpm / 114) ** 2) / Math.sqrt(bpm);
    for (let n = 0; n < times.length; n++) {
      const pos = times[n] * scale;
      const i = Math.floor(pos), frac = pos - i;
      grid[i % bins] += strengths[n] * (1-frac);
      grid[(i+1) % bins] += strengths[n] * frac;
    }
    for (let i = 0; i < bins; i++) {
      let mass = grid[i];
      for (let d = 1; d <= 3; d++) {
        mass += (1 - d*d / 16) * (grid[(i+d)%bins] + grid[(i+bins-d)%bins]);
      }
      const score = mass * prior;
      if (score > best) {
        best = score;
        period = 60 / bpm;
        phase = i / bins * period;
      }
    }
  }

  // Refine spacing and phase together to minimize drift beyond the excerpt.
  let matched = 0, count = 0;
  for (let pass = 0; pass < 2; pass++) {
    let w = 0, x = 0, y = 0, xx = 0, xy = 0;
    count = 0;
    let lastBeat = -Infinity;
    for (let i = 0; i < times.length; i++) {
      const t = times[i];
      const k = Math.round((t - phase) / period);
      const delta = (t - phase) / period - k;
      if (Math.abs(delta) > 0.08) continue;
      const amount = strengths[i] * (1 - (delta / 0.08) ** 2);
      w += amount;
      x += amount * k;
      y += amount * t;
      xx += amount * k * k;
      xy += amount * k * t;
      if (k !== lastBeat) count++;
      lastBeat = k;
    }
    if (count < 4 || w * xx <= x * x) return none;
    matched = w;
    period = (w * xy - x * y) / (w * xx - x * x);
    const bpm = 60 / period;
    if (Math.abs(bpm - Math.round(bpm)) < 0.06) period = 60 / Math.round(bpm);
    phase = (y - period * x) / w;
  }
  const offset = ((phase + start / rate) % period + period) % period;
  const coverage = Math.min(1, count * period / (times[times.length-1] - times[0] + period));
  const coherence = Math.max(0, (matched / total - 0.10) * 2);
  const confidence = Math.min(1, coherence * Math.sqrt(coverage) * Math.min(1, count / 8));
  return { bpm: 60 / period, offset: period - offset < 0.004 ? 0 : offset, confidence };
}

// Make the same two lookup tables as the built-in songs for a local upload.
// A bass envelope and broadband transients capture changes within each track.
function chartLocal(song){
  if(!song.bpm)return;
  const data=song.data, rate=data.sampleRate;
  if(!song.energy){
    const input=data.getChannelData(0);
    const n=Math.ceil(data.duration*100);
    const loud=new Float32Array(n),kick=new Float32Array(n);
    const alpha=1-Math.exp(-2*Math.PI*155/rate);
    let low=0,loPrev=0,hiPrev=0;
    for(let j=0,i=0;j<n;j++){
      let bass=0,full=0;
      for(const end=Math.min(input.length,(j+1)*rate/100);i<end;i++){
        const x=input[i];
        low+=alpha*(x-low);
        bass+=low*low;full+=x*x;
      }
      const lo=Math.sqrt(bass),hi=Math.sqrt(full);
      loud[j]=Math.log1p(lo*1.6+hi);
      kick[j]=Math.max(0,lo-loPrev)+.5*Math.max(0,hi-hiPrev);
      loPrev=lo;hiPrev=hi;
    }
    const normalize=(arr,q0,q1)=>{
      const sorted=arr.slice().sort();
      const a=sorted[Math.floor(q0*arr.length)],b=sorted[Math.floor(q1*arr.length)];
      for(let i=0;i<arr.length;i++)arr[i]=clamp((arr[i]-a)/Math.max(.001,b-a),0,1);
    };
    normalize(kick,0,.992);
    const energy=new Float32Array(Math.ceil(n/5));
    for(let i=0;i<energy.length;i++){
      const start=Math.max(0,i*5-26),end=Math.min(n,i*5+27);
      let sum=0;
      for(let j=start;j<end;j++)sum+=loud[j]+kick[j]*4;
      energy[i]=sum/(end-start);
    }
    normalize(energy,.045,.96);
    song.energy=Uint8Array.from(energy,v=>Math.round(v*100));
    song.kick=kick;
  }
  song.events=[];
  const sequence=[0,2,1,3,2,0,3,1];
  let previous=-4,step=0;
  for(let i=0;i*60/song.bpm+song.offset<song.data.duration;i++){
    const t=i*60/song.bpm+song.offset;
    const center=Math.round(t*100);
    let accent=0;
    for(let k=center-4;k<=center+5;k++)accent=Math.max(accent,song.kick[k]||0);
    const level=song.energy[Math.floor(t*20)]||0;
    const gap=level>70&&accent>.6&&song.bpm<=158&&i%8<6?1:level<22?3:2;
    const play=i-previous>=gap&&(accent>.2||i%2===0);
    if(play)previous=i;
    song.events.push([Math.round(t*1000),Math.round(100*accent),play?sequence[step++%8]:-1]);
  }
}
