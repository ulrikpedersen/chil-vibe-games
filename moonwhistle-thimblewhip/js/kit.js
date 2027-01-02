// ---------- Kit: cartoon materials and simple solids. y points UP, characters face +z, feet at y=0, about 100 units tall ----------
import * as THREE from 'three';
export const INK='#2a1230',TAU=Math.PI*2;
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),lerp=(a,b,k)=>a+(b-a)*k;
export const V=(x,y,z)=>new THREE.Vector3(x,y,z);

// Cartoon light in three soft-edged steps, a bright rim, and an ink outline
const ramp=(()=>{const n=128,a=new Uint8Array(n),s=(e,x)=>{x=clamp((x-e)/.05+.5,0,1);return x*x*(3-2*x)};
  for(let i=0;i<n;i++){const x=i/(n-1);a[i]=255*(.36+.34*s(.44,x)+.3*s(.68,x))}
  const t=new THREE.DataTexture(a,n,1,THREE.RedFormat);t.minFilter=t.magFilter=THREE.LinearFilter;t.needsUpdate=true;return t})();
// Everything between start and the wave around centre loses its colour: x = where beige begins, y = centre, z = radius already freed
export const BEIGE={value:new THREE.Vector3(1e9,0,0)};
const BEIGE_GLSL=`varying vec3 vW;uniform vec3 bz;vec3 dull(vec3 c){float e=vW.x+sin(vW.y*.03)*26.+sin(vW.y*.011+vW.z*.02)*30.;float k=smoothstep(bz.x-8.,bz.x+8.,e)*smoothstep(bz.z-30.,bz.z+10.,abs(e-bz.y));
  float l=dot(c,vec3(.3,.55,.15));return mix(c,vec3(.98,.76,.49)*(.13+l*1.25),k*.94);}\n`;
export const beiged=(m,prev)=>{m.onBeforeCompile=s=>{prev?.(s);s.uniforms.bz=BEIGE;s.vertexShader='varying vec3 vW;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvW=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader=BEIGE_GLSL+s.fragmentShader.replace('#include <opaque_fragment>','outgoingLight=dull(outgoingLight);\n#include <opaque_fragment>')};m.customProgramCacheKey=()=>'beige'+(prev?'rim':'');return m};
export function toon(o={}){
  const m=new THREE.MeshToonMaterial({gradientMap:ramp,...o});
  m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
    float rim=1.-max(0.,dot(normal,normalize(vViewPosition)));
    outgoingLight+=(diffuseColor.rgb*.5+.18)*smoothstep(.5,.62,rim)*smoothstep(.05,.6,dot(normal,normalize(vec3(-.6,.75,.25))));
    #include <opaque_fragment>`)};
  m.customProgramCacheKey=()=>'rim';return m}
const outline=t=>new THREE.ShaderMaterial({side:THREE.BackSide,uniforms:{t:{value:t},c:{value:new THREE.Color(INK)}},
  vertexShader:'uniform float t;void main(){vec4 p=modelViewMatrix*vec4(position,1.);p.xyz+=normalize(normalMatrix*normal)*t;gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}'});
export const THIN=outline(1.25),THICK=outline(2),paint=toon({vertexColors:true}),flat=new THREE.MeshBasicMaterial({vertexColors:true});
const t2=toon({vertexColors:true});export const world=beiged(t2,t2.onBeforeCompile),worldFlat=beiged(new THREE.MeshBasicMaterial({vertexColors:true}));

// Solids
export const ball=new THREE.SphereGeometry(1,20,14),small=new THREE.SphereGeometry(1,10,8),cyl=new THREE.CylinderGeometry(1,1,1,24),cone=new THREE.ConeGeometry(1,1,18),
  dome=new THREE.SphereGeometry(1,24,10,0,TAU,0,Math.PI/2);
export const ring=(R,r,arc=TAU)=>new THREE.TorusGeometry(R,r,8,Math.max(10,Math.round(arc*6)),arc);
export const lathe=(pts,n=32,a=0,arc=TAU)=>new THREE.LatheGeometry(new THREE.SplineCurve(pts.map(p=>new THREE.Vector2(...p))).getPoints(pts.length*5),n,a,arc);
// A tube whose thickness changes along the way: horns, tails, hats, limbs
export function taper(pts,radii,n=18,round=10){
  const g=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>V(...p))),n,1,round),p=g.attributes.position,m=g.attributes.normal;
  for(let i=0;i<p.count;i++){const u=Math.floor(i/(round+1))/n*(radii.length-1),j=Math.min(radii.length-2,u|0),d=lerp(radii[j],radii[j+1],u-j)-1;
    p.setXYZ(i,p.getX(i)+m.getX(i)*d,p.getY(i)+m.getY(i)*d,p.getZ(i)+m.getZ(i)*d)}
  return g}
// A box with soft edges, so its outline stays closed
export function rbox(w,h,d,r=2){const g=new THREE.BoxGeometry(2,2,2,8,8,8),p=g.attributes.position,n=g.attributes.normal,H=[w/2,h/2,d/2];
  const at=(u,k)=>{const i=Math.round((u+1)*4),m=Math.min(i,8-i),s=i<4?-1:1;return i===4?0:s*(m<=2?H[k]-r*(1-Math.cos(m/2*Math.PI/2+0))*1:(H[k]-r)*.6)};
  for(let i=0;i<p.count;i++){const q=[p.getX(i),p.getY(i),p.getZ(i)].map(at),c=q.map((v,k)=>clamp(v,r-H[k],H[k]-r)),e=V(...q.map((v,k)=>v-c[k])).normalize();
    p.setXYZ(i,c[0]+e.x*r,c[1]+e.y*r,c[2]+e.z*r);n.setXYZ(i,e.x,e.y,e.z)}
  return g}
// A flat shape cut from paper or cloth
export const cut=(pts,thick=1)=>new THREE.ExtrudeGeometry(new THREE.Shape(pts.map(p=>new THREE.Vector2(...p))),{depth:thick,bevelEnabled:false});

export const matrix=(p=[0,0,0],s=1,r=[0,0,0])=>new THREE.Matrix4().compose(V(...p),new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)),Array.isArray(s)?V(...s):V(s,s,s));
// A part is [shape, colour, position, scale, rotation]. Joining them makes one shape per moving piece.
function join(parts){
  const P=[],N=[],C=[],c=new THREE.Color();
  for(const[geo,color,p,s,r,parent]of parts){const q=(geo.index?geo.toNonIndexed():geo.clone()).applyMatrix4(matrix(p,s,r));if(parent)q.applyMatrix4(parent);
    for(const v of q.attributes.position.array)P.push(v);for(const v of q.attributes.normal.array)N.push(v);
    c.set(color);for(let i=q.attributes.position.count;i--;)C.push(c.r,c.g,c.b)}
  const g=new THREE.BufferGeometry();for(const[k,a]of[['position',P],['normal',N],['color',C]])g.setAttribute(k,new THREE.Float32BufferAttribute(a,3));return g}
export function model(parts,ink=THIN,mat=paint){const o=new THREE.Group(),g=join(parts);o.add(new THREE.Mesh(g,mat));if(ink)o.add(new THREE.Mesh(g,ink));return o}
export const at=(o,x=0,y=0,z=0)=>{o.position.set(x,y,z);return o};
export const group=(...a)=>{const o=new THREE.Group();o.add(...a);return o};
export const mirror=f=>[...f(-1),...f(1)];
export const eye=(w,h,px=-.3,z=1)=>model([[ball,INK,[0,0,0],[w,h,z]],[small,'#fff',[w*px,h*.35,z*.8],[w*.36,w*.36,z*.5]]],null);

// Signs and ink stamps: writing on a small canvas
export function label(w,h,draw,o={}){const c=document.createElement('canvas'),g=c.getContext('2d');c.width=w*8;c.height=h*8;g.scale(8,8);g.textAlign='center';g.textBaseline='middle';draw(g);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true,depthWrite:false,...o}))}
// Soft light around a flame
export function glow(color,size){const c=document.createElement('canvas'),g=c.getContext('2d');c.width=c.height=128;const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(255,255,255,.75)');r.addColorStop(.35,'rgba(255,255,255,.25)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,128,128);
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),color,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));s.scale.setScalar(size);return s}
// Little bits that fly out when poked: dust, embers, bubbles, soup
export function puff(n,colors,{from=[0,0,0],push=[0,20,0],spread=20,fall=0,size=3,life=1,start=0}={}){
  const o=new THREE.Group(),bits=Array.from({length:n},(_,i)=>{const m=model([[small,colors[i%colors.length],[0,0,0],1]]),a=i*2.4,r=Math.sqrt((i+.5)/n)*spread;o.add(m);return{m,x:Math.cos(a)*r,y:Math.sin(a)*r*.7,z:Math.sin(a*1.7)*r*.6,s:size*(.6+(i*7%5)/6),l:life*(.6+(i*3%5)/10)}});
  o.visible=false;o.run=p=>{p-=start;o.visible=p>0&&p<life;if(o.visible)for(const b of bits){const k=p/b.l,e=1-(1-Math.min(k,1))**2;b.m.visible=k<1;b.m.position.set(from[0]+(push[0]+b.x)*e,Math.max(from[1]+(push[1]+b.y)*e-fall*p*p,1),from[2]+(push[2]+b.z)*e);b.m.scale.setScalar(Math.max(.01,b.s*Math.sin(Math.PI*Math.min(1,.15+k*.85))))}};
  return o}
