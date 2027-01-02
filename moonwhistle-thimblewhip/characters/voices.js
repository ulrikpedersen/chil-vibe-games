// ---------- Sounds: all made from scratch with the browser's own synthesiser ----------
let ac,out;
const wake=()=>{if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();out=ac.createGain();out.gain.value=.35;out.connect(ac.destination)}ac.resume()};
function tone(at,len,a,b,type='sine',vol=.5){const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+len);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.0001,t+len);o.connect(g).connect(out);o.start(t);o.stop(t+len+.05)}
function hiss(at,len,a,b,vol=.5,q=1){const n=ac.sampleRate*len|0,s=ac.createBufferSource(),B=ac.createBuffer(1,n,ac.sampleRate),d=B.getChannelData(0),f=ac.createBiquadFilter(),g=ac.createGain(),t=ac.currentTime+at;for(let i=0;i<n;i++)d[i]=Math.random()*2-1;s.buffer=B;f.type='bandpass';f.Q.value=q;f.frequency.setValueAtTime(a,t);f.frequency.exponentialRampToValueAtTime(b,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0001,t+len);s.connect(f).connect(g).connect(out);s.start(t)}
const SAY={
  maren(){[880,1175,1568].forEach((f,i)=>tone(.1+i*.09,.3,f,f*1.02,'sine',.3));hiss(.55,.3,1800,500,.7);tone(.62,.35,300,620,'triangle',.35);tone(1.15,.3,420,300,'triangle',.25);hiss(3,.25,1800,500,.5)},
  tilly(){tone(0,.4,200,420,'triangle',.25);for(let i=0;i<8;i++)tone(.45+i*.1,.16,[523,659,784,988][i%4],[659,784,988,1319][i%4],'triangle',.28);tone(1.35,.2,260,130);tone(1.6,.3,180,520,'sine',.35)},
  ginger(){for(let i=0;i<26;i++)hiss(.1+i*.1,.07,i%2?190:150,120,1.1,2);tone(.3,.9,300,520,'sine',.12);tone(2.5,.7,520,280,'sine',.12)},
  biscuit(){[.5,.8,1.1].forEach(a=>tone(a,.06,900,700,'triangle',.25));tone(1.4,.35,1200,260,'sine',.25);hiss(1.75,.3,5200,2600,.9);[2300,3100,2700].forEach((f,i)=>tone(1.76+i*.06,.18,f,f*.96,'sine',.16));tone(2.2,.28,620,480,'triangle',.3)},
  wick(){hiss(.2,.7,300,1800,.9);[523,659,784,1047].forEach((f,i)=>tone(.25+i*.08,.3,f,f*1.01,'triangle',.3));tone(1.1,.15,300,120)},
  dustin(){tone(0,.3,420,560,'triangle',.35);tone(.4,.45,480,760,'triangle',.4);hiss(1,.45,2600,500,1.4);tone(1,.25,700,160,'sawtooth',.25);tone(1.9,.15,180,80)},
  newt(){hiss(.15,.35,700,250,.9);for(let i=0;i<6;i++)tone(.4+i*.16,.12,220+i*40,520+i*50,'sine',.35);hiss(1.5,.35,400,1100,.9);tone(1.6,.3,260,620,'triangle',.35)},
  gloria(){for(let i=0;i<9;i++)tone(i*.13,.15,70+i*9,95+i*12,'sawtooth',.28);tone(1.9,.5,500,140,'triangle',.35)},
  chester(){tone(0,.3,160,320,'sawtooth',.15);[392,523,659].forEach((f,i)=>tone(.35+i*.1,.25,f,f*1.06,'triangle',.35));tone(1.95,.12,170,70,'square',.25)},
  baron(){tone(.1,.4,180,420,'triangle',.3);tone(.88,.35,130,38,'sine',1);hiss(.88,.12,500,150,1);tone(1.5,.25,220,300,'triangle',.25)},
  bats(){for(let i=0;i<7;i++)hiss(i*.13,.09,3200,1400,.55,2);tone(.1,.1,1900,2500,'sine',.14);tone(.4,.1,2100,2700,'sine',.14)}};
export function say(id,delay=0){try{wake();delay?setTimeout(()=>SAY[id](),delay):SAY[id]()}catch{}}
