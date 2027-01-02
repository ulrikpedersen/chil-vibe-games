// ---------- The cast. Each entry has its words, its colours and build(), which returns { o, tick(t, p) } ----------
// t = time in seconds, p = seconds since the character was last poked.
import * as THREE from 'three';
import {INK,TAU,V,clamp,lerp,ball,small,cyl,cone,dome,ring,lathe,taper,rbox,cut,model,at,group,mirror,eye,label,glow,puff,flat} from './kit.js';
import {HEROES} from './heroes.js';
const sin=Math.sin,PI=Math.PI;
const hop=(p,a,b,h)=>p>a&&p<b?sin((p-a)/(b-a)*PI)*h:0;            // up and down once between a and b
const bump=(p,a,b)=>clamp((p-a)/.12,0,1)*clamp((b-p)/.18,0,1);       // 1 between a and b, soft ends
const wob=(p,a,k=.25,f=22)=>p>a?sin((p-a)*f)*k*Math.exp(-(p-a)*5):0; // a jelly wobble that dies out
const blink=(t,o=0)=>((t+o)%3.7)<.13?.12:1;
const squash=(o,k)=>o.scale.set(1+k,1-k,1+k);

function wick(){
  const WAX='#fff0cb',DRIP='#ffe0a3',HAT='#25808a',HAT2='#1c626f',CAPE='#b8326b';
  const body=model([
    [lathe([[0,9],[17,9],[18.500,12],[16.800,17],[16,36],[16,56],[14,60],[0,60]]),WAX],
    ...[[.5,17,9],[1.35,16,15],[2.2,17,7],[3.3,16.500,13],[4.4,16.500,8],[5.5,16,12]].flatMap(([a,r,l])=>{const x=sin(a)*r*.93,z=Math.cos(a)*r*.93;return[[taper([[x*.9,59,z*.9],[x,56,z],[x,57-l,z]],[3,2.6,2.3],8,8),DRIP],[small,DRIP,[x,56-l,z],[2.9,3.6,2.9]]]}),
    [ball,'#ff9d8a',[-10.5,34,11.5],[3.2,2,1.4],[0,-.75,0]],[ball,'#ff9d8a',[10.500,34,11.500],[3.2,2,1.4],[0,.75,0]]]);
  const smile=model([[taper([[-4,0,0],[0,-3,1],[4,0,0]],[.8,1,.8],10,6),INK]],null);at(smile,0,34,15.2);
  const eyes=group(at(eye(3,4.6),-6,40.500,14.4),at(eye(3,4.6),6,40.500,14.4));
  const cape=model([[lathe([[14,50],[18,40],[22,24],[27,9],[25.500,9],[20,25],[14,48]],26,PI*.42,PI*1.16),CAPE],[ring(15.800,2.6),'#8f2355',[0,50,0],[1,1,1],[PI/2,0,0]],[ball,'#ffc93c',[0,48,16.500],[3.4,3.4,2]]]);
  const boots=mirror(m=>[[ball,'#6b3f2a',[m*8.500,4.500,3],[6.500,4.800,9]],[cyl,'#6b3f2a',[m*8.500,8,0],[5,7,5]],[cyl,'#8f5a3c',[m*8.500,11,0],[5.8,2,5.8]]]);
  const arm=m=>model([[taper([[0,0,0],[m*6,-6,3],[m*12,-9,8]],[3.2,2.8,2.6],10,8),WAX],[ball,WAX,[m*12.500,-9,8.500],4.2]]);
  const L=at(arm(-1),-15,42,2),R=at(arm(1),15,42,2);
  R.add(at(model([[cyl,'#e9b872',[0,8,0],[1.3,44,1.3]],[ball,'#e0392b',[0,31,0],[3.2,4.4,3.2]]]),13,-8,9));
  // The hat: burned open at the tip, with Wick's flame poking out
  const wave=g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z)/29;p.setY(i,p.getY(i)+r*r*3.4*sin(Math.atan2(z,x)*2+.8))}g.computeVertexNormals();return g};
  const hat=group(model([[wave(lathe([[0,-1],[16,-1.500],[28,-2],[29,-.5],[27,1],[15,2.500],[0,3]],40)),HAT],
    [taper([[0,0,0],[0,10,0],[-2,20,0],[2,30,0],[9,36,1]],[17,14.500,11,8,5.5],24,18),HAT],[ring(15.5,2.5),'#ffc93c',[0,4.500,0],[1,1,1.300],[PI/2,0,0]],
    [rbox(8,8,2,1),'#e8863a',[-6,15,10.800],1,[-.35,-.5,.2]],[ring(5.4,1.5),'#3b2433',[9.3,36.400,1],1,[PI/2-.15,1.02,0]],[small,'#3b2433',[9,36,1],[4.5,3,4.5]]]));
  const drop=lathe([[0,-5],[5,-3],[6.500,2],[4.5,9],[1.6,15],[0,20]],18);
  const flame=model([[drop,'#ff8a1f']],undefined,flat),core=model([[drop,'#ffe27a',[0,-.5,5],[.6,.64,.5]]],null,flat),fire=at(group(flame,core,glow('#ff9a3c',74)),11,41,1);hat.add(fire);
  const light=new THREE.PointLight('#ffb04a',900,0,1.6);light.position.set(6,12,22);hat.add(light);at(hat,0,58,0);hat.rotation.z=.06;
  const sparks=puff(16,['#ffd24a','#ff8a1f','#ff5a2a'],{from:[12,106,0],push:[0,34,0],spread:38,size:2.4,life:1.3,start:.25});
  const top=group(body,smile,eyes,cape,L,R,hat),o=group(model(boots),top,sparks);
  return{o,tick(t,p){const k=bump(p,.22,1.1);squash(top,sin(t*2.6)*.012+bump(p,0,.2)*.12-k*.05+wob(p,1.1,.08));
    hat.position.y=58+hop(p,.22,1.15,24);hat.rotation.z=.06+sin(t*1.3)*.03+hop(p,.22,1.15,.35);hat.rotation.y=p<1.15&&p>.22?(p-.22)/.93*TAU:0;
    fire.scale.set(1+k*.8+sin(t*17)*.05,1+k*1.2+sin(t*13)*.11+sin(t*29)*.05,1+k*.8);fire.rotation.z=-.15+sin(t*5)*.1;light.intensity=900+sin(t*19)*90+k*1600;
    L.rotation.z=sin(t*2.6)*.07-k*1.5;R.rotation.z=sin(t*2.6+.6)*.07+k*.5;eyes.children.forEach(e=>e.scale.set(1+k*.35,blink(t)*(1+k*.35),1));smile.scale.y=k>.3?-.8:1;sparks.run(p)}}}

function dustin(){
  const S='#efb64f',S2='#d6922f',rows=[];
  for(let i=0;i<22;i++){const a=i/22*TAU,x=sin(a),z=Math.cos(a),j=(i*7%5)*.8;rows.push([taper([[x*6,50,z*5],[x*17,36,z*14],[x*19,18,z*15.5],[x*(22+j),1+j,z*(18+j)]],[3,4,3.6,1],12,7),i%2?S:S2])}
  const bundle=model([[ball,S,[0,26,0],[17,25,14]],...rows]);
  const band=model([[ring(9.5,2.2),'#c7412f',[0,49,0],[1.05,.95,1],[PI/2,0,0]],[ring(8,2),'#c7412f',[0,53,0],[1,.95,1],[PI/2,0,0]]]);
  const stick=model([[taper([[0,48,0],[1,72,0],[-2,94,0],[2,116,0]],[4.2,3.6,3.4,3.9],26,12),'#8a5032'],[ball,'#8a5032',[2,116,0],[4,4,4]],[ring(4,1.1),'#63351f',[-1.500,92,0],1,[PI/2,.1,0]],
    [taper([[-1,80,0],[7,85,1],[11,92,1]],[1.8,1.3,.9],8,7),'#8a5032'],[ball,'#6dbb4b',[13.5,94,1],[5,2.400,2.500],[0,0,.7]]]);
  const scarf=model([[ring(14.500,4.2),'#3f6fd1',[0,43.500,0],[1.03,.88,1],[PI/2,0,0]],[taper([[14,43,6],[21,35,9],[23,23,10]],[3.4,4.4,5],10,8),'#3f6fd1'],[taper([[22.700,26.500,9.800],[23,23.500,10]],[5,5.3],3,8),'#ffe9c4']]);
  const white=mirror(m=>[[ball,'#fff',[m*7.500,32,16.500],[6.2,7,3.5]]]),lids=at(model(mirror(m=>[[dome,S2,[m*7.500,0,0],[6.800,7.6,4.6],[0,0,-m*.18]]])),0,32,16.600);
  const pupils=model(mirror(m=>[[ball,INK,[m*6.800,30.5,19.800],[2.400,3,1]],[small,'#fff',[m*6.800-1,31.500,20.700],.9]]),null);
  const nose=at(model([[ball,'#f0503c',[0,0,0],[5.2,4.6,4.6]],[small,'#ffd0c2',[-1.700,1.700,3.800],[1.300,1,.7]]]),0,25,20.500);
  const drip=at(model([[ball,'#a6e3f2',[0,-2,0],[1.5,2.4,1.5]]]),1.500,20,22.500),mouth=at(model([[ball,INK,[0,0,0],[3.4,2,1]]],null),0,15.500,20);
  const arm=m=>at(model([[taper([[0,0,0],[m*9,-5,5],[m*13,-1,12]],[1.8,1.5,1.3],10,7),'#8a5032'],[taper([[m*12.5,-1,11],[m*16,2,13],[m*17,6,13]],[1.2,1,.7],6,6),'#8a5032'],[taper([[m*12.5,-1,11],[m*12,3,15],[m*13,6,16]],[1.2,1,.7],6,6),'#8a5032']]),m*17,30,2);
  const L=arm(-1),R=arm(1);L.add(at(model([[cut([[-7,0],[6,2],[9,-13],[1,-10],[-6,-15]],1.2),'#fff'],[small,'#ff8fb5',[-1,-7,1.200],[1.800,1.800,.6]]]),-14,4,14));
  const cloud=puff(26,['#fff6e0','#e9dcc3','#d8c8ae'],{from:[0,22,24],push:[0,4,34],spread:44,size:6,life:1.5,start:1}),floor=puff(14,['#e9dcc3','#fff6e0'],{from:[0,3,0],push:[0,3,0],spread:46,size:5,life:1,start:1});
  const top=group(bundle,band,stick,scarf,model(white),lids,pupils,nose,drip,mouth,L,R),o=group(top,cloud,floor);
  return{o,tick(t,p){const w=p<1?clamp(p/.95,0,1):0,k=bump(p,1,1.7); // ah... ah... CHOO
    at(top,0,3+sin(t*1.8)*2.200+hop(p,1,1.95,46),0);top.rotation.set(-w*.42+k*.3,0,.05+sin(t*1.2)*.03+(p>1&&p<1.95?sin((p-1)*18)*.14:0));squash(top,w*.06+wob(p,1.95,.14));
    nose.scale.setScalar(1+w*.55+sin(t*3)*.03+(w?sin(t*40)*.06*w:0));lids.rotation.x=(blink(t)<1||w>.5?1.25:0)+k*1.25;lids.position.y=32+(lids.rotation.x?1:0);mouth.scale.set(1+w*.5,1+w*1.6+k*.8,1);drip.scale.y=.7+((t*.5)%1)*.9;drip.visible=p>3;
    L.rotation.z=-w*.5+k*.8;R.rotation.z=w*.5-k*.8;cloud.run(p);floor.run(p)}}}

function newt(){
  const IRON='#55517d',IRON2='#3f3b62',SKIN='#ff8b3d',BELLY='#ffd28a',SPOT='#d9572b';
  const pot=model([[lathe([[0,12],[20,13],[35,24],[38,38],[32,52],[31,55],[36,58],[36,61],[30,61],[28,54],[28,50]],40),IRON],...mirror(m=>[[ring(6,2),IRON2,[m*39,44,0],1,[0,0,0]]]),
    [ball,'#77729f',[-18,40,30.500],[4,7,1.500],[-.1,-.5,.3]],...[0,1,2].map(i=>[small,'#77729f',[(i-1)*19,56.500,35-Math.abs(i-1)*5.500],2])]);
  const soup=at(model([[cyl,'#8ccf3f',[0,0,0],[30,3,30]],[cyl,'#a9e35a',[9,.9,8],[9,2,7]],[cyl,'#a9e35a',[-15,.9,-6],[7,2,6]]],null),0,54.500,0);
  const carrot=at(model([[cone,'#ff7a2b',[0,0,0],[3.4,14,3.4],[0,0,1.800]],[taper([[-6,1,0],[-10,4,0],[-12,8,1]],[1.500,1.400,.6],6,6),'#4aa84c'],[taper([[-6,1,0],[-12,2,2],[-15,4,3]],[1.400,1.300,.6],6,6),'#4aa84c']]),19,57.500,15);
  const bubbles=Array.from({length:4},(_,i)=>at(model([[small,'#c9f27f',[0,0,0],1]]),[-20,12,-8,20][i],56,[10,-16,20,-4][i]));
  const leg=m=>at(model([[taper([[0,6,0],[m*3,-2,0],[m*2,-10,2]],[6,4.500,4],8,9),IRON2],...[-1,0,1].map(i=>[taper([[m*2,-10.500,2],[m*2+i*4,-12,8],[m*2+i*5.500,-12.500,12]],[3.2,2.800,1.400],6,7),IRON2])]),m*19,15,7);
  const legs=[leg(-1),leg(1),at(model([[taper([[0,6,0],[0,-2,-2],[0,-11,-4]],[6,4.500,4],8,9),IRON2],[ball,IRON2,[0,-12,-2],[5,3,7]]]),0,15,-20)];
  const tail=at(model([[taper([[0,-16,0],[2,4,-3],[-4,17,-2],[6,26,0],[13,22,2]],[5,4.600,4,2.800,.9],22,10),SKIN],[small,SPOT,[-2.200,12,1.500],[2.400,2.400,2]],[small,SPOT,[2,21.500,1],[2,2,2.600]]]),-20,57,-13);
  const head=model([[taper([[0,-16,0],[0,2,0],[0,16,0]],[11,10,11],10,14),SKIN],[taper([[0,-16,1.800],[0,2,2],[0,14,2]],[9,9,9],10,14),BELLY],[ball,SKIN,[0,24,1],[17,13,13.500]],[ball,SKIN,[0,18.500,8],[16,8.500,11]],[ball,BELLY,[0,14,7],[13.500,6,9.800]],
    [taper([[-11.500,20,14.600],[-5,17,18.300],[0,17.500,19],[5,17,18.300],[11.500,20,14.600]],[.8,.9,.9,.9,.8],16,6),INK],...mirror(m=>[[small,INK,[m*3,22.500,18.300],[.9,.7,.6]],[small,SPOT,[m*13.800,24,6],[2,3,3.200]],[small,SPOT,[m*11,30.500,3.500],[3,2.200,3]],[ball,'#fff',[m*7.500,29,10.500],[6.600,6.600,5]]])]);
  const specs=at(model([...mirror(m=>[[ring(7.800,1.300),'#ffc93c',[m*8,0,0],1,[0,m*.14,0]],[taper([[m*15.500,0,-1],[m*17.500,1,-8],[m*15,1,-15]],[.8,.8,.8],8,6),'#ffc93c']]),[taper([[-2,1,0],[0,2.200,.5],[2,1,0]],[1,1,1],6,6),'#ffc93c']]),0,29,16.600);
  const pup=at(model(mirror(m=>[[ball,INK,[m*7.300,0,0],[3.200,3.900,1]],[small,'#fff',[m*7.300-1.200,1.500,.9],1.200]]),null),0,28.500,15.600);
  const cap=at(model([[cyl,'#46348c',[0,0,0],[10,6,9]],[rbox(30,2.600,26,1),'#5a45b0',[0,4,0],1,[0,.25,0]],[small,'#ffc93c',[0,6,0],1.700],[taper([[0,5.800,0],[9,6.500,6],[14.500,4,10],[15,-3,11]],[.7,.7,.7,.7],14,6),'#ffc93c'],[cone,'#ffc93c',[15,-6,11],[2.400,7,2.400]]]),0,37,-1);cap.rotation.z=-.1;
  const hand=m=>model([[taper([[m*9,-4,2],[m*17,6,10],[m*21,5,19]],[4,3.400,3],10,9),SKIN],...[-1,0,1].map(i=>[taper([[m*21,5,19],[m*21+i*3,4.500,24],[m*21+i*4,1.500,27]],[2.200,1.800,1.800],6,7),SKIN])]);
  const fellow=group(head,specs,pup,cap,hand(-1),hand(1));at(fellow,0,58,0);
  const splash=puff(18,['#a9e35a','#8ccf3f','#c9f27f'],{from:[0,60,0],push:[0,34,6],spread:44,size:3.400,fall:60,life:1,start:.15}),again=puff(18,['#a9e35a','#8ccf3f','#c9f27f'],{from:[0,60,0],push:[0,40,6],spread:48,size:3.400,fall:60,life:1,start:1.5});
  const top=group(pot,soup,carrot,...bubbles,tail,fellow),o=group(...legs,top,splash,again);
  return{o,tick(t,p){const d=p<1.5?clamp(p/.22,0,1):1-clamp((p-1.5)/.18,0,1),walk=sin(t*2.200);
    top.rotation.z=walk*.02+wob(p,1.68,.06,18);top.position.y=Math.abs(walk)*1.200;legs.forEach((l,i)=>l.position.y=15+Math.max(0,sin(t*2.200+i*2.100))*1.300);
    at(fellow,0,58+sin(t*1.700)*1.200-d*62+hop(p,1.6,2.05,9),0);fellow.visible=d<.98;specs.position.y=29+(p<.22?d*18:0);fellow.rotation.y=sin(t*.7)*.14;
    pup.scale.y=blink(t,1);pup.position.x=sin(t*.9)*1.200;tail.rotation.z=sin(t*2)*.13+(d>.5?sin(t*16)*.3:0);soup.scale.set(1,1,1);
    const c=p>1.55&&p<3.800; // comes back up wearing the carrot
    at(carrot,c?0:19,c?103+sin(t*1.700)*1.200+hop(p,1.6,2.05,9):57.500+sin(t*2.300)*.8,c?0:15);carrot.rotation.set(0,c?0:sin(t*.5)*.5,sin(t*1.500)*.08);
    bubbles.forEach((b,i)=>{const k=(t*(.5+i*.13)+i*.3)%1;b.scale.setScalar(Math.max(.01,(d>.5?6:4)*sin(k*PI*.5)*(k>.94?0:1)));b.position.y=55.500+k*3});splash.run(p);again.run(p)}}}

function gloria(){
  const SKIN='#f59ab8',SKIN2='#ffc9d6',SHELL='#27a39a',SHELL2='#7fe0c9';
  const foot=model([[taper([[-44,3,0],[-26,7,0],[0,8.500,0],[22,8,0],[33,11,0],[38,26,0],[40,42,0]],[1.500,6,9,9,9,8.500,9],36,14),SKIN],[taper([[-40,2.500,0],[0,3,0],[30,3,0],[36,4,0]],[2,8,8.500,4],20,12),SKIN2,[0,0,0],[1,1,1.200]]]);
  const spiral=Array.from({length:30},(_,i)=>{const a=-2.1+i*.42,r=25*Math.exp(-i*.085);return[Math.cos(-a)*r,sin(-a)*r,(1-Math.exp(-i*.07))*9]});
  const both=z=>spiral.map(([x,y,q])=>[x,y,z*(q+1)]);
  const shell=at(model([[ball,SHELL,[0,0,0],[27,27,14]],...[1,-1].flatMap(z=>[[taper(both(z),[13,9,6.200,4,2.600],90,10),SHELL],[taper(both(z).map(([x,y,q],i)=>{const k=.94;return[x*k,y*k,q+z*Math.exp(-i*.055)*10.500]}),[2.200,1.700,1.200,.9,.7],90,6),SHELL2]])]),-9,39,0);
  const box=(w,h,d,c,tape)=>[[rbox(w,h,d,1.500),c],[rbox(w+.8,h+.8,3.500,.8),tape]];
  const p1=at(model(box(30,17,24,'#d99a5b','#fff0cb')),-11,77,0),p2=at(model(box(21,13,19,'#f2c14e','#d8413b')),-7,92.500,0),p3=at(model([...box(13,12,13,'#8d6bd1','#ffc9d6'),...mirror(m=>[[ring(3,1.100),'#ffc9d6',[m*3,8,0],[1,.7,1],[0,0,m*.4]]])]),-12,105,0);p2.rotation.y=.3;p3.rotation.y=-.3;
  const cap=at(model([[dome,'#d8413b',[0,0,0],[11,9,10]],[cyl,'#a82a2f',[0,0,0],[11.300,2.600,10.300]],[ball,'#3b2433',[7,-.5,0],[7,1.400,8]],[ball,'#ffc93c',[10.200,4.200,0],[1.800,2.600,2.600]]]),36.500,49.500,0);cap.rotation.z=.28;
  const face=group(model([[ball,SKIN,[41,42,0],[12,11.500,11.500]]]),model([...mirror(m=>[[ball,'#ff6f8f',[45,40.500,m*10.300],[2.800,2,1.400],[0,-m*.35,0]]]),[taper([-1.250,-.7,0,.7,1.250].map((a,i)=>[41+Math.cos(a)*11.900,[40,37,36,37,40][i],sin(a)*11.400]),[.8,.95,.95,.95,.8],18,6),INK]],null));
  const stalk=m=>{const s=at(model([[taper([[0,0,0],[4,9,m*3],[7,18,m*5]],[2.400,2,2],10,8),SKIN]]),46,48,m*6);
    s.add(at(model([[ball,'#fff',[0,0,0],6.400],[ring(6.300,1.800),'#8a5032',[1.500,0,0],1,[0,PI/2,0]]]),8,21,m*5.500));const e=at(model([[ball,INK,[0,0,0],[1.200,3.200,2.900]],[small,'#fff',[.9,1.300,1],[.6,1.100,1.100]]],null),14,21,m*5.500);s.add(e);s.e=e;return s};
  const S=[stalk(-1),stalk(1)];S.forEach((q,i)=>q.rotation.x=i?.28:-.28);
  const bag=model([[ring(13,1.300),'#8a5032',[29,18,0],[1,1,1],[0,1.300,.5]],[rbox(13,11,5,1.500),'#8a5032',[22,11,11.500]],[rbox(13.600,5,5.800,1.500),'#a8693f',[22,14,11.500]],[small,'#ffc93c',[22,11.500,14.600],1.400]]);
  const dust=puff(14,['#fff6e0','#e9dcc3'],{from:[-42,4,0],push:[-22,8,0],spread:18,size:4.500,life:1.3,start:.5}),top=group(foot,shell,p1,p2,p3,cap,face,...S,bag),turn=group(top,dust),o=group(turn);turn.rotation.y=-.6;turn.scale.setScalar(.92);
  return{o,tick(t,p){const rev=bump(p,0,1.9),x=p<1.9?clamp((p-.6)/1.3,0,1)*5:5*(1-clamp((p-3)/1,0,1)),s=rev*sin(t*55)*.8;
    at(top,(p<4?x:0)+s,Math.abs(s)*.4,0);const g=sin(t*1.900)*.016;top.scale.set(1+g+rev*.05,1-g-rev*.03,1);[p1,p2,p3].forEach((b,i)=>{b.rotation.z=sin(t*1.900+i)*.02*(i+1)+(rev?sin(t*30+i*2)*.07:0)+wob(p,1.9,.12*(i+1),16);b.position.x=[-11,-7,-12][i]-rev*(i+1)*2.500});
    S.forEach((q,i)=>{q.rotation.z=sin(t*1.500+i*1.300)*.08+rev*.4;q.e.scale.y=blink(t,i*.07+2)*(1-rev*.45)});cap.position.y=49.500+(rev?Math.abs(sin(t*20))*1.500:0);dust.run(p)}}}

function chester(){
  const W='#a9663a',W2='#8a4d2b',GOLD='#ffc93c',IN='#3a1730';
  const tooth=(x,y,z,s,up,ry=0)=>[cone,'#fffbe8',[x,y,z],[3.200*s,7*s,2.400*s],[up?0:PI,ry,0]];
  const box=at(model([[rbox(58,26,40,3),W],[rbox(59,4,41,1.500),W2,[0,-3,0]],[rbox(52,2,34,1),IN,[0,12.800,0]],...mirror(m=>[[rbox(6,27.500,41.500,2),GOLD,[m*22,0,0]]]),...[-19,-11.500,-4,4,11.500,19].map((x,i)=>tooth(x,15.500,17,i%2?.85:1.100,true)),...mirror(m=>[-8,4].map(z=>tooth(m*25.500,15.500,z,.9,true,PI/2)))]),0,32,0);
  const lidArc=new THREE.CylinderGeometry(20,20,58,28,1,false,-PI/2,PI),lid=at(group(model([[lidArc,W,[0,0,20],[1,1,1],[0,0,PI/2]],[rbox(58.500,5,40.500,2),W2,[0,1,20]],[rbox(51,2,33,1),IN,[0,-1.800,20]],
    ...mirror(m=>[[new THREE.CylinderGeometry(20.800,20.800,6,28,1,false,-PI/2,PI),GOLD,[m*22,0,20],1,[0,0,PI/2]]]),[rbox(11,11,4,2),GOLD,[0,0,41]],[small,INK,[0,1,43],[1.800,1.800,.6]],...[-15.500,-8,0,8,15.500].map((x,i)=>tooth(x,-4.500,37.500,i%2?1:.8,false))])),0,47,-20);
  const peep=group(at(model([[ball,'#fff',[0,0,0],[6,7,4]]]),-9.500,0,0),at(model([[ball,'#fff',[0,0,0],[6,7,4]]]),9.500,0,0),at(eye(3,3.800,-.3,1),-8.800,0,4),at(eye(3,3.800,-.3,1),10.200,0,4));at(peep,0,50,8);
  const tongue=at(model([[taper([[0,0,-10],[0,2,6],[0,-3,17],[0,-15,20]],[5,6.500,6.500,5],16,12),'#ff6f8f',[0,0,0],[1.400,1,1]],[taper([[0,6.200,2],[0,4.500,15],[0,-4,24.500]],[.6,.7,.6],10,6),'#d9486d']]),0,42,6);
  const leg=m=>at(model([[cyl,'#fff6e3',[0,-5,0],[4,14,4]],...[0,1,2].map(i=>[cyl,'#3f9fd1',[0,-1-i*4.400,0],[4.400,2,4.400]]),[ball,'#d8413b',[m*1,-14.500,4],[6.500,4.600,9.500]],[ball,'#fff6e3',[m*1,-17,4],[6.800,2,9.800]]]),m*16,18.500,2);
  const arm=m=>at(model([[taper([[0,0,0],[m*8,-4,4],[m*13,3,9]],[2.800,2.400,2.200],10,8),W2],[ball,'#fff6e3',[m*13.500,4.500,9.500],4.600],[ball,'#fff6e3',[m*10.500,7,10.500],[1.800,2.800,1.800]]]),m*29,34,4);
  const A=[arm(-1),arm(1)],legs=[leg(-1),leg(1)];
  const sign=group(model([[rbox(37,16,2,1),'#ffe9c4']]),at(label(35,14,g=>{g.fillStyle=INK;g.font='700 3.900px Caprasimo,Georgia,serif';g.fillText('NORMAL CHEST',17.500,4.600);g.font='700 3.600px Nunito,sans-serif';g.fillText('(no feelings inside)',17.500,10.200)}),0,0,1.700),model([[taper([[-15,7,0],[-9,17,-1],[0,19,-1.500]],[.6,.6,.6],8,5),'#63351f'],[taper([[15,7,0],[9,17,-1],[0,19,-1.500]],[.6,.6,.6],8,5),'#63351f']],null));at(sign,0,27,22.500);
  const hearts=puff(10,['#ff6f8f','#ffc9d6','#ffc93c'],{from:[0,62,10],push:[0,42,10],spread:40,size:3,life:1.500,start:.35}),top=group(box,lid,peep,tongue,sign,...A),o=group(top,...legs,hearts);
  return{o,tick(t,p){const c=t%6.500,shut=p>2&&c>4.600&&c<6?1:0,open=bump(p,.3,1.900);
    lid.rotation.x=-(shut?0:.3+sin(t*1.800)*.05)-open*.85;lid.rotation.x+=p>1.9&&p<2.3?wob(p,1.9,.15):0;peep.visible=!shut;peep.position.y=49.500+open*9;peep.scale.setScalar(1+open*.25);peep.children.slice(2).forEach((e,i)=>{e.position.x=[-8.800,10.200][i]-.3+(open?0:sin(t*.9)*1.500);e.scale.y=blink(t,.5)});
    tongue.visible=!shut;tongue.position.z=-3+open*11;tongue.scale.setScalar(.55+open*.5);tongue.rotation.z=sin(t*9)*.16*open;
    const h=hop(p,.3,.8,16)+hop(p,.85,1.250,10);top.position.y=h+sin(t*1.800)*.5;legs.forEach((l,i)=>{l.position.y=18.500+h;l.rotation.x=h?sin(t*24+i*PI)*.5:0});squash(top,bump(p,0,.28)*.1+wob(p,1.25,.07));
    A.forEach((a,i)=>a.rotation.z=(i?1:-1)*(open*1+sin(t*1.800)*.06+(shut?-.9:0)+(open?sin(t*14)*.18:0)));sign.rotation.z=sin(t*1.400)*.04+wob(p,.8,.2,14);hearts.run(p)}}}

function baron(){
  const B='#dcc49c',B2='#b99a6c',D='#7a5b41',RED='#d8343a';
  const base=model([[rbox(58,15,40,2.500),D,[0,12,0]],[rbox(54,6,36,1.500),RED,[0,3.200,0]],[rbox(50,7,33,3),B2,[0,22,0]]]);
  const torso=model([[lathe([[0,25],[20,25],[17,31],[10,38],[9,48],[13,57],[12,62],[0,62]]),B],[cut([[-3,0],[3,0],[2,-5],[4.400,-19],[0,-24],[-4.400,-19],[-2,-5]],1.600),RED,[0,60,11.500],1,[.1,0,0]],...mirror(m=>[[taper([[m*1,61,12.500],[m*6,57,12.500],[m*8,62,9]],[1.500,2.600,1],8,7),'#fff6e3']])]);
  const head=model([[lathe([[0,0],[10,0],[18,8],[20,20],[17,31],[9,37],[0,38]]),B],[ring(18.700,1.200),B2,[0,10,0],1,[PI/2,0,0]],[ball,'#e0a184',[0,15.500,20.500],[3.800,5.400,4.600]],...mirror(m=>[[ball,B2,[m*19.500,17,0],[2.500,4.500,3.500]],[ball,'#fff',[m*7.600,21.500,16],[4.800,4.200,3]]])]);
  const stache=m=>at(model([[taper([[0,0,0],[m*8,-4,1],[m*17,-3,-2],[m*22,4,-4],[m*19,7,-3]],[2.400,4,3.200,1.800,.7],20,10),'#5b3c2e']]),0,11.500,20.500);
  const ST=[stache(-1),stache(1)],brow=m=>at(model([[rbox(10,2.800,3,1.200),'#5b3c2e',[0,0,0],1,[0,0,m*.32]]]),m*7.800,27.500,18),BR=[brow(-1),brow(1)];
  const eyes=group(...[-1,1].map(m=>at(model([[ball,INK,[0,0,0],[1.700,2.100,1]]],null),m*7.200,21,19.200))),mono=model([[ring(6.200,1),'#ffc93c',[8,21.500,19.600],1,[0,.2,0]],[taper([[13.800,20,18.500],[17,8,17],[12,-4,15]],[.5,.5,.5],10,5),'#ffc93c']]);
  const hat=at(model([[lathe([[0,0],[20,-.5],[23,1.500],[20,2.500],[13.500,2.500],[13.500,10],[10,16],[0,18]],32),'#8d7458'],[ring(13.500,1.700),RED,[0,5,0],[1,1,1.300],[PI/2,0,0]]]),0,35,0);hat.rotation.z=-.07;
  const H=at(group(head,...ST,...BR,eyes,mono,hat),0,61,0);
  const arm=m=>at(model([[taper([[0,0,0],[m*13,-5,2],[m*17,-15,11]],[2.600,2.300,2.100],12,8),B2],[ball,'#fff6e3',[m*17,-17,12],4.300]]),m*11,55,0),L=arm(-1),R=arm(1);
  L.add(at(group(model([[rbox(21,27,2,1),D],[rbox(17.500,22,1,.4),'#fffdf3',[0,-1,1.200]],[rbox(8,4,3,1),'#c0c4cc',[0,12.500,1]],...[0,1,2,3].flatMap(i=>[[rbox(9,1,.6,.25),'#9a8f86',[2,5-i*4.600,2]],[rbox(2.400,2.400,.6,.25),RED,[-5.500,5-i*4.600,2]]])])),-21,-12,15));L.children.at(-1).rotation.set(-.3,.25,.12);
  const denied=label(66,30,g=>{g.translate(33,15);g.rotate(-.08);g.strokeStyle=g.fillStyle=RED;g.lineWidth=2;g.strokeRect(-29,-10.500,58,21);g.font='400 14px Caprasimo,Georgia,serif';g.fillText('DENIED',0,1)});denied.rotation.x=-PI/2;at(denied,0,.5,44);
  const ink=puff(12,[RED,'#a8222c'],{from:[0,4,10],push:[0,8,10],spread:48,size:2.800,fall:16,life:.8,start:1.050}),top=group(base,torso,H,L,R),o=group(top,denied,ink);
  return{o,tick(t,p){const up=p<.9?clamp(p/.35,0,1)*(1-clamp((p-.72)/.16,0,1)):0,back=p>1.5?clamp((p-1.500)/.4,0,1):0;
    const z=p<.9?clamp((p-.05)/.4,0,1)*40:40*(1-back);at(top,0,(up>0?sin(up*PI/2)*34:0)+hop(p,1.5,1.9,12),p<2?z:0);top.rotation.x=up*-.16;squash(top,sin(t*1.600)*.008+wob(p,.9,.2,20));
    H.rotation.y=sin(t*.6)*.16;H.rotation.z=sin(t*1.600)*.02;ST.forEach((s,i)=>s.rotation.z=(i?1:-1)*(sin(t*3.200)*.06+(p>.9&&p<1.5?sin(t*40)*.14:0)));BR.forEach((b,i)=>b.position.y=27.500+(i?Math.max(0,sin(t*.8))*2.500:0)+up*2);hat.position.y=35+up*3+(p>.9?hop(p,.9,1.2,10):0);eyes.children.forEach(e=>e.scale.y=blink(t,3));
    L.rotation.z=sin(t*1.600)*.04-up*.3;R.rotation.z=sin(t*1.600+1)*.05+up*1.1;denied.visible=p>.9&&p<5;denied.material.opacity=clamp((5-p)/1,0,1);ink.run(p)}}}

export const one=(()=>{
  const PAPER='#fffdf3',SHADE='#dcd6ee',ruled='#9b93bd';
  const wingPts=m=>[[0,7],[m*13,16],[m*33,10],[m*27,1],[m*22,-6],[m*17,0],[m*11,-8],[m*6,-2],[0,-5]];
  const one=(hue,mood)=>{
    const body=model([[new THREE.OctahedronGeometry(1,0),PAPER,[0,0,0],[9.500,13,7.500]],...mirror(m=>[[cut([[0,0],[m*6,10],[m*8,-1]],1.400),SHADE,[m*1.500,7.500,0]]])]);
    const face=model([...mirror(m=>[[ball,'#fff',[m*3.900,2.500,6.200],[3.700,3.900,2]],[ball,INK,[m*3.300,2,8],[1.500,1.800,.7]],[rbox(6,1.600,1.400,.6),INK,[m*3.900,6.500,7.500],1,[0,0,m*mood]]]),[taper([[-3.600,-9,6.200],[-3.600,-3.300,7.400],[3.600,-3.300,7.400],[3.600,-9,6.200]],[.7,.7,.7,.7],14,6),'#8f95a3']],null);
    const wings=[-1,1].map(m=>at(model([[cut(wingPts(m),1),PAPER],[cut([[0,7],[m*13,16],[m*11,-8],[0,-5]],1.500),SHADE,[0,0,-.3]],...[[8,2.500],[4.500,2.500],[1,2.500]].map(([y,z],i)=>[rbox(12-i*2.500,1.100,.6,.25),i?ruled:hue,[m*(22-i*1),y+1,1.100]])]),m*4.500,1,0));
    return Object.assign(group(body,face,...wings),{wings})};
  return one})();
function bats(){
  const A=[one('#d8343a',.45),one('#3f6fd1',-.3),one('#2fa866',.3)],home=[[0,62,8,1.150],[-31,32,-4,.85],[32,96,-8,.8]],o=group(...A);
  return{o,tick(t,p){A.forEach((b,i)=>{const[x,y,z,s]=home[i],q=clamp((p-i*.12)/1.500,0,1),e=q*q*(3-2*q),a=e*TAU*(i%2?-1:1),flap=sin(t*(9+i)+i*2)*(q>0&&q<1?1.100:.5),r=sin(e*PI)*26;
    at(b,x+sin(a)*r+sin(t*1.100+i*2)*3,y+(1-Math.cos(a))*r*.5+sin(t*(9+i)+i*2+1.800)*2.200+sin(t*1.700+i)*3,z+r*.6);b.scale.setScalar(s);b.rotation.set(0,sin(t*.8+i)*.22,a+sin(t*1.300+i)*.08);b.wings[0].rotation.y=flap+.15;b.wings[1].rotation.y=-flap-.15})}}}

// spot: place in the group photo [x, height, z, size]. view: [height to look at, how much height to show, width]
export const CAST=[...HEROES,
  {id:'wick',name:'Wick',role:'Apprentice wizard, mostly candle',sky:['#33245f','#d8567a'],ground:'#4b8f62',disc:'#ffc27a',view:[62,148,112],build:wick,spot:[0,52,12,.84],
    bio:'Wick has wanted to be a wizard since the day they were lit. A wizard needs a hat, and this is hat number forty-one. The first forty caught fire.',
    job:'Your walking lantern. Wick’s flame lights dark places and shows things that are hidden.',poke:'Say “abracadabra”'},
  {id:'dustin',name:'Dustin',role:'Flying broom, allergic to dust',sky:['#2c7fa3','#ffe0a0'],ground:'#c98b4a',disc:'#fff3cf',view:[64,162,112],build:dustin,spot:[78,112,-60,.8],
    bio:'Third in his class at flying school, and last in his class at sweeping. He carries one hanky and a great deal of regret.',
    job:'The witches share him. One good sneeze is your double jump.',poke:'Offer him some dust'},
  {id:'newt',name:'Professor Newt',role:'Retired ingredient',sky:['#3c2a78','#62b58f'],ground:'#5a4f8a',disc:'#d3f08a',view:[56,154,112],build:newt,spot:[0,112,-66,.8],
    bio:'He was once an ingredient in a soup. He gave it two stars, then stayed for the warmth. The cauldron learned to walk so that he’d never have to get out.',
    job:'The witches’ teacher. He explains new spells at length, and is wrong about one in five.',poke:'Ask if it’s soup of the day'},
  {id:'gloria',name:'Gloria Swift',role:'Express courier',sky:['#e0567a','#ffc98a'],ground:'#3f9f8a',disc:'#fff0c2',view:[58,156,128],build:gloria,spot:[-84,52,8,.72],
    bio:'“Same-century delivery, guaranteed.” Gloria wears goggles for the wind. There has never been any wind.',
    job:'Your checkpoint and shop. However far you run, she’s somehow already there.',poke:'Ask her to hurry'},
  {id:'chester',name:'Chester',role:'Mimic, completely undercover',sky:['#1f6f78','#f2b366'],ground:'#8a5a9f',disc:'#ffe2a6',view:[48,142,116],build:chester,spot:[86,52,8,.72],
    bio:'Most mimics pretend to be treasure chests so they can eat people. Chester does it because people are always so pleased to see a chest.',
    job:'He hides among the real chests. Spot him and he’ll give you a hug, a coin and somebody’s left boot.',poke:'Open him'},
  {id:'baron',name:'Baron von Beige',role:'Minister of Sensible Things',sky:['#8c7a68','#e6d3b1'],ground:'#a58d70',disc:'#f5e9d0',view:[58,158,116],build:baron,spot:[-78,112,-60,.8],
    bio:'The Baron finds whimsy untidy. He plans to stamp it out, and since he’s a large rubber stamp, he means that literally.',
    job:'The villain. Whatever he stamps turns beige and has to fill in a form.',poke:'Request a permit'},
  {id:'bats',name:'Memo bats',role:'The Baron’s paperwork',sky:['#4a3f7a','#f08a6b'],ground:'#6a5a8f',disc:'#ffd9b0',view:[62,138,112],build:bats,spot:[0,206,-60,.62],
    bio:'They hang upside down in filing cabinets and come out at night to remind you about things. Their fangs are staples.',
    job:'Your everyday pests. They swoop in flocks and hate being anywhere near a candle.',poke:'Ignore the memo'}];
