// ---------- Main: buttons, keys, the clock and the words on screen ----------
import {newGame,step,TUNE} from './game.js';
import {makeView} from './view.js';
import * as L from './level.js';
import * as snd from './sound.js';
import * as log from './log.js';
const $=i=>document.getElementById(i),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
await Promise.race([Promise.all(['400 20px Caprasimo','800 20px Nunito'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,2500))]).catch(()=>{});
const view=makeView($('c'),calm),TOTAL=L.GIGGLES.length+L.BUDS.length*3+(L.CHESTS.length-1)*5+L.PESTS.length*2+14;
let G=newGame(),mode='title',touch=matchMedia('(pointer:coarse)').matches,last=0,left=0,slow=0,shownSay=null;
const I={},held={},edge={};

// Buttons: a thumb can slide from left to right without letting go
const downs=new Map();
function press(k,on){if(on&&!held[k])edge[k]=true;held[k]=on;$(k).classList.toggle('on',on)}
const keyOf=e=>{for(const k of['left','right','jump','cast','swap']){const r=$(k).getBoundingClientRect(),m=k==='left'||k==='right'?14:8;if(e.clientX>r.left-m&&e.clientX<r.right+m&&e.clientY>r.top-m&&e.clientY<r.bottom+m)return k}};
const pad=$('pad');
function sync(){const on=new Set(downs.values());for(const k of['left','right','jump','cast','swap'])press(k,on.has(k))}
pad.addEventListener('pointerdown',e=>{if(mode!=='play')return;e.preventDefault();snd.wake();const k=keyOf(e);if(k){downs.set(e.pointerId,k);sync()}});
addEventListener('pointermove',e=>{const a=downs.get(e.pointerId);if(!a)return;const k=keyOf(e),walk=q=>q==='left'||q==='right';if(walk(a)&&walk(k)&&k!==a){downs.set(e.pointerId,k);sync()}});
for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{if(downs.delete(e.pointerId))sync()});
for(const n of['touchstart','touchmove'])document.addEventListener(n,e=>{if(mode==='play'&&!e.target.closest('button.plain'))e.preventDefault()},{passive:false});
document.addEventListener('contextmenu',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());
const KEYS={ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ArrowUp:'jump',Space:'jump',KeyW:'jump',KeyX:'cast',KeyJ:'cast',KeyC:'swap',KeyK:'swap',ShiftLeft:'swap',ShiftRight:'swap'};
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(mode!=='play'){if((e.code==='Space'||e.code==='Enter')&&!e.repeat&&e.target.tagName!=='BUTTON'){e.preventDefault();mode==='pause'?resume():start()}else if(e.code==='Escape'&&mode==='pause')resume();return}
  if(e.code==='Escape'||e.code==='KeyP')return pause();const k=KEYS[e.code];if(k){e.preventDefault();if(touch){touch=false;document.body.classList.remove('touch')}if(!e.repeat){snd.wake();press(k,true)}}});
addEventListener('keyup',e=>{const k=KEYS[e.code];if(k)press(k,false)});
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!touch){touch=true;document.body.classList.add('touch')}},true);
document.body.classList.toggle('touch',touch);

function letGo(){downs.clear();for(const k of['left','right','jump','cast','swap'])press(k,false);for(const k in edge)edge[k]=false}
function start(){snd.wake();snd.startMusic();G=newGame();view.reset(G);log.begin(touch);letGo();mode='play';left=0;ui()}
function pause(){if(mode!=='play')return;mode='pause';letGo();ui()}
function resume(){snd.wake();mode='play';ui()}
function finish(){mode='end';log.track(G);log.end('finished');letGo();const s=Math.round(G.t),best=+log.store.get('mwtw-best')||0;if(!best||s<best)log.store.set('mwtw-best',s);const mm=q=>Math.floor(q/60)+':'+String(q%60).padStart(2,'0'),h=Object.keys(G.hoots).length;
  $('eg').textContent=G.giggles+' of '+TOTAL;$('eh').textContent=h+' of '+L.HOOTS.length;$('et').textContent=mm(s);$('eb').textContent=G.boot?'1, left':'None';
  $('verdict').textContent=h===3&&G.giggles>=TOTAL*.9?'Professor Newt is speechless. Enjoy it while it lasts.':h===3?'You found every hidden joke. The owl is impressed.':h?`There ${3-h===1?'is 1 more hidden joke':'are '+(3-h)+' more hidden jokes'} out there.`:'Three jokes are still hidden. One of them is to the left.';$('record').textContent=!best||s<best?(best?'A new best time!':''):'Your best time is '+mm(best)+'.';ui()}
function ui(){$('title').hidden=mode!=='title';$('paused').hidden=mode!=='pause';$('end').hidden=mode!=='end';$('hud').hidden=mode==='title';$('pad').hidden=mode!=='play';$('pause').hidden=mode!=='play';if(mode!=='play')$('say').hidden=true;document.body.dataset.mode=mode}
$('play').onclick=start;$('again').onclick=start;$('resume').onclick=resume;$('restart').onclick=start;$('pause').onclick=pause;
let muted=log.store.get('mwtw-mute')==='1';const showMute=()=>{snd.setMuted(muted);for(const b of document.querySelectorAll('.mute')){b.setAttribute('aria-pressed',muted);b.lastChild.textContent=muted?'Sound is off':'Sound is on'}};for(const b of document.querySelectorAll('.mute'))b.onclick=()=>{muted=!muted;log.store.set('mwtw-mute',muted?'1':'0');snd.wake();showMute()};showMute();
addEventListener('visibilitychange',()=>{if(document.hidden){pause();snd.hush()}else if(mode!=='title')snd.wake()});addEventListener('blur',()=>{letGo()});

const words=()=>touch?{walk:'the arrows',jump:'the up arrow',spell:'the star',swap:'the two hats'}:{walk:'the arrow keys',jump:'Space',spell:'X',swap:'C'};
let hudKey='';
function hud(){const h=Object.keys(G.hoots).length,k=[G.hearts,G.giggles,h,G.hero,G.fight&&!G.won?G.baron.hp:''].join();if(k!==hudKey){hudKey=k;$('hearts').innerHTML=Array.from({length:TUNE.hearts},(_,i)=>`<svg viewBox="0 0 24 24" class="${i<G.hearts?'':'gone'}"><use href="#heart"/></svg>`).join('');$('hearts').setAttribute('aria-label',G.hearts+' hearts');$('giggles').textContent=G.giggles;$('hoots').textContent=h+'/3';$('pad').dataset.hero=G.hero;
    $('boss').hidden=!(G.fight&&!G.won);$('boss').querySelectorAll('i').forEach((e,i)=>e.classList.toggle('gone',i>=G.baron.hp))}
  if(G.say!==shownSay){shownSay=G.say;$('say').hidden=!G.say;if(G.say){const w=words();$('who').textContent=G.say.who;$('what').textContent=G.say.text.replace(/\{(\w+)\}/g,(_,k)=>w[k])}}}

function frame(ms){requestAnimationFrame(frame);const raw=(ms-last)/1000||0,dt=Math.min(raw,.05);last=ms;
  if(mode==='play'){left+=dt;const H=1/120;while(left>=H){left-=H;Object.assign(I,{l:held.left,r:held.right,jump:held.jump,jumpP:edge.jump,castP:edge.cast,swapP:edge.swap});for(const k in edge)edge[k]=false;step(G,I,H)}
    log.track(G);log.note(G);log.frame(raw*1000);snd.play(G.ev);snd.music(G.fight&&!G.won?'boss':G.p.x>L.BEIGE&&!G.won?'beige':G.p.x>L.CAVE[0]&&G.p.x<L.CAVE[1]?'cave':'meadow');hud();
    slow+=raw>.024?1:-.35;slow=Math.max(0,slow);if(slow>45){slow=0;view.lower()}
    if(G.done&&G.t-G.done>2.400)finish()}
  if(mode!=='pause')view.draw(G,mode==='play'||mode==='end'?dt:dt*.999,mode==='play')}
view.reset(G);view.warm();$('loading').hidden=true;$('play').hidden=false;ui();requestAnimationFrame(frame);
window.game={get G(){return G},set G(g){G=g;view.reset(g)},start,held,edge,press,view,get mode(){return mode}};
