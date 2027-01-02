// ---------- Play log ----------
// One small summary per go: where you got hurt, fell or got stuck. On a claude.ai page it goes to the page's own database ("runs"), for tuning.
// Anywhere else it stays in this browser and nothing is sent.
const BUILD=2,QK='mwtw-log',mem={};
export const store={get(k){try{return localStorage.getItem(k)??mem[k]??null}catch{return mem[k]??null}},set(k,v){mem[k]=v;try{localStorage.setItem(k,v)}catch{}}};
const read=()=>{try{return JSON.parse(store.get(QK))||[]}catch{return[]}};
let R=null,db=null,busy=false;
export function begin(touch){end('left');R={id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),build:BUILD,startedAt:Date.now(),touch,w:innerWidth,h:innerHeight,events:[],frames:0,slow:0}}
const KEEP=new Set(['hurt','fell','back','swap','hoot','save','door','thump','gate','won','join']);
export function note(G){if(!R)return;for(const[k,x,,z]of G.ev)if(KEEP.has(k)&&R.events.length<300)R.events.push({t:+G.t.toFixed(1),k,x:Math.round(G.p.x),h:G.hero[0],...(z?{z}:{})})}
export const frame=ms=>{if(R){R.frames++;if(ms>25)R.slow++}};
const seal=(G,how)=>({...R,end:how,secs:G?+G.t.toFixed(1):0,x:G?Math.round(G.p.x):0,giggles:G?.giggles??0,hoots:G?Object.keys(G.hoots).length:0,falls:G?.falls??0,knocks:G?.knocks??0,swaps:G?.swaps??0,casts:G?.casts??0,bops:G?.bops??0});
let last=null;export const track=G=>{last=G};
function keep(how){if(!R)return;const q=read().filter(r=>r.id!==R.id);q.push(seal(last,how));store.set(QK,JSON.stringify(q.slice(-30)))}
export function end(how){if(!R)return;keep(how);R=null;send()}
async function send(){if(!db||busy)return;busy=true;try{for(const r of read())if(!r.sent&&r.id!==R?.id){await db.doc('runs/'+r.id).set(r);store.set(QK,JSON.stringify(read().map(q=>q.id===r.id?{...q,sent:1}:q)))}}catch(e){console.warn('Go not saved yet, will retry',e?.message)}busy=false}
addEventListener('pagehide',()=>keep('left'));addEventListener('visibilitychange',()=>{if(document.hidden)keep('left')});
if(window.claude?.use)claude.use('db').then(d=>{db=d;if(d)send()}).catch(()=>{});
