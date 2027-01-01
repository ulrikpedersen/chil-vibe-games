// ---------- View: shows the game state G in 3D with three.js ----------
// The rules run on a flat plane (x right, y DOWN, as in game.js). Here that plane is z=0 with y UP,
// so a game point (x,y) is drawn at (x,-y,0). Nothing in this file changes the rules.
const THREE_URL='https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js';
const EYE=1250; // camera distance: bigger is flatter
async function startView(){
const THREE=await import(THREE_URL),M=makeModels(THREE);
const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(36,1,50,4000);
const sun=new THREE.DirectionalLight('#fff4e0',Math.PI*.72);sun.position.set(-.6,.95,1);scene.add(sun,new THREE.HemisphereLight('#ffffff','#c9a6ff',Math.PI*.4));
const Z=new THREE.Vector3(0,0,1),UP=new THREE.Vector3(0,1,0),v1=new THREE.Vector3(),v2=new THREE.Vector3(),q1=new THREE.Quaternion(),m4=new THREE.Matrix4(),col=new THREE.Color();
const ease=k=>k*k*(3-2*k),put=(o,x,y,z=0)=>o.position.set(x,-y,z);

let halfH=422,halfW=195,sharp=Math.min(devicePixelRatio||1,2);
function size(){W=innerWidth;H=innerHeight;S=Math.min(W/VW,H/640);halfH=H/S/2;halfW=W/S/2;renderer.setPixelRatio(sharp);renderer.setSize(W,H,false);camera.aspect=W/H;camera.fov=2*Math.atan(halfH/EYE)*180/Math.PI;camera.updateProjectionMatrix()}
addEventListener('resize',size);size();

// ----- Sky, stars, clouds and a far-off ringed giant -----
const sky=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{a:{value:new THREE.Vector3()},b:{value:new THREE.Vector3()},fever:{value:0},t:{value:0},shape:{value:1}},
  vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`varying vec2 p;uniform vec3 a,b;uniform float fever,t,shape;void main(){vec3 c=mix(b,a,p.y*.5+.5);vec2 q=(p-vec2(0.,-.4))*vec2(shape,1.);
    float k=fract(atan(q.y,q.x)/6.2831853*10.+t*.4),ray=smoothstep(0.,.02,k)*smoothstep(.5,.48,k);gl_FragColor=vec4(mix(c,vec3(1.,.95,.69),ray*.24*fever),1.);}`}));
sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
const starMat=new THREE.MeshBasicMaterial({transparent:true,opacity:.8}),starMesh=new THREE.InstancedMesh(M.small,starMat,46);starMesh.frustumCulled=false;scene.add(starMesh);
const stars=Array.from({length:46},()=>({x:rnd(-1,1),y:Math.random(),r:rnd(2,5)}));
const cloudMat=M.toon(),clouds=Array.from({length:8},(_,i)=>{const o=M.cloud(cloudMat),k=rnd(0,1);o.scale.setScalar(rnd(.8,1.6));o.position.set(rnd(-1,1),0,-330-k*420);scene.add(o);return{o,x:rnd(-1,1),y:i/8+rnd(-.04,.04),v:rnd(-6,6)}});
const giantMat=M.toon(),giantRing=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,transparent:true,opacity:.5}),giant=M.group(new THREE.Mesh(M.planetBall,giantMat),new THREE.Mesh(new THREE.RingGeometry(1.35,1.85,64),giantRing));giant.children[1].rotation.x=-1.25;giant.scale.setScalar(190);giant.rotation.z=.35;scene.add(giant);
const mixSky=(()=>{const c=[0,1,2,3].map(()=>[0,0,0]);return()=>{const q=Math.max(0,-G.cam/220/12),i=q|0,f=clamp((q-i-.8)*5,0,1),A=SKIES[i%5],B=SKIES[(i+1)%5];A.forEach((a,j)=>a.forEach((v,k)=>c[j][k]=lerp(v,B[j][k],f)/255));return c}})();
const wrap=(v,h)=>((v%h)+h)%h;
function drawSky(t){
  const c=mixSky(),u=sky.material.uniforms,cy=camera.position.y;u.a.value.set(...c[0]);u.b.value.set(...c[1]);u.t.value=calm?0:t;u.shape.value=W/H;u.fever.value+=((G.fever>0?1:0)-u.fever.value)*.08;
  starMat.color.setRGB(...c[3],THREE.SRGBColorSpace);cloudMat.color.setRGB(...c[2],THREE.SRGBColorSpace);giantMat.color.setRGB(...c[0].map((v,i)=>lerp(lerp(v,c[3][i],.5),c[1][i],.35)),THREE.SRGBColorSpace);giantRing.color.setRGB(...c[3].map((v,i)=>lerp(v,c[1][i],.45)),THREE.SRGBColorSpace);
  const k=(EYE+1400)/EYE,h=halfH*2.3*k;stars.forEach((s,i)=>{m4.makeScale(s.r,s.r,s.r).setPosition(s.x*halfW*k,cy+wrap(s.y*h-cy*.12,h)-h/2,-1400);starMesh.setMatrixAt(i,m4)});starMesh.instanceMatrix.needsUpdate=true;
  for(const q of clouds){const d=-q.o.position.z,k=(EYE+d)/EYE,h=halfH*2*k+260;q.o.position.x=q.x*(halfW*k+20)+Math.sin(t*.1+q.y*9)*q.v*3;q.o.position.y=cy+wrap(q.y*h-cy*.5,h)-h/2}
  const g=(EYE+1100)/EYE;giant.position.set(halfW*.62*g,cy+halfH*(.42+Math.sin(G.cam/2640)*.12)*g,-1100);giant.children[0].rotation.y=t*.05}

// ----- Planets: one view per planet in G.ps -----
const views=new Map(),TILT=[.05,.62,.3,-.3,.5,0,.4];
function build(p){
  const o=new THREE.Group(),sq=new THREE.Group(),spin=new THREE.Group(),r=p.r,v={o,sq,spin,kind:p.kind,props:[]};o.add(sq);sq.add(spin);
  const geo=p.kind==='craters'||p.kind==='tiny'?M.craterBall:M.planetBall,shape=new THREE.Mesh(geo,M.skinFor(p.skin,p.kind)),ink=new THREE.Mesh(M.planetBall,M.THICK);shape.scale.setScalar(r);ink.scale.setScalar(r);spin.add(shape,ink);
  const stand=(m,x,y,z,s=1)=>{v1.set(x,y,z).normalize();m.position.copy(v1).multiplyScalar(r-1);m.quaternion.setFromUnitVectors(UP,v1);m.scale.setScalar(s);spin.add(m);return m};
  p.props.forEach((q,i)=>{const t=p.face?TILT[i]-.55:TILT[i],m=stand(M.prop(q.t),Math.cos(q.a)*Math.cos(t),-Math.sin(q.a)*Math.cos(t),Math.sin(t));v.props.push({m,a:q.a,t,k:1})});
  if(p.kind==='pond'){stand(M.lily(),-.25,.1,1,1.15);stand(M.lily(),.3,-.2,1,1.35);stand(M.lily(),.1,.34,1,.8);stand(M.lotus(),.33,-.16,.97,1.3)}
  if(p.kind==='sticky'){const g=M.goo();g.scale.setScalar(r);spin.add(g)}
  if(p.kind==='speedy'){v.streaks=M.streaks();v.streaks.scale.setScalar(r);o.add(v.streaks)}
  if(p.kind==='hot')for(let i=0;i<8;i++){const a=i*TAU/8+.2,t=i%2?.3:-.1;v.props.push({m:stand(M.prop('flame'),Math.cos(a)*Math.cos(t),-Math.sin(a)*Math.cos(t),Math.sin(t)),a,t,k:1,flame:i+1})}
  if(p.kind==='gift'){v.bow=M.bow();v.bow.position.y=r;sq.add(v.bow)}
  if(p.face||p.kind==='jelly'){v.face=M.face();v.face.scale.setScalar(r);sq.add(v.face)}
  if(p.kind==='shy'){v.fade=M.fader();v.fade.wrap(sq);v.seenness=1}
  if(p.moon?.twin)o.add(v.moon2=M.moon());
  if(p.moon){v.moon=M.moon();v.path=v.moon.path;v.path.scale.setScalar(r+34);o.add(v.moon,v.path)}
  if(p.face){v.z=say3('z',40);scene.add(v.z)}
  scene.add(o);return v}
function drop(v){scene.remove(v.o);v.fade?.free();for(const k of['fly','duck','z'])if(v[k])scene.remove(v[k])}
function drawPlanet(p,t){
  let v=views.get(p);if(v&&v.kind!==p.kind){drop(v);v=null}if(!v)views.set(p,v=build(p));v.seen=true;v.o.visible=!p.gone;
  const on=p===G.on,hot=on&&p.fuse<.35&&mode==='play',jelly=p.kind==='jelly',r=p.r;
  put(v.o,p.x+(hot&&!calm?Math.sin(t*60)*2.2:0),p.y);v.spin.rotation.z=-p.rot;
  const q=p.sq*.12*Math.cos((t-G.landed)*(jelly?26:20))+(p.face&&!on&&!calm?Math.sin(t*2.4+p.ph)*.025:0)+(jelly&&!calm?Math.sin(t*5+p.ph)*.03:0)+(p.twist==='wobbly'&&!calm?Math.sin(p.age*6.8)*.075:0);v.sq.scale.set(1+q,1-q,1+q);
  v.sq.rotation.z=p.kind==='gift'&&!calm&&t%1.6<.45?-Math.sin(t*45)*.07:0;
  if(!calm){const k=on?.07:.16;v.sq.rotation.x=Math.sin(t*1.3+p.ph)*k;v.sq.rotation.y=Math.cos(t*1.1+p.ph*2)*k} // every planet gently rocks
  if(v.streaks)v.streaks.rotation.z=-p.rot*1.25,v.streaks.scale.x=p.spin>0?-r:r;
  if(v.fade){const a=on||mode==='over'?1:.1+.9*clamp(.5+.8*Math.sin(p.age*2.3),0,1);v.seenness+=(a-v.seenness)*.15;v.fade.set(v.seenness)}
  // Trees and mushrooms duck out of the way where the frog sits
  for(const s of v.props){const d=Math.abs(Math.atan2(Math.sin(p.rot+s.a-G.a),Math.cos(p.rot+s.a-G.a)))*r,busy=on&&d<24&&s.t<.55;s.k+=((busy?.01:1)-s.k)*.25;s.m.scale.setScalar(s.k*clamp(r/46,.72,1));if(s.flame&&!calm)s.m.scale.y*=1+.28*Math.sin(t*13+s.flame*2.3)}
  if(v.bow)v.bow.rotation.y=calm?0:Math.sin(t*2)*.5;
  if(v.face){v.face.show(hot?'scared':p.twist==='wobbly'?'dizzy':on||jelly?'awake':'sleepy');if(on){v.face.rotation.y=Math.cos(G.a)*.14;v.face.rotation.x=Math.sin(G.a)*.14}}
  if(v.z){const k=(t*.5+p.ph)%1;v.z.visible=p.twist!=="wobbly"&&!on&&!p.gone&&!calm;v.z.material.opacity=1-k;v.z.position.set(p.x+r*.6+k*14,-(p.y-r*.75-k*22),r*.8);v.z.scale.setScalar(.7+k*.5)}
  if(v.moon2)v.moon2.visible=!!p.moon;
  if(v.moon){v.moon.visible=v.path.visible=!!p.moon;if(p.moon){const mx=Math.cos(p.moon.a)*(r+34),my=Math.sin(p.moon.a)*(r+34);put(v.moon,mx,my);v.path.rotation.z=-t*.15;v.moon.body.rotation.set(t*.9,t*1.3,0);
    const a=Math.atan2(G.y-p.y-my,G.x-p.x-mx);v.moon.pupils.position.set(Math.cos(a)*1.4,-Math.sin(a)*1.4,0);
    if(v.moon2){put(v.moon2,-mx,-my);v.moon2.body.rotation.copy(v.moon.body.rotation);v.moon2.pupils.position.copy(v.moon.pupils.position)}}}
  if(!p.fly!==!v.fly){if(v.fly)scene.remove(v.fly),v.fly=null;else scene.add(v.fly=M.fly(p.fly.gold))}else if(p.fly&&!!p.fly.gold!==!!v.fly.halo){scene.remove(v.fly);scene.add(v.fly=M.fly(p.fly.gold))}
  if(p.fly){const f=p.fly,near=!G.on&&Math.hypot(G.x-f.x,G.y-f.y)<130&&!calm;put(v.fly,f.x+Math.sin(f.t*5)*4+(near?Math.sin(f.t*70)*4:0),f.y+Math.cos(f.t*7)*3);v.fly.rotation.set(.25,Math.sin(f.t*1.7)*.6,0);v.fly.scale.setScalar(f.gold?1.35:1.3);
    v.fly.wings.forEach((w,i)=>w.rotation.z=.35+Math.sin(f.t*50)*.55);if(v.fly.halo)v.fly.halo.scale.setScalar(17+Math.sin(f.t*6)*3)}
  if(!p.duck!==!v.duck){if(v.duck)scene.remove(v.duck),v.duck=null;else scene.add(v.duck=M.duck())}
  if(p.duck){const d=p.duck;put(v.duck,d.x,d.y+Math.sin(d.t*3)*4);v.duck.rotation.set(.15,Math.sin(d.t*1.1)*.7,Math.sin(d.t*2)*.15)}}

// The countdown ring, bullseye target, cracks and aiming dots belong to whichever planet needs them
const fuse=M.ringMesh(),target=M.ringMesh(),cracks=M.cracks(),glow=new THREE.Mesh(M.ball,new THREE.MeshBasicMaterial({color:'#ff2e2e',transparent:true,depthWrite:false}));scene.add(fuse,target,cracks,glow);
fuse.material.uniforms.track.value=.4;
const dotHit=new THREE.MeshBasicMaterial({color:'#fff6e3'}),dotMiss=new THREE.MeshBasicMaterial({color:INK,transparent:true,opacity:.5});
const dots=Array.from({length:9},()=>{const d=new THREE.Mesh(M.ball,dotMiss);d.ink=new THREE.Mesh(M.ball,M.THIN);d.add(d.ink);scene.add(d);return d});
function drawHints(t){
  const p=G.on,live=p&&mode==='play'&&G.hops>0,hot=live&&p.fuse<.35;
  fuse.visible=!!live&&p.kind!=='jelly';
  if(fuse.visible){const R=p.r*(p.face?.8:.52),q=R+9,u=fuse.material.uniforms;put(fuse,p.x,p.y,Math.sqrt(p.r**2-R*R)+(p.face?8:10));fuse.scale.setScalar(q);u.r.value=R/q;u.w.value=3.9/q;u.part.value=clamp(p.fuse,.001,1);u.c.value.set(hot?'#ff2e2e':'#fff6e3')}
  cracks.visible=glow.visible=!!hot;if(hot){const o=views.get(p).o.position;cracks.position.copy(o);cracks.scale.setScalar(p.r);glow.position.copy(o);glow.scale.setScalar(p.r*1.012);glow.material.opacity=.14+(calm?0:.12*Math.sin(t*22))}
  const nx=G.ps.find(q=>q.n===(G.on||G.from||G.ps[0]).n+1);target.visible=!!nx&&!nx.gone;
  if(nx){const R=nx.r*TUNE.bullseye,q=R+6,u=target.material.uniforms,k=calm?1:1+Math.sin(t*5)*.05;put(target,nx.x,nx.y,nx.r+4);target.scale.setScalar(q*k);u.r.value=R/q;u.w.value=2.3/q;u.dot.value=4/q}
  const aim=p&&mode!=='over'&&!G.spring,c=Math.cos(G.a),s=Math.sin(G.a);let hit=false;
  if(aim){const n=G.ps[1],dx=n.x-p.x,dy=n.y-p.y;hit=c*dx+s*dy>0&&Math.abs(c*dy-s*dx)<n.r+TUNE.grab}
  dots.forEach((d,i)=>{d.visible=!!aim&&i<(G.hops<5?9:4);if(!d.visible)return;const l=p.r+46+i*17;put(d,p.x+c*l,p.y+s*l);d.material=hit?dotHit:dotMiss;d.ink.visible=hit;d.scale.setScalar((hit?4.6:3.2)*(hit&&!calm?1+.18*Math.sin(t*14-i*.9):1))})}

// ----- Frog -----
const frog=M.frog(),hold=new THREE.Group(),bubble=M.bubble();const puddle=M.puddle();hold.add(frog,puddle);scene.add(hold,bubble);frog.rotation.order='ZYX';
const tongue=M.group(M.model([[M.cyl,'#ff5d8f',[0,.5,0],[2.6,1,2.6]]]),M.model([[M.ball,'#ff5d8f',[0,0,0],5]]));scene.add(tongue);
let yaw=0;
function drawFrog(t){
  const air=!G.on,q=G.sq,drop=G.dead,body=frog.body,play=mode==='play',grooving=!air&&G.fever>0&&!calm,groove=Math.sin(t*11);
  const scared=air&&(drop||(!G.ride&&G.dist>330)),far=drop?Math.max(0,G.dist-60):0;
  // Lost in space: drift away into the distance. Bonked: tumble towards the camera.
  hold.position.set(G.x,-G.y,drop&&!calm?(G.why==='Bonked by a moon'?Math.min(620,far*.55):-far*.9):0);hold.rotation.z=-(G.fa+Math.PI/2);
  const breathe=air?0:Math.sin(t*6)*.03;frog.scale.set((air?.92:1)+q*.22+breathe,(air?1.12:1)-q*.28-breathe,(air?.92:1)+q*.22+breathe);
  const nx=G.ps[G.on?1:0],la=Math.atan2(nx.y-G.y,nx.x-G.x)-G.fa-Math.PI/2,lx=air?0:Math.cos(la)*1.9,ly=air?-1.5:Math.sin(la)*1.9;
  yaw+=((air?0:lx*.24)-yaw)*.15;frog.position.y=grooving?Math.abs(groove)*5:0;frog.rotation.set(air&&!drop?-.22:0,yaw,grooving?-groove*.16:0);
  // Somersaults turn around the middle of the body, not the feet
  const spin=air&&G.flip&&!calm?clamp(G.dist/190,0,1):0,turn=drop&&!calm?G.dist*.018:G.flip*TAU*spin*(2-spin);body.position.set(0,turn?13:0,0);body.rotation.x=turn;if(turn)body.position.add(v1.set(0,-13,0).applyEuler(body.rotation));
  puddle.visible=!air&&G.on.twist==='sticky';if(puddle.visible){const k=G.on.loose?.72:1+Math.sin(t*4)*.05;puddle.scale.set(k,G.on.loose?.6:1.15,k)}
  const arms=air||(G.fever>0&&play);frog.sit.visible=!air;frog.front.visible=!arms;
  frog.legs.forEach((l,i)=>{const m=i?1:-1;l.visible=air;l.rotation.set(Math.sin(t*(scared?34:20)+m)*(scared?.45:.14),0,m*(scared?.3:.08))});
  frog.arms.forEach((l,i)=>{const m=i?1:-1;l.visible=arms;l.rotation.z=m*(Math.sin(t*(scared?38:16)+m*2)*(scared?.7:.3)+.1)});
  const puff=Math.sin(clamp(G.puff/.45,0,1)*Math.PI);frog.throat.visible=puff>.02;frog.throat.scale.set(8+puff*5,4+puff*8,5+puff*6);
  const blink=!air&&t%3.1<.12;
  for(const e of frog.eyes){e.cross.visible=drop;e.lid.visible=blink&&!drop;e.pupil.visible=!drop&&!blink;e.white.scale.setScalar(scared?1.2:1);e.pupil.position.set(lx*.9,-ly*.9,scared?5.6:4.4);e.pupil.scale.setScalar(scared?.62:1)}
  const chew=G.chew>0;frog.smile.visible=!air&&!chew;frog.mouth.visible=air||chew;
  if(chew)frog.mouth.scale.set(6,1.2+Math.abs(Math.sin(G.chew*22))*3.8,3);else frog.mouth.scale.set(scared?7:5,scared?6.3:4,3);
  for(const c of frog.cheeks)c.scale.setScalar(chew?4.4:2.7);
  frog.hats.forEach((h,i)=>h.visible=i===G.hat);frog.hat.scale.setScalar(.92+G.hatT*.8);frog.hat.rotation.y=G.hatT*8;frog.prop.rotation.y=t*18;
  const cx=Math.cos(G.fa)*15,cy=Math.sin(G.fa)*15,w=Math.sin(t*5)*1.5;
  bubble.visible=G.bubble||!!G.ride;put(bubble,G.x+cx,G.y+cy,2);bubble.scale.set(33+w,33-w,33);
  tongue.visible=!!G.tongue;if(G.tongue){const k=Math.sin(clamp(G.tongue.t/.16,0,1)*Math.PI);v1.set(G.x+cx,-G.y-cy,13);v2.set(G.tongue.x,-G.tongue.y,0).sub(v1).multiplyScalar(k);const l=Math.max(.01,v2.length());tongue.position.copy(v1);tongue.quaternion.setFromUnitVectors(UP,v2.normalize());tongue.children[0].scale.y=l;tongue.children[1].position.y=l}}

// ----- Bits that fly about -----
const swarm=(geo,mat)=>{const o=new THREE.InstancedMesh(geo,mat,260);o.frustumCulled=false;o.setColorAt(0,col);scene.add(o);return o};
const swarms={ball:swarm(M.small,M.toon()),flat:swarm(M.box,M.toon({side:THREE.DoubleSide})),star:swarm(M.star,M.toon()),heart:swarm(M.heart,M.toon())},eul=new THREE.Euler();
function drawBits(){
  for(const k in swarms)swarms[k].count=0;
  for(const q of G.parts){const k=1-q.t/q.l,kind=q.heart?'heart':q.star?'star':q.flat?'flat':'ball',s=swarms[kind];if(s.count>=260)continue;
    const z=kind==='heart'?q.r*1.5*Math.min(1,k*2):kind==='star'?q.r*k*1.25:kind==='flat'?q.r*Math.min(1,k*3):q.r*k;
    eul.set(kind==='flat'?q.t*9+q.r*5:0,kind==='flat'?q.t*7:kind==='ball'?0:Math.sin(q.t*6+q.r)*.8,kind==='star'?q.t*7:0);
    m4.compose(v1.set(q.x,-q.y,q.z||0),q1.setFromEuler(eul),kind==='flat'?v2.set(z*2,z*1.2,.8):v2.setScalar(Math.max(.01,z)));s.setMatrixAt(s.count,m4);s.setColorAt(s.count,col.set(q.c));s.count++}
  for(const k in swarms){const s=swarms[k];s.visible=s.count>0;s.instanceMatrix.needsUpdate=s.instanceColor.needsUpdate=true}
  ripples.forEach((m,i)=>{const q=G.rings[i];m.visible=!!q;if(q){const R=(10+48*(1-(1-q.t)**2))*q.big,o=R+8,u=m.material.uniforms;put(m,q.x,q.y,6);m.scale.setScalar(o);u.r.value=R/o;u.w.value=(4*(1-q.t)+.6)/o;u.alpha.value=1-q.t;u.c.value.set(q.c)}});
  flung.forEach((m,i)=>{const q=G.gone[i];m.visible=!!q;if(q){put(m,q.x,q.y,q.t*170);m.rotation.set(q.t*5,q.t*9,-q.t*13)}})}
const ripples=Array.from({length:8},()=>{const m=M.ringMesh();scene.add(m);return m}),flung=[0,1,2].map(()=>{const d=M.duck();scene.add(d);return d});

// ----- Words -----
function writer(w,h){const c=document.createElement('canvas'),g=c.getContext('2d');c.width=w*3;c.height=h*3;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthTest:false,depthWrite:false}));m.renderOrder=20;
  m.write=(s,px,color)=>{g.setTransform(3,0,0,3,0,0);g.clearRect(0,0,w,h);g.font=`${px}px "Titan One",ui-rounded,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=px*.26;g.strokeStyle=INK;g.strokeText(s,w/2,h/2);g.fillStyle=color;g.fillText(s,w/2,h/2);t.needsUpdate=true};return m}
const zs=[];function say3(s,px){const m=writer(px,px);m.write(s,px*.55,'#fff6e3');zs.push(m);return zs.length>1?new THREE.Mesh(m.geometry,Object.assign(m.material.clone(),{map:zs[0].material.map})):m}
const words=Array.from({length:10},()=>{const m=writer(VW+40,44);m.visible=false;scene.add(m);return m});
function drawWords(){
  for(const m of words)if(m.q&&!G.pops.includes(m.q)){m.q=null;m.visible=false}
  for(const q of G.pops){let m=words.find(w=>w.q===q);if(!m){m=words.find(w=>!w.q);if(!m)continue;m.q=q;m.write(q.text,q.big?27:22,q.big?'#ffcf33':'#fff6e3')}
    const k=calm?1:clamp(q.t/.16,0,1),s=calm?1:1+(k<1?-.6*(1-k)+.5*Math.sin(k*Math.PI)*k:0);m.visible=true;m.material.opacity=clamp((q.l-q.t)*3,0,1);m.scale.setScalar(s);put(m,q.x,popY(q)-8)}}

// ----- Whale and cat -----
const guests={whale:M.whale(),ufo:M.ufo()};scene.add(guests.whale,guests.ufo);
function drawVisitor(t){
  for(const k in guests)guests[k].visible=visitor.k===k;const o=guests[visitor.k],d=Math.sign(visitor.v),k=(EYE+260)/EYE,tk=visitor.trick/1.3,te=ease(tk),hop=calm?0:Math.sin(tk*Math.PI);
  o.position.set(visitor.x*halfW*k,camera.position.y+((.5-visitor.y)*2*halfH+Math.sin(t*1.3)*9+hop*34)*k,-260);o.scale.setScalar(1.12*k);
  if(visitor.k==='whale'){o.rotation.set(.12,d>0?-.5:Math.PI+.5,calm?0:te*TAU);o.tail.rotation.z=Math.sin(t*3)*.22;o.fins.forEach((f,i)=>f.rotation.x=Math.sin(t*3+1)*.3*(i?-1:1));
    o.drops.forEach((m,i)=>{const q=(t*.9+i/8)%1,a=i*2.4;m.position.set(6+Math.cos(a)*15*q,27+Math.sin(q*Math.PI)*(tk?36:19),Math.sin(a)*15*q);m.scale.setScalar(3.6*(1-q*.6))})}
  else{o.rotation.set(.3,Math.sin(t*.8)*.35,Math.sin(t*2)*.08+(calm?0:Math.sin(tk*TAU*2)*.25));o.paw.visible=tk>0;o.paw.rotation.z=Math.sin(t*18)*.3;o.beam.material.opacity=.42*Math.sin(tk*Math.PI);o.beam.visible=tk>0;
    o.lamps.forEach((l,i)=>l.material.color.set((t*4|0)%4===i%4?'#ffcf33':'#fff6e3'))}}

// ----- Camera: close and circling on the title screen, then settles square-on so the aim is honest -----
let intro=1,lean=0;
function moveCamera(dt,t){
  intro=mode==='title'?1:Math.max(0,intro-dt/.7);const k=ease(intro),sway=calm?0:1;
  lean+=((G.on||G.dead?0:G.x*.35)-lean)*(1-Math.exp(-4*dt));
  const zoom=lerp(1,.66,k)*(1-G.zoom*.035),orbit=k*sway*Math.sin(t*.45)*.42,shake=()=>(Math.random()-.5)*G.shake;
  const y=-G.cam+halfH*lerp(.4,.3,k)*zoom,x=shake();
  camera.position.set(x+Math.sin(orbit)*EYE*zoom+lean*sway*(1-k),y+lerp(70,170,k)*sway+shake(),Math.cos(orbit)*EYE*zoom);camera.lookAt(x,y,0)}

// Draw less finely if the phone can't keep up, so taps stay on time
let slow=0;
function pace(ms){if(ms>100)return;slow=clamp(slow+(ms>24?1:-.35),0,60);if(slow>=45&&sharp>1.25){sharp=Math.max(1.25,sharp-.35);slow=0;size()}}
function draw(dt){
  const t=G.t;moveCamera(dt,t);drawSky(t);
  for(const v of views.values())v.seen=false;for(const p of G.ps)drawPlanet(p,t);for(const[p,v]of views)if(!v.seen){drop(v);views.delete(p)}
  drawVisitor(t);drawHints(t);drawFrog(t);drawBits();drawWords();renderer.render(scene,camera)}

let last=0;
function frame(t){if(last&&!paused){pace(t-last);if(R){R.frames++;if(t-last>25)R.slowFrames++}}const dt=Math.min((t-last)/1000,1/30);last=t;
  if(!paused&&dt>0){let k=1;if(G.stop>0){G.stop-=dt;k=.08}else if(G.slowmo>0){G.slowmo-=dt;k=.4}step(dt*k)}draw(Math.max(0,dt));requestAnimationFrame(frame)}
// Paint every planet skin and prepare all shaders now, so nothing stutters mid-leap
for(const s of SKINS)for(const k of['craters','bands','spots'])renderer.initTexture(M.skinFor(s,k).map);
renderer.initTexture(M.skinFor(GIFT,'gift').map);renderer.initTexture(M.skinFor(JELLY,'jelly').map);renderer.initTexture(M.skinFor(GIFT,'spots').map);
try{await Promise.race([document.fonts.load('27px "Titan One"'),new Promise(r=>setTimeout(r,2500))])}catch{}
for(const k in TWISTS)renderer.initTexture(M.skinFor(TWISTS[k].skin||SKINS[0],TWISTS[k].skin?k:'spots').map);
reset();draw(0);const warm=Object.values(TWISTS).filter(T=>T.skin).map(T=>build(planet(T.at,G.ps[0])));renderer.compile(scene,camera);warm.forEach(drop);ready=true;hint();requestAnimationFrame(frame)}
startView().catch(e=>{console.error(e);$('hintText').textContent='The 3D graphics did not load. Tap to try again';cv.addEventListener('click',()=>location.reload())});
