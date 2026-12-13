import test from 'node:test';
import assert from 'node:assert/strict';
import {activeChapter,previousChapter,rewoundChapters} from '../src/game/chapter-navigation.ts';
import {CHAPTERS,RunJourney,type ChapterId,type ProgressStorage} from '../src/game/device-progress.ts';
import {COSMETICS,COSMETIC_KEY,CampusStyles,cosmeticItem} from '../src/game/cosmetics.ts';
import {WORKSHOP_KEY,Workshop} from '../src/game/workshop.ts';

class Storage implements ProgressStorage{
 data=new Map<string,string>();
 getItem(key:string){return this.data.get(key)??null}
 setItem(key:string,value:string){this.data.set(key,value)}
}

test('pause returns to the preceding chapter during play, each tutorial and transitional screens',()=>{
 for(let i=0;i<CHAPTERS.length;i++){
  const chapter=CHAPTERS[i],previous=CHAPTERS[i-1]??null;
  assert.equal(activeChapter(chapter,'alarm'),chapter);
  assert.equal(previousChapter(chapter,'alarm'),previous);
  assert.equal(activeChapter('tutorial',chapter),chapter);
  assert.equal(previousChapter('tutorial',chapter),previous);
 }
 for(const [phase,current,previous] of [
  ['gate','metro','alarm'],
  ['train','runner','metro'],
  ['boss-tutorial','boss','classroom'],
 ] as const){
  // The transitional screen owns its chapter even if the last tutorial section differs.
  assert.equal(activeChapter(phase,'alarm'),current);
  assert.equal(previousChapter(phase,'alarm'),previous);
 }
 for(const phase of ['menu','sleep','result','unknown']){
  assert.equal(activeChapter(phase,'boss'),null);
  assert.equal(previousChapter(phase,'boss'),null);
 }
});

test('rewinding preserves earlier clears and requires every replayed chapter before archiving',()=>{
 for(let index=0;index<CHAPTERS.length;index++){
  const target=CHAPTERS[index],journey=new RunJourney();
  for(const chapter of CHAPTERS)journey.complete(chapter);
  assert.equal(journey.canArchive,true);
  assert.deepEqual(rewoundChapters(target),CHAPTERS.slice(index));
  assert.equal(journey.rewind(target),true);
  assert.equal(journey.canArchive,false);
  assert.equal(journey.claimCompletion(),false);
  for(const chapter of CHAPTERS.slice(index)){
   assert.equal(journey.canArchive,false,`${target}: a later clear remained valid`);
   journey.complete(chapter);
  }
  assert.equal(journey.canArchive,true,`${target}: earlier clears should remain valid`);
  assert.equal(journey.claimCompletion(),true);
 }
});

test('rewind rejects invalid chapters and archived days cannot be replayed into a duplicate archive',()=>{
 const journey=new RunJourney();
 for(const chapter of CHAPTERS)journey.complete(chapter);
 assert.equal(journey.rewind('menu' as ChapterId),false);
 assert.equal(journey.canArchive,true);
 assert.equal(journey.claimCompletion(),true);
 assert.equal(journey.hasArchived,true);
 for(const chapter of CHAPTERS){
  assert.equal(journey.rewind(chapter),false);
  journey.complete(chapter);
 }
 assert.equal(journey.canArchive,false);
 assert.equal(journey.claimCompletion(),false);
 journey.startFull();
 assert.equal(journey.hasArchived,false);
 assert.equal(journey.claimCompletion(),false);
 for(const chapter of CHAPTERS)journey.complete(chapter);
 assert.equal(journey.claimCompletion(),true);
});

test('returning to a previous chapter keeps a practice attempt separate from a full-day archive',()=>{
 const journey=new RunJourney();
 journey.startPractice('boss');
 assert.equal(journey.rewind('classroom'),true);
 assert.equal(journey.mode,'practice');
 assert.equal(journey.practiceChapter,'classroom');
 for(const chapter of CHAPTERS)journey.complete(chapter);
 assert.equal(journey.canArchive,false);
 assert.equal(journey.claimCompletion(),false);
});

const legacyWallet=()=>{
 const storage=new Storage();
 storage.setItem(WORKSHOP_KEY,JSON.stringify({
  version:1,coins:321,
  owned:['victory-confetti','victory-hug','report-ticket','loading-rain','cast-U01','skill-laser'],
  avatars:[],claims:['preserved-reward'],chapterClaims:['chapter:old-day:alarm'],clearCredits:{M01:2},
 }));
 return storage;
};

test('retiring the duplicate celebration refunds its exact price once across reloads and wallet instances',()=>{
 const storage=legacyWallet(),first=new Workshop(storage),second=new Workshop(storage);
 const reward=first.refundRetiredCelebration();
 assert.equal(reward?.coins,90);
 assert.equal(first.coins,411);
 assert.equal(first.refundRetiredCelebration(),null);
 assert.equal(second.refundRetiredCelebration(),null);
 assert.equal(second.coins,411);
 const reloaded=new Workshop(storage);
 assert.equal(reloaded.refundRetiredCelebration(),null);
 assert.equal(reloaded.coins,411);
 for(const item of ['victory-hug','report-ticket','loading-rain','cast-U01','skill-laser'])assert.equal(reloaded.owns(item),true);
 const saved=JSON.parse(storage.getItem(WORKSHOP_KEY)!);
 assert.ok(saved.claims.includes('preserved-reward'));
 assert.equal(saved.claims.filter((claim:string)=>claim===reward?.id).length,1);
 assert.deepEqual(saved.chapterClaims,['chapter:old-day:alarm']);
 assert.deepEqual(saved.clearCredits,{M01:2});
 const newcomer=new Workshop(new Storage());
 assert.equal(newcomer.refundRetiredCelebration(),null);
 assert.equal(newcomer.coins,0);
});

test('retired celebration disappears from sale and old base or paid-student equipment falls back safely',()=>{
 const storage=legacyWallet(),wallet=new Workshop(storage);
 storage.setItem(COSMETIC_KEY,JSON.stringify({
  version:1,victories:{M01:'victory-confetti',U10:'victory-confetti',F01:'victory-hug'},
  report:'report-ticket',loading:'loading-rain',
 }));
 assert.equal(COSMETICS.some(item=>item.id==='victory-confetti'),false);
 assert.equal(cosmeticItem('victory-confetti')?.retired,true);
 assert.equal(wallet.purchaseCosmetic('victory-confetti'),'unknown');
 assert.equal(wallet.coins,321);
 const styles=new CampusStyles(storage,wallet);
 assert.equal(styles.victory('M01'),'victory-classic');
 assert.equal(styles.victory('U10'),'victory-classic');
 assert.equal(styles.victory('F01'),'victory-hug');
 assert.equal(styles.equip('victory-confetti','M01'),false);
 assert.equal(styles.report,'report-ticket');
 assert.equal(styles.loading,'loading-rain');
 assert.equal(styles.equip('victory-hug','M01'),true);
 const reloaded=new CampusStyles(storage,new Workshop(storage));
 assert.equal(reloaded.victory('M01'),'victory-hug');
 assert.equal(reloaded.victory('U10'),'victory-classic');
 assert.equal(reloaded.victory('F01'),'victory-hug');
 assert.equal(reloaded.report,'report-ticket');
 assert.equal(reloaded.loading,'loading-rain');
});
