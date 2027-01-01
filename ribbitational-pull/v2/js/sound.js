// ---------- Sound (all synthesised, no files) ----------
let ac,bus,greeted=false,muted=store.get('ribbit2-mute')==='1';
$('mute').setAttribute('aria-pressed',muted);
function mix(c){const g=c.createGain(),k=c.createDynamicsCompressor(),d=c.createDelay(.5),f=c.createGain();g.gain.value=.95;d.delayTime.value=.13;f.gain.value=.16;
  g.connect(k);g.connect(d);d.connect(f);f.connect(k);k.connect(c.destination);return g}
// Call from the END of a touch: iPhones don't let the start of a touch turn sound on.
function wake(){
  if(muted||document.hidden)return;
  try{
    if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();bus=mix(ac)}
    if(ac.state!=='running')Promise.resolve(ac.resume()).then(()=>{if(!greeted&&ac.state==='running'){greeted=true;sfx.ribbit(1)}}).catch(()=>{});
  }catch{}}
function hush(){try{if(ac&&ac.state==='running')ac.suspend()}catch{}}
const live=()=>!muted&&ac&&bus&&(ac.state==='running'||ac.startRendering);
// One voice. f: pitches to glide through. vib/am: [speed, depth] wobble of pitch/volume. bp: [from, to, sharpness] mouth-like filter.
function tone(f,d,{type='sine',vol=.2,at=0,vib,am,bp,hold=.3}={}){
  if(!live())return;f=[].concat(f);
  const t=ac.currentTime+at+.005,o=ac.createOscillator(),v=ac.createGain(),j=rnd(.97,1.03);let out=o;
  o.type=type;o.frequency.setValueAtTime(f[0]*j,t);f.slice(1).forEach((x,i)=>o.frequency.exponentialRampToValueAtTime(x*j,t+d*(i+1)/(f.length-1)));
  const lfo=(sp,depth,to,shape='sine')=>{const l=ac.createOscillator(),q=ac.createGain();l.type=shape;l.frequency.value=sp;q.gain.value=depth;l.connect(q).connect(to);l.start(t);l.stop(t+d+.05)};
  if(vib)lfo(vib[0],vib[1],o.frequency);
  if(bp){const b=ac.createBiquadFilter();b.type='bandpass';b.Q.value=bp[2]||3;b.frequency.setValueAtTime(bp[0],t);b.frequency.exponentialRampToValueAtTime(bp[1],t+d);out.connect(b);out=b;vol*=2.2}
  if(am){const a=ac.createGain();a.gain.value=1-am[1]/2;lfo(am[0],am[1]/2,a.gain,'square');out.connect(a);out=a}
  v.gain.setValueAtTime(.0001,t);v.gain.linearRampToValueAtTime(vol,t+Math.min(.012,d/4));v.gain.setValueAtTime(vol,t+d*hold);v.gain.exponentialRampToValueAtTime(.0006,t+d);
  out.connect(v).connect(bus);o.start(t);o.stop(t+d+.03)}
let hiss;
function noise(d,f0,f1,vol=.2,at=0,q=1.2){
  if(!live())return;
  if(!hiss||hiss.sampleRate!==ac.sampleRate){hiss=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);const a=hiss.getChannelData(0);for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1}
  const t=ac.currentTime+at+.005,n=ac.createBufferSource(),b=ac.createBiquadFilter(),v=ac.createGain();n.buffer=hiss;n.loop=true;b.type='bandpass';b.Q.value=q;
  b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+d);v.gain.setValueAtTime(vol,t);v.gain.exponentialRampToValueAtTime(.0006,t+d);
  n.connect(b).connect(v).connect(bus);n.start(t,Math.random()*.5);n.stop(t+d+.02)}
const SCALE=[0,2,4,7,9,12,14,16,19,21,24],note=i=>330*2**(SCALE[clamp(i,0,10)]/12);
const tune=(a,gap,o={})=>a.forEach((n,i)=>tone(note(n),o.d||.16,{type:'triangle',vol:.18,...o,at:(o.at||0)+i*gap}));
const sfx={
  ribbit(v=.7){tone([105,125],.11,{type:'sawtooth',vol:.3*v,am:[34,.9],bp:[520,800,3]});tone([150,210,170],.17,{type:'sawtooth',vol:.36*v,am:[38,.9],bp:[800,1400,3],at:.14})},
  leap(){tone([230,720],.17,{type:'triangle',vol:.22});noise(.16,500,2600,.13);if(Math.random()<.35)tone([420,880,760],.16,{type:'sawtooth',vol:.1,bp:[900,1900,4],at:.03})},
  flip(){tone([500,1100,650,1500],.3,{type:'triangle',vol:.14})},
  land(){tone([210,70],.13,{vol:.34});noise(.09,900,250,.2);tone([330,250],.07,{type:'triangle',vol:.1,at:.03})},
  hello(){tone([520,760,690],.16,{type:'triangle',vol:.13,vib:[18,16],at:.07})},
  bull(c){tone([210,80],.11,{vol:.3});tune([c,c+2,c+4],.06,{d:.2});tone(note(c+2)*4,.35,{vol:.05,at:.14})},
  slurp(){noise(.13,700,3200,.22,0,4);tone([300,1250],.09,{vol:.16});for(const t of[.14,.23])noise(.05,1300,500,.24,t,2);tone([190,140],.07,{vol:.2,at:.14})},
  gold(){tune([4,6,8,10],.05,{d:.18});tone([2600,3300],.3,{vol:.04,at:.2,vib:[14,80]})},
  duck(){for(const[t,p]of[[0,1],[.13,.86]])tone([560*p,760*p,520*p],.12,{type:'sawtooth',vol:.24,bp:[1100,1500,4],at:t});tone([1500,2300,1700],.1,{type:'triangle',vol:.1,at:.02})},
  gift(){noise(.14,1500,4500,.16);noise(.1,3000,900,.14,.1);tone([300,900],.1,{vol:.2,at:.18});tune([0,3,5,8,10],.065,{at:.24})},
  boing(){tone([150,420,260,380],.5,{type:'triangle',vol:.3,vib:[17,70]});tone([300,840,520,760],.4,{vol:.1,vib:[17,120]})},
  fever(){tune([0,2,4,5,7,9,10],.055,{type:'square',vol:.07});sfx.ribbit();noise(.5,400,6000,.1)},
  saved(){tone([300,1500],.11,{vol:.28});noise(.25,800,300,.14,.05);tune([2,5,7],.09,{at:.12})},
  bubble(){for(let i=0;i<5;i++)tone([380+i*90,760+i*130],.07,{vol:.15,at:i*.06})},
  squelch(){tone([140,90,260],.2,{type:'sawtooth',vol:.22,bp:[500,1300,4],am:[46,.6]});noise(.16,500,1500,.16,.05,3)},
  stick(){noise(.14,900,260,.24,0,3);tone([190,110],.16,{vol:.2})},
  zoomy(){tone([260,900,700],.3,{type:'sawtooth',vol:.11,bp:[600,2200,3]});tone([390,1350],.16,{type:'triangle',vol:.08,at:.06})},
  wobble(){tone([300,420,260,380,300],.45,{type:'triangle',vol:.16,vib:[9,40]})},
  creak(){tone([330,240],.16,{type:'triangle',vol:.16});tone([240,360],.18,{type:'triangle',vol:.16,at:.17})},
  boo(){tone([420,640,380],.5,{vol:.15,vib:[7,26]});tone([630,960,570],.5,{vol:.05,vib:[7,40]})},
  sizzle(){noise(.5,3800,1800,.17,0,1);tone([500,900],.12,{type:'triangle',vol:.1})},
  tiny(){tone([1100,1600],.09,{type:'triangle',vol:.14});tone([1500,1250],.09,{type:'triangle',vol:.1,at:.1})},
  burst(){tone([900,200],.06,{vol:.25});noise(.07,3500,900,.2)},
  whoosh(){noise(.3,300,3800,.3,0,2);tone([700,1000,900],.14,{type:'triangle',vol:.12,at:.12})},
  tick(k){tone(k?1150:860,.04,{type:'square',vol:.07})},
  pop(){tone([240,60],.16,{type:'triangle',vol:.3});noise(.2,1600,300,.3);tone([900,300],.1,{type:'triangle',vol:.1,at:.05})},
  bonk(){tone([190,90],.18,{type:'square',vol:.16});tone([1250,1180],.35,{type:'triangle',vol:.16,vib:[22,20]})},
  dead(){tone([900,760,180],.75,{type:'triangle',vol:.2,vib:[9,38]});tone([520,620,240],.5,{type:'sawtooth',vol:.17,bp:[1100,600,3],vib:[11,30],at:.04});
    for(const[i,f]of[262,247,233].entries())tone([f,f*.97],i===2?.5:.2,{type:'sawtooth',vol:.14,bp:[700,i===2?350:600,2],vib:i===2?[6,9]:null,at:.75+i*.24})},
  best(){tune([0,2,4,5,7,5,7,10],.1,{at:.5,d:.24,type:'square',vol:.07});tune([0,2,4,5,7,5,7,10],.1,{at:.5,d:.3})},
  whale(){tone([190,330,250],.9,{vol:.11,vib:[5,10]});tone([380,640,500],.8,{vol:.04,vib:[5,18],at:.1})},
  meow(){tone([520,830,780,470],.42,{type:'sawtooth',vol:.11,bp:[900,1900,3],vib:[7,12]})},
  snore(){noise(.5,260,480,.05,0,3);tone([900,1300],.35,{vol:.018,at:.55})}};

