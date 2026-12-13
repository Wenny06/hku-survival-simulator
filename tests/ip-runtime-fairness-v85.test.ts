import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {configureIPCharacters,configureIPDistractors,type IPCharacter} from '../src/game/ip-bank.ts';
import {RunnerV2} from '../src/game/runner-v2.ts';

const parts=['v3/ip','v4/ip-expansion','v48/ip-heroes','v48/ip-toons','v76/ip'];
const cards:IPCharacter[]=parts.flatMap(part=>JSON.parse(readFileSync(new URL('../public/assets/'+part+'/manifest.json',import.meta.url),'utf8')));

test('all 46 active Guess Who materials have distinct valid local silhouette/reveal images, including MJ and Niu Lai',()=>{
 assert.equal(cards.length,46);assert.equal(new Set(cards.map(card=>card.id)).size,46);
 for(const [id,name] of [['michael-jackson','迈克尔·杰克逊（MJ）'],['niulai','牛来'],['meituan-kangaroo','你的胆子真是肥嘟嘟的']])assert.equal(cards.find(card=>card.id===id)?.names.zh,name);
 for(const kind of ['silhouetteUrl','revealUrl'] as const){
  const hashes=new Set<string>();
  for(const card of cards){
   assert.ok(card[kind],card.id+' '+kind);const bytes=readFileSync(new URL('../public'+card[kind],import.meta.url));
   assert.equal(bytes.subarray(0,8).toString('hex'),'89504e470d0a1a0a');assert.equal(bytes.readUInt32BE(16),320);assert.equal(bytes.readUInt32BE(20),400);hashes.add(createHash('sha256').update(bytes).digest('hex'));
  }
  assert.equal(hashes.size,cards.length,'every material has its own '+kind+' image');
 }
});

test('ordinary and standalone IP stairs expose the complete bank with equal marginal frequency in every one of four question slots',()=>{
 configureIPCharacters(cards);configureIPDistractors([]);
 const trials=25000,expected=trials/cards.length,slots=Array.from({length:4},()=>new Map(cards.map(card=>[card.id,0])));
 for(let seed=0;seed<trials;seed++){
  const ordinary=new RunnerV2(seed),arcade=new RunnerV2(seed);ordinary.floor=ordinary.stairPlan.indexOf('ip');ordinary.beginStair();assert.equal(arcade.startArcade({kind:'stair',stair:'ip'}),true);
  const targets:string[]=[];
  for(let slot=0;slot<4;slot++){
   const question=ordinary.ip!,standalone=arcade.ip!;assert.ok(question);assert.ok(standalone);assert.equal(question.id,standalone.id);targets.push(question.id);
   assert.ok(slots[slot].has(question.id));slots[slot].set(question.id,slots[slot].get(question.id)!+1);
   for(const model of [ordinary,arcade]){const q=model.ip!;assert.equal(q.choices.filter(choice=>choice.id===q.id).length,1);assert.equal(q.choices.length,4);assert.equal(model.answerIP(q.answerId),true);model.tick(1.1);}
  }
  assert.equal(new Set(targets).size,4);assert.deepEqual(ordinary.ipHistory,targets);assert.deepEqual(arcade.ipHistory,targets);assert.equal(arcade.mode,'won');
 }
 for(const [slot,counts] of slots.entries())for(const card of cards)assert.ok(Math.abs(counts.get(card.id)!-expected)<expected*.2,`${card.id} question ${slot+1}: ${counts.get(card.id)} vs ${expected}`);
});
