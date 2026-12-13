import test from 'node:test';
import assert from 'node:assert/strict';
import {renderVNDialog,encounterDialogueBeat,ENCOUNTER_CONVERSATIONS,ENCOUNTER_DIALOGUE_SECONDS,portraitAssetKey} from '../src/dialogue-v52.ts';
import {ThoughtBubble,THOUGHTS,type ThoughtContext} from '../src/game/thoughts.ts';

test('every encounter resolves through a localized NPC-right then selected-student-left exchange',()=>{
 assert.equal(ENCOUNTER_DIALOGUE_SECONDS,4.8);assert.equal(Object.keys(ENCOUNTER_CONVERSATIONS).length,11);
 for(const kind of Object.keys(ENCOUNTER_CONVERSATIONS)){
  const a=encounterDialogueBeat(kind,0,'U10','Luna'),b=encounterDialogueBeat(kind,2.4,'U10','Luna'),end=encounterDialogueBeat(kind,4.8,'U10','Luna');
  assert.equal(a.side,'right');assert.equal(a.index,0);assert.equal(a.progress,0);assert.ok(a.portraitKey.startsWith('v2-event-')||a.portraitKey==='v3-grandmother-helped'||a.portraitKey==='v53-event-janitor'||a.portraitKey==='v53-event-lost-kitten'||a.portraitKey==='v56-event-stray-kitten'||a.portraitKey==='v76-event-sausage-vendor');
  assert.equal(b.side,'left');assert.equal(b.index,1);assert.equal(b.name.en,'Luna');assert.equal(b.name.zh,'Luna');assert.match(b.portraitKey,/^v52-portrait-U10-/);assert.equal(end.progress,1);
  for(const beat of [a,b]){assert.ok(beat.name.en&&beat.name.zh&&beat.line.en&&beat.line.zh);assert.ok(beat.line.en.length<95&&beat.line.zh.length<45)}
 }
 assert.equal(portraitAssetKey('M01'),'char-M01-portrait');assert.equal(encounterDialogueBeat('unknown',NaN,'M01','Matthew').index,0);
});

test('VN renderer keeps speaker side and question choices, escapes player copy, and bounds visual progress',()=>{
 const html=renderVNDialog({side:'left',name:'<Luna>',line:'"Ready" & awake',portraitUrl:'/portrait.png',emotion:'worried',lineId:'storyLine',progress:NaN,secondaryPortraitUrl:'/prof.png',choicesHtml:Array.from({length:4},(_,i)=>`<button data-act="answer:${i}">Choice ${i}</button>`).join(''),counterHtml:'<b id="quizClock">8.0</b>'});
 assert.match(html,/data-speaker-side="left"/);assert.match(html,/vn52-dual/);assert.match(html,/role="dialog" aria-modal="true"/);assert.match(html,/&lt;Luna&gt;/);assert.match(html,/&quot;Ready&quot; &amp; awake/);assert.match(html,/id="storyLine"/);assert.equal((html.match(/data-act="answer:/g)||[]).length,4);assert.match(html,/id="quizClock"/);assert.match(html,/width:0%/);assert.doesNotMatch(html,/event-outcome|<script|width:NaN/);
 const right=renderVNDialog({side:'right',name:'Professor',line:'Your answer?',portraitUrl:'/prof.png',progress:9});assert.match(right,/data-speaker-side="right"/);assert.match(right,/width:100%/);
});

test('all ten thought contexts now rotate fifteen distinct bilingual lines while retaining non-overlap and active-time expiry',()=>{
 assert.equal(Object.keys(THOUGHTS).length,10);
 for(const [key,rows] of Object.entries(THOUGHTS)){
  assert.equal(rows.length,15,key);assert.equal(new Set(rows.map(v=>v.en)).size,15,key);assert.equal(new Set(rows.map(v=>v.zh)).size,15,key);
  const thought=new ThoughtBubble(),seen=new Set<string>();for(let n=0;n<15;n++){assert.equal(thought.show(key as ThoughtContext),true);seen.add(thought.line.en);const first=thought.line;assert.equal(thought.show('boss'),false);assert.equal(thought.line,first);thought.tick(NaN);assert.equal(thought.remaining,3.2);thought.tick(3.2);assert.equal(thought.remaining,0)}assert.equal(seen.size,15,key);
 }
});
