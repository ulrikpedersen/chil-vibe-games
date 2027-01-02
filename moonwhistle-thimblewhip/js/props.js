// ---------- Props: pests, prizes and small things, built like the cast ----------
import {INK,TAU,ball,small,cyl,cone,dome,ring,lathe,taper,rbox,cut,model,at,group,mirror,eye,label,glow,flat,THICK,toon} from './kit.js';
import * as THREE from 'three';
const PI=Math.PI,sin=Math.sin,cos=Math.cos;
export const starGeo=(r,d=3)=>cut(Array.from({length:10},(_,i)=>{const a=i*TAU/10+PI/2,k=i%2?r*.48:r;return[cos(a)*k,sin(a)*k]}),d);
export function moonGeo(r,d=4){const a=[];for(let i=0;i<=14;i++){const u=-2.1+i/14*4.2;a.push([-cos(u)*r,sin(u)*r])}for(let i=14;i>=0;i--){const u=-1.55+i/14*3.1;a.push([-cos(u)*r*.86+r*.48,sin(u)*r*.86])}return cut(a,d)}
// A giggle: a little moon that is trying not to laugh
export const giggleParts=()=>[[moonGeo(15,5),'#ffe27a',[3,0,-2.500]],[small,INK,[-7,3.500,3],[1.500,2.200,1]],[taper([[-9.500,-3,3],[-6.500,-6,3.200],[-3,-5,3]],[.7,1,.7],8,5),INK],[small,'#ff9d8a',[-9.800,-.5,2.800],[1.900,1.300,.8]]];
export function stapler(){
  const R='#d8343a',G='#8f95a3',base=model([[rbox(66,8,24,3),'#4a3f5c',[0,6,0]],[rbox(56,5,15,2),G,[2,12,0]],...mirror(m=>[[ball,'#3b2433',[m*20,2.500,8],[6,3,5]],[ball,'#3b2433',[m*20,2.500,-8],[6,3,5]]]),...[0,1,2,3].map(i=>[cone,'#fffbe8',[30-i*6,17,i%2?5:-5],[2.400,6,2.400]])]);
  const jaw=at(group(model([[rbox(62,13,21,5),R,[29,6,0]],[rbox(50,5,15,2),G,[28,-2.500,0]],[ball,R,[2,5,0],[9,9,10.500]],...[0,1,2,3].map(i=>[cone,'#fffbe8',[57-i*6,-5.500,i%2?5:-5],[2.400,6,2.400],[PI,0,0]]),...mirror(m=>[[ball,'#fff',[43,14,m*6.500],[6,7,5.500]],[rbox(13,3,3,1),'#8a1d24',[43,20.500,m*7],1,[0,0,.35]]])]),...[-1,1].map(m=>at(model([[ball,INK,[0,0,0],[2,3.200,2]]],null),47.500,14,m*8))),-30,15,0);
  const o=group(base,jaw);return{o,tick(t){jaw.rotation.z=.16+Math.abs(sin(t*6))*.38;o.rotation.z=sin(t*12)*.03}}}
export const TURNED=[
  ()=>model([[lathe([[0,0],[9,0],[13,18],[0,18]],18),'#8fa5f0'],[ball,'#ff9dbd',[0,21,0],[15,8,15]],[ball,'#ffc9d6',[0,28,0],[10,7,10]],[ball,'#fff3dc',[0,34,0],[6,5,6]],[small,'#d8343a',[0,39,0],3.500]]),
  ()=>model([[ball,'#ffd23f',[0,12,0],[17,12,14]],[ball,'#ffd23f',[10,27,0],10.500],[taper([[19,26,0],[26,24.500,0]],[4,2.500],5,8),'#ff8a1f'],[cone,'#ffd23f',[-16,18,0],[5,11,6],[0,0,.9]],...mirror(m=>[[small,INK,[14,30,m*7.500],2]]),[ball,'#f2b92a',[-2,14,12],[9,6,4]]]),
  ()=>model([[lathe([[0,0],[8,0],[8,2],[14,10],[16,22],[0,22]],20),'#fff6e3'],[ring(15.500,1.500),'#27a39a',[0,21,0],1,[PI/2,0,0]],[cyl,'#8a4d2b',[0,20.500,0],[14.500,2,14.500]],[ring(7,2.200),'#fff6e3',[18,12,0]]]),
  ()=>model([[lathe([[0,0],[10,0],[13,14],[0,14]],16),'#d9713c'],[ball,'#4fae5f',[0,25,0],[9,14,9]],[ball,'#4fae5f',[11,26,0],[4,7,4]],[small,'#ff8fb5',[0,39.500,0],4.500],...mirror(m=>[[small,INK,[m*3.500,26,8.600],[1.300,1.800,.8]]])])];
export const heart=()=>model([...mirror(m=>[[ball,'#ff5c7a',[m*5.500,4,0],[8,8,6],[0,0,m*.3]]]),[cone,'#ff5c7a',[0,-6,0],[11.500,15,5.500],[PI,0,0]],[small,'#ffd0da',[-6,7,5],[2.500,2,1]]]);
export const mapProp=()=>model([[rbox(38,26,2,1),'#fff0cb'],...mirror(m=>[[cyl,'#e9d29c',[m*19,0,0],[3.500,29,3.500]]]),[taper([[-12,-6,2],[-5,3,2],[3,-4,2],[11,6,2]],[1,1,1],16,5),'#d8413b'],[small,'#d8413b',[12,7,2],[2.600,2.600,1]]]);
export function bud(){ // a sad, closed flower that opens when it is hit by magic
  const stem=model([[taper([[0,0,0],[4,18,0],[-2,36,0],[0,46,0]],[3,2.600,2.400,2.400],14,8),'#3f9f5a'],[ball,'#4fbf6a',[11,15,0],[9,3,5],[0,0,.5]],[ball,'#4fbf6a',[-8,24,0],[8,3,5],[0,0,-.5]]]);
  const petals=Array.from({length:7},(_,i)=>{const a=i*TAU/7;const q=at(model([[ball,i%2?'#ff6f8f':'#ff9dbd',[0,13,0],[7.500,13,3.500]]]),0,0,0);q.rotation.z=a;return q});
  const face=model([[ball,'#ffd23f',[0,0,3],[10.500,10.500,6]],...mirror(m=>[[small,INK,[m*3.800,1.500,9],[1.300,2,.8]]]),[taper([[-4,-2.500,8.500],[0,-5,9],[4,-2.500,8.500]],[.7,.9,.7],8,5),INK]]);
  const cap=model([[ball,'#8fae5a',[0,3,0],[9,13,9]],[cone,'#6d8f45',[0,14,0],[6,12,6]]]),head=at(group(...petals,face,cap),0,50,2),o=group(stem,head);
  return{o,tick(t,open){const k=open<9e8?Math.min(1,open/.35):0,w=k*(1+(open<2?sin(open*18)*.2*Math.exp(-open*4):0));cap.visible=k<.5;face.scale.setScalar(Math.max(.01,w));petals.forEach(q=>q.scale.setScalar(Math.max(.01,w)));head.rotation.z=k?sin(t*2)*.12:.9;head.position.y=k?50:44;head.position.x=k?0:6;stem.rotation.z=sin(t*1.500)*.03}}}
export function shroom(){const o=group(model([[lathe([[0,0],[16,0],[12,14],[14,32],[0,32]],20),'#fff0e0'],[cyl,'#c9f2ec',[0,33,0],[40,3,36]]]),model([[dome,'#35d0c0',[0,32,0],[56,20,50]],...[[0,51,0,8],[-26,46,14,7],[24,47,16,6],[30,43,-16,6],[-20,47,-20,6]].map(([x,y,z,r])=>[small,'#d6fff4',[x,y,z],[r,3,r]])],undefined,flat),at(glow('#2fa895',190),0,45,-20));return{o,tick(t,p){const k=p<.8?sin(p*26)*.3*Math.exp(-p*5):0;o.scale.set(1+k,1-k+sin(t*2)*.01,1)}}}
export function chest(){const o=group(model([[rbox(52,26,36,3),'#a9663a',[0,15,0]],...mirror(m=>[[rbox(6,27,37.500,2),'#ffc93c',[m*19,15,0]]])])),lid=at(model([[new THREE.CylinderGeometry(18,18,52,20,1,false,-PI/2,PI),'#a9663a',[0,0,18],1,[0,0,PI/2]],[rbox(52.500,5,36.500,2),'#8a4d2b',[0,1,18]],...mirror(m=>[[new THREE.CylinderGeometry(18.800,18.800,6,20,1,false,-PI/2,PI),'#ffc93c',[m*19,0,18],1,[0,0,PI/2]]]),[rbox(10,10,4,2),'#ffc93c',[0,0,37]]]),0,28,-18);o.add(lid);return{o,tick(t,p){lid.rotation.x=-Math.min(1,Math.max(0,p)/.25)*1.900}}}
export function tray(w){return model([[rbox(w,10,86,3),'#8a5032',[0,-7,0]],...mirror(m=>[[rbox(6,22,86,2),'#a9663a',[m*(w/2-3),-3,-2]]]),...[0,1,2].map(i=>[rbox(w-22,3,60,1),i%2?'#fff3dc':'#fffdf6',[i*2-2,-1+i*.8-1,0],1,[0,i*.07-.07,0]])],THICK)}
export const wave=()=>{const o=model([[cone,'#d8343a',[0,16,0],[9,34,12]],[cone,'#ff8a7a',[3,11,0],[7,23,14]],[small,'#ffd0c8',[-6,30,0],3],[small,'#ffd0c8',[8,38,0],2.200]]);return o}
export function door(){const h=540,o=model([[rbox(30,h,110,4),'#7a4b9a',[0,h/2,-10]],...[0,1,2,3].map(i=>[rbox(33,10,112,3),'#ffc93c',[0,60+i*130,-10]]),[ball,'#ffe27a',[0,150,46],[9,12,6]],[ball,INK,[0,150,52],[3,5,2]]],THICK);return o}
export const lever=()=>model([[rbox(72,12,50,4),'#6a5a8f',[0,4,0]],[rbox(58,8,38,3),'#ffc93c',[0,11,0]]]);
