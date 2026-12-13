import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {WORKSHOP_CATALOG,DEFAULT_APPEARANCE,validAppearance,appearanceItemIds} from '../src/game/workshop-catalog.ts';
import {Workshop,WORKSHOP_KEY,parseWorkshop,chapterCoinReward,CHAPTER_COINS,cleanAvatarName} from '../src/game/workshop.ts';
import {DeviceProgress,CHAPTERS,type ProgressStorage} from '../src/game/device-progress.ts';
import {chooseLoadingStudent,LOADING_STUDENT_KEY} from '../src/game/loading-student.ts';
import {AssignmentBoss} from '../src/game/boss.ts';
import {SKILLS} from '../src/game/skills.ts';
import {trainTransitionLength,cueAt} from '../src/game/narration.ts';
class Storage implements ProgressStorage{data=new Map<string,string>();getItem(k:string){return this.data.get(k)||null}setItem(k:string,v:string){this.data.set(k,v)}}
const legacyWallet=()=>JSON.stringify({version:1,coins:0,owned:[],avatars:[],claims:[],chapterClaims:[],clearCredits:{}});
const wardrobe=()=>{const storage=new Storage();storage.setItem(WORKSHOP_KEY,legacyWallet());const shop=new Workshop(storage);return{storage,shop}};
function earn(shop:Workshop,n=1){for(let i=0;i<n;i++)shop.rewardChapter('earned-run-'+i,'boss',5)}

test('each gender has six hairs, four tops, four bottoms and four onepieces; eyes/accessories and skills have four choices',()=>{
 for(const gender of ['male','female'])for(const [category,count] of [['hair',6],['top',4],['bottom',4],['onepiece',4]])assert.equal(WORKSHOP_CATALOG.filter(i=>i.gender===gender&&i.category===category).length,count);
 for(const category of ['eyes','glasses','hat','bag','skill'])assert.equal(WORKSHOP_CATALOG.filter(i=>i.category===category).length,4);
 assert.equal(WORKSHOP_CATALOG.length,56);assert.equal(new Set(WORKSHOP_CATALOG.map(i=>i.id)).size,56);
});
test('legacy wallet defaults keep starter outfits and accessories without global free skills or spendable coins',()=>{
 const {shop}=wardrobe();assert.equal(shop.coins,0);for(const skill of ['slow','shield','laser','pulse'])assert.equal(shop.owns('skill-'+skill),false);for(const gender of ['male','female'] as const){const a=DEFAULT_APPEARANCE(gender);assert.equal(shop.canSave(a,'slow'),false);assert.equal(shop.canSave(a,'shield'),false);assert.equal(shop.canSave({...a,hair:1},'slow'),false);assert.equal(shop.canSave({...a,onepiece:0},'slow'),false)}assert.equal(shop.avatars.length,0);
});
test('locked appearance preview never permits saving, starting with an unowned skill or spending unearned coins',()=>{
 const {shop}=wardrobe(),a=DEFAULT_APPEARANCE();a.hair=5;assert.equal(shop.saveAvatar('Nova',a,'slow'),null);assert.equal(shop.purchase('female-hair-5'),'insufficient');assert.equal(shop.coins,0);assert.equal(shop.saveAvatar('Nova',DEFAULT_APPEARANCE(),'laser'),null);assert.equal(shop.avatars.length,0);
});
test('difficulty and star rewards are exact, practice is half and duplicate completion callbacks cannot duplicate coins',()=>{
 const {shop}=wardrobe();let total=0;for(const chapter of CHAPTERS){const expected=CHAPTER_COINS[chapter]+8;assert.equal(chapterCoinReward(chapter,4),expected);const reward=shop.rewardChapter('unique-run',chapter,4)!;assert.equal(reward.coins,expected);total+=expected;assert.equal(shop.rewardChapter('unique-run',chapter,5),null)}assert.equal(shop.coins,total);assert.equal(chapterCoinReward('boss',3,true),19);assert.equal(shop.rewardChapter('practice-new','boss',3,true)!.coins,19);assert.equal(shop.coins,total+19);
});
test('purchases deduct once, persist across reloads and are shared among DIY students',()=>{
 const {storage,shop}=wardrobe();earn(shop,7);assert.equal(shop.coins,294);assert.equal(shop.purchase('skill-slow'),'bought');assert.equal(shop.coins,94);assert.equal(shop.purchase('female-hair-1'),'bought');assert.equal(shop.coins,59);assert.equal(shop.purchase('female-hair-1'),'owned');assert.equal(shop.coins,59);const a={...DEFAULT_APPEARANCE(),hair:1};assert.ok(shop.saveAvatar('Nova',a,'slow'));assert.ok(shop.saveAvatar('Aria',a,'slow'));const reloaded=new Workshop(storage);assert.equal(reloaded.coins,59);assert.equal(reloaded.avatars.length,2);assert.ok(reloaded.owns('female-hair-1'));assert.equal(reloaded.purchase('not-an-item'),'unknown');
});
test('saved custom names, appearances, chosen skills and library selection persist and edits retain the student identity',()=>{
 const {shop,storage}=wardrobe();earn(shop,11);assert.equal(shop.purchase('skill-laser'),'bought');assert.equal(shop.purchase('skill-slow'),'bought');const saved=shop.saveAvatar('  星星同学  ',DEFAULT_APPEARANCE(),'laser')!;assert.equal(saved.name,'星星同学');assert.ok(saved.id.startsWith('diy-'));assert.equal(new Workshop(storage).selectedId,saved.id);const edited=shop.saveAvatar('Nova',saved.appearance,'slow',saved.id)!;assert.equal(edited.id,saved.id);assert.equal(shop.avatars.length,1);assert.equal(edited.skill,'slow');const snapshot=shop.getAvatar(saved.id)!;snapshot.appearance.hair=5;assert.equal(shop.getAvatar(saved.id)!.appearance.hair,0);assert.equal(shop.select('missing'),false);assert.equal(shop.select(null),true);assert.equal(shop.selectedId,null);
});
test('custom students retain their own complete-run histories and unlock practice without touching the base four',()=>{
 const {shop,storage}=wardrobe();earn(shop,5);assert.equal(shop.purchase('skill-slow'),'bought');const a=shop.saveAvatar('Nova',DEFAULT_APPEARANCE(),'slow')!,p=new DeviceProgress(storage);assert.ok(p.recordCompletion({characterId:a.id,routeId:'hku',titleId:'campus-pro',stars:4.4,score:88}));const r=new DeviceProgress(storage);assert.equal(r.canPractice(a.id),true);assert.equal(r.canPractice('F02'),false);assert.equal(r.lastCharacterId,a.id);assert.equal(r.getStudent(a.id)!.bestStars,4.4);assert.equal(r.getAll().length,1);assert.equal(r.getAll()[0].id,a.id);
});
test('historical full clears, campuses, achievements and titles award catch-up coins exactly once',()=>{
 const {shop,storage}=wardrobe(),p=new DeviceProgress(storage);p.recordCompletion({characterId:'M01',routeId:'admiralty',titleId:'campus-pro',stars:4.4,score:87});const first=shop.syncMilestones(p.getAll());assert.equal(first.reduce((n,r)=>n+r.coins,0),150);assert.equal(shop.coins,150);assert.deepEqual(shop.syncMilestones(p.getAll()),[]);assert.equal(new Workshop(storage).coins,150);p.recordCompletion({characterId:'M01',routeId:'hku',titleId:'campus-pro',stars:4.4,score:87});const later=shop.syncMilestones(p.getAll());assert.equal(later.reduce((n,r)=>n+r.coins,0),90);assert.equal(shop.coins,240);assert.deepEqual(new Workshop(storage).syncMilestones(p.getAll()),[]);
});
test('new attempt achievements pay only once while failures do not manufacture chapter-clear rewards',()=>{
 const {shop,storage}=wardrobe(),p=new DeviceProgress(storage);p.recordAttempt('F01',{deaths:5});const first=shop.syncMilestones(p.getAll());assert.equal(first.reduce((n,r)=>n+r.coins,0),10);p.recordAttempt('F01',{deaths:1});assert.equal(shop.syncMilestones(p.getAll()).length,0);assert.equal(shop.coins,10);assert.equal(p.canPractice('F01'),false);
});
test('invalid storage, impossible values, paid-but-unowned looks and injected names are handled safely',()=>{
 assert.equal(parseWorkshop('{').coins,0);for(const a of [{...DEFAULT_APPEARANCE(),gender:'alien'},{...DEFAULT_APPEARANCE(),hair:6},{...DEFAULT_APPEARANCE(),eyes:-1}])assert.equal(validAppearance(a),false);
 const {shop,storage}=wardrobe();assert.equal(shop.saveAvatar(' \n\u0000 ',DEFAULT_APPEARANCE(),'slow'),null);assert.equal([...cleanAvatarName('a'.repeat(60))].length,24);earn(shop,5);assert.equal(shop.purchase('skill-slow'),'bought');const a=shop.saveAvatar('<Nova & Co>',DEFAULT_APPEARANCE(),'slow')!;const data=JSON.parse(storage.getItem(WORKSHOP_KEY)!);data.coins=-1;data.avatars[0].appearance.hair=5;storage.setItem(WORKSHOP_KEY,JSON.stringify(data));const reload=new Workshop(storage);assert.equal(reload.coins,0);assert.equal(reload.getAvatar(a.id),null);assert.ok(appearanceItemIds(DEFAULT_APPEARANCE()).every(i=>reload.owns(i)));
});
test('blocked or full local storage keeps a playable tab-memory wardrobe without claiming durable saving',()=>{
 const backing=new Storage();backing.setItem(WORKSHOP_KEY,legacyWallet());let blocked=false;const flaky={getItem(key:string){if(blocked)throw Error('blocked');return backing.getItem(key)},setItem(key:string,value:string){if(blocked)throw Error('blocked');backing.setItem(key,value)}};
 const shop=new Workshop(flaky);blocked=true;shop.reload();assert.equal(shop.persistent,false);shop.rewardChapter('tab-run','boss',5);assert.equal(shop.coins,42);earn(shop,4);assert.equal(shop.purchase('skill-slow'),'bought');assert.equal(shop.coins,10);assert.ok(shop.saveAvatar('Local',DEFAULT_APPEARANCE(),'slow'));shop.reload();assert.equal(shop.avatars.length,1);assert.equal(shop.coins,10);
});
test('successive loading screens rotate all four students and do not repeat across shuffled-bag boundaries',()=>{
 const storage=new Storage(),seen:string[]=[];for(let n=0;n<16;n++)seen.push(chooseLoadingStudent(storage,()=>.23));for(let i=1;i<seen.length;i++)assert.notEqual(seen[i],seen[i-1]);for(let i=0;i<seen.length;i+=4)assert.equal(new Set(seen.slice(i,i+4)).size,4);assert.ok(storage.getItem(LOADING_STUDENT_KEY));storage.setItem(LOADING_STUDENT_KEY,'bad');assert.ok(['M01','F01','M02','F02'].includes(chooseLoadingStudent(storage)));
});
test('original signature skills stay intact and a DIY chosen skill selects the real matching boss ability',()=>{
 for(const character of ['M01','F01','M02','F02'] as const)assert.equal(new AssignmentBoss(character,1).skill,SKILLS[character].id);
 for(const skill of ['slow','shield','laser','pulse'] as const){const b=new AssignmentBoss('M02',1,true,skill);assert.equal(b.skill,skill);assert.ok(b.useSkill());assert.equal(b.skillRemaining,5);assert.equal(b.useSkill(),false)}
});
test('short Admiralty recording retains only complete next-station/interchange phrases and all local formats',()=>{
 const [entry]=JSON.parse(readFileSync('public/assets/v46/audio/manifest.json','utf8'));assert.equal(entry.key,'voice_arrival_admiralty');assert.equal(entry.duration,26.31);assert.ok(Math.abs(trainTransitionLength(entry.duration)-27.71)<1e-8);assert.equal(entry.speed,1);assert.equal(entry.cues.length,9);assert.deepEqual([...new Set(entry.cues.map((c:any)=>c.language))],['yue','zh','en']);assert.doesNotMatch(entry.subtitle.en,/terminus|thank|right|exit/i);assert.doesNotMatch(entry.subtitle.zh,/终点|谢谢|下车|右边/);assert.ok(cueAt(entry.cues,9.5));for(const key of ['url','oggUrl','masterUrl'])assert.ok(existsSync('public'+entry[key]));for(const cue of entry.cues)assert.ok(cue.start>=0&&cue.end<=26.31&&cue.start<cue.end);
});

test('long practice histories never evict permanent achievement/title entitlements during additive migration',()=>{
 const {shop,storage}=wardrobe(),p=new DeviceProgress(storage);p.recordCompletion({characterId:'M01',routeId:'admiralty',titleId:'campus-pro',stars:4.4,score:87});shop.syncMilestones(p.getAll());assert.equal(shop.coins,150);const data=JSON.parse(storage.getItem(WORKSHOP_KEY)!);data.claims.push(...Array.from({length:10000},(_,i)=>`chapter:old-run-${i}:boss`));storage.setItem(WORKSHOP_KEY,JSON.stringify(data));const migrated=new Workshop(storage);assert.equal(migrated.rewardChapter('future-run','boss',3)!.coins,38);assert.deepEqual(migrated.syncMilestones(p.getAll()),[]);assert.equal(migrated.coins,188);assert.equal(migrated.rewardChapter('future-run','boss',3),null);
});
