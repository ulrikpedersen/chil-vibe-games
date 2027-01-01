// ---------- Tuning: change these to change how the game feels ----------
const TUNE={
  leapSpeed:640,        // flight speed
  grab:15,              // extra landing forgiveness around a planet
  spin:[1.5,2.7],       // planet spin, first planet -> hardest
  radius:[50,30],       // planet size, first -> hardest
  turns:[2,1.2],         // spins before a planet pops, first -> hardest
  hardAt:70,            // planets until full difficulty
  driftFrom:8,          // planets start sliding sideways
  moonFrom:15,          // spiky moons appear
  bullseye:.3,          // how central a landing must be (share of radius)
  feverFlies:6,         // flies that start Frog Fever
  feverHops:6,          // landings that Frog Fever lasts (double points)
  closeCall:.22,        // leap with less ring than this for a bonus
  surprise:.17,         // share of planets that are gifts or jelly
  oddShare:[.35,.7],    // share of the rest with a twist below: when the first unlocks -> planet 100
  milestone:5           // bonus at 10 planets; 20 planets gives twice that, and so on up to five times
};
// Twists unlock as you travel. Each one always turns up at its own planet number, then mixes in at random.
// say: shown on the first landing in a round. spin and life multiply the planet's own. bonus: extra points for leaping away.
const TWISTS={
  wobbly:{at:4, say:'Wobbly planet!'},                                      // spin keeps speeding up and slowing down
  sticky:{at:7, say:'Sticky! Tap twice',spin:.7,skin:['#f59a1b','#b9600f','#ffe08a','#ffc24a']}, // first tap pulls free, second leaps
  speedy:{at:11,say:'Speedy planet!',spin:1.35,bonus:2,skin:['#ff4b3e','#b8243a','#ffb09c','#fff6e3']},
  seesaw:{at:16,say:'Seesaw planet!',spin:1.1,bonus:1,skin:['#7fd6ff','#3c8fd0','#d9f5ff','#fff6e3']}, // swings back and forth past the next planet
  shy:   {at:24,say:'Boo! Shy planet',arrive:2,skin:['#dfe4ff','#9fa6dc','#ffffff','#c3caf3']},      // fades in and out
  hot:   {at:32,say:'Hot! Be quick',life:.55,bonus:3,skin:['#6b2f45','#451c33','#ff9a4a','#ff8a2b']},
  tiny:  {at:50,say:'Tiny planet!',arrive:3,skin:['#b7a6c9','#7d6b95','#e6dcf2','#9a88b0']}
};
const TWIN_MOONS=40; // moons start coming in pairs
const INK='#2a1230',TAU=Math.PI*2,VW=390;
const $=i=>document.getElementById(i),cv=$('c');
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd=(a,b)=>a+Math.random()*(b-a),lerp=(a,b,t)=>a+(b-a)*t,clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const pick=a=>a[Math.random()*a.length|0];
const store={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v)}catch{}}};

// Skies: top, bottom, cloud, big disc. The sky changes every 12 planets.
const SKIES=[['#ff6b5e','#ffc9a3','#ff8f7c','#ffe4c4'],['#0c9a9c','#a5e8d0','#35b3ae','#e4fff1'],['#3b1a4f','#c14f7c','#5a2a66','#ffd6de'],['#f79a1e','#ffe795','#ffb545','#fff7da'],['#2452b8','#9ad4ff','#3f70d0','#eaf6ff']]
  .map(s=>s.map(h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))));
// Planets: base, shadow, light edge, markings
const SKINS=[['#35c2a8','#1f8f86','#8ff0d4','#1f9f8d'],['#ffd24a','#e59a2c','#fff0a3','#efae30'],['#f2f0ff','#b9b0dd','#ffffff','#cfc8ec'],['#ff5d8f','#c93474','#ffa9c2','#e0447f'],['#5b8cff','#3a5fd0','#a9c6ff','#456fe3'],['#a4643c','#74402b','#d99a68','#8a5032']];

const GIFT=['#ff4f6d','#c42a52','#ffa3b1','#ffd24a'],JELLY=['#c58bff','#9156db','#f0d9ff','#dcb4ff'];
const PARTY=['#ff5d8f','#ffcf33','#4fc3ea','#8fdc3c','#fff6e3','#c58bff'];
const HATS=[[5,'party hat'],[12,'flower'],[20,'propeller cap'],[30,'crown'],[45,'top hat']];
let W=innerWidth,H=innerHeight,S=1; // screen size and world-to-screen scale, kept up to date by view.js
