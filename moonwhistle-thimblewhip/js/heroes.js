// ---------- The heroes: two trainee witches and two cats. Same rules as cast.js ----------
import {INK,TAU,clamp,ball,small,cyl,cone,ring,lathe,taper,rbox,cut,model,at,group,mirror,eye,puff} from './kit.js';
const sin=Math.sin,cos=Math.cos,PI=Math.PI;
const hop=(p,a,b,h)=>p>a&&p<b?sin((p-a)/(b-a)*PI)*h:0,bump=(p,a,b)=>clamp((p-a)/.12,0,1)*clamp((b-p)/.18,0,1),wob=(p,a,k=.25,f=22)=>p>a?sin((p-a)*f)*k*Math.exp(-(p-a)*5):0;
const blink=(t,o=0)=>((t+o)%4.1)<.13?.12:1;
const starPts=(r,q=.48)=>Array.from({length:10},(_,i)=>{const a=i*TAU/10+PI/2,k=i%2?r*q:r;return[cos(a)*k,sin(a)*k]});
const star=(r,d=1.5)=>cut(starPts(r),d),moon=(r,d=1.5)=>{const a=[];for(let i=0;i<=14;i++){const u=-2.1+i/14*4.2;a.push([-cos(u)*r,sin(u)*r])}for(let i=14;i>=0;i--){const u=-1.55+i/14*3.1;a.push([-cos(u)*r*.86+r*.48,sin(u)*r*.86])}return cut(a,d)};
// A floppy witch's hat: brim radius R, then the line of the tip and how thick it is along the way
function witchHat(R,c,band,tip,radii,extra=[]){const k=R/28,b=lathe([[0,-1],[R*.57,-1.500],[R,-2],[R*1.030,-.5],[R*.960,1],[R*.540,2.500],[0,3]],44),p=b.attributes.position;
  for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z)/R;p.setY(i,p.getY(i)+r*r*3.400*k*sin(Math.atan2(z,x)*2+.8))}b.computeVertexNormals();
  return model([[b,c],[taper(tip,radii,26,18),c],[ball,c,tip.at(-1),radii.at(-1)],[ring(radii[0]-1,2.400),band,[0,4,0],[1,1,1.300],[PI/2,0,0]],...extra])}

// Body, coat, legs, arms and head shared by both witches. leg = leg length, neck = height of the collar.
function witch(o){
  const{leg,neck,skin,coat,coat2,trim,tights,stripe,boot}=o,hip=leg-5,H=neck+17;
  const legOf=m=>{const g=model([[cyl,tights,[m*6.500,leg/2+3,0],[3.800,leg,3.800]],...(stripe?[0,1,2,3].map(i=>[cyl,stripe,[m*6.500,11.500+i*4,0],[4.100,1.800,4.100]]):[]),[ball,boot,[m*7,4.400,3.200],[6.400,4.900,9.400]],[cyl,boot,[m*6.700,9,0],[5.200,8,5.200]],[ring(5,1.300),trim,[m*6.700,12.500,0],1,[PI/2,0,0]],[ball,'#3b2433',[m*7,1.200,3.200],[6.600,1.500,9.700]]]);return at(group(at(g,0,-leg-4,0)),0,leg+4,0)};
  const legs=[legOf(-1),legOf(1)];
  const body=model([[lathe([[0,hip],[17,hip],[18.500,hip+2],[15,hip+(neck-hip)*.4],[10.500,hip+(neck-hip)*.72],[9.500,neck-3],[6,neck],[0,neck]],36),coat],[ring(17.400,1.600),trim,[0,hip+1.500,0],[1,1,1],[PI/2,0,0]],
    [taper([[0,hip+2,18.300],[0,hip+(neck-hip)*.4,15.300],[0,neck-5,9.800]],[1,1,1],10,6),coat2],...[.24,.47,.7].map(u=>[small,trim,[3.500,hip+(neck-hip)*u,[17,14.700,11.300][Math.round(u*3-.7)]],[1.600,1.600,1]])]);
  const arm=m=>at(model([[taper([[0,0,0],[m*6,-6,2],[m*12,-12,6]],[4.200,4.600,5.800],12,12),coat],[ring(5.200,1.300),trim,[m*12,-12,6],1,[1.150,m*.75,0]],[ball,skin,[m*14,-14.500,8],[4,4,4]]]),m*8.500,neck-5,0);
  const eyes=group(...[-1,1].map(m=>at(eye(2.700,3.900),m*6.300,0,15.300)));eyes.position.y=-.5;
  const smile=at(model([[taper([[-3.600,0,0],[0,-2.700,.8],[3.600,0,0]],[.7,.9,.7],10,6),INK]],null),0,-7.500,15.400);
  const face=model([[ball,skin,[0,0,0],[16.500,15.500,15.500]],[small,o.nose,[0,-3.500,15.600],[1.700,1.300,1.300]],...mirror(m=>[[ball,'#f58d86',[m*10.500,-5,11.300],[2.900,1.900,1.100],[0,m*.75,0]]])]);
  const head=at(group(face,eyes,smile),0,H,0),L=arm(-1),R=arm(1),upper=group(head,L,R);
  return{legs,body,head,L,R,eyes,smile,upper,H}}

function maren(){
  const C='#2f4a9c',C2='#203474',TRIM='#dfe6ff',HAIR='#b98b58',HAIR2='#9f7344',KNIT='#fff3dc';
  const w=witch({leg:33,neck:66,skin:'#f8cfae',nose:'#eeb08c',coat:C,coat2:C2,trim:TRIM,tights:'#54406f',boot:'#7a4a34'}),{head,L,R,eyes,smile}=w;
  const knit=at(model([[ring(7.500,3.400),KNIT,[0,0,0],[1.100,1,1.100],[PI/2,0,0]],[taper([[-8,1,6],[-10,-9,11],[-9,-20,14.500]],[3,3.800,4.200],10,8),KNIT],[taper([[-9.100,-16,13.700],[-9,-20.500,14.700]],[4.300,4.500],3,8),'#8fa5f0']]),0,67,0);
  head.add(model([[ball,HAIR,[0,2.500,-3],[18,17,16]],...mirror(m=>[[ball,'#f8cfae',[m*16.300,-2,1],[2.400,3.800,3]],[taper([[m*1,15,11],[m*9,11,14],[m*15.300,4,9],[m*16.800,-5,5]],[3,4,3,1],14,8),HAIR]]),[taper([[0,16,9],[-7,12,14.800],[-12.500,6,13]],[2.500,2.600,1],10,7),HAIR2]]));
  const tail=at(model([[ring(3.700,1.700),'#e8536b',[0,0,0],1,[.9,.5,0]],[taper([[0,0,0],[6,-4,5],[6,-10,16],[4,-23,24],[7,-35,26]],[3,5.200,5.600,4.500,.8],22,10),HAIR],[taper([[9,-6,12],[7.500,-15,24],[6,-27,29.500]],[.7,.9,.6],12,6),HAIR2]]),9,-10,-12);head.add(tail);
  const hat=at(witchHat(26,C,'#8fa5f0',[[0,0,0],[0,14,0],[1,28,0],[-3,39,0],[-11,44,0]],[14.500,12,8,5,2.200],[[moon(5),'#ffe27a',[0,5.500,14.200],1,[-.15,0,.3]],[star(2.500),'#ffe27a',[-6,17,9.600],1,[-.2,-.5,0]],[star(2),'#ffe27a',[5,24,7.800],1,[-.2,.4,.3]]]),0,14.500,-2);hat.rotation.set(-.1,0,.07);head.add(hat);
  const pot=at(model([[ball,'#fff6e3',[0,10,0],[15,12,14]],[ring(13.800,1.200),'#e8536b',[0,13.500,0],1,[PI/2,0,0]],[ball,'#e8536b',[0,23.500,0],2.800],[cyl,'#e8536b',[0,20.800,0],[7,1.800,7]],[taper([[12,7,0],[20,10,0],[22,18,0],[26,20,0]],[4,3,2.200,2.400],12,9),'#fff6e3'],[ring(6.500,1.800,PI*1.300),'#fff6e3',[-15,11,0],1,[0,0,PI*.35]],[cyl,'#e8536b',[0,-.5,0],[9,2,9]],[star(3),'#8fa5f0',[0,8,13.500]]]),0,13,-1);pot.rotation.z=-.1;head.add(pot);
  const wand=at(model([[taper([[0,-7,0],[0,10,0],[1,26,0]],[1.700,1.300,.9],10,8),'#7a4a34'],[star(5),'#ffe27a',[1,29,-.7]]]),14,-14.500,9);wand.rotation.x=.25;R.add(wand);
  const zap=puff(14,['#ffe27a','#8fa5f0','#fff6e3'],{from:[30,92,14],push:[-8,18,0],spread:32,size:2.300,life:.9,start:.35}),poof=puff(18,['#fff6e3','#dfe6ff','#8fa5f0'],{from:[0,108,0],push:[0,6,6],spread:36,size:5,life:.8,start:.55}),poof2=puff(18,['#fff6e3','#dfe6ff','#8fa5f0'],{from:[0,108,0],push:[0,6,6],spread:36,size:5,life:.8,start:3});
  const top=group(...w.legs,w.body,w.upper,knit),o=group(top,zap,poof,poof2);
  return{o,rig:{legs:w.legs,L,R,head,top,hang:[tail]},tick(t,p){const k=bump(p,.1,.9),odd=p>.62&&p<3.060,look=odd&&p>1.100?1:0;
    top.scale.y=1+sin(t*2)*.008;head.rotation.z=sin(t*1.100)*.03-look*.12;head.rotation.y=sin(t*.6)*.12;head.position.y=w.H+sin(t*2)*.4+hop(p,.6,.9,3);
    L.rotation.z=-sin(t*2)*.05-(odd?.5:0);R.rotation.z=.12+sin(t*2)*.05+k*1.300+(p>.1&&p<.5?sin(p*30)*.3:0);hat.visible=!odd;pot.visible=odd;pot.scale.setScalar(1+wob(p,.62,.3));hat.scale.setScalar(1+wob(p,3.060,.3));
    eyes.children.forEach(e=>{e.scale.y=blink(t);e.position.y=look*1.800});smile.scale.set(look?.6:1,look?-.8:1,1);tail.rotation.z=sin(t*1.700)*.06+k*.25;zap.run(p);poof.run(p);poof2.run(p)}}}

function tilly(){
  const C='#d8436d',C2='#a82c54',TRIM='#ffd98a',HAIR='#b5713a',HAIR2='#d3924e',HAIR3='#96582c';
  const w=witch({leg:22,neck:48,skin:'#e9b18a',nose:'#d9926c',coat:C,coat2:C2,trim:TRIM,tights:'#fff3dc',stripe:'#3f9f8a',boot:'#5a4f8a'}),{head,L,R,eyes,smile}=w;
  const scarf=at(model([[ring(7.500,3.200),'#3f9f8a',[0,0,0],[1.150,1,1.150],[PI/2,0,0]]]),0,48.500,0);
  // Curls: round clusters with corkscrew ringlets hanging from them
  const ringlet=(x,y,z,n,c,s=1)=>[taper(Array.from({length:n*6},(_,i)=>{const a=i*TAU/6;return[x+cos(a)*2.700*s,y-i*.95,z+sin(a)*2.700*s]}),[2.200,2.500,2.200,1.100],n*10,7),c];
  const cols=[HAIR,HAIR2,HAIR,HAIR3],side=m=>at(model([...[[17,8,2,8],[21,0,1,8.500],[22,-9,0,8.500],[17,-3,-8,10],[16,-13,-6,9],[14,12,-4,9],[17.500,2,8,5]].map(([x,y,z,r],i)=>[ball,cols[i%4],[m*(x-14),y,z],r]),
    ...[[15,-5,9.500,3],[20,-8,6,4],[25,-9,1,4],[21,-14,-4,3],[28,0,0,3]].map(([x,y,z,n],i)=>ringlet(m*(x-14),y,z,n,cols[(i+1)%4]))]),m*14,0,0);
  const S=[side(-1),side(1)],back=model([[ball,HAIR,[0,4,-5],[18.500,17,16]],[ball,HAIR3,[0,-8,-12],[17,12,9]],...[-10,-3,4,11].map((x,i)=>ringlet(x,-15,-15,2,cols[i]))]);
  const fringe=model([[-12,9.500,11,4.800],[-6.500,12.500,13.500,4.600],[0,13.800,14,4.400],[6.500,12.500,13.500,4.800],[12,9.500,11,4.600]].map(([x,y,z,r],i)=>[ball,cols[(i+1)%4],[x,y,z],r]));
  head.add(back,...S,fringe);
  const hat=at(witchHat(23,'#6a4fb0','#ffd98a',[[0,0,0],[0,9,0],[3,18,0],[11,23,0],[17,19,1]],[14,11.500,8,5,2.300],[[star(4.200),'#ffc93c',[0,5,13.800],1,[-.15,0,.15]],[small,'#ffc93c',[18,16.500,1.200],3]]),0,15.500,-2);hat.rotation.set(-.12,0,-.1);head.add(hat);
  const spoon=at(model([[taper([[0,-8,0],[0,20,0]],[1.500,1.300],6,8),'#c98b4a'],[ball,'#c98b4a',[0,24,0],[4.600,6.200,2]],[ball,'#a86d35',[0,24,1.200],[3,4.400,1.200]]]),-14,-14.500,9);spoon.rotation.x=.2;L.add(spoon);
  const bits=puff(20,['#ffc93c','#3f9f8a','#ff8fb5','#fff3dc'],{from:[0,76,0],push:[0,22,8],spread:58,size:2.800,fall:12,life:1.400,start:.5});
  const top=group(...w.legs,w.body,w.upper,scarf),o=group(top,bits);
  return{o,rig:{legs:w.legs,L,R,head,top,hang:[],curls:[...S,back]},tick(t,p){const k=bump(p,.45,1.700),up=p=>hop(p,.45,.95,15)+hop(p,1,1.350,7),h=up(p),lag=clamp((up(p-.07)-h)*1.400,-8,8);
    at(top,0,h,0);top.scale.set(1+bump(p,0,.45)*.07+wob(p,1.350,.07),1-bump(p,0,.45)*.1-wob(p,1.350,.07)+sin(t*2.700)*.009,1);
    const fizz=1+k*.42+wob(p,1.600,.22,18);S.forEach((s,i)=>{const m=i?1:-1;s.scale.setScalar(fizz);s.rotation.z=m*(sin(t*2.700+i)*.03+k*.28-h*.012);s.position.x=m*14;s.position.y=lag});back.position.y=lag*.5;back.scale.setScalar(1+k*.14);fringe.position.y=sin(t*2.700)*.2;
    hat.position.y=15.500+k*9+wob(p,1.600,2);hat.rotation.z=-.1+sin(t*1.900)*.03+(k?sin(t*20)*.07*k:0);
    head.rotation.z=sin(t*1.500)*.05;head.rotation.y=sin(t*.8+1)*.14;L.rotation.z=-.5-sin(t*2.700)*.06-k*1.200;R.rotation.z=.1+sin(t*2.700)*.06+k*1.500;eyes.children.forEach(e=>e.scale.set(1+k*.2,blink(t,1.700)*(1+k*.2),1));smile.scale.set(1+k*.5,1+k*1.300,1);bits.run(p)}}}

// ---------- Cats ----------
function catHead({fur,dark,pale,iris,nose,cheek=1}){
  const E=[16*cheek,13.800,13],on=(x,y,k=1.010)=>[x*k,y*k,E[2]*Math.sqrt(Math.max(0,1-(x/E[0])**2-(y/E[1])**2))*k],line=(pts,r=[.5,1.400,.5])=>[taper(pts.map(q=>on(...q)),r,12,7),dark];
  const ear=m=>at(model([[cone,fur,[0,6,0],[6.500,15,4]],[cone,'#f2a9a0',[0,5,2.100],[4,10.500,2.400]]]),m*9.500,9,-1);
  const ears=[ear(-1),ear(1)];ears.forEach((e,i)=>e.rotation.z=i?-.3:.3);
  const skull=model([[ball,fur,[0,0,0],E],...mirror(m=>[[ball,pale,[m*3.700,-5.500,10.800],[4.900,4,4]],line([[m*4,11.800],[m*3.700,8.500],[m*3.300,5.800]]),line([[m*14.500*cheek,2.500],[m*12*cheek,.8],[m*10.200,.6]]),line([[m*14.500*cheek,-3],[m*12*cheek,-3.500],[m*10.200,-3]])]),line([[0,12.500],[0,9],[0,5.500]],[.6,1.600,.5]),[ball,pale,[0,-9,8.800],[4.500,3,3.500]],[ball,nose,[0,-3.200,14.600],[2,1.400,1.200]]]);
  const marks=model([[taper([[-4,-7.300,14.200],[-2,-8.200,14.800],[0,-5.800,15],[2,-8.200,14.800],[4,-7.300,14.200]],[.5,.6,.6,.6,.5],16,5),INK],...mirror(m=>[-1,0,1].map(i=>[taper([[m*6.500,-5.500+i*1.200,13],[m*14,-5+i*2.500,13],[m*21,-5.500+i*4,11]],[.35,.35,.15],8,4),'#fffaf0']))],null);
  const look=[-1,1].map(m=>at(model([[ball,INK,[0,0,0],[4.100,4.600,1.300]],[ball,iris,[0,0,.5],[3.400,3.900,1.200]],[ball,INK,[0,0,1.300],[2,3.200,.8]],[small,'#fff',[-1,1.700,2],[1,1.100,.5]]],null),m*6.300,1,11.700));look.forEach((e,i)=>e.rotation.y=(i?1:-1)*.38);
  const shut=[-1,1].map(m=>at(model([[taper([[-3.200,.6,0],[0,-1.200,.8],[3.200,.6,0]],[.6,.9,.6],8,6),INK]],null),m*6.300,1,12.600));
  const o=group(skull,marks,...ears,...look,...shut);
  o.show=(t,nap,off=0)=>{const b=nap?0:blink(t,off);look.forEach(e=>{e.visible=!nap;e.scale.y=b});shut.forEach(e=>e.visible=!!nap);ears.forEach((e,i)=>e.rotation.z=(i?-1:1)*(.3+((t+i*2.300+off)%5<.25?sin(t*40)*.16:0)))};return o}
const tailOf=(pts,radii,fur,dark,tip,n)=>model([[taper(pts,radii,40,12),fur],[ball,tip,pts.at(-1),radii.at(-1)+.3],...Array.from({length:n},(_,i)=>{const u=(i+1)/(n+1)*(pts.length-1),j=u|0,f=u-j,a=pts[j],b=pts[j+1],q=a.map((v,k)=>v+(b[k]-v)*f),r=radii[Math.min(radii.length-1,Math.round(u/(pts.length-1)*(radii.length-1)))];
  const d=b.map((v,k)=>v-a[k]),L=Math.hypot(...d),s=d.map(v=>v/L*1.700);return[taper([q.map((v,k)=>v-s[k]),q,q.map((v,k)=>v+s[k])],[r+.35,r+.5,r+.35],4,12),dark]})]);

function ginger(){
  const F='#f0913c',D='#c9652a',P='#ffd9a3';
  const cushion=model([[ball,'#6a3f9c',[0,8,0],[44,8,30]],[ring(1,.045),'#ffc93c',[0,8,0],[44,30,30],[PI/2,0,0]],...mirror(m=>[-1,1].map(q=>[ball,'#ffc93c',[m*36,8,q*20],[3,3.500,3]]))]);
  const body=group(model([[ball,F,[0,29,-4],[19,16.500,27]],[ball,F,[0,27,15],[15,14,12]],[ball,P,[0,25,20],[10,9.500,8.500]],...[-20,-11,-2,7].map(z=>{const k=Math.sqrt(1-(z/27)**2);return[ring(1,.085,PI*.86),D,[0,29,z-4],[19*k,16.500*k,14],[0,0,PI*.07]]}),...mirror(m=>[[ball,F,[m*13,20,-14],[9,8,13]],[ball,F,[m*7.500,17,22],[6.500,4.600,8]],[ball,P,[m*7.500,16.500,27.500],[5,3.800,3.600]]])]));
  const tail=at(tailOf([[0,0,0],[13,-3,-3],[25,-5,8],[28,-5,23],[22,-5,34]],[5,5.500,5.500,5.500,4.500],F,D,P,4),6,23,-27);body.add(tail);
  const head=catHead({fur:F,dark:D,pale:P,iris:'#e6c34a',nose:'#f08a8a',cheek:1.050});head.position.set(0,49,19);
  const hat=at(witchHat(11,'#6a3f9c','#ffc93c',[[0,0,0],[0,6,0],[-1,12,0],[-5,16,0]],[6.500,5,3,1.100]),0,12,1);hat.rotation.z=.12;head.add(hat);body.add(head);body.rotation.y=-.75;head.rotation.y=.5;
  const fx=puff(16,['#ffc93c','#ffd9a3','#d9b3ff'],{from:[0,10,0],push:[0,-4,0],spread:54,size:2.600,life:1.500,start:.3}),top=group(cushion,body),o=group(top,fx);
  return{o,tick(t,p){const nap=p<2.800||(p>90||p<0?t%9>5.500:false),up=p<3.400?clamp((p-.3)/.9,0,1)*(1-clamp((p-2.500)/.8,0,1)):0,e=up*up*(3-2*up),purr=p<2.900?sin(t*70)*.35:0;
    at(top,purr,6+sin(t*1.500)*2+e*34,0);top.rotation.z=sin(t*1.100)*.025+e*sin(t*3)*.07;body.scale.set(1+sin(t*1.800)*.012,1+sin(t*1.800)*.02,1);head.rotation.z=sin(t*.9)*.05+(nap?.08:0);head.position.y=49-(nap?1.500:0);head.show(t,nap);tail.rotation.y=sin(t*1.400)*.13;tail.rotation.x=sin(t*1.400+1)*.06;fx.run(p)}}}

function biscuit(){
  const F='#a08a68',D='#493c33',P='#ead9b8';
  const map=model([[rbox(66,2,46,1),'#fff0cb',[0,1.200,4]],[taper([[-29,2.500,4],[-20,2.500,16],[-8,2.500,21],[9,2.500,20],[24,2.500,12]],[.7,.7,.7],24,5),'#d8413b'],[rbox(6,.8,1.600,.4),'#d8413b',[26.500,2.600,21],1,[0,.8,0]],[rbox(6,.8,1.600,.4),'#d8413b',[26.500,2.600,21],1,[0,-.8,0]],...[[-26,-6],[-27,-12]].map(([x,z])=>[cone,'#3f9f8a',[x,3.500,z],[2.600,4,2.600]])]);
  const R=[[16.500,20],[15.500,27],[13.500,34]];
  const body=model([[lathe([[0,3],[16,3],[20,11],[18,23],[13.500,36],[10.500,45],[0,48]],36),F],...R.map(([r,y],i)=>[ring(1,.1,PI*1.200),D,[0,y,0],[r+1.700,r+1.700,15],[PI/2,0,PI*.9]]),[ball,P,[0,32,8.500],[7.500,11,6]],
    ...mirror(m=>[[ball,F,[m*14,10,2],[8.500,9,13]],...[7,12].map(y=>[ring(1,.1,1.700),D,[m*14,y,2],[8.700,13.200,11],[PI/2,0,m>0?-.5:PI-1.200]]),[ball,F,[m*15,5,13],[5,3.300,6.500]],[taper([[m*6,31,9],[m*6.300,17,13.500],[m*6,6,15]],[5.500,4.600,4.200],12,10),F],...[13,19,25].map((y,i)=>[ring(4.700+i*.25,.8,PI),D,[m*6.200,y,14.700-i*1.400],1,[PI/2,0,0]]),[ball,F,[m*6,5,17.500],[5.200,3.400,6]],...[-1,1].map(i=>[small,D,[m*6+i*1.700,5,23],[.4,1.300,.6]])])]);
  const tail=at(tailOf([[0,0,0],[-10,0,-8],[-25,1,-8],[-33,5,0],[-35,15,3]],[5,5,5,4.700,3.600],F,D,D,4),-6,8,-12);
  const head=catHead({fur:F,dark:D,pale:P,iris:'#b9cf4f',nose:'#b9685a'});head.position.set(0,57,4);
  const tie=at(model([...mirror(m=>[[cone,'#d8413b',[m*5.500,0,0],[4.500,8,2.800],[0,0,m*PI/2]]]),[ball,'#ffc93c',[0,0,1],2.600]]),0,43.500,14);
  const paw=at(model([[taper([[0,0,0],[8,-3,7],[17,-5,9]],[5,4.400,4],12,10),F],[ball,F,[19,-5,9.500],[5.500,4.400,5]],[ring(4.400,.8),D,[11,-3.900,8],1,[0,1.300,0]]]),6,26,10);
  const flask=group(model([[lathe([[0,0],[7.500,0],[8.500,3],[6.500,9],[2.800,13],[2.800,18],[4,19],[0,19]],22),'#a6e3f2'],[lathe([[0,1],[7.800,1],[8.700,3],[7.400,8],[0,8.500]],22),'#b46be0'],[cyl,'#c98b4a',[0,20,0],[2.500,4,2.500]]]));
  const crash=puff(20,['#b46be0','#d9b3ff','#a6e3f2'],{from:[44,5,16],push:[0,16,0],spread:34,size:4,fall:18,life:1.100,start:1.750}),top=group(body,tail,head,tie,paw),o=group(map,top,flask,crash);
  return{o,tick(t,p){const reach=bump(p,.35,1.600),s=p<1.400?Math.floor(clamp((p-.45)/.3,0,3))*3:0,go=p>1.400?clamp((p-1.400)/.35,0,1):0,back=p>3.200?clamp((p-3.200)/.3,0,1):0;
    top.scale.y=1+sin(t*1.700)*.008;paw.visible=reach>.05;paw.scale.setScalar(.6+reach*.4);paw.position.x=6+s*.9+reach*2+go*5;
    flask.visible=go<1||back>0;at(flask,33+s+go*10,2+go*hop(go,0,1,5)-(go*go)*2,15);flask.rotation.z=-go*2;flask.scale.setScalar(back>0&&back<1?back:1);if(back>0||p>90){flask.position.set(33,2.200,15);flask.rotation.z=0}
    const stare=p>.2&&p<3;head.rotation.y=stare?(p>1.800||(p>.9&&p<1.300)?0:.45):sin(t*.5)*.3;head.rotation.z=stare&&p>1.800?.14:sin(t*.8)*.03;head.show(t,0,2);tail.rotation.y=sin(t*1.900)*.16;tail.rotation.z=sin(t*1.900+1)*.08;crash.run(p)}}}

export const HEROES=[
  {id:'maren',name:'Maren Moonwhistle',role:'Trainee witch, top of the class',sky:['#1f2f6e','#b58ad8'],ground:'#4a6fae',disc:'#ffe9b0',view:[70,172,116],build:maren,spot:[33,0,84,.9],
    bio:'Maren’s spells always work. They just don’t always land on the thing she was aiming at.',
    job:'One of our two heroes. She jumps higher, reaches further and casts from a distance.',poke:'Cast a simple spell'},
  {id:'tilly',name:'Tilly Thimblewhip',role:'Trainee witch, mostly enthusiasm',sky:['#2b7f8f','#ffc27a'],ground:'#4b9f6a',disc:'#fff0c2',view:[56,150,116],build:tilly,spot:[-32,0,88,.9],
    bio:'Tilly’s curls are magic, and they usually cast the spell before she’s picked one. She stirs the air with a spoon to look in charge.',
    job:'Our other hero. She’s small enough for secret tunnels, and her curls bounce her off walls.',poke:'Wake up the magic curls'},
  {id:'ginger',name:'Ginger',role:'Cat, hovering',sky:['#7a3f8f','#ffb36b'],ground:'#5f9f7a',disc:'#ffe6b0',view:[46,138,120],build:ginger,spot:[-92,0,62,.68],
    bio:'Ginger has worked out how to float by purring, which saves walking. Every high place in the land belongs to Ginger.',
    job:'Hop onto the cushion and it floats you up somewhere interesting.',poke:'Stroke Ginger'},
  {id:'biscuit',name:'Biscuit',role:'Cat, head of sitting on things',sky:['#35557a','#e8c48a'],ground:'#7a8f5a',disc:'#fff0cc',view:[42,126,112],build:biscuit,spot:[88,0,62,.72],
    bio:'If you need to read it, Biscuit is sitting on it. Maps, spells and plans are all equally comfortable.',
    job:'Holds doors open by sitting on switches, but only if there’s a map to sit on.',poke:'Leave a potion nearby'}];
