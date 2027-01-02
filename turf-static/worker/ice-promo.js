// ICE promo is an independent catalog. Never append it to CARD_CATALOG.
const ASSET_BASE='/turf-static/test/promo-ice/';
const WEIGHTS=Object.freeze([['rare',40],['epic',30],['legendary',18],['obsidian',9],['signature',3]]);
const RARITY_LIMITS=Object.freeze({rare:3,epic:3,legendary:2,obsidian:1,signature:1});
const ALLOWED_CARD_PACKS=new Set(['rookie_cards','scrimmage_pack','gametime_pack','redzone_pack','fourthquarter_pack','hailmary_pack','primetime_pack','overtime_pack']);
const STAGED_RATINGS=[
  {
    "id": "ice-001",
    "number": 1,
    "name": "Snowball Sid",
    "rarity": "Rare",
    "subtitle": "SNOWBALL • RB",
    "overall": 84,
    "stats": {
      "SPD": 91,
      "STR": 80,
      "IQ": 80,
      "CRG": 85,
      "AGI": 94,
      "END": 85,
      "ACC": 76,
      "LCK": 81
    },
    "front": "fronts/ice-001.webp",
    "back": "backs/ice-001.webp"
  },
  {
    "id": "ice-002",
    "number": 2,
    "name": "Frostbite Fred",
    "rarity": "Rare",
    "subtitle": "FROSTED HELMET • DL",
    "overall": 85,
    "stats": {
      "SPD": 78,
      "STR": 94,
      "IQ": 87,
      "CRG": 91,
      "AGI": 76,
      "END": 93,
      "ACC": 79,
      "LCK": 82
    },
    "front": "fronts/ice-002.webp",
    "back": "backs/ice-002.webp"
  },
  {
    "id": "ice-003",
    "number": 3,
    "name": "Icicle Ike",
    "rarity": "Rare",
    "subtitle": "ICICLE • WR",
    "overall": 86,
    "stats": {
      "SPD": 98,
      "STR": 74,
      "IQ": 80,
      "CRG": 84,
      "AGI": 96,
      "END": 86,
      "ACC": 86,
      "LCK": 80
    },
    "front": "fronts/ice-003.webp",
    "back": "backs/ice-003.webp"
  },
  {
    "id": "ice-004",
    "number": 4,
    "name": "Slush Rush",
    "rarity": "Epic",
    "subtitle": "SLUSH CUP • RB",
    "overall": 88,
    "stats": {
      "SPD": 96,
      "STR": 82,
      "IQ": 86,
      "CRG": 89,
      "AGI": 98,
      "END": 90,
      "ACC": 83,
      "LCK": 80
    },
    "front": "fronts/ice-004.webp",
    "back": "backs/ice-004.webp"
  },
  {
    "id": "ice-005",
    "number": 5,
    "name": "Glacier Grip",
    "rarity": "Epic",
    "subtitle": "FROZEN GLOVE • WR",
    "overall": 90,
    "stats": {
      "SPD": 87,
      "STR": 90,
      "IQ": 88,
      "CRG": 91,
      "AGI": 92,
      "END": 87,
      "ACC": 99,
      "LCK": 82
    },
    "front": "fronts/ice-005.webp",
    "back": "backs/ice-005.webp"
  },
  {
    "id": "ice-006",
    "number": 6,
    "name": "Snowstorm Striker",
    "rarity": "Epic",
    "subtitle": "SNOWFLAKE • QB",
    "overall": 90,
    "stats": {
      "SPD": 89,
      "STR": 87,
      "IQ": 95,
      "CRG": 89,
      "AGI": 90,
      "END": 91,
      "ACC": 97,
      "LCK": 82
    },
    "front": "fronts/ice-006.webp",
    "back": "backs/ice-006.webp"
  },
  {
    "id": "ice-007",
    "number": 7,
    "name": "Black Ice Blitz",
    "rarity": "Legendary",
    "subtitle": "BLACK ICE • DB",
    "overall": 93,
    "stats": {
      "SPD": 99,
      "STR": 86,
      "IQ": 94,
      "CRG": 94,
      "AGI": 99,
      "END": 93,
      "ACC": 94,
      "LCK": 85
    },
    "front": "fronts/ice-007.webp",
    "back": "backs/ice-007.webp"
  },
  {
    "id": "ice-008",
    "number": 8,
    "name": "Polar Plow",
    "rarity": "Legendary",
    "subtitle": "SNOWPLOW • DL",
    "overall": 93,
    "stats": {
      "SPD": 89,
      "STR": 99,
      "IQ": 94,
      "CRG": 98,
      "AGI": 86,
      "END": 99,
      "ACC": 93,
      "LCK": 86
    },
    "front": "fronts/ice-008.webp",
    "back": "backs/ice-008.webp"
  },
  {
    "id": "ice-009",
    "number": 9,
    "name": "Absolute Zero",
    "rarity": "Obsidian",
    "subtitle": "FROZEN OBSIDIAN • LB",
    "overall": 95,
    "stats": {
      "SPD": 95,
      "STR": 99,
      "IQ": 96,
      "CRG": 98,
      "AGI": 93,
      "END": 98,
      "ACC": 96,
      "LCK": 87
    },
    "front": "fronts/ice-009.webp",
    "back": "backs/ice-009.webp"
  },
  {
    "id": "ice-010",
    "number": 10,
    "name": "The Icebreaker",
    "rarity": "Signature",
    "subtitle": "ICEBREAKER CAPTAIN • QB",
    "overall": 97,
    "stats": {
      "SPD": 98,
      "STR": 98,
      "IQ": 99,
      "CRG": 98,
      "AGI": 97,
      "END": 99,
      "ACC": 99,
      "LCK": 89
    },
    "front": "fronts/ice-010.webp",
    "back": "backs/ice-010.webp"
  }
];
export const ICE_CATALOG=Object.freeze(STAGED_RATINGS.map(c=>Object.freeze({...c,set:'ICE',promo:'ICE',rarity:c.rarity.toLowerCase(),total:10,ratingLabel:'TR',front:ASSET_BASE+c.front,back:ASSET_BASE+c.back,stats:Object.freeze(c.stats),trialsPlayable:false})));
export const ICE_SET_META=Object.freeze({slug:'ice',label:'ICE — LIMITED PROMO',promo:true,completionReward:false});
export function iceCatalogVisible(env,owned=[]){return String(env?.TURF_ICE_CATALOG_ENABLED)==='1'||(Array.isArray(owned)&&owned.some(id=>ICE_CATALOG.some(c=>c.id===id)));}
function random(){return crypto.getRandomValues(new Uint32Array(1))[0]/4294967296}
function validRng(rng){const n=rng();if(!Number.isFinite(n)||n<0||n>=1)throw new TypeError('Invalid RNG output');return n;}
function config(env,packId,now){
  // Defaults safely off. Approval, separate catalog visibility, a finite window,
  // permitted purchased-card packs, and an explicit probability are all required.
  if(String(env?.TURF_ICE_ENABLED)!=='1'||String(env?.TURF_ICE_CATALOG_ENABLED)!=='1')return null;
  const start=Date.parse(env?.TURF_ICE_START||''),end=Date.parse(env?.TURF_ICE_END||'');
  const p=Number(env?.TURF_ICE_CHANCE||'0');
  const list=String(env?.TURF_ICE_ELIGIBLE_PACKS||'').split(',').map(x=>x.trim()).filter(Boolean);
  if(!Number.isFinite(start)||!Number.isFinite(end)||start>=end||!Number.isFinite(now)||now<start||now>=end)return null;
  if(!Number.isFinite(p)||p<=0||p>0.005||!ALLOWED_CARD_PACKS.has(packId)||!list.includes(packId))return null;
  if(list.some(x=>!ALLOWED_CARD_PACKS.has(x)))return null;
  return p;
}
export function pickIceBonus(env,packId,now=Date.now(),rng=random){
 const chance=config(env,packId,now);
 if(chance===null||validRng(rng)>=chance)return null;
 let roll=validRng(rng)*100,rarity;
 for(const [k,weight] of WEIGHTS){if(roll<weight){rarity=k;break}roll-=weight}
 rarity=rarity||'signature';
 const pool=ICE_CATALOG.filter(c=>c.rarity===rarity);
 if(pool.length!==RARITY_LIMITS[rarity])throw new Error('ICE catalog rarity mismatch');
 return pool[Math.floor(validRng(rng)*pool.length)];
}
export function iceReward(card,owned,duplicateCoins){
 if(!ICE_CATALOG.some(c=>c.id===card?.id))throw new Error('Unrecognized ICE ID');
 const duplicate=owned.includes(card.id);
 return {type:'card',value:card.id,name:card.name,set:'ICE',promo:'ICE',rarity:card.rarity,duplicate,...(duplicate?{duplicateCoins,source:'Duplicate Conversion'}:{}),
  overall:card.overall,ratingLabel:'TR',front:card.front,back:card.back,stats:card.stats};
}
