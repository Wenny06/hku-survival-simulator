import test from 'node:test';
import assert from 'node:assert/strict';
import {PENALTY_THOUGHTS,PenaltyThoughts,isPenaltyMistake,PENALTY_THOUGHT_COOLDOWN,PENALTY_THOUGHT_SECONDS,type PenaltyStudentId} from '../src/game/penalty-thoughts-v55.ts';

test('all14 students have224 distinct bilingual, personality-specific penalty thoughts',()=>{
 assert.equal(Object.keys(PENALTY_THOUGHTS).length,14);
 const lines=Object.values(PENALTY_THOUGHTS).flatMap(v=>[...v.stair,...v.incident]);
 assert.equal(lines.length,224);assert.equal(new Set(lines.map(v=>v.en)).size,224);assert.equal(new Set(lines.map(v=>v.zh)).size,224);
 for(const byScope of Object.values(PENALTY_THOUGHTS))for(const scope of ['stair','incident'] as const){assert.equal(byScope[scope].length,8);for(const line of byScope[scope]){assert.ok(line.en.length>10&&line.en.length<90);assert.ok(line.zh.length>5&&line.zh.length<=35);assert.doesNotMatch(line.zh,/死线/);}}
 assert.match(PENALTY_THOUGHTS.U01.stair[0].en,/wings/);assert.match(PENALTY_THOUGHTS.U02.stair[1].zh,/奏折/);assert.match(PENALTY_THOUGHTS.U04.stair[2].zh,/呱/);assert.match(PENALTY_THOUGHTS.U10.stair[0].en,/spellbook/);
});

test('only real wrong/timeout events count; stair companion events and a repeated batch do not double count',()=>{
 const p=new PenaltyThoughts();
 assert.equal(isPenaltyMistake('stair',['ip:wrong']),false);
 assert.equal(p.note('U10','stair','floor1-ip',['penalty:queued','ip:wrong','penalty:queued'],1),true);
 assert.equal(p.mistakes('stair','floor1-ip'),1);assert.equal(p.take(),null);
 assert.equal(p.note('U10','stair','floor1-ip',['penalty:queued','ip:wrong'],1),false);
 assert.equal(p.note('U10','stair','floor1-ip',['penalty:queued','ip:wrong'],2),true);
 const thought=p.take();assert.equal(thought?.mistakes,2);assert.equal(thought?.student,'U10');assert.equal(thought?.line,PENALTY_THOUGHTS.U10.stair[0]);
 for(const event of ['encounter:rps:loss','encounter:rps:draw','encounter:correct','encounter:match:select','encounter:timing:hit'])assert.equal(p.note('M01','incident','rps',[event]),false);
 assert.equal(p.mistakes('incident','rps'),0);
});

test('each stair and incident keeps its own mistake count, with no remark until a second genuine mistake',()=>{
 const p=new PenaltyThoughts();
 for(const group of ['ip-floor1','math-floor2']){p.note('M02','stair',group,['penalty:queued']);assert.equal(p.take(),null);}
 p.note('M02','incident','vendor',['encounter:wrong']);p.note('M02','incident','kitten',['encounter:wrong']);assert.equal(p.take(),null);
 p.note('M02','incident','vendor',['encounter:timeout']);assert.equal(p.take()?.scope,'incident');assert.equal(p.mistakes('incident','vendor'),2);assert.equal(p.mistakes('incident','kitten'),1);
});

test('remarks stay readable, defer through another bubble and pause, and never build a long queue',()=>{
 const p=new PenaltyThoughts();
 for(let i=0;i<2;i++)p.note('F01','stair','math',['penalty:queued']);
 assert.equal(p.take(false),null);assert.equal(p.remainingCooldown,0);assert.ok(p.take());assert.equal(p.remainingCooldown,PENALTY_THOUGHT_COOLDOWN);assert.ok(PENALTY_THOUGHT_COOLDOWN>PENALTY_THOUGHT_SECONDS);
 for(let i=0;i<4;i++)p.note('F01','stair','math',['penalty:queued']);
 p.tick(100,true);p.tick(NaN);p.tick(-1);assert.equal(p.remainingCooldown,PENALTY_THOUGHT_COOLDOWN);assert.equal(p.take(),null);
 p.tick(PENALTY_THOUGHT_COOLDOWN-.1);assert.equal(p.take(),null);p.tick(.1);
 const next=p.take();assert.equal(next?.mistakes,6);assert.equal(next?.line,PENALTY_THOUGHTS.F01.stair[1]);assert.equal(p.take(),null);
});

test('a new attempt resets criticism, and every real student selects its own voice',()=>{
 for(const id of Object.keys(PENALTY_THOUGHTS) as PenaltyStudentId[]){
  const p=new PenaltyThoughts();p.note(id,'incident','event',['encounter:wrong']);p.note(id,'incident','event',['encounter:wrong']);assert.equal(p.take()?.line,PENALTY_THOUGHTS[id].incident[0]);
  p.note(id,'incident','event',['encounter:wrong']);p.note(id,'incident','event',['encounter:wrong']);p.reset();assert.equal(p.take(),null);assert.equal(p.remainingCooldown,0);assert.equal(p.mistakes('incident','event'),0);
  p.note(id,'incident','event',['encounter:wrong']);assert.equal(p.take(),null);
 }
});

test('finishing the relevant challenge drops a deferred remark without changing counts or unrelated pending speech',()=>{
 const p=new PenaltyThoughts();p.note('U09','incident','vendor',['encounter:wrong']);p.note('U09','incident','vendor',['encounter:wrong']);
 p.discardPending('stair','vendor');assert.ok(p.take());
 p.note('U09','incident','vendor',['encounter:wrong']);p.note('U09','incident','vendor',['encounter:wrong']);p.discardPending('incident','vendor');p.tick(10);assert.equal(p.take(),null);assert.equal(p.mistakes('incident','vendor'),4);
});
