import test from 'node:test';
import assert from 'node:assert/strict';
import {LibraryState,MINIGAME_CATALOG,CHAPTER_CATALOG,LIBRARY_STUDENTS,libraryTargetId,parseLibraryTarget,minigameLibraryHTML,eligibleLibraryStudents,libraryClearedSkills,isLibraryBoss,libraryThumbnailUrl,type LibraryStudent} from '../src/minigame-library-v80.ts';
import {ENCOUNTER_GAMES,STAIR_GAMES} from '../src/game/runner-v2.ts';
import {CHAPTERS} from '../src/game/device-progress.ts';
import {Localizer} from '../src/i18n.ts';

const entries:LibraryStudent[]=[
 {id:'M01',loadouts:[{id:'shield:victory-classic:report-journal',skill:'shield',victory:'victory-classic',report:'report-journal',source:'legacy-current'},{id:'cannon:victory-peace:report-ticket',skill:'cannon',victory:'victory-peace',report:'report-ticket',source:'clear'}]},
 {id:'U10',loadouts:[{id:'ant:victory-hug:report-student',skill:'ant',victory:'victory-hug',report:'report-student',source:'clear'}]},
];
const art=(key:string,cls='',alt='')=>`<img src="/${key}.png" class="${cls}" alt="${alt}">`;
const render=(state:LibraryState,language:'en'|'zh'='en',items:readonly LibraryStudent[]=entries,busy=false)=>minigameLibraryHTML(state,items,new Localizer(language),art,key=>'/'+key,busy);

test('the minigame and chapter collections are complete, unique and separately selectable',()=>{
 assert.equal(MINIGAME_CATALOG.length,14);assert.equal(CHAPTER_CATALOG.length,5);
 assert.deepEqual(MINIGAME_CATALOG.filter(item=>item.target.kind==='incident').map(item=>item.target.kind==='incident'?item.target.game:null).sort(),[...ENCOUNTER_GAMES].sort());
 assert.deepEqual(MINIGAME_CATALOG.filter(item=>item.target.kind==='stair').map(item=>item.target.kind==='stair'?item.target.stair:null).sort(),[...STAIR_GAMES].sort());
 assert.deepEqual(CHAPTER_CATALOG.map(item=>item.target.kind==='chapter'?item.target.chapter:null),[...CHAPTERS]);
 const all=[...MINIGAME_CATALOG,...CHAPTER_CATALOG],ids=all.map(item=>libraryTargetId(item.target));assert.equal(new Set(ids).size,19);for(const item of all)assert.deepEqual(parseLibraryTarget(libraryTargetId(item.target)),item.target);
 for(const value of ['incident:change','incident:parcels','stair:palette','stair:math','chapter:unknown','run:extra','face:extra',null,''])assert.equal(parseLibraryTarget(value),null);
 for(const language of ['en','zh'] as const){const state=new LibraryState();let html=render(state,language);assert.equal((html.match(/data-act="library:choose:/g)||[]).length,14);assert.doesNotMatch(html,/library:choose:chapter:/);state.tab='chapters';html=render(state,language);assert.equal((html.match(/data-act="library:choose:/g)||[]).length,5);assert.doesNotMatch(html,/library:choose:incident:/)}
});

test('non-Boss pickers select only a cleared student, without equipment, skill, campus or difficulty choices',()=>{
 for(const item of [...MINIGAME_CATALOG,...CHAPTER_CATALOG].filter(item=>!isLibraryBoss(item.target)))for(const language of ['en','zh'] as const){
  const state=new LibraryState('hku');state.choose(item.target,entries);assert.equal(state.student,'M01');
  assert.equal(state.selectStudent('F01',entries),false);assert.equal(state.selectStudent('U10',entries),true);
  assert.equal(state.selectSkill('shield',entries),false);const before=structuredClone(state),html=render(state,language);
  assert.equal((html.match(/data-act="library:student:/g)||[]).length,2);assert.doesNotMatch(html,/library:(?:skill|config|route|difficulty):/);assert.doesNotMatch(html,/Celebration|Report card|Equipment|庆祝动作|成绩卡|装备配置/);
  assert.match(html,/<button[^>]*data-act="library:start"(?![^>]*disabled)[^>]*>/);assert.deepEqual(structuredClone(state),before);
 }
 const state=new LibraryState();state.choose({kind:'run'},[{id:'F01',loadouts:[]}]);assert.equal(state.student,'F01');assert.match(render(state,'en',[{id:'F01',loadouts:[]}]),/<button[^>]*data-act="library:start"(?![^>]*disabled)[^>]*>/);
});

test('Boss skills are the unique union across all supplied cleared students and work across characters',()=>{
 const state=new LibraryState('hku');state.choose({kind:'chapter',chapter:'boss'},entries);
 assert.equal(state.student,'M01');assert.equal(state.skillId,'shield');assert.deepEqual(libraryClearedSkills(entries),['shield','cannon','ant']);
 assert.equal(state.selectSkill('ant',entries),true);assert.equal(state.skillId,'ant');assert.equal(state.student,'M01');
 assert.equal(state.selectStudent('U10',entries),true);assert.equal(state.skillId,'ant');assert.equal(state.selectSkill('cannon',entries),true);assert.equal(state.skillId,'cannon');
 assert.equal(state.selectSkill('laser',entries),false);assert.equal(state.skillId,'cannon');
 const repeated=[...entries,{id:'F02' as const,loadouts:[entries[0].loadouts[0]]}];assert.deepEqual(libraryClearedSkills(repeated),['shield','cannon','ant']);
 for(const language of ['en','zh'] as const){const html=render(state,language);assert.equal((html.match(/data-act="library:skill:/g)||[]).length,3);for(const skill of ['shield','cannon','ant'])assert.ok(html.includes('library:skill:'+skill));assert.match(html,/library:difficulty:hell/);assert.doesNotMatch(html,/library:(?:config|route):|Celebration|Report card|庆祝动作|成绩卡/);assert.doesNotMatch(html,/shop-buy|gear-skill|cast-skill-buy/)}
});

test('all nineteen catalogue buttons use distinct real gameplay thumbnail paths and retain all fourteen cleared portraits',()=>{
 const all=[...MINIGAME_CATALOG,...CHAPTER_CATALOG],paths=all.map(item=>libraryThumbnailUrl(item.target));assert.equal(new Set(paths).size,19);
 for(const item of all)assert.equal(libraryThumbnailUrl(item.target),'/assets/v81/library/'+libraryTargetId(item.target).replaceAll(':','-')+'.jpg');
 for(const language of ['en','zh'] as const){const state=new LibraryState();let html=render(state,language);assert.equal((html.match(/class="library-thumbnail80"/g)||[]).length,14);assert.doesNotMatch(html,/library-game-art80|src="\/v50-match/);assert.ok(html.includes(language==='zh'?'游戏与章节':'Games &amp; Chapters')||html.includes('Games & Chapters'));assert.doesNotMatch(html,/Minigame Library|小游戏库/);
  state.tab='chapters';html=render(state,language);assert.equal((html.match(/class="library-thumbnail80"/g)||[]).length,5);
  const everyStudent:LibraryStudent[]=LIBRARY_STUDENTS.map(id=>({id,loadouts:entries[0].loadouts}));state.choose({kind:'run'},everyStudent);html=render(state,language,everyStudent);assert.equal((html.match(/data-act="library:student:/g)||[]).length,14);for(const id of LIBRARY_STUDENTS)assert.ok(html.includes('src="/char-'+id+'-front.png"'));
 }
 const invalid:LibraryStudent[]=[{id:'M01',loadouts:[...entries[0].loadouts,{id:'retired',skill:'shield',victory:'victory-confetti',report:'report-journal'},{id:'bad-report',skill:'laser',victory:'victory-classic',report:'home-day'},{id:'<unsafe>',skill:'slow',victory:'victory-classic',report:'report-journal'}]}];assert.deepEqual(eligibleLibraryStudents(invalid)[0].loadouts,entries[0].loadouts);assert.deepEqual(libraryClearedSkills(invalid),['shield','cannon']);
});

test('start is guarded by cleared student, Boss-only skill and character preparation without rendering mutating state',()=>{
 for(const language of ['en','zh'] as const){
  const state=new LibraryState();state.choose({kind:'face'},entries);const before=structuredClone(state),normal=render(state,language);assert.match(normal,/<button[^>]*data-act="library:start"(?![^>]*disabled)[^>]*>/);assert.deepEqual(structuredClone(state),before);
  const busy=render(state,language,entries,true);assert.match(busy,/<button[^>]*data-act="library:start"[^>]*disabled/);assert.ok(busy.includes(language==='zh'?'正在准备角色':'Preparing character'));
  state.student='F02';const missing=render(state,language);assert.match(missing,/<button[^>]*data-act="library:start"[^>]*disabled/);
  const noKits:LibraryStudent[]=[{id:'F01',loadouts:[]}];state.choose({kind:'chapter',chapter:'boss'},noKits);assert.equal(state.skillId,null);assert.match(render(state,language,noKits),/<button[^>]*data-act="library:start"[^>]*disabled/);
 }
});

test('classroom and Boss ask for the supplied preferred hand without changing character or cleared skill selection',()=>{
 for(const chapter of ['classroom','boss'] as const)for(const language of ['en','zh'] as const)for(const mode of ['right','left'] as const){
  const state=new LibraryState();state.choose({kind:'chapter',chapter},entries);const before=structuredClone(state);
  const html=minigameLibraryHTML(state,entries,new Localizer(language),art,key=>'/'+key,false,mode);
  assert.match(html,/role="group" aria-labelledby="libraryHandTitle102"/);
  assert.ok(html.includes(language==='zh'?'选择惯用手':'Preferred hand'));
  assert.ok(html.includes(language==='zh'?'游戏中可点击右上角手形按钮切换。':'Use the hand button in game to switch.'));
  assert.doesNotMatch(html,/Shift|F10|F11|F12/);
  const handButtons=[...html.matchAll(/<button\b[^>]*data-act="library:hand:(right|left)"[^>]*>[\s\S]*?<\/button>/g)];
  assert.equal(handButtons.length,2);
  for(const button of handButtons){
   assert.equal(/aria-pressed="true"/.test(button[0]),button[1]===mode);
   assert.doesNotMatch(button[0],/disabled/);
  }
  if(chapter==='boss'){
   for(const key of ['Q','P'])assert.ok(handButtons.some(button=>button[0].includes(`<kbd>${key}</kbd>`)));
   assert.equal((html.match(/data-act="library:skill:/g)||[]).length,3);
  }else{
   for(const key of ['Z','E','M','I'])assert.ok(handButtons.some(button=>button[0].includes(`<kbd>${key}</kbd>`)));
   assert.doesNotMatch(html,/library:skill:/);
  }
  assert.equal((html.match(/data-act="library:student:/g)||[]).length,2);
  assert.match(html,/<button[^>]*data-act="library:start"(?![^>]*disabled)[^>]*>/);
  assert.deepEqual(structuredClone(state),before,'rendering never changes the selected character or skill');
 }
 const state=new LibraryState();state.choose({kind:'chapter',chapter:'boss'},entries);
 const busy=minigameLibraryHTML(state,entries,new Localizer('en'),art,key=>'/'+key,true,'left');
 assert.match(busy,/<button[^>]*data-act="library:hand:right"[^>]*disabled/);
 assert.match(busy,/<button[^>]*data-act="library:hand:left"[^>]*disabled/);
});

test('other library games and the catalogue do not ask for irrelevant hand preferences',()=>{
 const state=new LibraryState();assert.doesNotMatch(render(state),/library:hand:|libraryHandTitle102/);
 for(const item of [...MINIGAME_CATALOG,...CHAPTER_CATALOG].filter(item=>item.target.kind!=='chapter'||!['classroom','boss'].includes(item.target.chapter))){
  state.choose(item.target,entries);assert.doesNotMatch(minigameLibraryHTML(state,entries,new Localizer('zh'),art,key=>'/'+key,false,'left'),/library:hand:|libraryHandTitle102/);
 }
});
