import test from 'node:test';
import assert from 'node:assert/strict';
import {makePairs,PAIR_COUNT,PAIR_MISMATCH_SECONDS,pairsHaveAdjacentMatch} from '../src/game/encounter-extra-v76.ts';
import {RunnerV2,RUNNER_CONFIG,encounterStorySeconds} from '../src/game/runner-v2.ts';
import {randomSeed} from '../src/game/config.ts';

function valid(deck:readonly number[]){
 assert.equal(deck.length,10);assert.equal(pairsHaveAdjacentMatch(deck),false);
 for(let face=0;face<PAIR_COUNT;face++)assert.equal(deck.filter(value=>value===face).length,2);
 for(let index=0;index<deck.length;index++){
  if(index%5<4)assert.notEqual(deck[index],deck[index+1]);
  if(index<5)assert.notEqual(deck[index],deck[index+5]);
 }
}
/** Remember only the face revealed by an ordinary player action. */
function reveal(r:RunnerV2){
 const q=r.encounter!.pairs!,seen=Array<number>(10);
 assert.ok(q.faces.every(face=>face===null));assert.equal('deck' in q,false);
 for(let index=0;index<10;index++){
  if(q.faces[index]===null)assert.equal(r.selectPair(index),true);
  seen[index]=q.faces[index]!;
  if(q.mismatchRemaining>0)r.tick(PAIR_MISMATCH_SECONDS);
 }
 assert.ok(seen.every(Number.isInteger));return seen;
}

test('fresh ten-card decks shuffle their positions and never put an identical pair on a shared board edge',()=>{
 const layouts=new Set<string>(),random=randomSeed(7025);
 for(let round=0;round<256;round++){const q=makePairs(random);valid(q.deck);layouts.add(q.deck.join(','));assert.equal(q.state.target,5);assert.ok(q.state.faces.every(face=>face===null));}
 assert.ok(layouts.size>245,'successive fresh rounds genuinely draw new positions');
});

test('constant fixture RNGs cannot trap the adjacency safeguard in an infinite reshuffle',()=>{
 for(const value of [0,.5,.999999999]){let calls=0;const pair=makePairs(()=>{calls++;return value});valid(pair.deck);assert.ok(calls<=32*9+5,'bounded shuffle plus valid fallback');}
});

test('real chapter and standalone-library entry paths both expose freshly shuffled decks through legal flips',()=>{
 const formal=new Set<string>(),library=new Set<string>();let chapterDraws=0;
 for(let seed=0;seed<512;seed++){
  const full=new RunnerV2(seed);full.obstacles=[];full.distance=2449;full.tick(.01);
  if(full.encounter!.game==='pairs'){
   full.tick(.65+encounterStorySeconds(full.encounter!.kind)+RUNNER_CONFIG.eventInstructionTime);assert.equal(full.encounter!.stage,'input');const deck=reveal(full);valid(deck);formal.add(deck.join(','));chapterDraws++;
  }
  if(seed<64){const direct=new RunnerV2(seed);assert.equal(direct.startArcade({kind:'incident',game:'pairs'}),true);direct.tick(RUNNER_CONFIG.eventInstructionTime);const deck=reveal(direct);valid(deck);library.add(deck.join(','));}
 }
 assert.ok(chapterDraws>40);assert.ok(formal.size>chapterDraws*.95);assert.ok(library.size>60);
});
