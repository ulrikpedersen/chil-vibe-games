// ---------- View: draws the game state G in 3D. Nothing in here changes the rules ----------
import * as THREE from 'three';
import * as L from './level.js';
import {TUNE,trayX} from './game.js';
import {CAST,one} from './cast.js';
import {BEIGE,INK,TAU,clamp,lerp,small,ball,ring,model,at,group,rbox,label,glow,flat,toon,THICK} from './kit.js';
import * as P from './props.js';
import {buildScenery,bigMoon} from './scenery.js';
const sin=Math.sin,cos=Math.cos,PI=Math.PI;
export function makeView(canvas,calm){
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'}),scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(28,1,100,6000);
const sun=new THREE.DirectionalLight('#fff4e0',PI*.74);sun.position.set(-.6,.95,1);scene.add(sun,new THREE.HemisphereLight('#fff','#c9a6ff',PI*.42));
let W=1,Hh=1,viewH=620,viewW=520,tall=true,sharp=Math.min(devicePixelRatio||1,2);
function size(){const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;W=w;Hh=h;tall=h>w*1.05;viewH=Math.max(tall?0:590,(tall?530:0)/(w/h));viewW=viewH*w/h;renderer.setPixelRatio(sharp);renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix()}
new ResizeObserver(size).observe(canvas);size();
const DIST=()=>viewH/2/Math.tan(14*PI/180);

// ----- Sky -----
const sky=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},t:{value:0},x:{value:0},s:{value:1},star:{value:1}},vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`varying vec2 p;uniform vec3 a,b;uniform float t,x,s,star;void main(){vec3 c=mix(b,a,smoothstep(-.35,.95,p.y));vec2 q=p*vec2(s,1.)*9.+vec2(x,0.),i=floor(q),f=fract(q)-.5;float h=fract(sin(dot(i,vec2(12.98,78.23)))*43758.5);
  vec2 o=vec2(fract(h*91.),fract(h*57.))-.5;float d=length(f-o*.7);c+=vec3(1.,.95,.8)*step(.72,h)*smoothstep(.055,.02,d)*(.55+.45*sin(t*2.+h*40.))*smoothstep(-.1,.5,p.y)*star;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`}));
sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
const SKY={meadow:['#2a2468','#ff9a86'],beige:['#a08a72','#f0dfbb'],free:['#1f2c80','#ffb08f']},A=new THREE.Color(),B=new THREE.Color(),moon=bigMoon();scene.add(moon.o);
// ----- Darkness in the cave, with soft holes around whatever glows -----
const holes=Array.from({length:4},()=>new THREE.Vector3()),dark=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{k:{value:0},s:{value:1},L:{value:holes}},vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:'varying vec2 p;uniform float k,s;uniform vec3 L[4];void main(){float a=1.;for(int i=0;i<4;i++){float d=length((p-L[i].xy)*vec2(s,1.))/max(L[i].z,.001);a*=smoothstep(.45,1.1,d);}gl_FragColor=vec4(.014,.008,.05,a*k);\n#include <colorspace_fragment>\n}'}));
dark.frustumCulled=false;dark.renderOrder=40;scene.add(dark);
const set=buildScenery(scene);

// ----- Actors. Everyone from the cast is built once and moved to where they are needed -----
const noLights=o=>{const q=[];o.traverse(x=>x.isLight&&q.push(x));q.forEach(x=>x.parent.remove(x));return o};
const shadow=()=>{const m=new THREE.Mesh(new THREE.CircleGeometry(1,24),new THREE.MeshBasicMaterial({color:INK,transparent:true,opacity:.26,depthWrite:false}));m.rotation.x=-PI/2;return m};
const cast=(id,k,sh=34)=>{const b=CAST.find(c=>c.id===id).build(),o=group(noLights(b.o));b.o.scale.setScalar(k);const s=shadow();s.scale.set(sh,sh*.6,1);s.position.y=1;if(sh)o.add(s);scene.add(o);return{...b,o,in:b.o,s,poked:-99,x:0,y:0,z:0}};
const hero={maren:cast('maren',.9,0),tilly:cast('tilly',.9,0)},heroShadow=shadow();scene.add(heroShadow);
const newts=[cast('newt',.85),cast('newt',.85)],gloria=cast('gloria',.85,40),dustin=cast('dustin',.72,0),wick=cast('wick',.56,0),chester=cast('chester',.72,26),ginger=cast('ginger',.8,0),biscuit=cast('biscuit',.66,24),baron=cast('baron',1.220,46);
for(const a of[biscuit])a.in.children[2]&&0;
const pal={newt:newts[1],gloria,wick,dustin,chester,ginger};
// A little speech bubble over anyone who can be asked again
const again=L.TALKERS.filter(q=>q.pal&&q.key!=='chester').map(q=>{const m=label(44,38,g=>{g.fillStyle='#fff6e3';g.strokeStyle=INK;g.lineWidth=3.500;g.lineJoin='round';g.beginPath();g.roundRect(4,4,36,22,9);g.fill();g.stroke();g.beginPath();g.moveTo(16,25);g.lineTo(19,34);g.lineTo(26,25);g.fill();g.beginPath();g.moveTo(15.500,26.500);g.lineTo(19,34);g.lineTo(27,26.500);g.stroke();g.fillStyle=INK;for(const x of[14,22,30]){g.beginPath();g.arc(x,15,2.600,0,TAU);g.fill()}});m.visible=false;scene.add(m);return{q,m,y:{newt:128,gloria:128,biscuit:86,dustin:112,wick:112}[q.pal]}});
const pests=new Map(),turned=[],buds=L.BUDS.map(([x,y])=>{const b=P.bud();at(b.o,x,y,-14);b.o.scale.setScalar(1.150);scene.add(b.o);return b}),shrooms=L.SHROOMS.map(([x,y])=>{const b=P.shroom();at(b.o,x,y,0);scene.add(b.o);b.hit=-9;return b});
const chests=L.CHESTS.map(c=>{if(c.chester)return null;const b=P.chest();at(b.o,c.x,c.y,-16);scene.add(b.o);return b});
const tray=P.tray(L.TRAY.w),door=P.door(),lever=P.lever(),map=P.mapProp(),hearts=L.HEARTS.map(([x,y])=>{const h=P.heart();at(h,x,y,0);scene.add(h);return h});
at(door,(L.DOOR.x0+L.DOOR.x1)/2,L.DOOR.y0,0);at(lever,L.SWITCH.x,L.SWITCH.y,-22);scene.add(tray,door,lever,map);
const gates=[L.ARENA[0]-20,L.ARENA[1]+20].map(x=>{const g=model([0,1,2,3,4].map(i=>[rbox(34,46,90,4),i%2?'#fff3dc':'#d8343a',[0,23+i*48,0]]),THICK);at(g,x,-400,0);scene.add(g);return g});
// Giggles are many, so they share one drawing call each for body and outline
const gig=model(P.giggleParts()),gN=L.GIGGLES.length+40,gMesh=gig.children.map(c=>{const m=new THREE.InstancedMesh(c.geometry,c.material.isShaderMaterial?inkInst(c.material):c.material,gN);m.frustumCulled=false;scene.add(m);return m});
function inkInst(m){const q=m.clone();q.vertexShader='uniform float t;void main(){vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);p.xyz+=normalize(normalMatrix*mat3(instanceMatrix)*normal)*t;gl_Position=projectionMatrix*p;}';return q}
const bolts=Array.from({length:6},()=>{const g=group(model([[P.starGeo(13,4),'#ffe27a']],undefined,flat),glow('#ffd66b',90));g.visible=false;scene.add(g);return g}),waves=Array.from({length:6},()=>{const g=P.wave();g.visible=false;scene.add(g);return g});
const burst=new THREE.Mesh(new THREE.TorusGeometry(1,.07,8,40),new THREE.MeshBasicMaterial({color:'#ffd66b',transparent:true}));burst.visible=false;scene.add(burst);let burstT=9;
// Bits: one pool of little balls for every puff of dust, spark and ink
const N=170,bits=Array.from({length:N},()=>({t:9,l:1})),bMat=toon(),bMesh=new THREE.InstancedMesh(new THREE.SphereGeometry(1,9,7),bMat,N);bMesh.frustumCulled=false;scene.add(bMesh);const col=new THREE.Color(),m4=new THREE.Matrix4(),q0=new THREE.Quaternion(),v0=new THREE.Vector3(),v1=new THREE.Vector3(),eu=new THREE.Euler();let bi=0;
function puff(x,y,n,cols,{v=180,up=60,size=6,life=.6,fall=300,z=20}={}){for(let i=0;i<n;i++){const a=Math.random()*TAU,s=v*(.4+Math.random()*.8),b=bits[bi=(bi+1)%N];Object.assign(b,{x,y,z:z+Math.random()*20,vx:cos(a)*s,vy:sin(a)*s+up,f:fall,s:size*(.6+Math.random()*.8),t:0,l:life*(.7+Math.random()*.6)});bMesh.setColorAt(bi,col.set(cols[i%cols.length]))}bMesh.instanceColor.needsUpdate=true}
// Comic words
const words=new Map(),shown=[];
function word(text,x,y,color='#fff6e3',s=1){let w=words.get(text+color);if(!w){w=label(190,56,g=>{g.font='400 38px Caprasimo,Georgia,serif';g.lineJoin='round';g.lineWidth=10;g.strokeStyle=INK;g.strokeText(text,95,30);g.fillStyle=color;g.fillText(text,95,30)},{depthTest:false});w.renderOrder=45;scene.add(w);words.set(text+color,w)}w.visible=true;const i=shown.findIndex(q=>q.w===w);if(i>=0)shown.splice(i,1);shown.push({w,x,y,t:0,s})}

const trail=[];let cam={x:L.START,y:60,base:0},shake=0,castPop=0,turn=.9,run=0,lastHero='maren',landed=0,clock=0,wonSeen=0,poof={};
function reset(G){trail.length=0;cam.x=G.p.x;cam.y=cam.base=G.p.y;for(const v of pests.values())scene.remove(v.o);pests.clear();for(const q of turned.splice(0))scene.remove(q.o);wonSeen=0;for(const a of[dustin,wick,chester,baron,gloria,ginger,biscuit,...newts])a.poked=-99}
const poke=(a,lead=0)=>{if(clock-a.poked>2)a.poked=clock-lead};

function events(G){const p=G.p;for(const[k,x,y,z]of G.ev){
  if(k==='land')puff(x,y+3,Math.min(8,z/110|0),['#fff3dc','#e9dcc3'],{v:90,up:20,size:6,fall:60});
  else if(k==='jump')puff(x,y+3,4,['#fff3dc'],{v:60,up:10,size:5,fall:40});
  else if(k==='sneeze'){dustin.poked=clock-.98;puff(x,y-4,16,['#fff6e0','#e9dcc3','#d8c8ae'],{v:170,up:-90,size:10,life:.7,fall:-60});word('ACHOO!',x+10,y-14,'#ffe27a',1.100)}
  else if(k==='boing'){puff(x,y,8,['#ffc93c','#3f9f8a','#ff8fb5'],{size:6});word('BOING!',x-30,y+50,'#ffb3c8',.9)}
  else if(k==='shroom'){shrooms[0].hit=clock;puff(x,y+50,12,['#35d0c0','#d6fff4'],{v:210,up:120});word('BOING!',x,y+110,'#9ffff0')}
  else if(k==='swap'){puff(x,y,14,G.hero==='maren'?['#8fa5f0','#dfe6ff','#ffe27a']:['#ffc93c','#ff8fb5','#3f9f8a'],{v:190,up:30,size:8});castPop=0}
  else if(k==='bolt')puff(x,y,5,['#ffe27a','#fff6e3'],{v:110,up:20,size:4,life:.35});
  else if(k==='burst'){burstT=0;puff(x,y,18,['#ffc93c','#3f9f8a','#ff8fb5','#fff3dc'],{v:330,up:20,size:7,life:.5,fall:60})}
  else if(k==='fizz')puff(x,y,6,['#ffe27a'],{v:90,size:4,life:.35});
  else if(k==='zapped'){puff(x,y+10,18,['#fff6e3','#dfe6ff','#ffc9d6'],{v:190,up:40,size:11,life:.5,fall:0});const o=P.TURNED[z%4]();o.scale.setScalar(.95);scene.add(o);turned.push({o,x,y:y-10,vy:330,t:0,floor:null});}
  else if(k==='stomp')word('BOP!',x,y+50,'#ffe27a');
  else if(k==='giggle')puff(x,y,6,['#ffe27a','#fff6e3'],{v:130,up:40,size:4,life:.4});
  else if(k==='heart')puff(x,y,12,['#ff6f8f','#ffc9d6'],{v:130,up:70,size:6});
  else if(k==='hurt'){shake=.3;puff(x,y,10,['#ff6f8f','#fff6e3'],{v:200})}
  else if(k==='bloom'){puff(x,y,22,['#ff6f8f','#ffd23f','#ff9dbd','#57d39b'],{v:230,up:70,size:7,life:.8});word('Hee hee!',x,y+70,'#ffc9d6',.9)}
  else if(k==='chest')puff(x,y,14,['#ffe27a','#ffc93c'],{v:170,up:130});
  else if(k==='hoot'){puff(x,y,16,['#b9a8ff','#ffe9a0','#fff'],{v:170,up:60});word('Hoot!',x,y+60,'#d8c8ff',1.100);poof[z]=clock}
  else if(k==='join')puff(x,y,16,['#ffe27a','#fff6e3','#8fa5f0'],{v:170,up:50,size:8});
  else if(k==='save')word('Delivered!',x,y+40,'#c9ffe9');
  else if(k==='talk'){const a={dustin,wick,gloria,chester,ginger,biscuit,baron}[x];if(a&&x!=='baron'&&x!=='ginger')poke(a);if(x==='newt')newts.forEach(n=>Math.abs(n.x-p.x)<200&&poke(n))}
  else if(k==='stamp'){shake=.45;puff(x,y+8,18,['#d8343a','#fff3dc','#e9d2a8'],{v:260,up:60,size:8});baron.land=clock;word('DENIED',x,y+185,'#ff8a7a',1.200)}
  else if(k==='clink')word('Rejected!',x,y+70,'#ffe9c4',.9);
  else if(k==='thump'){shake=.4;baron.ouch=clock;puff(x,y,26,['#ff6f8f','#ffd23f','#8fa5f0','#57d39b','#fff6e3'],{v:330,up:80,size:9,life:.8});word('WHIMSY!',x,y+80,'#ffe27a',1.200)}
  else if(k==='won')wonSeen=clock;
  else if(k==='back'||k==='fell'){if(k==='back'){cam.x=p.x;cam.y=cam.base=p.y}trail.length=0;puff(p.x,p.y+50,14,['#fff6e3','#dfe6ff'],{size:9})}}}

function place(a,x,y,z,ry=0){a.x=x;a.y=y;a.z=z;const vis=Math.abs(x-cam.x)<viewW/2+170&&Math.abs(y-cam.y)<viewH;a.o.visible=vis;if(vis){a.o.position.set(x,y,z);a.in.rotation.y=ry;a.tick(clock+(a.in.id%7),clock-a.poked)}return vis}

// Tilly's curls sit on springs: they lag behind when she rises, float when she drops and wobble when she lands. They never turn.
const boing=[[21,.2],[24,.2],[19,.28]].map(([w,z])=>({w,z,y:0,v:0}));
function curls(parts,y,ca,dt){parts.forEach((q,i)=>{const b=boing[i];if(Math.abs(b.y-y)>160){b.y=y;b.v=0}
  for(let n=Math.ceil(dt*120),h=dt/n;n-->0;){b.v+=((y-b.y)*b.w*b.w-2*b.z*b.w*b.v)*h;b.y+=b.v*h}
  const o=Math.tanh((b.y-y)/11),k=1+ca*(i<2?.45:.15);q.position.y=o*(i<2?8:4);q.scale.y*=k*(1-o*.16);q.scale.x*=k*(1+o*.1);q.scale.z*=k*(1+o*.1)})}

function drawHero(G,dt){const p=G.p,h=hero[G.hero],r=h.rig,c=G.hero;
  for(const k in hero)hero[k].o.visible=k===c;if(lastHero!==c){lastHero=c;castPop=0}castPop+=dt;
  const cheer=G.done>0,spd=Math.abs(p.vx)/TUNE.run,air=!p.on;turn=lerp(turn,cheer?0:p.face*(air||spd>.1?1.020:.62),1-Math.exp(-dt*16));run+=p.vx*p.face*dt*.0385*(c==='tilly'?1.250:1);
  h.o.position.set(p.x,p.y+(cheer?Math.abs(sin(clock*6))*26:0),0);h.in.rotation.set(0,turn,0);h.tick(clock,99);
  const wk=air?0:Math.min(1,spd),s=sin(run),pop=1+Math.max(0,.35-castPop)*sin(castPop*26)*.8,land=p.landT<.25&&!air?sin(p.landT/.25*PI)*.16*(1-wk*.5):0,st=air?clamp(p.vy/5200,-.09,.12):0;
  r.top.position.y=0;h.in.scale.set(.9*(1-st+land)*pop,.9*(1+st-land)*(2-pop),.9*(1-st+land)*pop);h.in.rotation.x=0;
  r.legs.forEach((l,i)=>{const m=i?1:-1;l.rotation.x=air?(p.vy>0?(i?.9:-.35):(i?.45:-.55)):s*m*.95*wk;});
  r.top.position.y+=wk*Math.abs(cos(run))*4.500;r.top.rotation.x=wk*.13+(air?-.06:0);
  const ca=p.castT<.3?sin(Math.min(1,p.castT/.3)*PI):0;
  r.L.rotation.x=-s*-.9*wk;r.R.rotation.x=-s*.9*wk;if(air){r.L.rotation.z-=.75+(p.vy<0?.5:0);r.R.rotation.z+=.75+(p.vy<0?.5:0)}
  if(c==='maren')r.R.rotation.x-=ca*1.900;else{r.L.rotation.z-=ca*1.300;r.R.rotation.z+=ca*1.300;curls(r.curls,p.y+r.top.position.y*2.200,ca,dt)}
  r.hang.forEach((q,i)=>{q.rotation.x=-wk*.25+clamp(-p.vy/2600,-.3,.4);q.rotation.z+=sin(run*2+i)*.06*wk});if(cheer){r.L.rotation.z=-1.900;r.R.rotation.z=1.900}
  h.in.visible=!(p.inv>0&&p.inv<TUNE.safe-.1&&sin(clock*38)>.35);
  let g=-999;for(const q of L.GROUND)if(p.x>q[0]-10&&p.x<q[1]+10&&q[2]<=p.y+3)g=Math.max(g,q[2]);for(const q of L.LEDGES)if(p.x>q[0]&&p.x<q[1]&&q[2]<=p.y+3)g=Math.max(g,q[2]);if(p.ride==='tray'||p.ride==='cushion')g=p.y;
  heroShadow.visible=g>-900;const sh=clamp(1-(p.y-g)/420,.35,1);heroShadow.position.set(p.x,g+1.500,0);heroShadow.scale.set(30*sh,18*sh,1);
  trail.unshift([p.x,p.y,p.on,dt]);if(trail.length>150)trail.pop()}
const behind=s=>{let a=0;for(const q of trail){a+=q[3];if(a>=s)return q}return trail.at(-1)};

function draw(G,dt,playing){
  clock+=dt;const p=G.p,t=clock,wonT=G.won?t-wonSeen:0;events(G);drawHero(G,dt);
  // Camera: look where you're going, follow the floor, stay out of the walls
  const look=G.done?0:p.face*(tall?52:110),fx=G.fight&&!G.won?clamp(p.x+(G.baron.x-p.x)*.28,p.x-viewW*.32,p.x+viewW*.32):p.x+look+p.vx*.1;cam.x=lerp(cam.x,Math.max(fx,-420+viewW*.5-90),1-Math.exp(-dt*3.400));
  if(p.on||p.y<cam.base||p.y>cam.base+170)cam.base=lerp(cam.base,p.on||p.y<cam.base?p.y:p.y-170,1-Math.exp(-dt*(p.on?4:7)));
  const D=DIST(),lift=viewH*(tall?.115:.235);cam.y=Math.max(cam.base,-60)+lift;shake=Math.max(0,shake-dt);const sk=calm?0:shake*18;
  camera.position.set(cam.x+sin(t*70)*sk,cam.y+viewH*.05+cos(t*83)*sk,D);camera.lookAt(cam.x+sin(t*70)*sk,cam.y,0);camera.updateMatrixWorld();
  // Colours: meadow, then beige, then everything back again
  const bk=G.won?0:clamp((cam.x-L.BEIGE+120)/420,0,1),fk=G.won?clamp(wonT/1.600,0,1):0,u=sky.material.uniforms;
  A.set(SKY.meadow[0]).lerp(col.set(SKY.beige[0]),G.won?1-fk:bk).lerp(col.set(SKY.free[0]),fk);B.set(SKY.meadow[1]).lerp(col.set(SKY.beige[1]),G.won?1-fk:bk).lerp(col.set(SKY.free[1]),fk);
  u.a.value.copy(A);u.b.value.copy(B);u.t.value=t;u.x.value=cam.x*.0009;u.s.value=W/Hh;u.star.value=1-(G.won?1-fk:bk)*.85;BEIGE.value.set(L.BEIGE,G.baron.x,G.won?Math.max(0,wonT)*1500:-100);
  moon.set(!!G.won&&wonT>.6);const mz=(D+2100)/D;moon.o.position.set(cam.x+viewW*mz*(tall?.19:.3),cam.y+viewH*mz*(tall?.285:.3)+sin(t*.5)*10,-2100);moon.o.scale.setScalar(tall?1.500:1.350);moon.o.rotation.z=sin(t*.4)*.05;

  // Companions trail along behind
  if(!G.dustin)place(dustin,L.DUSTIN.x,L.DUSTIN.y,-34);else if(G.done)party('dustin');else{const q=behind(.26)||[p.x,p.y];dustin.fx=lerp(dustin.fx??q[0],q[0]-p.face*52,1-Math.exp(-dt*7));dustin.fy=lerp(dustin.fy??q[1],q[1]+54+sin(t*2.500)*6,1-Math.exp(-dt*7));if(place(dustin,dustin.fx,dustin.fy,-40,p.face*.5))dustin.in.scale.setScalar(.5)}
  if(!G.wick)place(wick,L.WICK.x,L.WICK.y,-30);else if(G.done)party('wick');else{const q=behind(.42)||[p.x,p.y,1];wick.fx=lerp(wick.fx??q[0],q[0]-p.face*30,1-Math.exp(-dt*9));wick.fy=lerp(wick.fy??q[1],q[1],1-Math.exp(-dt*14));const mv=Math.abs(p.vx)>40&&q[2];place(wick,wick.fx,wick.fy+(mv?Math.abs(sin(t*13))*11:0),-26,p.face*.6);wick.in.scale.setScalar(.47)}
  newts.forEach((n,i)=>{if(i&&G.won)return;let b=null;L.NEWT.forEach((s,j)=>{if(j%2===i&&(!b||Math.abs(s.x-p.x)<Math.abs(b.x-p.x)))b=s});place(n,b.x,b.y,-52,clamp((p.x-b.x)/260,-.6,.6))});
  if(!G.won){let b=L.GLORIA[0];for(const s of L.GLORIA)if(Math.abs(s.x-p.x)<Math.abs(b.x-p.x))b=s;place(gloria,b.x,b.y,-40)}
  place(chester,L.CHESTS[1].x,L.CHESTS[1].y,-20);if(!G.chests[1]&&chester.o.visible)chester.tick(5.3+(t%1)*.1,99);
  if(G.won&&Math.abs(p.x-L.CUSHION.x)>1500)for(const[k]of L.PARTY)if(!['dustin','wick'].includes(k))party(k);
  if(!G.won){place(ginger,L.CUSHION.x,G.cushion-19,-4);if(p.ride==='cushion')ginger.tick(t,1.500-.0001);ginger.in.position.y=p.ride==='cushion'?-32:0;ginger.in.position.z=-22}
  const bs=G.door?[L.SWITCH.x,L.SWITCH.y+16,-18]:[L.SWITCH.x-62,L.SWITCH.y,-38];place(biscuit,...bs);lever.position.y=L.SWITCH.y-(G.door?7:0);door.position.y=lerp(door.position.y,G.door?L.DOOR.y0-620:L.DOOR.y0,1-Math.exp(-dt*3));door.visible=Math.abs(cam.x-5025)<viewW;
  set.was[0].visible=!!G.dustin;set.was[1].visible=!!G.wick;for(const{q,m,y}of again){m.visible=!!G.said[q.key]&&G.say?.key!==q.key&&(!q.when||!!q.when(G))&&Math.abs(q.x-cam.x)<viewW/2+60;if(m.visible)m.position.set(q.x+(q.pal==='biscuit'&&!G.door?-62:0),q.y+y+sin(t*3+q.x)*4,-20)}
  map.visible=!G.map;map.position.set(L.MAP.x,L.MAP.y+sin(t*2.500)*6,0);map.rotation.y=sin(t*1.300)*.5;
  tray.position.set(trayX(G),L.TRAY.y,0);tray.rotation.z=sin(t*1.700)*.015;

  // Pests, and what they turn into
  for(const v of pests.values())v.seen=false;
  for(const e of G.pests){if(e.dead||Math.abs(e.x-cam.x)>viewW/2+120)continue;let v=pests.get(e);if(!v){if(e.k==='bat'){const o=one(['#d8343a','#3f6fd1','#2fa866'][e.hue],[.45,-.3,.3][e.hue]);o.scale.setScalar(1.050);v={o,bat:o}}else{const s=P.stapler();s.o.scale.setScalar(.95);v={o:s.o,s}}scene.add(v.o);pests.set(e,v)}v.seen=true;
    if(v.bat){const f=sin(t*(e.mode==='swoop'?17:10)+e.hx)*(e.mode==='aim'?.9:.6);at(v.o,e.x+(e.mode==='aim'?sin(t*50)*3:0),e.y+20,0);v.bat.wings[0].rotation.y=f+.15;v.bat.wings[1].rotation.y=-f-.15;v.o.rotation.z=sin(t*2+e.hx)*.1}
    else{at(v.o,e.x,e.y,0);v.s.tick(t+e.a);v.o.rotation.y=lerp(v.o.rotation.y,e.dir>0?-.35:PI+.35,.14)}}
  for(const[e,v]of pests)if(!v.seen){scene.remove(v.o);pests.delete(e)}
  for(let i=turned.length;i--;){const q=turned[i];q.t+=dt;if(q.floor==null){q.floor=-999;for(const g of L.GROUND)if(q.x>g[0]&&q.x<g[1]&&g[2]<=q.y+30)q.floor=Math.max(q.floor,g[2])}q.vy-=1100*dt;q.y+=q.vy*dt;if(q.y<q.floor){q.y=q.floor;q.vy=q.vy<-120?-q.vy*.45:0}at(q.o,q.x,q.y,-8);q.o.rotation.y=sin(q.t*3)*.5;q.o.rotation.z=sin(q.t*9)*.15*Math.exp(-q.t);const k=Math.min(1,q.t/.15)*clamp((7-q.t)/.4,.001,1);q.o.scale.setScalar(.95*k);if(q.t>7||q.y<-500){scene.remove(q.o);turned.splice(i,1)}}
  // The Baron
  {const b=G.baron,up=G.won||G.fight||p.x>6700;baron.o.visible=up;if(up){const a=b.mode,c=a==='crouch'?clamp(1-b.w/.42,0,1):0,ld=t-(baron.land??-9),ou=t-(baron.ouch??-9);at(baron.o,b.x,a==='beaten'?60:b.y,-6);baron.tick(t,99);const q=c*.24+(ld<.5?sin(ld*20)*.24*Math.exp(-ld*7):0)+(ou<.8?sin(ou*24)*.2*Math.exp(-ou*5):0);baron.in.scale.set(1.220*(1+q),1.220*(1-q),1.220*(1+q));
    baron.in.rotation.set(0,clamp((p.x-b.x)/300,-.6,.6)*(a==='dizzy'?0:1),a==='dizzy'?sin(t*5)*.13:a==='leap'?clamp(-b.vx/1800,-.2,.2):a==='beaten'?sin(t*3)*.05:0);baron.s.position.y=61-baron.o.position.y;baron.s.scale.setScalar(1);baron.s.scale.set(50,30,1)}}
  waves.forEach((w,i)=>{const q=G.waves[i];w.visible=!!q;if(q){at(w,q.x,60,4);w.scale.setScalar(Math.min(1,q.t*3+.15)*(1+sin(t*22)*.06));w.rotation.y=q.d<0?PI:0;w.rotation.z=-q.d*.18}});
  gates.forEach((g,i)=>{const up=G.fight&&!G.won;g.position.y=lerp(g.position.y,up?60:-420,1-Math.exp(-dt*6));g.visible=g.position.y>-300});
  // Small things
  let n=0;const inst=(x,y,s,a,z=0)=>{if(n>=gN)return;m4.compose(v0.set(x,y,z),q0.setFromEuler(eu.set(0,sin(a)*.6,sin(a*1.300)*.14)),v1.setScalar(s));gMesh[0].setMatrixAt(n,m4);gMesh[1].setMatrixAt(n,m4);n++};
  L.GIGGLES.forEach(([x,y],i)=>{if(!G.got[i]&&Math.abs(x-cam.x)<viewW/2+60)inst(x,y+sin(t*3+x*.02)*5,1,t*2+x*.01)});for(const g of G.loose)inst(g.x,g.y,.9,t*9+g.vx);gMesh.forEach(m=>{m.count=n;m.instanceMatrix.needsUpdate=true});
  bolts.forEach((g,i)=>{const b=G.bolts[i];g.visible=!!b;if(b){at(g,b.x,b.y,4);g.rotation.z=-t*14;if(Math.random()<.6)puff(b.x,b.y,1,['#ffe27a','#fff6e3','#8fa5f0'],{v:40,up:0,size:4,life:.35,fall:60})}});
  burstT+=dt;burst.visible=burstT<.32;if(burst.visible){const k=burstT/.32;at(burst,p.x,p.y+45,8);burst.scale.setScalar(30+TUNE.burst.r*k);burst.material.opacity=1-k}
  buds.forEach((b,i)=>{b.o.visible=Math.abs(L.BUDS[i][0]-cam.x)<viewW/2+80;if(b.o.visible)b.tick(t,G.buds[i]?G.t-G.buds[i]:1e9)});shrooms.forEach(s=>s.tick(t,t-s.hit));chests.forEach((c,i)=>c&&c.tick(t,G.chests[i]?G.t-G.chests[i]:0));
  hearts.forEach((h,i)=>{h.visible=!G.hp[i];h.position.y=L.HEARTS[i][1]+sin(t*3+i)*5;h.scale.setScalar(1+sin(t*5)*.07);h.rotation.y=sin(t*1.500)*.5});
  set.owl.rotation.y=lerp(set.owl.rotation.y,G.hoots.owl?0:-1.400,1-Math.exp(-dt*5));set.owl.rotation.z=G.hoots.owl?sin(t*2)*.2:0;const cz=G.hoots.circle;set.circle.ring.opacity=cz?.95:.45+sin(t*2)*.15;set.circle.beam.opacity=cz?.6+sin(t*4)*.2:0;
  const lx=G.wick?wick.fx:p.x;for(const g of set.ghosts){const o=G.wick?clamp(1.500-Math.hypot(g.x-p.x,(g.y-p.y)*.7)/260,.1,1):.1;g.mats[0].opacity=o*.85;g.mats[1].opacity=o;g.g.position.y=g.y-7+sin(t*2+g.x)*1.500}
  bits.forEach((b,i)=>{b.t+=dt;if(b.t<b.l){b.vy-=b.f*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=1-2.500*dt;const k=b.t/b.l;m4.makeScale(...Array(3).fill(b.s*(k<.15?k/.15:1-(k-.15)/.85))).setPosition(b.x,b.y,b.z)}else m4.makeScale(0,0,0);bMesh.setMatrixAt(i,m4)});bMesh.instanceMatrix.needsUpdate=true;
  for(let i=shown.length;i--;){const q=shown[i];q.t+=dt;const k=q.t/.95;if(k>=1){q.w.visible=false;shown.splice(i,1);continue}q.w.position.set(q.x,q.y+k*26,90);q.w.scale.setScalar(q.s*(k<.15?k/.15*1.150:1)*.95);q.w.rotation.z=.09;q.w.material.opacity=clamp((1-k)*4,0,1)}
  // Darkness
  const dk=clamp((cam.x-L.CAVE[0]+60)/240,0,1)*clamp((L.CAVE[1]+70-cam.x)/200,0,1);dark.visible=dk>0;if(dark.visible){dark.material.uniforms.k.value=dk*(G.wick?.9:.94);dark.material.uniforms.s.value=W/Hh;const hole=(i,x,y,r)=>{v0.set(x,y,0).project(camera);holes[i].set(v0.x,v0.y,r/viewH*2)};
    hole(0,p.x,p.y+60,G.wick?330+sin(t*9)*5:205);hole(1,L.SHROOMS[0][0],60,150);hole(2,L.HOOTS[2].x,460,G.hoots.circle?170:70);hole(3,L.MAP.x,L.MAP.y,G.map?1:90)}
  G.ev.length=0;renderer.render(scene,camera)}
function party(k){const s=L.PARTY.find(q=>q[0]===k),a=pal[k];if(clock-a.poked>4+s[1]%5)a.poked=clock;a.in.scale.setScalar({newt:.85,gloria:.85,wick:.62,dustin:.72,chester:.72,ginger:.8}[k]);a.in.position.set(0,0,0);place(a,s[1],60,k==='ginger'?-10:-50)}
// Draw everything once behind the title, so nothing stutters the first time it appears
function warm(){const v=[];scene.traverse(o=>{v.push([o,o.visible,o.frustumCulled]);o.visible=true;o.frustumCulled=false});renderer.compile(scene,camera);renderer.render(scene,camera);for(const[o,a,b]of v){o.visible=a;o.frustumCulled=b}}
return{draw,reset,warm,hero,camera,lower(){if(sharp>1){sharp=Math.max(1,sharp-.5);size()}},get sharp(){return sharp},renderer}}
