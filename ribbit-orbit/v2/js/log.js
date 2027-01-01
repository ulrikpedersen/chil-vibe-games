// ---------- Round log ----------
// Saves one small summary per round to the page's database ("rounds"), for tuning the difficulty.
// Rounds wait in localStorage until the save succeeds, so nothing is lost offline.
const BUILD=7,QKEY='ribbit2-log-queue',DKEY='ribbit2-log-draft';
const readJSON=(k,d)=>{try{return JSON.parse(store.get(k))||d}catch{return d}};
let R=null,db=null,saving=false;
const logRound=()=>{R={build:BUILD,id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,7),startedAt:Date.now(),secs:0,score:0,hops:0,bulls:0,flies:0,golds:0,ducks:0,gifts:0,jellies:0,fevers:0,saves:0,close:0,whoosh:0,end:'',
  skippedTaps:0,pauses:0,frames:0,slowFrames:0,sound:'',w:innerWidth,h:innerHeight,muted,leaps:[]}};
// Times in ms. off: how far from a dead-centre tap (+ late, - early). win: the most it could be off and still land.
function logLeap(p,forced){
  if(!R||R.leaps.length>=400)return;
  const t=G.ps.find(q=>q.n===p.n+1),d=Math.hypot(t.x-p.x,t.y-p.y),e=Math.atan2(t.y-p.y,t.x-p.x)-G.a,w=Math.max(.3,Math.abs(p.rate));
  const off=-Math.atan2(Math.sin(e),Math.cos(e))*Math.sign(p.rate)/w;
  R.leaps.push({p:p.n,wait:Math.round((G.t-Math.max(0,G.landed))*1e3),off:Math.round(off*1e3),win:Math.round(Math.asin(Math.min(1,(t.r+TUNE.grab)/d))/w*1e3),
    fuse:+Math.max(0,p.fuse).toFixed(2),spin:+w.toFixed(2),r:Math.round(t.r),drift:Math.round(t.drift),moon:!!t.moon,twist:p.twist,to:t.twist,forced:!!forced,auto:G.spring>0,kind:t.kind,res:''})}
const logResult=res=>{const l=R&&R.leaps.at(-1);if(l&&!l.res)l.res=res};
function sealed(end){return {...R,leaps:R.leaps.map(l=>({...l})),end,sound:muted?'muted':(ac?ac.state:'none'),secs:+G.t.toFixed(1),score:G.score,hops:G.hops,bulls:G.bulls}}
function logEnd(end){if(!R)return;const q=readJSON(QKEY,[]);q.push(sealed(end));store.set(QKEY,JSON.stringify(q.slice(-30)));store.set(DKEY,'');R=null;flush()}
async function flush(){
  if(!db||saving)return;saving=true;
  try{for(let q;(q=readJSON(QKEY,[])).length;){const d=q[0];await db.doc('rounds/'+d.id).set(d);store.set(QKEY,JSON.stringify(readJSON(QKEY,[]).filter(x=>x.id!==d.id)))}}
  catch(e){console.warn('Round not saved yet, will retry',e&&e.message)}
  saving=false}
{const d=readJSON(DKEY,null);if(d){const q=readJSON(QKEY,[]);if(!q.some(x=>x.id===d.id))q.push(d);store.set(QKEY,JSON.stringify(q));store.set(DKEY,'')}}
if(window.claude?.use)claude.use('db').then(d=>{db=d;flush()}).catch(()=>{});
const draft=()=>{if(R&&mode==='play')store.set(DKEY,JSON.stringify(sealed('Left mid-round')))};
addEventListener('pagehide',draft);

