// ---------- Scenery: the ground and everything you can't touch. Built once, in chunks, so phones can skip what is off screen ----------
import * as THREE from 'three';
import * as L from './level.js';
import {INK,TAU,V,ball as BALL,cone,dome,ring,lathe,taper,rbox,cut,model,at,group,matrix,label,glow,world,worldFlat,THICK,flat,mirror,lerp} from './kit.js';
import {moonGeo,starGeo} from './props.js';
const PI=Math.PI,sin=Math.sin,cos=Math.cos;
const S=new THREE.SphereGeometry(1,11,8),B=new THREE.SphereGeometry(1,18,12),C=new THREE.CylinderGeometry(1,1,1,12),K=new THREE.ConeGeometry(1,1,10);
let seed=7;const rnd=(a=0,b=1)=>{seed=(seed*16807)%2147483647;return a+(b-a)*seed/2147483647},pick=a=>a[rnd(0,a.length)|0];
const near=new Map(),far=new Map(),bright=new Map();
const haze=new THREE.Color('#8a6fb0'),tint=new THREE.Color();let air=0; // things further back fade a little into the evening
const put=(map,x,parts,px=x,y=0,z=0,s=1,ry=0,rz=0)=>{const k=Math.floor(x/650),M=matrix([px,y,z],s,[0,ry,rz]);if(!map.has(k))map.set(k,[]);for(const q of parts)map.get(k).push([q[0],air?'#'+tint.set(q[1]).lerp(haze,air).getHexString():q[1],q[2],q[3],q[4],q[5]?M.clone().multiply(q[5]):M])};

// ----- Small plants and trees -----
const CAPS=['#ff6b5e','#ff9a3c','#e85aa0','#8d6bd1','#27b3a0'],LEAF=['#ff7f8f','#ffb35c','#e36bb5','#46c2a5','#9a7be0'];
const tuft=c=>[-1,0,1].map(i=>[taper([[i*4,0,0],[i*6,9,0],[i*10,15+(i?0:6),1]],[2.400,1.800,.4],5,5),c]);
const shroom=(c=pick(CAPS))=>[[C,'#fff0e0',[0,8,0],[4,18,4]],[new THREE.SphereGeometry(1,14,6,0,TAU,0,PI/2),c,[0,15,0],[13,11,13]],[S,'#fff',[-4,24,6],2.400],[S,'#fff',[6,21,7],2]];
const daisy=()=>{const c=pick(['#fff','#ffd0e0','#ffe9a0']);return[[taper([[0,0,0],[2,12,0],[0,22,0]],[1.300,1.100,1],6,5),'#3f9f5a'],...[0,1,2,3,4].map(i=>[S,c,[cos(i*TAU/5)*5,24+sin(i*TAU/5)*5,1],[3.800,3.800,1.800]]),[S,'#ffb52e',[0,24,3],[3.200,3.200,2]]]};
function curlTree(h=230,c=pick(LEAF),c2=pick(LEAF)){const d=rnd()<.5?-1:1,q=Array.from({length:12},(_,i)=>{const a=i*.55,r=34*Math.exp(-i*.13);return[d*(40-cos(a)*r+0),h+sin(a)*r,0]});
  return[[taper([[0,-10,0],[-d*12,h*.35,0],[d*6,h*.7,0],...q],[19,13,11,9,8,7,6,5,4],46,8),'#7a4a5e'],...[[-30,.72,42],[34,.62,34],[-6,.98,50],[40,1.050,36]].map(([x,k,r],i)=>[B,i%2?c:c2,[x*1.300,h*k+28,-22-i*3],[r,r*.8,r*.75]]),...[[-44,.82],[16,1.180],[52,1.120]].map(([x,k])=>[S,'#fff3c9',[x,h*k+22,14],5])]}
function shroomTree(h=200,c=pick(CAPS)){return[[taper([[0,-10,0],[10,h*.4,0],[-6,h*.8,0],[0,h,0]],[20,14,12,14],16,9),'#ffe9d6'],[new THREE.SphereGeometry(1,20,7,0,TAU,0,PI/2),c,[0,h-8,0],[86,62,70]],[C,'#ffd6c9',[0,h-8,0],[80,5,64]],...[[-40,38,38,10],[10,52,36,13],[48,26,36,9],[-4,26,58,8]].map(([x,y,z,r])=>[S,'#fff6ea',[x,h-8+y,z],[r,r,5]])]}
function teapotHouse(){return[[B,'#f7e3d0',[0,62,0],[92,70,70]],[new THREE.SphereGeometry(1,18,7,0,TAU,0,PI/2),'#e8536b',[0,112,0],[62,34,50]],[S,'#ffc93c',[0,150,0],10],[taper([[80,40,0],[120,62,0],[136,108,0],[152,116,0]],[22,15,12,13],14,9),'#f7e3d0'],[ring(38,10,PI*1.300),'#f7e3d0',[-96,68,0],1,[0,0,PI*.35]],[rbox(38,58,6,3),'#7a4a5e',[-10,28,66]],[S,'#ffc93c',[2,28,71],3],[B,'#ffe27a',[42,72,58],[15,15,6]],[ring(15,3),'#7a4a5e',[42,72,63]]]}

// ----- Ground -----
const LOOK={grass:{soil:'#8a4f74',deep:'#6b3b63',top:'#35b487',lip:'#57d39b'},rock:{soil:'#54478c',deep:'#3c3270',top:'#2f9fa6',lip:'#5fd6cc'}};
const DRAWERS=['#ff7f6b','#27a39a','#f2b53c'];let dr=0;
for(const[x0,x1,y,look]of L.GROUND){
  if(look==='cabinet'){const w=x1-x0,c=DRAWERS[dr++%3];put(near,x0,[[rbox(w,760,130,6),c,[w/2,-380,-10]],[rbox(w+10,14,140,5),'#fff0cb',[w/2,-7,-10]],...(w>70?[0,1,2,3].flatMap(i=>[[rbox(w-16,84,6,3),c,[w/2,-62-i*100,57]],[rbox(30,7,8,3),'#ffe27a',[w/2,-74-i*100,62]],[rbox(34,15,3,1),'#fffdf3',[w/2,-48-i*100,61]]]):[])],x0,y);continue}
  const c=LOOK[look],wide=x1-x0;put(near,(x0+x1)/2,[[rbox(wide,700,140,12),c.soil,[wide/2,-356,-12]],[rbox(wide+6,26,154,10),c.top,[wide/2,-13,-10]]],x0,y);
  for(let a=x0;a<x1;){const w=Math.min(325,x1-a);
    put(near,a+w/2,[
      ...Array.from({length:Math.round(w/27)},(_,i)=>[S,i%3?c.top:c.lip,[i*27+13,-22-rnd(0,7),61],[16,rnd(11,20),8]]),
      ...Array.from({length:4},()=>[S,c.deep,[rnd(20,w-20),rnd(-75,-330),57],[rnd(9,24),rnd(7,16),7]])],a,y);
    // Buried treasure: bones, buttons, spoons and somebody's alarm clock
    const t=rnd(50,w-50),q=-rnd(90,200);put(near,a+w/2,pick([[[taper([[-16,0,0],[16,0,0]],[3.500,3.500],3,7),'#fff3dc'],...mirror(m=>[[S,'#fff3dc',[m*18,4,0],5],[S,'#fff3dc',[m*18,-4,0],5]])],[[ring(12,5),'#ffc93c'],[S,'#ffc93c',[0,0,-2],[12,12,3]]],[[taper([[0,-20,0],[0,8,0]],[2.500,2],4,6),'#c9d0e0'],[S,'#c9d0e0',[0,17,0],[8,11,3]]],[[S,'#e8536b',[0,0,0],[17,17,6]],[S,'#fff6e3',[0,0,3],[13,13,5]],[taper([[0,0,8],[0,8,8]],[1.200,1],3,5),INK],[taper([[0,0,8],[5,-3,8]],[1.200,1],3,5),INK],...mirror(m=>[[S,'#ffc93c',[m*11,15,0],6]])]]),a+t,y+q,60,1,0,rnd(-.7,.7));
    for(let i=0;i<w/48;i++){const x=rnd(12,w-12),z=rnd()<.28?rnd(42,54):rnd(-78,-42);if(look==='rock'&&rnd()<.5)put(near,a+w/2,[[K,pick(['#8fe9ff','#c9a0ff','#ff9de0']),[0,14,0],[6,32,6],[0,0,rnd(-.4,.4)]],[K,'#d9f6ff',[7,7,2],[4,18,4],[0,0,-.5]]],a+x,y-3,z,z>0?.5:1);
      else put(near,a+w/2,pick(look==='rock'?[()=>shroom('#35d0c0'),()=>tuft('#2f9fa6')]:[()=>tuft('#2b9a72'),()=>tuft('#57d39b'),daisy,daisy,shroom])(),a+x,y-3,z,z>0?.75:rnd(.9,1.300))}
    a+=w}}
// Cliffs and the cave roof
for(const[x0,x1,y0,y1,look]of L.BLOCKS){if(look==='edge'){for(let i=0;i<7;i++)put(near,x0,[[B,LOOK.grass.deep,[0,0,0],[90,90,60]],[B,LOOK.grass.top,[10,52,0],[80,44,56]]],x0-50-(i%2)*25,40+i*120,-20);continue}
  put(near,(x0+x1)/2,[[rbox(x1-x0+(x0<3000?30:0),y1-y0,250,14),'#4a3e80',[(x1-x0)/2+(x0<3000?15:0),(y1-y0)/2,-70]]],x0,y0);
  for(let a=x0;a<x1;a+=320){const w=Math.min(320,x1-a);put(near,a+w/2,[...Array.from({length:Math.round(w/38)},(_,i)=>[S,i%2?'#3c3270':'#574a94',[i*38+19,rnd(2,10),40],[25,rnd(16,38),20]]),...Array.from({length:10},()=>[B,pick(['#574a94','#413673']),[rnd(20,w-20),rnd(70,620),50],[rnd(22,58),rnd(16,36),10]]),...Array.from({length:3},()=>[taper([[0,0,0],[6,-26,4],[-4,-rnd(50,86),2]],[4,3,1],9,6),'#2f9fa6',[rnd(20,w-20),0,48]])],a,y0)}}
// The wall at the back of the cave
put(near,3990,[[rbox(2140,1100,30,6),'#2c2459',[1070,360,-215]]],2920,0);
for(let a=2920;a<5060;a+=268)put(near,a+134,[...Array.from({length:9},()=>[S,pick(['#352c69','#251e4d']),[rnd(0,268),rnd(0,700),-196],[rnd(30,70),rnd(24,56),9]]),...Array.from({length:2},()=>[K,pick(['#5f8fd0','#8a62c9']),[rnd(20,250),rnd(110,560),-186],[10,54,8],[0,0,rnd(-1,1)]])],a,0);

// ----- Ledges -----
for(const[x0,x1,y,look]of L.LEDGES){const w=x1-x0,m=w/2;
  if(look==='mushroom')put(near,x0,[[taper([[6,-y,-20],[-8,-y*.5,-20],[0,-10,-10]],[13,9,12],14,9),'#ffe9d6'],[B,'#ff6b5e',[0,-9,0],[m+12,10,52]],[C,'#ffd6c9',[0,-16,0],[m+2,6,44]],...[[-m*.5,20],[m*.1,34],[m*.6,16]].map(([x,z])=>[S,'#fff6ea',[x,-1,z],[9,3,8]])],x0+m,y);
  else if(look==='shelf')put(near,x0,[[rbox(w+6,14,100,4),'#9a5b3a',[0,-7,-12]],...mirror(k=>[[taper([[k*(m-12),-10,-20],[k*(m-16),-36,-60],[k*(m-12),-60,-170]],[5,5,5],8,6),'#7a4630']]),...Array.from({length:4},(_,i)=>[rbox(9,26+(i%3)*6,24,1.500),['#e8536b','#3f6fd1','#ffc93c','#27a39a'][i],[-m+18+i*10,13+(i%3)*3,-46],1,[0,0,i===3?-.25:0]])],x0+m,y)}
// The crooked cottage, whose roof you can stand on
put(near,2680,[[rbox(196,300,120,8),'#f2d3b0',[0,150,-92],1,[0,0,.015]],[rbox(262,26,170,8),'#e8536b',[0,-13+330,-22]],...[0,1].flatMap(r=>Array.from({length:9},(_,i)=>[S,(i+r)%2?'#ff7f8f':'#c93f5c',[-112+i*28,312-r*13,62+r],[16,12,6]])),
  [K,'#c93f5c',[10,420,-110],[130,200,80],[0,0,-.08]],[C,'#8a5a6e',[-78,400,-90],[15,110,15]],[C,'#6d4458',[-78,458,-90],[20,10,20]],[rbox(58,104,8,4),'#6a4fb0',[-34,54,-30]],[C,'#6a4fb0',[-34,104,-30],[29,8,29],[PI/2,0,0]],[S,'#ffc93c',[-16,54,-24],4],...[[46,120],[44,222],[-44,222]].flatMap(([x,y])=>[[rbox(46,48,6,3),'#7a4a5e',[x,y,-30]],[rbox(36,38,6,2),'#ffe27a',[x,y,-28]],[rbox(4,40,3,1),'#7a4a5e',[x,y,-24]],[rbox(38,4,3,1),'#7a4a5e',[x,y,-24]]]),[taper([[65,330,-20],[65,392,-20]],[2.500,2],4,6),'#5b4a7a'],[taper([[36,378,-20],[94,378,-20]],[1.800,1.800],4,6),'#5b4a7a']],2680,0);
// The stall at the start, if you go left
put(near,-330,[[rbox(120,46,46,4),'#a9663a',[0,23,-62]],[rbox(130,8,56,3),'#c98b4a',[0,50,-60]],...mirror(m=>[[C,'#8a5032',[m*58,80,-80],[4,160,4]]]),...[0,1,2,3,4].map(i=>[rbox(28,10,80,4),i%2?'#fff6e3':'#27a39a',[-56+i*28,158,-56],1,[.35,0,0]]),[taper([[-10,80,-50],[-10,62,-48],[4,57,-44]],[6,6,5.500],10,8),'#fff6e3'],[ring(6,2),'#e8536b',[-10,79,-50],1,[PI/2,0,0]]],-330,0);
// Bureaucracy: desks, towers of paper and a very long queue rope
for(const[x,y]of[[5200,120],[6720,60],[6930,60],[7480,60],[7700,60],[7960,60]]){put(near,x,[[rbox(110,10,50,3),'#27a39a',[0,62,0]],...mirror(m=>[[rbox(12,60,44,3),'#1f857e',[m*44,30,0]]]),...Array.from({length:6},(_,i)=>[rbox(34,5,26,1),i%2?'#fffdf3':'#ffe9c4',[-22+rnd(-4,4),70+i*5.500,0],1,[0,rnd(-.3,.3),0]]),[C,'#ff7f6b',[30,76,4],[7,18,7]],[taper([[30,80,4],[36,104,4]],[1.500,1.200],3,5),'#ffc93c']],x,y,-104)}
for(let x=5100;x<7300;x+=290)put(far,x,[[rbox(150,rnd(260,520),90,6),pick(['#ff9a7a','#5fc4b4','#f2c464']),[0,150,0]],...[0,1,2].map(i=>[rbox(118,66,8,3),pick(['#ffb59c','#7fd6c8','#ffd98a']),[0,90+i*84,46]])],x+rnd(-40,40),-120,rnd(-470,-330));

// ----- Further and further away -----
air=.42;
const open=x=>x<2860||x>5120;
for(let x=-900;x<9300;x+=170){if(!open(x))continue;const z=rnd(-330,-170),b=x>5100&&x<7300;if(!b||rnd()<.35)put(near,x,rnd()<.55?curlTree(rnd(190,300)):shroomTree(rnd(130,240)),x+rnd(-40,40),-60,z,rnd(.8,1.100))}
air=.2;for(const x of[590,1750,7560,8900])put(near,x,teapotHouse(),x,-10,-230,1.100,rnd(-.3,.1));
air=0;const hills=(z,n,c,w,h,y)=>{for(let i=0;i<n;i++){const k=(1-z/2000),x=lerp(-1500*k,9000+1500*k,i/(n-1))+rnd(-60,60);put(far,x,[[B,pick(c),[0,0,0],[w*rnd(.8,1.300),h*rnd(.7,1.300),60]]],x,y,z+rnd(-20,20));if(z>-900&&rnd()<.6)put(far,x,rnd()<.5?shroomTree(150,'#b06ab0'):[[K,'#8a5aa8',[0,110,0],[60,240,40]],[K,'#9a68b5',[0,190,0],[44,170,36]]],x+rnd(-90,90),y+h*.72,z+30,rnd(.7,1.200))}};
hills(-620,26,['#8b5aa5','#7c4f9a'],360,210,-130);hills(-1150,18,['#b873b0','#a868ac'],620,360,-120);

// The secret circle, which lights up
export function buildScenery(scene){
  for(const[map,ink]of[[near,THICK],[far,null]])for(const parts of map.values())if(parts.length)scene.add(model(parts,ink,world));
  const sign=(text,x,y,w=150,h=44,z=-30,rot=0,size=15)=>{const g=group(model([[rbox(w,h,6,3),"#c98b4a"]],THICK),at(label(w,h,c=>{c.fillStyle=INK;c.font=`400 ${size}px Caprasimo,Georgia,serif`;const t=text.split('\n');t.forEach((l,i)=>c.fillText(l,w/2,h/2+(i-(t.length-1)/2)*size*1.150))}),0,0,3.500));at(g,x,y,z);g.rotation.z=rot;scene.add(g);return g};
  const post=(x,y,h)=>{const o=model([[taper([[0,0,0],[3,h*.5,0],[0,h,0]],[5,4,4],6,7),'#8a5032']],THICK);at(o,x,y,-36);scene.add(o)};
  sign('GENUINE HUMAN\nTREASURES',-330,126,118,34,-22,.03,12);
  post(-120,0,80);sign('NOTHING THIS WAY\n(honest)',-120,86,150,42,-30,-.05,13);
  sign('MIND YOUR HAT',3110,170,170,40,64,-.04,19);
  post(5130,120,150);post(5290,120,150);sign('MINISTRY OF\nSENSIBLE THINGS',5210,290,210,62,-30,0,22);
  post(6590,60,90);sign('QUEUE HERE\n(forever)',6590,164,120,42,-30,.05);
  sign('NO WHIMSY\nBEYOND THIS POINT',7300,330,210,60,-40,0,20);post(7230,60,250);post(7370,60,250);
  const was=[[L.DUSTIN,'DUSTIN\nWAS HERE'],[L.WICK,'WICK\nWAS HERE']].map(([q,t])=>{const g=sign(t,0,74,96,42,0,-.04,14),o=group(at(model([[taper([[0,0,0],[2,35,0],[0,64,0]],[5,4,4],6,7),'#8a5032']],THICK),0,0,-6),g);at(o,q.x,q.y,-44);o.visible=false;scene.add(o);return o});
  // An owl on the weathervane. It is watching you.
  const owl=at(group(model([[BALL,'#b98b58',[0,0,0],[13,16,11]],[BALL,'#f2dcb5',[0,-3,6],[8,10,6]],...mirror(m=>[[cone,'#b98b58',[m*8,16,0],[4,9,4],[0,0,-m*.3]],[BALL,'#fff6e3',[m*5.500,5,8],[5.500,5.500,3]],[BALL,INK,[m*5.500,5,10.500],[2.500,3,1.500]]]),[cone,'#ffb52e',[0,1,12],[2,5,2],[PI/2,0,0]]])),2745,408,-20);owl.rotation.y=-1.400;scene.add(owl);
  const pts=new THREE.Mesh(new THREE.RingGeometry(30,35,40),new THREE.MeshBasicMaterial({color:'#b9a8ff',transparent:true,opacity:.5}));pts.rotation.x=-PI/2;const inner=new THREE.Mesh(new THREE.RingGeometry(14,17,5),pts.material);inner.rotation.x=-PI/2;const circle=at(group(pts,inner),3365,433,-5);const beam=at(glow('#ffe9a0',170),0,40,10);beam.material.opacity=0;circle.add(beam);scene.add(circle);
  const ghosts=L.LEDGES.filter(l=>l[3]==='ghost').map(([x0,x1,y])=>{const mat=new THREE.MeshBasicMaterial({color:'#bff6ff',transparent:true,opacity:0}),m=new THREE.Mesh(rbox(x1-x0,14,70,5),mat),rim=new THREE.Mesh(rbox(x1-x0+6,20,76,6),new THREE.MeshBasicMaterial({color:'#6a8bff',transparent:true,opacity:0,side:THREE.BackSide}));const g=at(group(m,rim),(x0+x1)/2,y-7,0);scene.add(g);return{g,x:(x0+x1)/2,y,mats:[mat,rim.material]}});
  return{was,owl,circle:{ring:pts.material,beam:beam.material},ghosts}}
// The moon, with the Baron's stamp on it until somebody does something about that
export function bigMoon(){const o=group(at(glow('#fff0c0',640),0,0,-30),model([[BALL,'#fff0c4',[0,0,0],[120,120,10]],...[[-40,38,20],[46,-30,26],[28,58,12],[-58,-34,14]].map(([x,y,r])=>[BALL,'#f2d99c',[x,y,7],[r,r*.9,5]])],null,flat)),eyes=model([...mirror(m=>[[taper([[m*34-12,8,14],[m*34,1,15],[m*34+12,8,14]],[2.500,3.500,2.500],8,6),INK],[BALL,'#ffb3a0',[m*56,-14,11],[12,7,3]]])],null,flat),happy=model([[taper([[-24,-20,14],[0,-38,15],[24,-20,14]],[3,4,3],12,6),INK]],null,flat),sad=model([[taper([[-18,-34,14],[0,-24,15],[18,-34,14]],[3,3.500,3],12,6),INK]],null,flat);
  const stamp=at(label(190,70,g=>{g.translate(95,35);g.rotate(-.16);g.strokeStyle=g.fillStyle='#d8343a';g.lineWidth=5;g.strokeRect(-80,-22,160,44);g.font='400 36px Caprasimo,Georgia,serif';g.fillText('DENIED',0,2)}),0,40,20);o.add(eyes,happy,sad,stamp);
  return{o,set(ok){happy.visible=ok;sad.visible=stamp.visible=!ok}}}
