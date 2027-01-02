// ---------- Rules: no drawing in here. step(G, input, dt) moves the world on; G.ev collects things for the view and sounds ----------
import * as L from './level.js';
export const TUNE={
  gravity:2050,fall:-980,run:325,ground:2900,air:2100,   // movement
  coyote:.16,buffer:.2,cut:.42,                         // jump forgiveness: after an edge, before landing, and how much a short tap cuts
  sneeze:690,wall:[390,770],shroom:1210,stomp:620,       // Dustin's boost, Tilly's wall bounce (sideways, up), mushrooms, bopping a pest
  hearts:4,safe:2.2,fell:0,                              // hearts, seconds of safety after a knock, and hearts lost by falling (none: this is the first level)
  stapler:[48,75],bat:{aim:.85,swoop:1.5,rest:3,lead:0}, // staplers: strolling and spotting you. Memo bats: warning, dive, pause, and how far ahead they aim
  bolt:{speed:760,life:.62,wait:.34},burst:{r:125,wait:.5},
  baron:{hp:3,leaps:[1,2,2],rest:[1.100,1,.9],dizzy:[4.500,4.200,4],wave:[190,205,220],bats:[0,0,1]}};
export const HERO={maren:{w:34,h:104,jump:890},tilly:{w:34,h:76,jump:775}};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),toward=(v,to,d)=>v<to?Math.min(to,v+d):Math.max(to,v-d);

const FIXED=[...L.GROUND.map(([x0,x1,y1,look])=>({x0,x1,y0:-700,y1,look})),...L.BLOCKS.map(([x0,x1,y0,y1,look])=>({x0,x1,y0,y1,look}))];
const THIN=L.LEDGES.map(([x0,x1,y1,look])=>({x0,x1,y0:y1-14,y1,look,thin:true}));

export function newGame(){return{t:0,hero:'maren',ev:[],say:null,said:{},near:null,queue:[],hearts:TUNE.hearts,giggles:0,hoots:{},boot:false,falls:0,knocks:0,swaps:0,casts:0,bops:0,
  p:{x:L.START,y:0,vx:0,vy:0,face:1,on:true,coyote:0,buf:0,air:1,wall:0,lastWall:0,lock:0,inv:0,castT:9,landT:9,wait:0,ride:null,safe:[L.START,0]},
  cp:{x:L.START,y:0,n:-1},dustin:false,wick:false,map:0,door:0,cushion:L.CUSHION.y0,
  got:L.GIGGLES.map(()=>0),loose:[],hp:L.HEARTS.map(()=>0),buds:L.BUDS.map(()=>0),chests:L.CHESTS.map(()=>0),
  pests:L.PESTS.map(e=>({...e,hx:e.x,hy:e.y,dir:-1,mode:'idle',w:0,dead:0})),bolts:[],
  baron:{x:7820,y:60,vx:0,vy:0,mode:'wait',w:0,hp:TUNE.baron.hp,leaps:0,hurt:9},waves:[],fight:false,won:0,done:0}}

const tray=G=>{const{a,b,t}=L.TRAY;return a+(b-a)*(.5-.5*Math.cos(G.t/t*Math.PI))};
export const trayX=tray;
function solids(G){
  const s=[],x=G.p.x;for(const q of FIXED)if(q.x1>x-200&&q.x0<x+200)s.push(q);for(const q of THIN)if(q.x1>x-200&&q.x0<x+200)s.push(q);
  const tx=tray(G);s.push({id:'tray',x0:tx-L.TRAY.w/2,x1:tx+L.TRAY.w/2,y0:L.TRAY.y-14,y1:L.TRAY.y,thin:true},{id:'cushion',x0:L.CUSHION.x-L.CUSHION.w/2,x1:L.CUSHION.x+L.CUSHION.w/2,y0:G.cushion-14,y1:G.cushion,thin:true});
  if(!G.door)s.push(L.DOOR);
  if(G.fight&&!G.won)s.push({x0:L.ARENA[0]-40,x1:L.ARENA[0],y0:60,y1:1400},{x0:L.ARENA[1],x1:L.ARENA[1]+40,y0:60,y1:1400});
  return s}
const say=(G,who,text,secs=5,key)=>{G.say={who,text,key,from:G.t,until:G.t+secs}};
const once=(G,key,who,text,secs)=>{if(G.said[key])return false;G.said[key]=1;say(G,who,text,secs);return true};

export function swapHero(G){const p=G.p,to=G.hero==='maren'?'tilly':'maren',h=HERO[to];
  if(to==='maren'&&solids(G).some(s=>!s.thin&&p.x+17>s.x0&&p.x-17<s.x1&&p.y+h.h>s.y0&&p.y+1<s.y1)){G.ev.push(['bonk']);say(G,'Maren','Not here. I’d have to fold my hat.',2);return}
  G.hero=to;G.swaps++;G.ev.push(['swap',p.x,p.y+50])}
function hurt(G,from){const p=G.p;if(p.inv>0||G.done)return;G.hearts--;G.knocks++;p.inv=TUNE.safe;p.vx=(p.x<from?-1:1)*330;p.vy=430;p.on=false;p.lock=.22;G.ev.push(['hurt',p.x,p.y+50]);if(G.hearts<=0)back(G)}
function back(G){const p=G.p;G.falls++;G.hearts=TUNE.hearts;Object.assign(p,{x:G.cp.x,y:G.cp.y,vx:0,vy:0,inv:1.5,on:true,lock:0,safe:[G.cp.x,G.cp.y]});
  if(G.fight&&!G.won){G.fight=false;G.waves=[];G.baron={x:7820,y:60,vx:0,vy:0,mode:'wait',w:0,hp:G.baron.hp,leaps:0,hurt:9};G.pests=G.pests.filter(e=>!e.extra)} // he keeps his bruises
  G.ev.push(['back']);say(G,'Gloria','I’ve delivered you back. No charge, but do tell your friends.',3.5)}
function zap(G,e){e.dead=G.t||.001;G.bops++;G.ev.push(['zapped',e.x,e.y+20,G.bops]);if(!e.extra)for(let i=0;i<2;i++)G.loose.push({x:e.x,y:e.y+40,vx:(i?1:-1)*90,vy:330,t:0})}
function bud(G,i){if(G.buds[i])return;G.buds[i]=G.t;const[x,y]=L.BUDS[i];G.ev.push(['bloom',x,y+60]);for(let k=0;k<3;k++)G.loose.push({x,y:y+70,vx:(k-1)*110,vy:380+(k===1)*70,t:0})}
function hitBaron(G){const b=G.baron;if(b.mode!=='dizzy'){if(b.hurt>.5){b.hurt=.3;G.ev.push(['clink',b.x,b.y+120]);once(G,'clink'+b.hp,'Baron','Application rejected. I still have ink!',2)}return false}
  b.hp--;b.hurt=0;b.leaps=0;if(G.hearts<TUNE.hearts){G.hearts++;G.ev.push(['heart',G.p.x,G.p.y+90])}G.ev.push(['thump',b.x,b.y+110]);
  if(b.hp<=0){b.mode='beaten';G.won=G.t;G.waves=[];for(const e of G.pests)if(e.extra&&!e.dead)zap(G,e);G.ev.push(['won',b.x,b.y+100]);say(G,'Baron','Fine. FINE. One (1) giggle. Approved.',5);for(let i=0;i<14;i++)G.loose.push({x:b.x,y:b.y+150,vx:(i-6.5)*45,vy:420+(i%3)*90,t:0})}
  else{b.mode='rest';b.w=1;say(G,'Baron',['','Who authorised this joy?','Form 12B! In triplicate!'][b.hp],2.5);if(TUNE.baron.bats[TUNE.baron.hp-b.hp])G.pests.push({k:'bat',x:b.x,y:330,hx:(L.ARENA[0]+L.ARENA[1])/2,hy:330,hue:0,dir:1,mode:'idle',w:1.5,dead:0,extra:true})}
  return true}

export function step(G,I,dt){
  G.t+=dt;const p=G.p,H=HERO[G.hero],hw=H.w/2;
  for(const k of['coyote','buf','lock','inv','wait'])p[k]=Math.max(0,p[k]-dt);p.castT+=dt;p.landT+=dt;
  if(I.jumpP)p.buf=TUNE.buffer;if(I.swapP&&!G.done)swapHero(G);

  // Riding things that move
  const tx0=tray({t:G.t-dt}),tx1=tray(G);if(p.ride==='tray')p.x+=tx1-tx0;
  const c0=G.cushion;G.cushion=toward(G.cushion,p.ride==='cushion'?L.CUSHION.y1:L.CUSHION.y0,(p.ride==='cushion'?150:90)*dt);if(p.ride==='cushion')p.y+=G.cushion-c0;

  // Walking and jumping
  const dir=G.done?0:(I.r?1:0)-(I.l?1:0);
  if(!p.lock){p.vx=toward(p.vx,dir*TUNE.run,(p.on?TUNE.ground:TUNE.air)*dt);if(dir)p.face=dir}
  if(p.on){p.coyote=TUNE.coyote;p.air=1;p.lastWall=0}
  if(p.buf&&!G.done){
    if(p.coyote){p.vy=H.jump;p.buf=p.coyote=0;p.on=false;p.held=true;G.ev.push(['jump',p.x,p.y])}
    else if(G.hero==='tilly'&&p.wall&&p.wall!==p.lastWall){p.vx=-p.wall*TUNE.wall[0];p.vy=TUNE.wall[1];p.lastWall=p.wall;p.face=-p.wall;p.lock=.17;p.buf=0;p.held=true;G.ev.push(['boing',p.x+p.wall*17,p.y+50])}
    else if(G.dustin&&p.air){p.vy=TUNE.sneeze;p.air=0;p.buf=0;p.held=false;G.ev.push(['sneeze',p.x,p.y])}}
  if(p.held&&!I.jump){p.held=false;if(p.vy>0)p.vy*=TUNE.cut}
  if(p.vy<=0)p.held=false;
  p.vy=Math.max(p.wall&&dir===p.wall&&G.hero==='tilly'&&p.vy<0?-190:TUNE.fall,p.vy-TUNE.gravity*dt);

  // Bumping into the world: sideways first, then up and down
  const S=solids(G);p.x+=p.vx*dt;p.wall=0;
  for(const s of S)if(!s.thin&&p.x+hw>s.x0&&p.x-hw<s.x1&&p.y+H.h>s.y0&&p.y<s.y1-.5){
    if(p.y>s.y1-14&&p.vy<=0){p.y=s.y1;continue}                     // a toe over the edge counts as up
    if(p.x<(s.x0+s.x1)/2){p.x=s.x0-hw;p.wall=1}else{p.x=s.x1+hw;p.wall=-1}p.vx=0}
  const y0=p.y,was=p.on;p.y+=p.vy*dt;p.on=false;p.ride=null;
  for(const s of S)if(p.x+hw-2>s.x0&&p.x-hw+2<s.x1){
    if(p.vy<=0&&y0>=s.y1-(s.thin?4:16)&&p.y<=s.y1){p.y=s.y1;const v=p.vy;p.vy=0;p.on=true;p.ride=s.id||null;if(!was){p.landT=0;if(v<-300)G.ev.push(['land',p.x,p.y,-v])}if(!s.id&&!s.thin&&p.x-42>s.x0&&p.x+42<s.x1)p.safe=[p.x,p.y]}
    else if(!s.thin&&p.vy>0&&p.y+H.h>s.y0&&y0+H.h<=s.y0+8){p.y=s.y0-H.h;p.vy=0;G.ev.push(['bonk'])}}
  for(const[x,y]of L.SHROOMS)if(Math.abs(p.x-x)<62&&p.vy<=0&&p.y<y+46&&p.y>y-5&&y0>=y+20){p.y=y+46;p.vy=TUNE.shroom;p.on=false;p.air=1;p.held=false;p.lastWall=0;G.ev.push(['shroom',x,y])}
  if(p.y<-420){G.hearts-=TUNE.fell;G.knocks++;G.ev.push(['fell']);if(G.hearts<=0)back(G);else{[p.x,p.y]=p.safe;p.vx=p.vy=0;p.inv=TUNE.safe;p.on=true}}

  // Casting
  if(I.castP&&!p.wait&&!G.done){p.castT=0;G.casts++;
    if(G.hero==='maren'){p.wait=TUNE.bolt.wait;G.bolts.push({x:p.x+p.face*30,y:p.y+62,vx:p.face*TUNE.bolt.speed,vy:0,t:0});G.ev.push(['bolt',p.x+p.face*34,p.y+62])}
    else{p.wait=TUNE.burst.wait;G.ev.push(['burst',p.x,p.y+45]);const near=(x,y)=>Math.hypot(x-p.x,y-p.y-45)<TUNE.burst.r;if(!p.on)p.vy=Math.max(p.vy,170);
      for(const e of G.pests)if(!e.dead&&near(e.x,e.y+20))zap(G,e);L.BUDS.forEach(([x,y],i)=>near(x,y+45)&&bud(G,i));
      if(G.fight&&!G.won&&Math.abs(G.baron.x-p.x)<TUNE.burst.r+45&&Math.abs(G.baron.y-p.y)<170)hitBaron(G)}}
  for(const b of G.bolts){b.t+=dt;let best=null,bd=230;for(const e of G.pests)if(!e.dead){const d=Math.hypot(e.x-b.x,e.y+20-b.y);if(d<bd&&(e.x-b.x)*b.vx>0){bd=d;best=e}}
    if(best)b.vy=toward(b.vy,clamp((best.y+20-b.y)*9,-600,600),4200*dt);b.x+=b.vx*dt;b.y+=b.vy*dt;
    for(const e of G.pests)if(!e.dead&&Math.hypot(e.x-b.x,e.y+20-b.y)<40){zap(G,e);b.t=9}
    L.BUDS.forEach(([x,y],i)=>{if(!G.buds[i]&&Math.abs(x-b.x)<30&&b.y-y<115&&b.y>y){bud(G,i);b.t=9}});
    if(G.fight&&!G.won&&b.t<9&&Math.abs(G.baron.x-b.x)<46&&b.y<G.baron.y+165&&b.y>G.baron.y){hitBaron(G);b.t=9}
    if(b.t<9&&S.some(s=>!s.thin&&b.x>s.x0&&b.x<s.x1&&b.y>s.y0&&b.y<s.y1)){b.t=9;G.ev.push(['fizz',b.x,b.y])}}
  G.bolts=G.bolts.filter(b=>b.t<TUNE.bolt.life);

  pests(G,dt,hw,H);if(G.fight||p.x>L.ARENA[0]+70)baron(G,dt,hw,H);

  // Things to pick up
  const near=(x,y,r)=>Math.abs(x-p.x)<r+hw&&y>p.y-r&&y<p.y+H.h+r;
  L.GIGGLES.forEach(([x,y],i)=>{if(!G.got[i]&&near(x,y,20)){G.got[i]=G.t;G.giggles++;G.ev.push(['giggle',x,y])}});
  for(const g of G.loose){g.t+=dt;g.vy-=900*dt;g.vx*=1-dt;if(g.t>.45){const dx=p.x-g.x,dy=p.y+50-g.y,d=Math.hypot(dx,dy)||1;g.vx=dx/d*(300+g.t*420);g.vy=dy/d*(300+g.t*420)}g.x+=g.vx*dt;g.y+=g.vy*dt;if(g.t>.3&&near(g.x,g.y,16)){g.got=1;G.giggles++;G.ev.push(['giggle',g.x,g.y])}}
  G.loose=G.loose.filter(g=>!g.got);
  L.HEARTS.forEach(([x,y],i)=>{if(!G.hp[i]&&G.hearts<TUNE.hearts&&near(x,y,22)){G.hp[i]=1;G.hearts++;G.ev.push(['heart',x,y])}});
  const by=(q,r=80)=>Math.abs(p.x-q.x)<r&&Math.abs(p.y-q.y)<130;
  L.HOOTS.forEach(h=>{if(!G.hoots[h.id]&&Math.abs(p.x-h.x)<h.r&&Math.abs(p.y-h.y)<60&&p.on){G.hoots[h.id]=G.t;G.ev.push(['hoot',h.x,h.y+60,h.id])}});
  if(!G.dustin&&by(L.DUSTIN,70)){G.dustin=G.t;G.ev.push(['join',L.DUSTIN.x,50])}
  if(!G.wick&&by(L.WICK,70)){G.wick=G.t;G.ev.push(['join',L.WICK.x,50])}
  L.GLORIA.forEach((g,i)=>{if(i>G.cp.n&&by(g,70)&&p.on){G.cp={x:g.x,y:g.y,n:i};G.hearts=TUNE.hearts;G.ev.push(['save',g.x,g.y+100])}});
  if(p.ride==='cushion'&&once(G,'ginger','Ginger','Purrrrrrrr.',2.5))G.ev.push(['talk','ginger']);
  L.CHESTS.forEach((c,i)=>{if(!G.chests[i]&&by(c,38)){G.chests[i]=G.t;if(c.chester){G.boot=true;G.hearts=TUNE.hearts;G.ev.push(['heart',c.x,c.y+90])}else{G.ev.push(['chest',c.x,c.y+50]);for(let k=0;k<5;k++)G.loose.push({x:c.x,y:c.y+50,vx:(k-2)*90,vy:430,t:0})}}});
  if(!G.map&&near(L.MAP.x,L.MAP.y,26)){G.map=G.t;say(G,'Maren and Tilly','One Very Important Map. Somebody is bound to want to sit on this.',4.5);G.ev.push(['heart',L.MAP.x,L.MAP.y])}
  if(!G.door&&by(L.SWITCH,70)&&p.on){if(G.map){G.door=G.t;G.ev.push(['door'])}}
  if(G.won&&p.x>L.FINISH&&!G.done){G.done=G.t;G.ev.push(['done'])}
  talk(G,by)}

// Who is talking. Something new always gets its turn, even if you have already run past. Anything else can be read again by going back.
function talk(G,by){const S=G.say,old=S?G.t-S.from:9,open=k=>{const q=L.TALKERS.find(q=>q.key===k);G.said[k]=1;say(G,q.who,q.say,Math.max(3.500,1.500+q.say.length*.06),k);if(q.pal)G.ev.push(['talk',q.pal])};
  const here=L.TALKERS.filter(q=>(!q.when||q.when(G))&&by(q,q.r));
  for(const q of here)if(!G.said[q.key]&&!G.queue.includes(q.key))G.queue.push(q.key);
  if(G.queue.length&&(!S||old>2.200)){open(G.queue.shift());G.near=G.say.key;return}
  const now=here.find(q=>q.key===G.near)||here.sort((a,b)=>Math.abs(a.x-G.p.x)-Math.abs(b.x-G.p.x))[0];
  if(now){if(S?.key===now.key)S.until=Math.max(S.until,G.t+1.200);else if(!G.queue.length&&G.said[now.key]&&(!S||S.key&&old>1))open(now.key)}
  G.near=now?.key||null;if(G.say&&G.t>G.say.until)G.say=null}

function pests(G,dt,hw,H){const p=G.p,B=TUNE.bat;
  for(const e of G.pests){if(e.dead||Math.abs(e.x-p.x)>900)continue;
    if(e.k==='stapler'){e.x+=e.dir*(Math.abs(p.x-e.x)<210&&Math.abs(p.y-e.y)<60?TUNE.stapler[1]:TUNE.stapler[0])*dt;if(e.x<e.a)e.dir=1;if(e.x>e.b)e.dir=-1}
    else{e.w-=dt;const dx=p.x-e.x;
      if(e.mode==='idle'){e.x+=clamp((e.hx+Math.sin(G.t*1.1+e.hx)*50-e.x)*2,-170,170)*dt;e.y+=clamp((e.hy+Math.sin(G.t*2+e.hx)*16-e.y)*2,-170,170)*dt;if(e.w<=0&&Math.abs(dx)<300&&Math.abs(p.y-e.y)<420){e.mode='aim';e.w=B.aim;G.ev.push(['squeak',e.x,e.y])}}
      else if(e.mode==='aim'){if(e.w<=0){e.mode='swoop';e.w=B.swoop;e.sx=e.x;e.sy=e.y;e.tx=p.x+p.vx*B.lead;e.ty=p.y+40}}
      else{const k=1-Math.max(0,e.w)/B.swoop;e.x=e.sx+(e.tx-e.sx)*2*k;e.y=e.sy+(e.ty-e.sy)*Math.sin(k*Math.PI);if(k>=1){e.mode='idle';e.w=B.rest}}}
    const ew=e.k==='stapler'?30:22,eh=e.k==='stapler'?46:36;
    if(Math.abs(e.x-p.x)<ew+hw-4&&p.y<e.y+eh&&p.y+H.h>e.y+4){
      if(p.vy<-60&&p.y>e.y+eh*.35){p.vy=TUNE.stomp;p.air=1;p.held=false;zap(G,e);G.ev.push(['stomp',e.x,e.y+eh])}else hurt(G,e.x)}}}

function baron(G,dt,hw,H){const p=G.p,b=G.baron,T=TUNE.baron,ph=Math.min(2,T.hp-Math.max(1,b.hp)),floor=60;
  b.hurt+=dt;
  if(!G.fight&&!G.won){G.fight=true;b.mode='rest';b.w=2.2;say(G,'Baron von Beige','HALT! This whimsy does not have a permit.',3);G.ev.push(['talk','baron'],['gate'])}
  if(G.won)return;b.w-=dt;
  if(b.mode==='rest'){b.y=floor;if(b.w<=0){b.mode='crouch';b.w=.42}}
  else if(b.mode==='crouch'){if(b.w<=0){b.mode='leap';b.leaps++;const tx=clamp(p.x+p.vx*.2,L.ARENA[0]+118,L.ARENA[1]-118),air=.95;b.vx=(tx-b.x)/air;b.vy=2100*air/2;G.ev.push(['leap',b.x,b.y])}}
  else if(b.mode==='leap'){b.x+=b.vx*dt;b.y+=b.vy*dt;b.vy-=2100*dt;
    if(b.y<=floor&&b.vy<0){b.y=floor;G.ev.push(['stamp',b.x,b.y]);for(const d of[-1,1])G.waves.push({x:b.x+d*50,d,v:T.wave[ph],t:0});
      if(b.leaps>=T.leaps[ph]){b.mode='dizzy';b.w=T.dizzy[ph];G.ev.push(['noink',b.x,b.y]);say(G,'Baron','I’m... out of ink!',T.dizzy[ph])}else{b.mode='rest';b.w=T.rest[ph]}}}
  else if(b.mode==='dizzy'&&b.w<=0){b.mode='rest';b.w=.5;b.leaps=0;G.ev.push(['clink',b.x,b.y+100])}
  for(const w of G.waves){w.t+=dt;if(w.t<.38)continue;w.x+=w.d*w.v*Math.min(1,(w.t-.38)*3+.3)*dt;if(Math.abs(w.x-p.x)<14+hw&&p.y<floor+30)hurt(G,w.x-w.d*20)}
  G.waves=G.waves.filter(w=>w.t<3.2&&w.x>L.ARENA[0]&&w.x<L.ARENA[1]);
  if(Math.abs(b.x-p.x)<40+hw&&p.y<b.y+150&&p.y+H.h>b.y){
    if(p.vy<-60&&p.y>b.y+95){p.vy=TUNE.stomp;p.air=1;p.held=false;p.vx=(p.x<b.x?-1:1)*260;p.lock=.15;hitBaron(G)}
    else if(b.mode!=='dizzy')hurt(G,b.x)}}
