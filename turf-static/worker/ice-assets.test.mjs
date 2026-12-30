import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import {ICE_CATALOG} from './ice-promo.js';
const root=new URL('../test/promo-ice/',import.meta.url);
const read=(path)=>fs.readFileSync(new URL(path,root));
const manifest=JSON.parse(read('manifest.json'));
const approved=JSON.parse(fs.readFileSync(new URL('./ice-approved-assets.json',import.meta.url)));
const demo=read('demo.html').toString();
const match=demo.match(/const assets=(\{.*?\});\nconst canvas=/s);
const expected=['Snowball Sid','Frostbite Fred','Icicle Ike','Slush Rush','Glacier Grip','Snowstorm Striker','Black Ice Blitz','Polar Plow','Absolute Zero','The Icebreaker'];
test('ICE manifest contains all ten ordered unique canonical cards',()=>{
 assert.equal(manifest.cards.length,10);
 assert.equal(new Set(manifest.cards.map(c=>c.id)).size,10);
 assert.deepEqual(manifest.cards.map(c=>c.name),expected);
 manifest.cards.forEach((c,i)=>{const id='ice-'+String(i+1).padStart(3,'0');assert.equal(c.id,id);assert.equal(c.front,'fronts/'+id+'.webp');assert.equal(c.back,'backs/'+id+'.webp')});
});
test('demo and server catalog mirror the manifest exactly',()=>{
 assert.ok(match,'demo asset registry missing');
 const data=JSON.parse(match[1]);
 assert.equal(data.cards.length,10);assert.equal(ICE_CATALOG.length,10);
 manifest.cards.forEach((c,i)=>{
  const d=data.cards[i],s=ICE_CATALOG[i];
  for(const key of ['id','name','overall']){assert.equal(d[key],c[key]);assert.equal(s[key],c[key])}
  assert.equal(d.front,c.front);assert.equal(d.back,c.back);assert.equal(d.preview,c.front);
  assert.equal(s.front,'/turf-static/test/promo-ice/'+c.front);assert.equal(s.back,'/turf-static/test/promo-ice/'+c.back);
  assert.equal(s.rarity,c.rarity.toLowerCase());assert.deepEqual(s.stats,c.stats);
 });
});
test('all 20 card faces match approved exact binary fingerprints',()=>{
 assert.equal(Object.keys(approved).length,20);
 for(const c of manifest.cards){for(const path of [c.front,c.back]){
  const buf=read(path);assert.equal(buf.subarray(0,4).toString(),'RIFF',path);assert.equal(buf.subarray(8,12).toString(),'WEBP',path);
  assert.equal(crypto.createHash('sha256').update(buf).digest('hex'),approved[path],path+' asset changed or mismatched');
 }}
});
