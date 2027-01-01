// ---------- Models: every 3D shape in the game, built from simple solids ----------
// makeModels(THREE) returns builders. Sizes are in game units (the screen is 390 units wide). Here y points UP.
function makeModels(THREE){
const V=(x,y,z)=>new THREE.Vector3(x,y,z),UP=V(0,1,0);

// ----- Materials: cartoon light in three soft-edged steps, a bright rim, and an ink outline -----
const ramp=(()=>{const n=128,a=new Uint8Array(n),s=(e,x)=>{x=clamp((x-e)/.05+.5,0,1);return x*x*(3-2*x)};
  for(let i=0;i<n;i++){const x=i/(n-1);a[i]=255*(.34+.36*s(.44,x)+.3*s(.68,x))}
  const t=new THREE.DataTexture(a,n,1,THREE.RedFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
function toon(o={}){
  const m=new THREE.MeshToonMaterial({gradientMap:ramp,...o});
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    float rim=1.-max(0.,dot(normal,normalize(vViewPosition)));
    outgoingLight+=(diffuseColor.rgb*.5+.22)*smoothstep(.5,.62,rim)*smoothstep(.05,.6,dot(normal,normalize(vec3(-.6,.75,.25))));
    #include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>'rim';return m}
// The outline is a slightly fatter copy of the shape, seen from behind, in ink.
const outline=t=>new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{t:{value:t},c:{value:new THREE.Color(INK)},alpha:{value:1}},
  vertexShader:'uniform float t;void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.xyz+=normalize(normalMatrix*normal)*t;gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform vec3 c;uniform float alpha;void main(){gl_FragColor=vec4(c,alpha);\n#include <colorspace_fragment>\n}'});
const THICK=outline(2.3),THIN=outline(1.6),paint=toon({vertexColors:true});

// See-through copies for the shy planet, so it can fade without fading everything else
function fader(){const body=new Map(),ink=THICK.clone();ink.transparent=true;
  const use=m=>{if(!body.has(m)){const c=m.clone();c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;c.transparent=true;body.set(m,c)}return body.get(m)};
  return{wrap(o){o.traverse(q=>{if(!q.isMesh)return;if(q.material.isShaderMaterial){q.material=ink;q.renderOrder=2}else q.material=use(q.material)})},
    set(a){ink.uniforms.alpha.value=a;for(const m of body.values())m.opacity=a},free(){ink.dispose();for(const m of body.values())m.dispose()}}}

// ----- Solids -----
const ball=new THREE.SphereGeometry(1,22,16),small=new THREE.SphereGeometry(1,12,9),cyl=new THREE.CylinderGeometry(1,1,1,16),cone=new THREE.ConeGeometry(1,1,16),box=new THREE.BoxGeometry(1,1,1),
  dome=new THREE.SphereGeometry(1,18,9,0,TAU,0,Math.PI/2);
const torus=(R,r,arc=TAU)=>new THREE.TorusGeometry(R,r,8,Math.max(8,Math.round(arc*5)),arc);
const tube=(pts,r,n=20)=>new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),n,r,7);
// A part: [shape, colour, position, scale, rotation]
function matrix(p=[0,0,0],s=1,r=[0,0,0]){return new THREE.Matrix4().compose(V(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),Array.isArray(s)?V(...s):V(s,s,s))}
// Joins parts into one shape, so a whole frog body costs a single draw call.
function join(parts){
  const P=[],N=[],C=[],c=new THREE.Color();
  for(const[geo,color,p,s,r]of parts){const q=(geo.index?geo.toNonIndexed():geo.clone()).applyMatrix4(matrix(p,s,r));
    for(const v of q.attributes.position.array)P.push(v);for(const v of q.attributes.normal.array)N.push(v);
    c.set(color);for(let i=q.attributes.position.count;i--;)C.push(c.r,c.g,c.b)}
  const g=new THREE.BufferGeometry();for(const[k,a]of[['position',P],['normal',N],['color',C]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,3));return g}
function model(parts,ink=THIN){const o=new THREE.Group(),g=join(parts);o.add(new THREE.Mesh(g,paint));if(ink)o.add(new THREE.Mesh(g,ink));return o}
const group=(...a)=>{const o=new THREE.Group();o.add(...a);return o};
const limb=(a,b,r,color)=>[tube([a,a.map((v,i)=>(v+b[i])/2),b],r,6),color];
const mirror=f=>[...f(-1),...f(1)];

// ----- Planets -----
const planetBall=new THREE.SphereGeometry(1,48,32);
const CRATERS=[[.35,-.35,.24],[-.45,.1,.3],[.25,.5,.18],[-.1,-.7,.14]];
// Markings are painted flat and projected from the front, because planets only ever spin facing you.
const project=g=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)*.5+.5,p.getY(i)*.5+.5);return g};
const craterBall=(()=>{const g=new THREE.SphereGeometry(1,110,72),p=g.attributes.position,round=p.array.slice(),v=V(0,0,0);
  const cs=CRATERS.map(([a,b,r])=>({d:V(a,-b,Math.sqrt(1-a*a-b*b)),r}));
  for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);let k=1;for(const{d,r}of cs){const q=v.distanceTo(d)/r;if(q<.9)k-=r*.3*(1-(q/.9)**4);else if(q<1.3)k+=r*.1*Math.sin((q-.9)/.4*Math.PI)}p.setXYZ(i,v.x*k,v.y*k,v.z*k)}
  g.computeVertexNormals();const n=g.attributes.normal;for(let i=0;i<p.count;i++)if(Math.abs(p.getX(i)-round[i*3])+Math.abs(p.getZ(i)-round[i*3+2])<1e-6)n.setXYZ(i,round[i*3],round[i*3+1],round[i*3+2]);
  return project(g)})();
project(planetBall);
const skins=new Map();
function skinFor(skin,kind){
  const key=skin[0]+kind;if(skins.has(key))return skins.get(key);
  const[base,dark,lite,mark]=skin,c=document.createElement('canvas'),R=128,g=c.getContext('2d');c.width=c.height=R*2;g.translate(R,R);g.scale(R,R);
  const dot=(x,y,r,f)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};g.fillStyle=base;g.fillRect(-1,-1,2,2);
  if(kind==='craters'||kind==='tiny')for(const[a,b,r]of CRATERS){dot(a,b,r*1.02,lite);dot(a,b,r*.9,mark);dot(a,b,r*.72,dark)}
  else if(kind==='bands'){for(const[y,h,f]of[[-.72,.2,mark],[-.46,.06,lite],[-.15,.32,mark],[.5,.18,mark],[.3,.05,lite]]){g.fillStyle=f;g.beginPath();g.moveTo(-1,y);g.quadraticCurveTo(0,y+.22,1,y);g.lineTo(1,y+h);g.quadraticCurveTo(0,y+h+.22,-1,y+h);g.fill()}}
  else if(kind==='gift'){g.fillStyle=dark;g.fillRect(-.21,-1,.42,2);g.fillRect(-1,-.21,2,.42);g.fillStyle=mark;g.fillRect(-.17,-1,.34,2);g.fillRect(-1,-.17,2,.34);for(const[x,y]of[[-.55,-.5],[.55,-.5],[-.55,.5],[.55,.5]])dot(x,y,.09,lite)}
  else if(kind==='jelly'){for(const[a,b,r]of[[-.5,-.45,.16],[.55,-.3,.1],[.4,.6,.15],[-.55,.5,.1],[0,-.75,.07]]){dot(a,b,r,mark);dot(a-r*.25,b-r*.25,r*.45,lite)}}
  else if(kind==='sticky'){for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++){const X=(x+(y&1)/2)*.33,Y=y*.285;g.beginPath();for(let i=0;i<6;i++){const a=(i+.5)*TAU/6;g.lineTo(X+Math.cos(a)*.155,Y+Math.sin(a)*.155)}g.closePath();g.fillStyle=(x*7+y*5)%3?mark:lite;g.fill()}}
  else if(kind==='speedy'){g.fillStyle=mark;g.fillRect(-.3,-1,.6,2);for(let y=-6;y<6;y++)for(let x=0;x<2;x++){g.fillStyle=(x+y)&1?INK:mark;g.fillRect(-.2+x*.2,y*.2,.2,.2)}}
  else if(kind==='seesaw'){g.strokeStyle=g.fillStyle=mark;g.lineWidth=.13;for(const m of[1,-1]){g.beginPath();g.arc(0,0,.7,m>0?-.75:Math.PI-.75,m>0?.75:Math.PI+.75);g.stroke();for(const e of[1,-1]){const a=(m>0?0:Math.PI)+e*.75;g.save();g.rotate(a);g.beginPath();g.moveTo(.5,0);g.lineTo(.9,0);g.lineTo(.7,e*.3);g.fill();g.restore()}}}
  else if(kind==='hot'){g.lineJoin=g.lineCap='round';for(const[w,f]of[[.17,mark],[.07,'#ffe27a']]){g.strokeStyle=f;g.lineWidth=w;for(const l of[[[-1,-.3],[-.5,-.15],[-.2,-.45],[.15,-.3],[.3,-1]],[[-.5,-.15],[-.35,.3],[-.7,.8]],[[-.35,.3],[.1,.35],[.3,.9]],[[.15,-.3],[.45,.05],[1,.1]],[[.45,.05],[.1,.35]]]){g.beginPath();for(const[x,y]of l)g.lineTo(x,y);g.stroke()}}}
  else if(kind==='shy'){dot(-.4,-.55,.16,mark);dot(.55,-.5,.1,mark);dot(-.65,.45,.11,mark);dot(.4,.62,.17,mark)}
  else if(kind==='spots')for(let i=0;i<7;i++){const a=i*2.4,d=.25+i*.1;dot(Math.cos(a)*d,Math.sin(a)*d,.14,mark)}
  else{g.beginPath();g.ellipse(0,0,.7,.56,.4,0,TAU);g.fillStyle='#1a6fa8';g.fill();g.beginPath();g.ellipse(-.02,-.02,.62,.48,.4,0,TAU);g.fillStyle='#4fc3ea';g.fill();
    g.strokeStyle='#bdeeff';g.lineWidth=.03;g.lineCap='round';for(const[x,y]of[[-.3,.22],[.32,-.12],[0,.38]]){g.beginPath();g.moveTo(x-.1,y);g.quadraticCurveTo(x,y-.05,x+.1,y);g.stroke()}}
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;const m=toon({map:t});skins.set(key,m);return m}

const LEAF='#2fa866',SPROUT='#8be08a';
const PROPS={
  tree:()=>model([[cyl,'#8a5032',[0,4,0],[1.9,10,1.9]],[ball,LEAF,[0,13,0],[7.5,7,7.5]],[ball,'#44c47a',[-1.5,18,1],5.2],[small,SPROUT,[-3,20,3.5],1.9]]),
  grass:()=>model([[cone,LEAF,[-4,3,0],[2,8,2],[0,0,.35]],[cone,'#44c47a',[0,4,0],[2.2,11,2.2]],[cone,LEAF,[4,3,0],[2,8,2],[0,0,-.35]]]),
  shroom:()=>model([[cyl,'#fff6e3',[0,3,0],[2.7,8,2.7]],[dome,'#ff4b3e',[0,6,0],[7.5,7,7.5]],[cyl,'#ffd6c9',[0,6,0],[7,.8,7]],[small,'#fff',[-2.5,11,4],1.7],[small,'#fff',[3.6,9.5,4],1.4],[small,'#fff',[-5.5,8.5,1.5],1.3]])};
PROPS.flame=()=>model([[ball,'#ff7a1f',[0,3,0],[6,6,6]],[cone,'#ff7a1f',[0,11,0],[5.4,14,5.4]],[ball,'#ffd24a',[0,3,3],[3.8,4.6,4]],[cone,'#ffd24a',[0,8,3.2],[3,9,3]]]);
const protos={};const prop=t=>(protos[t]??=PROPS[t]()).clone();
const lily=()=>(protos.lily??=model([[new THREE.CylinderGeometry(1,1,1,18,1,false,.35,TAU-.7),LEAF,[0,.6,0],[10,1.6,10]],[new THREE.CylinderGeometry(1,1,1,18,1,false,.35,TAU-.7),SPROUT,[0,1.4,0],[7,1,7]]])).clone();
const lotus=()=>(protos.lotus??=model([...Array.from({length:6},(_,i)=>[small,i%2?'#ff8fb5':'#ffb8d2',[Math.cos(i*TAU/6)*3.4,2.5,Math.sin(i*TAU/6)*3.4],[2.3,3.2,2.3]]),[small,'#ffcf33',[0,3.6,0],2.4]])).clone();

// Faces are drawn on a planet of radius 1 and scaled up. Coordinates are as seen, y down.
const onBall=(x,y,k=1)=>[x*k,-y*k,Math.sqrt(Math.max(0,1-x*x-y*y))*k];
const arcOn=(x,y,r,a,b,w,color=INK)=>[tube(Array.from({length:9},(_,i)=>{const t=lerp(a,b,i/8);return onBall(x+Math.cos(t)*r,y+Math.sin(t)*r,1.005)}),w,16),color];
const cheeks=mirror(m=>[[small,'#ff7d96',onBall(m*.6,.16,.985),[.11,.08,.05],[0,m*.6,0]]]);
const swirl=(x,y,m)=>[tube(Array.from({length:16},(_,i)=>{const a=i*.85*m,r=.02+i*.0105;return onBall(x+Math.cos(a)*r,y+Math.sin(a)*r,1.01)}),.022,40),INK];
const FACES={
  dizzy:()=>[...cheeks,...mirror(m=>[[small,'#fff',onBall(m*.4,-.1,.95),[.21,.21,.07]],swirl(m*.4,-.1,m)]),[tube([-.24,-.12,0,.12,.24].map((x,i)=>onBall(x,.33+(i%2?-.05:.04),1.005)),.032,20),INK]],
  sleepy:()=>[...cheeks,...mirror(m=>[arcOn(m*.42,-.1,.13,.2,Math.PI-.2,.03)]),arcOn(0,.3,.07,.35,Math.PI-.35,.028)],
  awake:()=>[...cheeks,...mirror(m=>[[small,INK,onBall(m*.42,-.1,.97),[.115,.14,.07]],[small,'#fff',onBall(m*.42-.035,-.15,1.045),.042]]),arcOn(0,.1,.24,.35,Math.PI-.35,.032)],
  scared:()=>[...cheeks,...mirror(m=>[[small,INK,onBall(m*.42,-.1,.96),[.21,.21,.07]],[small,'#fff',onBall(m*.42,-.1,.985),[.18,.18,.075]],[small,INK,onBall(m*.42,-.1,1.05),.065]]),[small,INK,onBall(0,.32,.975),[.11,.15,.05]]]};
function face(){const o=new THREE.Group();for(const k in FACES){const m=(protos['face'+k]??=model(FACES[k](),null)).clone();m.name=k;o.add(m)}
  o.show=k=>{for(const c of o.children)c.visible=c.name===k};return o}
// Honey running over a sticky planet's edge, and the puddle that holds the frog's feet
const goo=()=>(protos.goo??=model([0,.9,1.7,2.7,3.5,4.4,5.4].flatMap((a,i)=>{const k=i%2?.62:.74,c=Math.cos(a),s=Math.sin(a),z=q=>Math.sqrt(1-q*q);
  return[[ball,'#ffc24a',[c*.95,s*.95,.1],[.2,.2,.26]],[tube([[c*.97,s*.97,.2],[c*.87,s*.87,z(.87)],[c*k,s*k,z(k)]],.085,10),'#ffc24a'],[ball,'#ffd777',[c*k,s*k,z(k)],[.13,.13,.09]]]}),THICK)).clone();
const puddle=()=>model([[ball,'#ffc24a',[0,1,3],[25,5,15]],[ball,'#ffd777',[-7,3,9],[9,4,8]],[ball,'#ffd777',[10,2.5,10],[7,3.5,7]]],THICK);
const streaks=()=>(protos.streaks??=model([[torus(1.16,.022,1.5),'#fff6e3',[0,0,-.1]],[torus(1.27,.018,.95),'#fff6e3',[0,0,-.1],1,[0,0,.2]],[torus(1.16,.022,1.5),'#fff6e3',[0,0,-.1],1,[0,0,Math.PI]],[torus(1.27,.018,.95),'#fff6e3',[0,0,-.1],1,[0,0,Math.PI+.2]]],null)).clone();
const bow=()=>(protos.bow??=model([...mirror(m=>[[torus(8,3.6),'#ffd24a',[m*10,7,0],[1,.72,1],[0,0,m*.45]],[box,'#efae30',[m*8,-1,3],[5,13,2.5],[.2,0,m*.6]]]),[ball,'#ffe28a',[0,3,2],[6,5.5,6]]],THICK)).clone();

// ----- Creatures -----
function moon(){ // grumpy spiky ball: the body tumbles, the face keeps watching the frog
  const dirs=[];for(let i=0;i<16;i++){const y=1-2*(i+.5)/16,r=Math.sqrt(1-y*y),a=i*2.39996;dirs.push(V(Math.cos(a)*r,y,Math.sin(a)*r))}
  const e=new THREE.Euler(),q=new THREE.Quaternion();
  const body=protos.moon??=model([[ball,'#8a55a3',[0,0,0],11.5],...dirs.map(d=>{e.setFromQuaternion(q.setFromUnitVectors(UP,d));return[cone,'#6a3d80',d.clone().multiplyScalar(14).toArray(),[4.4,9,4.4],[e.x,e.y,e.z]]})]);
  const pupils=protos.pupils??=model([[small,'#ff2e2e',[-4.3,1,13.8],2],[small,'#ff2e2e',[4.3,1,13.8],2]],null);
  const mug=protos.mug??=model([...mirror(m=>[[small,'#fff',[m*4.3,1,10.5],[4.4,4.4,3.2]],[box,INK,[m*4.9,6.2,13],[7,2,2],[0,0,m*.5]]]),[torus(3,.9,2.4),'#ff6b5e',[0,-7.5,11.4],1,[0,0,.37]]],null);
  const o=group(body.clone(),mug.clone(),pupils.clone());[o.body,,o.pupils]=o.children;
  const path=protos.path??=new THREE.Mesh(join(Array.from({length:40},(_,i)=>[small,INK,[Math.cos(i/40*TAU),Math.sin(i/40*TAU),0],.018])),new THREE.MeshBasicMaterial({color:INK,transparent:true,opacity:.35}));
  o.path=path.clone();return o}
function fly(gold){
  const c=gold?'#ffcf33':'#4a2a55',k=gold?'gfly':'fly';
  const body=protos[k]??=model([[ball,c,[0,0,0],[6.5,6,7]],...mirror(m=>[[small,'#ff6b5e',[m*3.6,1.5,4.6],[2.7,3,2.5]],[small,'#fff',[m*3.9-.7,2.6,6.7],.8]])],gold?THIN:null);
  const wing=protos.wing??=model([[ball,'#f4fbff',[7,0,0],[7,1,4.6]]]);
  const o=group(body.clone());o.wings=[1,-1].map(m=>{const w=group(wing.clone());w.position.set(m*2,5,-1);w.rotation.y=m<0?Math.PI:0;o.add(w);return w});
  if(gold){const h=new THREE.Mesh(ball,protos.halo??=new THREE.MeshBasicMaterial({color:'#fff3b0',transparent:true,opacity:.4,depthWrite:false}));h.position.z=-14;h.scale.set(18,18,1);o.add(h);o.halo=h}
  return o}
const duck=()=>(protos.duck??=model([[ball,'#ffd24a',[-2,-5,0],[17,10.5,12]],[cone,'#ffd24a',[-17,2,0],[6,11,7],[0,0,.75]],[ball,'#ffdc6b',[8,10,0],9.5],[small,'#ff8a2b',[18,8.5,0],[6.5,2.7,5]],[ball,'#efae30',[-4,-3,10],[9,5.5,4],[0,0,.25]],...[1,-1].map(s=>[small,INK,[11.5,12.5,s*7.3],[2,2.6,1.6]]),[small,'#fff',[11.8,13.7,8.8],.8]],THICK)).clone();

// ----- The frog. Its feet stand at 0,0,0 and it looks towards you. -----
const SKIN='#8fdc3c',SHADE='#6cbf33',BELLY='#f1ffc9';
function frog(){
  const o=new THREE.Group(),b=new THREE.Group();o.add(b);o.body=b;
  b.add(model([[ball,SKIN,[0,13,0],[16,13,14]],[ball,BELLY,[0,9.5,3.2],[11.5,10,11.8]],...mirror(m=>[[ball,SKIN,[m*8,24.5,2],7.3]]),...[[-7,20,-8],[6,19,-9],[0,24,-4]].map(p=>[small,SHADE,p,[3.5,3,4]]),
    ...mirror(m=>[[small,SHADE,[m*1.9,18.6,12.6],[.7,.6,.6]]])],THICK));
  o.throat=model([[ball,BELLY,[0,0,0],1]]);o.throat.position.set(0,8,10);b.add(o.throat);
  o.eyes=[-1,1].map(m=>{const e=group(model([[ball,'#fff',[0,0,0],5]],THIN),model([[small,INK,[0,0,0],[2.9,3.2,1.6]],[small,'#fff',[-1,1.1,1.3],[1,1,.7]]],null));e.position.set(m*8,25.5,5.5);[e.white,e.pupil]=e.children;
    e.cross=model([[box,INK,[0,0,6.3],[7.5,1.9,1.5],[0,0,.78]],[box,INK,[0,0,6.3],[7.5,1.9,1.5],[0,0,-.78]]],null);e.lid=model([[box,INK,[0,0,7],[8,1.7,1.6]]],null);e.add(e.cross,e.lid);b.add(e);return e});
  o.smile=model([[tube([[-7,17,12],[-4.5,14.4,13.6],[0,13.4,14.3],[4.5,14.4,13.6],[7,17,12]],.95),INK]],null);
  o.mouth=model([[ball,'#c93474',[0,0,0],1],[ball,'#ff8fa0',[0,-.45,.3],[.6,.45,.8]]]);o.mouth.position.set(0,14.5,12);b.add(o.smile,o.mouth);
  o.cheeks=[-1,1].map(m=>{const c=model([[small,'#ff8fa0',[0,0,0],[1,.8,.6]]],null);c.position.set(m*11.2,15.2,8.6);b.add(c);return c});
  const toes=(x,y,z,m,c)=>[-1,0,1].map(t=>[small,c,[x+t*2.6+m,y,z+2-Math.abs(t)],[2,1.7,2.6]]);
  o.sit=model([...mirror(m=>[[ball,SHADE,[m*14,6.5,-1],[6.5,7,9]],[small,SHADE,[m*16,1.8,6],[5.5,1.9,6]],...toes(m*17,1.5,11,m,SKIN)])],THICK);
  o.front=model([...mirror(m=>[limb([m*10,12,8],[m*7.5,1.5,13],2.6,SHADE),...toes(m*7.5,1.4,13.5,0,SKIN)])],THICK);b.add(o.sit,o.front); // front legs, hidden while the arms wave
  o.legs=[-1,1].map(m=>{const l=model([limb([0,0,0],[m*8,-13,-1],3.6,SHADE),limb([m*8,-13,-1],[m*2,-26,-3],3,SHADE),[small,SKIN,[m*4,-29,-1],[5.5,2.4,5]],...toes(m*6,-30,2,m,SKIN)],THICK);l.position.set(m*8,7,-1);b.add(l);return l});
  o.arms=[-1,1].map(m=>{const l=model([limb([0,0,0],[m*12,5,2],2.8,SHADE),[small,SKIN,[m*13.5,6,2.4],[3.4,3.4,2.6]]],THICK);l.position.set(m*12,13,5);b.add(l);return l});
  o.hat=new THREE.Group();o.hat.position.set(0,30,-3);b.add(o.hat);
  o.hats=[
    model([[cone,'#ff5d8f',[0,11,0],[9,24,9]],[torus(7.6,1.3),'#ffcf33',[0,3.5,0],1,[Math.PI/2,0,0]],[torus(4.6,1.3),'#4fc3ea',[0,11.5,0],1,[Math.PI/2,0,0]],[ball,'#4fc3ea',[0,24,0],4.5]]),
    model([...Array.from({length:6},(_,i)=>[ball,'#fff',[Math.cos(i*TAU/6)*7,6+Math.sin(i*TAU/6)*7,3],[4.6,4.6,2.6]]),[ball,'#ffcf33',[0,6,5],[4.8,4.8,3.4]]]),
    model([[dome,'#4fc3ea',[0,1,0],[11.5,11,11.5]],[torus(11,1.4),'#ff4b3e',[0,1.5,0],1,[Math.PI/2,0,0]],[cyl,INK,[0,14.5,0],[1.1,6,1.1]]]),
    model([[new THREE.CylinderGeometry(1,.9,1,20,1),'#ffcf33',[0,5,0],[11,9,11]],...Array.from({length:7},(_,i)=>[cone,'#ffcf33',[Math.cos(i*TAU/7+.22)*9,12.5,Math.sin(i*TAU/7+.22)*9],[3.6,9,3.6]]),[ball,'#ff5d8f',[0,5,10.5],[2.8,3,1.8]],...mirror(m=>[[small,'#4fc3ea',[m*7,5,8.3],1.8]])]),
    model([[cyl,'#4a2a55',[0,1.5,0],[16,2.4,16]],[new THREE.CylinderGeometry(1.06,.92,1,20),'#4a2a55',[0,12,0],[10,20,10]],[cyl,'#ff5d8f',[0,5,0],[10.2,4.5,10.2]]])];
  o.prop=model([[box,'#ff4b3e',[7,0,0],[14,1.4,4],[.35,0,0]],[box,'#ffcf33',[-7,0,0],[14,1.4,4],[-.35,0,0]]]);o.prop.position.y=18;o.hats[2].add(o.prop);
  o.hat.add(...o.hats);return o}

// ----- Friendly passers-by -----
function whale(){
  const B='#6fa8e8',o=new THREE.Group();
  o.add(model([[ball,B,[2,-2,0],[47,27,30]],[ball,'#dcefff',[7,-9,1],[40,21,27.5]],...[1,-1].map(s=>[small,INK,[34,1,s*21],[3.6,4.6,3]]),[small,'#fff',[34.5,2.8,23.5],1.5],[small,'#ff9fb5',[27,-7,25],[5,3.4,2]],[tube([[33,-9,23.5],[38,-12,20.5],[43,-10,16]],1.2),INK],[cyl,'#5b93d4',[6,25,0],[5,2.4,5]]],THICK));
  o.tail=model([[new THREE.CylinderGeometry(.55,1,1,14),B,[-12,4,0],[13,32,13],[0,0,1.25]],...[1,-1].map(s=>[ball,'#5b93d4',[-30,11,s*12],[9,3.5,15],[0,s*.5,0]])],THICK);o.tail.position.set(-34,0,0);
  o.fins=[1,-1].map(s=>{const f=model([[ball,'#5b93d4',[-5,-6,s*6],[9,4,14],[s*.7,s*.4,0]]],THICK);f.position.set(6,-12,s*22);o.add(f);return f});
  o.drops=Array.from({length:8},()=>{const d=new THREE.Mesh(small,toon({color:'#eaf6ff'}));o.add(d);return d});o.add(o.tail);return o}
function ufo(){
  const F='#ffb36b',o=new THREE.Group();
  o.cat=model([[ball,F,[0,11,0],[10.5,9.5,9]],...mirror(m=>[[cone,F,[m*6.5,20,0],[4,8,3],[0,0,-m*.3]],[small,INK,[m*4,12,8.3],[1.7,2.3,1]],...[0,1].map(i=>[box,INK,[m*11,9+i*2.4,5.5],[8,.6,.6],[0,0,m*(i*.25-.1)]])]),[small,'#ff5d8f',[0,9.4,9],[1.6,1.1,1]],[small,'#ffe0bd',[0,7.6,7],[4,2.6,2.6]]]);
  o.paw=model([limb([0,0,0],[6,13,2],2.5,F),[small,'#ffe0bd',[6.3,14,2.5],3.1]]);o.paw.position.set(10,6,4);
  o.add(o.cat,o.paw,model([[ball,'#ff5d8f',[0,0,0],[40,9.5,40]],[ball,'#c93474',[0,-5,0],[24,8,24]],[torus(23,2),'#ffa9c2',[0,7.4,0],1,[Math.PI/2,0,0]]],THICK));
  o.lamps=Array.from({length:12},(_,i)=>{const l=new THREE.Mesh(small,new THREE.MeshBasicMaterial());l.scale.setScalar(3.4);l.position.set(Math.cos(i*TAU/12)*37,0,Math.sin(i*TAU/12)*37);o.add(l);return l});
  const glass=new THREE.Mesh(dome,bubbleSkin('#e1faff',.16));glass.scale.set(23,26,23);glass.position.y=6;o.add(glass);
  o.beam=new THREE.Mesh(new THREE.CylinderGeometry(.35,1,1,24,1,true),new THREE.MeshBasicMaterial({color:'#fff6b4',transparent:true,opacity:0,depthWrite:false}));o.beam.scale.set(32,80,32);o.beam.position.y=-46;o.add(o.beam);return o}

// See-through skin that is brightest at its edge: the rescue bubble and the cat's dome.
function bubbleSkin(color,base=.1){return new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{c:{value:new THREE.Color(color)},b:{value:base}},
  vertexShader:'varying vec3 n,v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);v=-p.xyz;n=normalMatrix*normal;gl_Position=projectionMatrix*p;}',
  fragmentShader:`uniform vec3 c;uniform float b;varying vec3 n,v;void main(){vec3 N=normalize(n);float f=1.-abs(dot(N,normalize(v)));
    float shine=smoothstep(.93,.95,dot(N,normalize(vec3(-.5,.62,.6))));gl_FragColor=vec4(mix(c,vec3(1.),shine),max(b+.75*pow(f,2.2),shine*.9));\n#include <colorspace_fragment>\n}`})}
const bubble=()=>new THREE.Mesh(new THREE.SphereGeometry(1,32,24),bubbleSkin('#dff8ff'));
// Flat ring that always looks crisp: the countdown ring, the bullseye target and landing ripples.
const quad=new THREE.PlaneGeometry(2,2);
function ringMesh(){const m=new THREE.Mesh(quad,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{r:{value:.8},w:{value:.1},part:{value:1},track:{value:0},dot:{value:0},alpha:{value:1},c:{value:new THREE.Color('#fff6e3')},ink:{value:new THREE.Color(INK)}},
  vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec2 p;uniform float r,w,part,track,dot,alpha;uniform vec3 c,ink;
    void main(){float l=length(p),e=fwidth(l),a=fract(atan(p.x,p.y)/6.2831853+1.),d=abs(l-r);
      float t=part*6.2831853;if(part<1.&&a>part)d=min(length(p-vec2(0.,r)),length(p-vec2(sin(t),cos(t))*r));
      float on=smoothstep(w+e,w-e,d),bed=track*smoothstep(w*1.5+e,w*1.5-e,abs(l-r));if(dot>0.)on=max(on,smoothstep(dot+e,dot-e,l));
      gl_FragColor=vec4(mix(ink,c,on),max(on,bed)*alpha);if(gl_FragColor.a<.004)discard;\n#include <colorspace_fragment>\n}`}));return m}
const cracks=()=>model([[tube([[-.96,.2,.25],...[[-.5,.1],[-.2,-.2],[.1,.25],[.5,-.1]].map(([x,y])=>onBall(x,y,1.01)),[.96,-.15,.25]].map(p=>p),.028,40),INK],[tube([onBall(-.2,-.2,1.01),onBall(-.1,-.5,1.01),onBall(-.25,-.75,1.01)],.022),INK],[tube([onBall(.1,.25,1.01),onBall(.2,.5,1.01),onBall(.05,.75,1.01)],.022),INK]],null);
const cloud=mat=>{const o=new THREE.Mesh(protos.cloud??=join([[0,0,34],[38,-8,26],[-38,-9,24],[68,-16,15],[-64,-17,14],[14,14,22]].map(([x,y,r],i)=>[ball,'#fff',[x,y,i%2?8:0],[r,r*.92,r*.8]])),mat);return o};
const flat=(pts,d)=>{const s=new THREE.Shape(pts.map(([x,y])=>new THREE.Vector2(x,y)));return new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}).translate(0,0,-d/2)};
const star=flat(Array.from({length:10},(_,i)=>{const a=i*Math.PI/5,d=i%2?.5:1.2;return[Math.cos(a)*d,Math.sin(a)*d]}),.5);
const heart=flat(Array.from({length:28},(_,i)=>{const t=i/28*TAU;return[16*Math.sin(t)**3/15,(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))/15]}),.5);
return{fader,goo,puddle,streaks,THICK,THIN,toon,ball,small,cyl,box,planetBall,craterBall,skinFor,prop,lily,lotus,face,bow,moon,fly,duck,frog,whale,ufo,bubble,ringMesh,cracks,cloud,star,heart,model,group}}
