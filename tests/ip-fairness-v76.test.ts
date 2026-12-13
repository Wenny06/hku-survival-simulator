import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sampleIPTargets,configureIPCharacters,configureIPDistractors,type IPCharacter} from '../src/game/ip-bank.ts';
import {randomSeed} from '../src/game/config.ts';
import {RunnerV2} from '../src/game/runner-v2.ts';

const readBank=(part:string):IPCharacter[]=>JSON.parse(readFileSync(new URL('../public/assets/'+part+'/manifest.json',import.meta.url),'utf8'));
const originalParts=['v3/ip','v4/ip-expansion','v48/ip-heroes','v48/ip-toons'];
const completeBank=()=>[...originalParts.flatMap(readBank),...readBank('v76/ip')];

test('every four-card permutation occurs exactly once under exhaustive Fisher–Yates choices',()=>{
 const bank=Object.freeze(['small-category','large-category-1','large-category-2','large-category-3']);
 const permutations=new Set<string>(),slots=bank.map(()=>new Map<string,number>());
 for(let a=0;a<4;a++)for(let b=0;b<3;b++)for(let c=0;c<2;c++){
  const choices=[(a+.5)/4,(b+.5)/3,(c+.5)/2];let at=0;
  const picked=sampleIPTargets(bank,()=>choices[at++]);
  assert.equal(at,3);assert.equal(new Set(picked).size,4);permutations.add(picked.join('|'));
  picked.forEach((id,index)=>slots[index].set(id,(slots[index].get(id)||0)+1));
 }
 assert.equal(permutations.size,24);
 for(const slot of slots)for(const id of bank)assert.equal(slot.get(id),6);
 assert.deepEqual(bank,['small-category','large-category-1','large-category-2','large-category-3']);
});

test('all 36 previous materials and all ten new celebrities share one unique target bank',()=>{
 const previous=originalParts.flatMap(readBank),added=readBank('v76/ip'),all=completeBank();
 assert.equal(previous.length,36);assert.equal(added.length,10);assert.equal(all.length,46);
 assert.equal(new Set(all.map(c=>c.id)).size,all.length);
 assert.ok(added.some(c=>c.names.en==='Bruce Lee'));assert.ok(added.some(c=>c.names.en==='Michael Jackson'));
 configureIPCharacters(all);
 const duplicate=[...all,all[0]];
 assert.throws(()=>configureIPCharacters(duplicate),/unique/);
});

test('100,000 seeded draws give every old and new card equal first-position and inclusion chances',()=>{
 const all=completeBank(),draws=100_000,first=new Map(all.map(c=>[c.id,0])),included=new Map(all.map(c=>[c.id,0]));
 const before=JSON.stringify(all),expectedFirst=draws/all.length,expectedIncluded=draws*4/all.length;
 for(let seed=0;seed<draws;seed++){
  const picked=sampleIPTargets(all,randomSeed(seed));assert.equal(picked.length,4);assert.equal(new Set(picked.map(c=>c.id)).size,4);
  first.set(picked[0].id,first.get(picked[0].id)!+1);for(const c of picked)included.set(c.id,included.get(c.id)!+1);
 }
 for(const card of all){
  assert.ok(Math.abs(first.get(card.id)!-expectedFirst)<expectedFirst*.12,card.id+' first-question frequency');
  assert.ok(Math.abs(included.get(card.id)!-expectedIncluded)<expectedIncluded*.065,card.id+' inclusion frequency');
 }
 assert.equal(JSON.stringify(all),before,'sampling cannot reorder or modify the shared source bank');
});

test('changing category sizes cannot change target identities or RNG consumption',()=>{
 const all=completeBank(),uneven=all.map((c,i)=>({...c,category:i?{en:'One huge category',zh:'大类'}:{en:'Only card',zh:'单卡'}}));
 for(let seed=1;seed<=1000;seed++){
  let a=0,b=0;const ar=randomSeed(seed),br=randomSeed(seed);
  assert.deepEqual(sampleIPTargets(all,()=>{a++;return ar()}).map(c=>c.id),sampleIPTargets(uneven,()=>{b++;return br()}).map(c=>c.id));
  assert.equal(a,all.length-1);assert.equal(b,a);
 }
});

test('the playable IP stair presents four unique targets and wrong retries keep the target stable',()=>{
 const all=completeBank();configureIPCharacters(all);configureIPDistractors([]);const seen=new Set<string>();
 for(let seed=1;seed<=400;seed++){
  const r=new RunnerV2(seed);r.floor=1;r.beginStair('ip');const questions:string[]=[];
  for(let n=0;n<4;n++){
   const q=r.ip!;assert.ok(q);questions.push(q.id);seen.add(q.id);assert.equal(new Set(q.choices.map(c=>c.id)).size,4);
   const wrong=q.choices.find(c=>c.id!==q.answerId)!;assert.equal(r.answerIP(wrong.id),false);r.tick(1.1);assert.equal(r.ip?.id,q.id,'an incorrect answer cannot reroll the target');
   assert.equal(r.answerIP(q.answerId),true);r.tick(1.1);
  }
  assert.equal(new Set(questions).size,4);assert.equal(r.floor,2);assert.deepEqual(r.ipHistory,questions);
 }
 assert.equal(seen.size,all.length,'every new and old material is reachable by ordinary target selection');
});
