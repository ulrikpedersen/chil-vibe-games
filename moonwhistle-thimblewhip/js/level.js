// ---------- The level: every place, pest and joke. x goes right, y goes UP, a witch is about 100 units tall ----------
// Ground is [left, right, top, look]. Ledges are thin and can be jumped through from below.
export const GROUND=[
  [-460,760,0,'grass'],[760,980,64,'grass'],[980,1180,0,'grass'],[1300,1900,0,'grass'],[2240,2920,0,'grass'],
  [2920,3700,0,'rock'],[3700,3920,270,'rock'],[4420,5060,120,'rock'],
  [5060,5420,120,'grass'],[5520,5620,190,'cabinet'],[5740,5840,280,'cabinet'],[5960,6060,200,'cabinet'],
  [6560,7000,60,'grass'],[7000,7060,300,'cabinet'],[7060,9000,60,'grass']];
export const LEDGES=[
  [1350,1470,125,'mushroom'],[1550,1690,205,'mushroom'],[2560,2800,330,'roof'],
  [3310,3430,430,'shelf'],[3990,4090,260,'ghost'],[4160,4250,320,'ghost'],[4310,4400,250,'ghost'],
  [4680,4775,270,'shelf'],[4810,4930,415,'shelf']];
// Solid blocks that hang: [left, right, bottom, top, look]
export const BLOCKS=[[2920,3300,100,1500,'cliff'],[3300,5060,660,1500,'cliff'],[-500,-460,0,1500,'edge']];
export const START=60,FINISH=8480,CAVE=[3000,5000],BEIGE=5090,ARENA=[7330,8110];

const line=(x0,x1,y,n)=>Array.from({length:n},(_,i)=>[x0+(x1-x0)*i/(n-1),y]);
const arc=(x0,x1,y,h,n)=>Array.from({length:n},(_,i)=>{const k=i/(n-1);return[x0+(x1-x0)*k,y+4*h*k*(1-k)]});
export const GIGGLES=[
  ...line(-330,-180,46,4),...line(300,560,46,5),...line(800,940,112,4),...arc(1140,1340,60,120,5),...line(1375,1445,172,3),...line(1580,1660,252,3),
  ...arc(1880,2260,110,190,8),...line(2600,2760,378,5),...line(2980,3260,40,5),
  [3580,200],[3580,260],[3580,320],...line(3730,3890,316,5),...line(3340,3400,478,3),...line(4010,4070,306,2),...line(4175,4235,366,2),...line(4325,4385,296,2),
  ...line(4700,4755,318,2),...line(5200,5380,166,4),[5570,240],[5790,330],[6010,250],...arc(6120,6500,260,60,6),...line(6600,6960,190,5),[7030,350],...line(7100,7260,106,4)];
export const HEARTS=[[3130,44],[4060,420],[5790,420],[7030,420]];
export const SHROOMS=[[3580,0]];
export const BUDS=[[1120,0],[1780,0],[2330,0],[3830,270],[5330,120],[6700,60],[7180,60]];
export const PESTS=[
  {k:'stapler',x:1560,y:0,a:1440,b:1630},{k:'stapler',x:2560,y:0,a:2480,b:2700},
  {k:'bat',x:2470,y:330,hue:1},{k:'bat',x:4200,y:520,hue:2},{k:'stapler',x:4540,y:120,a:4460,b:4880},
  {k:'bat',x:5470,y:370,hue:0},{k:'bat',x:5900,y:440,hue:1},{k:'stapler',x:6640,y:60,a:6590,b:6780},{k:'stapler',x:6900,y:60,a:6800,b:6960},{k:'bat',x:6760,y:330,hue:2}];
export const TRAY={a:6170,b:6450,y:205,w:110,t:3.4};           // the in-tray that glides to and fro; t = seconds each way
export const CUSHION={x:2400,w:110,y0:34,y1:300};              // Ginger's cushion rises while you stand on it
export const CHESTS=[{x:4560,y:120},{x:4665,y:120,chester:true},{x:4770,y:120}];
export const MAP={x:4870,y:452},SWITCH={x:4915,y:120},DOOR={x0:5010,x1:5040,y0:120,y1:660};
export const GLORIA=[{x:1710,y:0,say:'Progress, signed for and saved. Mind the gap. It doesn’t mind you.'},{x:2850,y:0,say:'Parcel for you! It’s your progress. I’ve saved it.'},{x:5150,y:120,say:'Same-century delivery, as promised. Progress saved.'},{x:7130,y:60,say:'Sign here. Lovely. Your progress is saved, and good luck in there.'}];
// Hoots are the hidden jokes
export const HOOTS=[
  {id:'sock',x:-330,y:0,r:90,say:'“Genuine human treasures!” says the stall. In stock: one (1) left sock.'},
  {id:'owl',x:2745,y:330,r:60,say:'The owl on the weathervane turns round to look at you. It has concerns.'},
  {id:'circle',x:3365,y:430,r:45,say:'Somebody drew a circle on the floor. It lit up. Best not to ask.'}];
// {jump}, {spell} and {swap} are replaced by whatever the player is using: buttons or keys
export const NEWT=[
  {x:200,y:0,say:'Welcome, trainees! Walk with {walk}. Left is also available, if you’re feeling nostalgic.'},
  {x:1040,y:0,say:'Hold {jump} to jump high. Let go early to jump like you’ve changed your mind.'},
  {x:1330,y:0,say:'A wild stapler! Bop it from above, or cast with {spell}. Never offer it your sleeve.'},
  {x:2650,y:0,say:'A tunnel! Press {swap} and Tilly will fit. I’d fit too, but I’ve only just got comfortable.'},
  {x:3500,y:0,say:'Glowing mushrooms! Perfectly safe to eat. No, wait. To bounce on. Perfectly safe to bounce on.'},
  {x:5250,y:120,say:'The Baron has beiged everything! Cast at sad flowers. Nobody can file a giggle.'},
  {x:7230,y:60,say:'He’s a rubber stamp, so jump his shockwaves. After a few stamps he runs out of ink. Then get him!'}];
export const DUSTIN={x:1790,y:0,say:'I’m Dustin. Tap {jump} again in mid-air and I’ll give you a b... a b... ACHOO! A boost.'};
export const WICK={x:3400,y:0,say:'Dark? Not on my watch. I’m Wick. Stay close and I’ll show you what’s hidden.'};
// Everyone who has something to say at a fixed place. It shows when you arrive, stays while you stand there, and comes back when you do.
const DOOR_TEXT='(Biscuit has sat on the map. The switch is down. You’re not getting the map back.)';
export const TALKERS=[
  ...NEWT.map((n,i)=>({...n,key:'newt'+i,pal:'newt',who:'Professor Newt',r:160})),
  {...DUSTIN,key:'dustin',pal:'dustin',who:'Dustin',r:70},{...WICK,key:'wick',pal:'wick',who:'Wick',r:70},
  ...GLORIA.map((g,i)=>({...g,key:'gloria'+i,pal:'gloria',who:'Gloria',r:70})),
  {...CHESTS[1],key:'chester',pal:'chester',who:'Chester',r:38,say:'I’m a normal che... oh, who am I kidding. HUG! Here’s a boot I found.'},
  {...SWITCH,key:'biscuit',pal:'biscuit',who:'Biscuit',r:70,when:G=>!G.door&&!G.map,say:'(Biscuit won’t sit on a plain old switch. Biscuit might sit on a map.)'},
  {...SWITCH,key:'biscuit2',pal:'biscuit',who:'Biscuit',r:70,when:G=>G.door,say:DOOR_TEXT},
  ...HOOTS.map(h=>({...h,key:'hoot-'+h.id,who:'A hoot!',r:h.r,when:G=>G.hoots[h.id]}))];
export const PARTY=[['newt',8270],['gloria',8385],['wick',8580],['dustin',8665],['chester',8750],['ginger',8860]];
