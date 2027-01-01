// ---------- Game state ----------
const pen=document.createElement('canvas').getContext('2d'); // only measures text
let G,ready=false,best=+store.get('ribbit2-best')||0,mode='title',overAt=0,paused=false;
const TWIST_AT=Object.fromEntries(Object.entries(TWISTS).map(([k,t])=>[t.at,k]));
function twistFor(n){
  if(TWIST_AT[n])return TWIST_AT[n];
  if(n===5||n===8||n<5||Math.random()>lerp(...TUNE.oddShare,clamp(n/100,0,1)))return '';
  return pick(Object.keys(TWISTS).filter(k=>TWISTS[k].at<n))}
// How fast a planet turns right now. Twisty planets change their mind.
function turn(p,dt){
  p.age+=dt;p.rate=p.spin;
  if(p.twist==='wobbly')p.rate*=1+.42*Math.sin(p.age*3.4);
  if(p.twist==='seesaw'){
    if(p===G.on){const e=aimError(p);if(Math.abs(e)>1.45&&Math.sign(e)===Math.sign(p.spin*p.way))p.way*=-1}
    else p.way=p.age%3<1.5?1:-1;
    p.swing+=(p.way-p.swing)*(1-Math.exp(-7*dt));p.rate*=p.swing}
  return p.rate*dt}
// Angle from the next planet to where the frog points, from -PI to PI
function aimError(p){const t=G.ps.find(q=>q.n===p.n+1),d=G.a-Math.atan2(t.y-p.y,t.x-p.x);return Math.atan2(Math.sin(d),Math.cos(d))}
function planet(n,prev){
  const k=clamp(n/TUNE.hardAt,0,1),e=Math.sqrt(k),twist=twistFor(n),T=TWISTS[twist]||{},r=n?twist==='tiny'?rnd(21,24):lerp(...TUNE.radius,e)+rnd(-3,3)-clamp((n-TUNE.hardAt)*.05,0,4):70;
  const drift=n>=TUNE.driftFrom&&twist!=='shy'&&twist!=='tiny'&&Math.random()<.45?rnd(18,46):0,room=VW/2-r-16-drift;
  let x=0,y=0;
  if(prev){y=prev.y-(prev.twist==='speedy'||twist==='tiny'?rnd(165,190):rnd(195,245))-(n===1?15:0);x=clamp(prev.hx+rnd(60,170)*(Math.random()<.5?-1:1),-room,room)}
  const spin=(n?lerp(...TUNE.spin,e)*rnd(.82,1.2)*(T.spin||1):1.5)*(n%2?-1:1);
  const p={n,x,hx:x,y,r,spin,twist,rate:spin,swing:1,way:1,age:rnd(0,9),loose:false,rot:rnd(0,TAU),drift,ph:rnd(0,TAU),skin:T.skin||(n?SKINS[(n+(n/6|0))%6]:SKINS[0]),kind:T.skin?twist:n?pick(['craters','bands','spots']):'pond',
    fuse:1,life:lerp(...TUNE.turns,e)*TAU/Math.abs(spin)*(T.life||1)*(twist==='speedy'?1.35:1),props:Array.from({length:!n?7:T.skin?0:3},(_,i)=>({a:i/(n?3:7)*TAU+rnd(0,.5),t:pick(['tree','grass','shroom'])})),moon:null,fly:null,sq:0};
  if(n>=TUNE.moonFrom&&twist!=='tiny'&&(n===TWIN_MOONS||Math.random()<.3))p.moon={a:rnd(0,TAU),w:rnd(1.3,1.9)*(Math.random()<.5?-1:1),twin:n===TWIN_MOONS||n>TWIN_MOONS&&Math.random()<.4};
  if(prev&&n>1&&Math.random()<.5){const t=.52,s=rnd(-20,20);p.fly={x:lerp(prev.x,x,t)+s,y:lerp(prev.y,y,t),t:rnd(0,9)}}
  // Surprise planets. The first gift and the first jelly always turn up, so nobody misses them.
  const sp=twist?'':n===5?'gift':n===8?'jelly':n>8&&Math.random()<TUNE.surprise?pick(['gift','jelly']):'';
  if(sp){p.kind=sp;p.skin=sp==='gift'?GIFT:JELLY;p.moon=null;p.drift=0;p.props=[]}
  else p.face=twist?twist!=='hot'&&twist!=='speedy':n>0&&Math.random()<.5;
  if(p.fly&&n>6&&Math.random()<.14)p.fly.gold=true;
  // Rubber ducks float beside the path: aim a little off-centre to grab one.
  if(prev&&n>6&&!p.fly&&Math.random()<.35){const side=p.x>0?-1:1,l=Math.hypot(p.x-prev.x,p.y-prev.y);p.duck={x:(prev.x+p.x)/2-(p.y-prev.y)/l*48*side,y:(prev.y+p.y)/2+(p.x-prev.x)/l*48*side,t:rnd(0,9)}}
  return p}
function reset(){
  const ps=[planet(0)];for(let i=1;i<6;i++)ps.push(planet(i,ps[i-1]));
  G={ps,on:ps[0],from:null,a:-2.4,x:0,y:0,vx:0,vy:0,fa:0,dist:0,score:0,hops:0,landed:-1,bulls:0,combo:0,cam:0,shake:0,sq:0,parts:[],pops:[],tongue:null,t:0,slide:0,bubble:false,ride:null,spring:0,flies:0,fever:0,hat:-1,hatT:0,seen:{},bonus:[],passed:false,bestSaid:false,stack:0,gifts:0,rings:[],gone:[],flip:0,chew:0,croak:3,puff:0,beat:0,beatN:0,ticks:0,snore:2,zoom:0,stop:0,slowmo:0,dead:false,why:''};
  place();meter()}
function place(){const p=G.on,R=p.r;G.x=p.x+Math.cos(G.a)*R;G.y=p.y+Math.sin(G.a)*R;G.fa=G.a}
const popY=q=>(q.pin?G.cam:0)+q.y-q.t*(q.pin?8:34);
// Banners stay pinned in the empty space below the frog's planet.
function banner(text,big=true){say(text,0,135,big,true)}
function say(text,x,y,big,pin){ // keeps text on screen and off other fresh messages
  pen.font=`${big?27:22}px "Titan One",ui-rounded,sans-serif`;const m=Math.max(0,VW/2-pen.measureText(text).width/2-12);
  for(let i=0;i<5&&G.pops.some(q=>q.t<.7&&Math.abs(popY(q)-(pin?G.cam:0)-y)<27);i++)y+=pin?28:-28;
  G.pops.push({text,x:clamp(x,-m,m),y,t:0,big,pin,l:text.length>12?1.7:1})}
function burst(x,y,cols,n,sp){for(let i=0;i<n;i++){const a=rnd(0,TAU),v=rnd(.3,1)*sp;G.parts.push({x,y,z:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:rnd(-.3,1)*sp,r:rnd(3,9),c:pick(cols),t:0,l:rnd(.4,.8),star:cols[0]==='#ffcf33'})}}
const ring=(x,y,c,big=1)=>G.rings.push({x,y,c,t:0,big});
const heart=(x,y)=>G.parts.push({x,y,vx:rnd(-25,25),vy:rnd(-90,-55),r:rnd(5,8),c:'#ff5d8f',t:0,l:1,heart:true});
// Adds points (doubled in Frog Fever) and returns what was really added.
function add(n){n*=G.fever>0?2:1;G.score+=n;const e=$('score');e.textContent=G.score;e.classList.remove('bump');void e.offsetWidth;e.classList.add('bump');
  if(best>0&&G.score>best&&!G.bestSaid){G.bestSaid=true;setTimeout(()=>{if(!G.dead){banner('New best!');confetti(0,G.cam+120);sfx.gold()}},350)}
  return n}
function meter(){const e=$('meter'),f=G.fever>0,n=f?TUNE.feverHops:TUNE.feverFlies,k=f?G.fever:G.flies;
  e.className=f?'fever':'';e.innerHTML=(f?'<b>Double points</b>':'')+Array.from({length:n},(_,i)=>`<i class="${i<k?'on':''}"></i>`).join('')}
function confetti(x,y){for(let i=0;i<(calm?12:34);i++){const a=rnd(-Math.PI,0),v=rnd(90,330);G.parts.push({x,y,z:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v,vz:rnd(-120,220),r:rnd(4,7),c:PARTY[i%6],t:0,l:rnd(.8,1.5),flat:true})}}
function startFever(){G.flies=0;G.fever=TUNE.feverHops;if(R)R.fevers++;banner('Frog Fever! Double points');confetti(G.x,G.y);sfx.fever();meter()}
function eat(gold){if(R){R.flies++;if(gold)R.golds++}
  const v=add(gold?8:2);say((gold?'Golden fly +':'Yum +')+v,G.x+34,G.y-10,gold);sfx.slurp();G.chew=.7;if(gold)sfx.gold();if(gold)confetti(G.x,G.y);
  if(G.fever<=0&&++G.flies>=TUNE.feverFlies)startFever();meter()}
function openGift(p){
  p.kind='spots';p.face=true;if(R)R.gifts++;confetti(p.x,p.y-p.r);sfx.gift();
  const o=G.gifts++===0?'bubble':pick(['bubble','points','points','fever','feast']);
  if(o==='bubble'&&!G.bubble){G.bubble=true;sfx.bubble();banner('Bubble! It saves you once')}
  else if(o==='fever'&&G.fever<=0)startFever();
  else if(o==='feast'){banner('Fly feast!');for(let i=1;i<4;i++){const a=G.ps[i-1],b=G.ps[i];b.duck=null;b.fly={x:(a.x+b.x)/2,y:(a.y+b.y)/2,t:i,gold:i===3}}}
  else banner('Surprise +'+add(10))}

function leap(forced){
  const p=G.on;if(!p)return;
  logLeap(p,forced);G.passed=false;G.bonus=[];
  if(!forced&&!G.spring&&G.hops>0&&p.fuse<TUNE.closeCall){G.bonus.push(['Phew! +',3]);if(R)R.close++}
  const T=TWISTS[p.twist];if(T?.bonus&&!forced)G.bonus.push([p.twist[0].toUpperCase()+p.twist.slice(1)+' +',T.bonus]);
  G.spring=0;G.from=p;G.on=null;G.dist=0;G.vx=Math.cos(G.a)*TUNE.leapSpeed;G.vy=Math.sin(G.a)*TUNE.leapSpeed;G.sq=-1;G.flip=!forced&&G.combo>=3?(Math.random()<.5?-1:1):0;ring(G.x,G.y,p.skin[2],.5);if(G.flip)sfx.flip();
  burst(G.x,G.y,['#fff6e3',p.skin[2]],6,90);
  if(forced){say('Too slow!',p.x,p.y-20);popPlanet(p);sfx.pop()}else sfx.leap()}
function popPlanet(p){p.gone=true;burst(p.x,p.y,p.skin,calm?10:26,260)}
function land(p,miss){
  const a=Math.atan2(G.y-p.y,G.x-p.x);
  const skipped=p.n-G.from.n-1;
  if(!G.from.gone)popPlanet(G.from);
  G.ps=G.ps.filter(q=>q.n>=p.n);while(G.ps.length<6)G.ps.push(planet(G.ps.at(-1).n+1,G.ps.at(-1)));
  ring(G.x,G.y,'#fff6e3',miss<p.r*TUNE.bullseye?1.5:.8);if(G.passed&&p.moon)sfx.whoosh();
  G.on=p;G.a=a;p.moon=null;G.flip=0;G.croak=rnd(1.5,4);G.ticks=0;
  if(p.face){sfx.hello();for(let i=0;i<3;i++)heart(p.x+rnd(-20,20),p.y-p.r)}
  p.fly=null;G.sq=1;p.sq=1;G.hops++;G.landed=G.t;p.duck=null;place();
  if(G.ride)G.ride=null;
  let pts=1;logResult(skipped>0?'skip':miss<p.r*TUNE.bullseye?'bull':'land');
  const x2=G.fever>0?2:1;let row=52;
  if(skipped>0){pts+=3*skipped;say('Skipped one! +'+3*skipped*x2,p.x,p.y-p.r-row);row+=26}
  for(const[t,v]of G.bonus){pts+=v;say(t+v*x2,p.x,p.y-p.r-row);row+=26}
  if(miss<p.r*TUNE.bullseye){G.combo++;G.bulls++;const b=Math.min(G.combo,5);pts+=b;say('Bullseye +'+b*x2,p.x,p.y-p.r-26,true);sfx.bull(G.combo);if(!calm){G.shake=5;G.zoom=1;G.stop=.045}burst(G.x,G.y,['#ffcf33','#fff6e3'],10,170)}
  else{G.combo=0;sfx.land()}
  add(pts);if(G.fever>0)G.fever--;meter();
  if(p.kind==='gift')openGift(p);
  if(p.kind==='jelly'){G.spring=.55;p.sq=2.4;if(R)R.jellies++;say('Boing!',p.x,p.y+p.r+34);sfx.boing()}
  const h=HATS.findIndex(q=>q[0]===G.hops);
  if(h>=0){G.hat=h;G.hatT=1;banner('New '+HATS[h][1]+'!',false);confetti(G.x,G.y)}
  if(p.twist)arrive(p);
  if(G.hops%10===0){banner(G.hops+' planets! +'+add(TUNE.milestone*Math.min(5,G.hops/10)));confetti(0,G.cam+60);sfx.gold()}
  hint()}
function arrive(p){
  const T=TWISTS[p.twist],k=p.twist;if(!G.seen[k]){G.seen[k]=true;banner(T.say)}
  if(T.arrive)say((k==='shy'?'Found you! +':'Tiny target! +')+add(T.arrive),p.x,p.y+p.r+34);
  sfx[{wobbly:'wobble',sticky:'stick',speedy:'zoomy',seesaw:'creak',shy:'boo',hot:'sizzle',tiny:'tiny'}[k]]();
  if(k==='sticky')p.life+=.9;
  if(k==='hot'){const w=Math.abs(p.spin),e=-aimError(p)*Math.sign(p.spin);p.life=Math.max(p.life,(e<w*.6?e+TAU:e)/w+.5)} // always time for one good shot
}
// The first tap on a sticky planet only pulls the frog's feet out of the goo.
function pullFree(p){
  p.loose=true;p.looseAt=G.t;G.sq=-1.5;p.sq=1.4;sfx.squelch();burst(G.x,G.y,['#ffc24a','#f59a1b','#ffe08a'],9,110)}
// The bubble catches a lost frog and floats it to the next planet.
function rescue(){
  const p=G.ps.find(q=>q.n===G.from.n+1);p.moon=null;G.bubble=false;G.ride={t:0,x:clamp(G.x,-VW/2,VW/2),y:G.y,p};logResult('saved');if(R)R.saves++;
  banner('Bubble to the rescue!');sfx.saved();ring(G.x,G.y,'#eafcff',1.2)}
function die(why){
  if(G.dead||G.ride)return;if(G.bubble){rescue();return}
  G.dead=true;G.why=why;mode='over';overAt=performance.now()+650;logResult(why==='Bonked by a moon'?'moon':'miss');logEnd(why);sfx.dead();if(why==='Bonked by a moon')sfx.bonk();G.shake=calm?0:10;
  const nb=G.score>best;if(nb){best=G.score;store.set('ribbit2-best',best);sfx.best()}
  setTimeout(()=>{$('why').textContent=nb?'New best!':why;$('final').textContent=G.score;$('sBest').textContent=best;$('sPlanets').textContent=G.hops;$('sBull').textContent=G.bulls;
    $('over').hidden=false;$('over').classList.add('in');$('score').hidden=$('meter').hidden=true},600);hint()}
function hint(){
  const t=paused?'Paused. Tap to carry on':mode==='title'?(best?'Tap to start. Best '+best:'Tap to start'):mode!=='play'?'':G.hops===0?'Tap when the dots hit a planet':G.hops===1?'Leap before the ring runs out':G.hops===2?'Land dead centre for a bullseye':'';
  $('hintText').textContent=t;$('hint').hidden=!t}

// ---------- Input ----------
function tap(){
  if(!ready)return;
  if(paused){paused=false;hint();return}
  if(mode==='title'){mode='play';G.t=0;logRound();$('title').hidden=true;$('score').hidden=false;$('score').textContent='0';$('meter').hidden=false;G.on.fuse=1;hint()}
  else if(mode==='play'){const p=G.on;if(p&&p.twist==='sticky'&&!p.loose&&G.t-G.landed>.1)pullFree(p);else if(p&&!G.spring&&G.t-Math.max(G.landed,p.looseAt||-1)>.16)leap();else if(R)R.skippedTaps++} // ignore an accidental double tap
  else if(performance.now()>overAt+250){reset();mode='play';logRound();$('over').hidden=true;$('over').classList.remove('in');$('score').hidden=$('meter').hidden=false;$('score').textContent='0';hint()}}
cv.addEventListener('pointerdown',e=>{if(e.isPrimary)tap()});
for(const n of['touchstart','touchmove','touchend','gesturestart','dblclick'])cv.addEventListener(n,e=>e.preventDefault(),{passive:false});
for(const n of['pointerup','touchend','click','keydown'])addEventListener(n,wake);
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('keydown',e=>{if((e.code==='Space'||e.code==='ArrowUp'||e.code==='Enter')&&!e.repeat&&e.target!==$('mute')){e.preventDefault();tap()}});
$('mute').onclick=()=>{muted=!muted;store.set('ribbit2-mute',muted?'1':'0');$('mute').setAttribute('aria-pressed',muted);muted?hush():wake()};
document.addEventListener('visibilitychange',()=>{if(document.hidden)hush();if(document.hidden&&mode==='play'){paused=true;if(R)R.pauses++;draft();hint()}});

// Friendly passers-by in the background
const visitor={};
function newVisitor(){const d=Math.random()<.5?-1:1;Object.assign(visitor,{x:-1.4*d,v:.085*d,y:rnd(.2,.55),next:rnd(3,6),trick:0,k:visitor.k==='whale'?'ufo':'whale'})}
newVisitor();visitor.x*=.62;
// ---------- Update ----------
// Idle life: croaks, snores, ring ticks, fever groove and tricks by the passers-by.
function critters(dt){
  const on=mode==='play',p=G.on;
  if(p&&(G.croak-=dt)<0){G.croak=rnd(3.5,7);G.puff=.45;if(on)sfx.ribbit(.55)}
  if(on&&(G.snore-=dt)<0){G.snore=rnd(2.5,4);if(p&&G.ps[1].face)sfx.snore()}
  if(on&&p&&G.hops&&!G.spring&&p.fuse<.35&&(p.fuse*p.life)/.19<(G.ticks||1e9)-1){G.ticks=p.fuse*p.life/.19;sfx.tick(G.ticks%2>1)}
  if(on&&G.fever>0&&(G.beat-=dt)<0){G.beat=.14;const n=G.beatN++%16,b=[0,0,4,0,3,3,5,2][n>>1];
    if(n%2===0)tone(note(b)/4,.13,{type:'triangle',vol:.24});if(n%4===2)noise(.05,5000,7000,.07);if([0,3,6,8,11,14].includes(n))tone(note(b+4),.1,{type:'square',vol:.035})}
  if((visitor.next-=dt)<0){visitor.next=rnd(5,8);visitor.trick=1.3;if(on&&Math.abs(visitor.x)<1)sfx[visitor.k==='whale'?'whale':'meow']()}
  visitor.trick=Math.max(0,visitor.trick-dt)}

function step(dt){
  G.t+=dt;if(G.on)G.slide+=dt; // planets stop sliding while you fly, so the aiming dots never lie
  G.sq*=Math.exp(-9*dt);G.shake*=Math.exp(-9*dt);
  for(const p of G.ps){const da=turn(p,dt);p.rot+=da;if(p===G.on&&!G.spring)G.a+=da;p.sq*=Math.exp(-8*dt);if(p.drift)p.x=p.hx+Math.sin(G.slide*1.1+p.ph)*p.drift;if(p.moon)p.moon.a+=p.moon.w*dt;if(p.fly)p.fly.t+=dt;if(p.duck)p.duck.t+=dt}
  G.hatT*=Math.exp(-5*dt);G.zoom*=Math.exp(-10*dt);G.chew=Math.max(0,G.chew-dt);G.puff=Math.max(0,G.puff-dt);
  for(const q of G.rings)q.t+=dt*2.6;G.rings=G.rings.filter(q=>q.t<1);
  for(const q of G.gone){q.t+=dt;q.vy+=700*dt;q.x+=q.vx*dt;q.y+=q.vy*dt}G.gone=G.gone.filter(q=>q.t<1.6);
  critters(dt);visitor.x+=visitor.v*dt;if(Math.abs(visitor.x)>1.5)newVisitor();
  if(G.on){
    const p=G.on;
    if(G.spring>0){ // jelly: turn the frog toward the next planet, then fling it
      const t=G.ps[1],e=Math.atan2(t.y-p.y,t.x-p.x),d=Math.atan2(Math.sin(e-G.a),Math.cos(e-G.a));t.moon=null;
      G.a+=d*(1-Math.exp(-11*dt));G.spring-=dt;place();
      if(G.spring<=0){G.a=e;place();G.spring=.001;leap();sfx.boing()}
    }else place();
    if(G.on&&!G.spring&&mode==='play'&&G.hops>0){p.fuse-=dt/p.life;if(p.fuse<=0)leap(true)}
  }else if(G.ride){
    const q=G.ride,p=q.p,k=clamp((q.t+=dt)/.95,0,1),e=k*k*(3-2*k);
    G.x=lerp(q.x,p.x,e)+Math.sin(k*9)*14*(1-k);G.y=lerp(q.y,p.y-p.r,e);G.fa=-Math.PI/2+Math.sin(k*9)*.25;
    if(k===1){sfx.burst();land(p,99)}
  }else{
    if(!G.dead)G.parts.push({x:G.x+rnd(-4,4),y:G.y+rnd(-4,4),vx:0,vy:0,r:G.fever>0?8:5,c:G.fever>0?PARTY[(G.t*40|0)%6]:'#fff6e3',t:0,l:.4});
    const n=4;
    for(let i=0;i<n&&!G.on&&!G.ride;i++){
      G.x+=G.vx*dt/n;G.y+=G.vy*dt/n;G.dist+=TUNE.leapSpeed*dt/n;
      if(G.dead)continue;
      for(const p of G.ps){
        if(p===G.from||p.gone)continue;
        const dx=G.x-p.x,dy=G.y-p.y;
        for(let k=0;p.moon&&k<(p.moon.twin?2:1)&&!G.dead;k++){const ma=p.moon.a+k*Math.PI,mx=p.x+Math.cos(ma)*(p.r+34),my=p.y+Math.sin(ma)*(p.r+34);
          const md=Math.hypot(G.x-mx,G.y-my);
          if(md<36&&!G.passed){G.passed=true;if(!calm)G.slowmo=.22;G.bonus.push(['Near miss +',3]);if(R)R.whoosh++}
          if(md<19){G.vx*=-.35;G.vy*=-.35;burst(mx,my,['#fff6e3',INK],12,200);die('Bonked by a moon')}}
        if(G.dead||G.ride)break;
        if(p.fly&&Math.hypot(G.x-p.fly.x,G.y-p.fly.y)<46){const gold=p.fly.gold;G.tongue={x:p.fly.x,y:p.fly.y,t:0};p.fly=null;eat(gold)}
        if(p.duck&&Math.hypot(G.x-p.duck.x,G.y-p.duck.y)<40){const d=p.duck;p.duck=null;G.gone.push({x:d.x,y:d.y,vx:d.x<0?-130:130,vy:-330,t:0});if(R)R.ducks++;say('Quack! +'+add(5),d.x,d.y-20,true);burst(d.x,d.y,['#ffd24a','#fff6e3'],12,190);sfx.duck()}
        if(Math.hypot(dx,dy)<p.r+TUNE.grab){land(p,Math.abs(dx*G.vy-dy*G.vx)/TUNE.leapSpeed);break}
      }
      if(!G.on&&!G.dead&&!G.ride&&(Math.abs(G.x)>VW/2+45||G.dist>720||G.y>G.from.y+230))die('Lost in space')}
  }
  const ty=G.on?G.on.y:G.dead?G.cam:G.ride?G.ride.p.y:Math.min(G.from.y,G.y+60);G.cam+=(ty-G.cam)*(1-Math.exp(-5.5*dt));
  if(G.tongue&&(G.tongue.t+=dt)>.16)G.tongue=null;
  for(const q of G.parts){q.t+=dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z=(q.z||0)+(q.vz||0)*dt;q.vx*=.97;q.vy*=.97;if(q.flat)q.vy+=420*dt}G.parts=G.parts.filter(q=>q.t<q.l);
  for(const q of G.pops)q.t+=dt;G.pops=G.pops.filter(q=>q.t<q.l)}

