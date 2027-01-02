// ---------- Page: the stage, the camera and the buttons ----------
import * as THREE from 'three';
import {CAST} from '../js/cast.js';
import {ball,cyl,model,at,toon,clamp,lerp,TAU,lathe} from '../js/kit.js';
import {say} from './voices.js';
const $=i=>document.getElementById(i),cv=$('c'),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
await Promise.race([Promise.all([document.fonts.load('400 20px Caprasimo'),document.fonts.load('700 20px Nunito')]),new Promise(r=>setTimeout(r,2500))]).catch(()=>{});

const renderer=new THREE.WebGLRenderer({canvas:cv,antialias:true}),scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(28,1,20,2500);
const sun=new THREE.DirectionalLight('#fff4e0',Math.PI*.74);sun.position.set(-.6,.95,1);scene.add(sun,new THREE.HemisphereLight('#fff','#c9a6ff',Math.PI*.42));
const sky=new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{a:{value:new THREE.Color()},b:{value:new THREE.Color()},m:{value:new THREE.Color()},s:{value:1}},
  vertexShader:'varying vec2 p;void main(){p=position.xy;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:`varying vec2 p;uniform vec3 a,b,m;uniform float s;void main(){vec3 c=mix(b,a,smoothstep(-.5,1.,p.y));vec2 q=(p-vec2(0.,.12))*vec2(min(s,1.3),min(s,1.3)/s);
    float d=length(q);c=mix(c,m,.3*smoothstep(.93,.92,d)+.45*smoothstep(.74,.73,d));gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}`}));
sky.frustumCulled=false;sky.renderOrder=-10;scene.add(sky);
const groundMat=toon(),stage=new THREE.Group();scene.add(stage);
const hill=(r,h)=>new THREE.Mesh(lathe([[0,0],[r*.8,0],[r,-3],[r*.97,-h*.5],[r*.7,-h],[0,-h]],56),groundMat);
const floor=at(hill(78,46),0,-.5,0),wide=at(hill(175,60),0,-.5,22),step=at(hill(128,54),0,51.500,-28),rock=at(hill(122,62),0,111.500,-92);scene.add(floor);stage.add(wide,step,rock);
const shade=()=>{const m=new THREE.Mesh(new THREE.CircleGeometry(1,32),new THREE.MeshBasicMaterial({color:'#2a1230',transparent:true,opacity:.28,depthWrite:false}));m.rotation.x=-Math.PI/2;return m};

const all=CAST.map(c=>{const b=c.build(),o=new THREE.Group(),s=shade();s.scale.set(c.id==='gloria'?40:30,c.id==='gloria'?26:24,1);at(s,0,.4,0);o.add(s,b.o);scene.add(o);return{c,b,o,s,poked:-99}});
const SHOW={name:'Meet the characters',role:'Two witches, two cats and seven oddballs',sky:['#2f2360','#ee7d76'],ground:'#4b8f74',disc:'#ffc98a',bio:'Maren and Tilly are learning magic, with mixed results. Baron von Beige would like everyone to stop being so silly.',job:'Tap anyone to meet them.',poke:'Poke everybody',view:[116,326,304]};
let cur=-1,yaw=0,spin=0,idle=0,now=0;const cam={y:88,h:232,w:250},A=new THREE.Color(),B=new THREE.Color(),M=new THREE.Color(),G=new THREE.Color();
const nav=$('nav');nav.innerHTML=[{name:'Everyone'},...CAST].map((c,i)=>`<button data-i="${i-1}">${c.name.replace('Professor','Prof.').replace(' von Beige',' Beige').replace(/ (Swift|Moonwhistle|Thimblewhip)/,'')}</button>`).join('');

function show(i,jump){
  cur=i;const d=CAST[i]??SHOW;yaw=0;spin=0;idle=0;
  for(const k of['name','role','bio','job','poke'])$(k).textContent=d[k];$('words').scrollTop=0;
  $('tip').hidden=false;$('tip').textContent=i<0?'':'Drag to turn, tap to poke';
  for(const b of nav.children){const on=+b.dataset.i===i;b.setAttribute('aria-current',on);if(on)nav.scrollTo({left:b.offsetLeft-nav.clientWidth/2+b.offsetWidth/2,behavior:calm||jump?'auto':'smooth'})}
  all.forEach((a,j)=>{const[x,y,z,s]=a.c.spot;a.o.visible=i<0||i===j;if(i<0){at(a.o,x,y,z);a.o.scale.setScalar(s);a.o.rotation.y=-x*.0035}else{at(a.o);a.o.scale.setScalar(1);a.o.rotation.y=0}a.s.visible=a.c.id!=='bats'||i>=0});
  stage.visible=i<0;floor.visible=i>=0;
  A.set(d.sky[0]);B.set(d.sky[1]);M.set(d.disc);G.set(d.ground);if(jump)settle(1);else{cam.h=d.view[1]*1.12}
  try{history.replaceState(null,'','#'+(CAST[i]?.id??'everyone'))}catch{}}
function settle(k){let[y,h,w]=(CAST[cur]??SHOW).view;y-=5;h+=8;if(cur>=0&&now>=all[cur].poked&&now-all[cur].poked<1.7){y+=16;h*=1.24;w*=1.12}const u=sky.material.uniforms;cam.y=lerp(cam.y,y,k);cam.h=lerp(cam.h,h,k);cam.w=lerp(cam.w,w,k);u.a.value.lerp(A,k);u.b.value.lerp(B,k);u.m.value.lerp(M,k);groundMat.color.lerp(G,k)}
function poke(i){if(i==null)return;if(i<0)return all.forEach((a,j)=>{a.poked=now+j*.22;say(a.c.id,j*220)});const a=all[i];if(now-a.poked<2&&now>=a.poked)return;a.poked=now;$('tip').hidden=true;say(a.c.id)}
function size(){const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;renderer.setPixelRatio(Math.min(devicePixelRatio||1,2));renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();sky.material.uniforms.s.value=w/h}
new ResizeObserver(size).observe($('stage'));size();

const ray=new THREE.Raycaster(),hit=(x,y)=>{const r=cv.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2),camera);const q=ray.intersectObjects(all.filter(a=>a.o.visible).map(a=>a.b.o),true).find(q=>q.object.isMesh);if(!q)return;let o=q.object;while(o.parent!==scene)o=o.parent;return all.findIndex(a=>a.o===o)};
let down=null;
cv.addEventListener('pointerdown',e=>{down={x:e.clientX,y:e.clientY,l:e.clientX,d:0};cv.setPointerCapture(e.pointerId)});
cv.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-down.l;down.l=e.clientX;down.d=Math.max(down.d,Math.hypot(e.clientX-down.x,e.clientY-down.y));if(down.d>6){yaw+=dx*.011;spin=dx*.011;idle=0}});
cv.addEventListener('pointerup',e=>{if(down&&down.d<=6){const i=hit(e.clientX,e.clientY);if(cur<0){if(i>=0)show(i)}else if(i>=0)poke(i)}down=null});
cv.addEventListener('pointercancel',()=>down=null);
const go=d=>show((cur+1+d+all.length+1)%(all.length+1)-1);
$('prev').onclick=()=>go(-1);$('next').onclick=()=>go(1);$('poke').onclick=()=>poke(cur);nav.onclick=e=>{const b=e.target.closest('button');if(b)show(+b.dataset.i)};
addEventListener('keydown',e=>{if(e.key==='ArrowLeft')go(-1);if(e.key==='ArrowRight')go(1)});
const fromHash=()=>CAST.findIndex(c=>'#'+c.id===location.hash);addEventListener('hashchange',()=>show(fromHash()));

const clock=new THREE.Timer();
function frame(ms){
  clock.update(ms);now+=Math.min(clock.getDelta(),.05);settle(calm?1:.12);
  if(!down){yaw+=spin;spin*=.93;idle+=1/60;if(idle>2.500){const near=Math.round(yaw/TAU)*TAU;yaw+=(near-yaw)*.04}}
  const limit=cur<0?.5:1e9;if(cur<0)yaw=clamp(yaw,-limit,limit);const sway=calm?0:Math.sin(now*.7)*(cur<0?.05:.2);
  if(cur<0){const k=yaw+sway;camera.userData.k=k}else{all[cur].o.rotation.y=yaw+sway;camera.userData.k=0}
  const t=calm?1:now;for(const a of all)if(a.o.visible)a.b.tick(t+a.c.id.length*1.3,now<a.poked?99:now-a.poked);
  const f=Math.tan(14*Math.PI/180)*2,D=Math.max(cam.h/f,cam.w/f/camera.aspect),k=-camera.userData.k;camera.position.set(Math.sin(k)*D,cam.y+D*.11,Math.cos(k)*D);camera.lookAt(0,cam.y-2,0);
  renderer.render(scene,camera);requestAnimationFrame(frame)}
$('note').hidden=true;show(fromHash(),true);requestAnimationFrame(frame);
window.stage={set now(p){all.forEach(a=>a.poked=now-p)},poke,show,all,get cur(){return cur}};
