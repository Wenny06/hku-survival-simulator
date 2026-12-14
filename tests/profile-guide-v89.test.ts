import test from 'node:test';
import assert from 'node:assert/strict';
import {HOME_GUIDE_KEY,HomeGuideState,homeGuideHTML,homeGuideLayout,parseHomeGuideRecord,type GuideStorage} from '../src/home-guide-v54.ts';
import {PROFILE_GUIDE_KEY,PROFILE_GUIDE_HEADING,PROFILE_GUIDE_STEPS,ProfileGuideState} from '../src/profile-guide-v89.ts';

function device(){
 const values=new Map<string,string>(),writes:string[]=[];
 const storage:GuideStorage={getItem:key=>values.get(key)??null,setItem(key,value){writes.push(key);values.set(key,value)}};
 return{storage,values,writes};
}

test('first passport entry gets one guide independently of a completed or skipped home guide',()=>{
 const d=device(),home=new HomeGuideState(d.storage,{seenBefore:false});
 home.present();home.skip();
 const profile=new ProfileGuideState(d.storage);
 assert.equal(profile.active,true);
 assert.equal(profile.count,7);
 profile.present();profile.finish();
 assert.equal(new ProfileGuideState(d.storage).active,false);
 assert.equal(new HomeGuideState(d.storage,{seenBefore:false}).active,false);
 assert.equal(parseHomeGuideRecord(d.values.get(PROFILE_GUIDE_KEY)!)?.status,'completed');
 assert.equal(parseHomeGuideRecord(d.values.get(HOME_GUIDE_KEY)!)?.status,'skipped');
 assert.ok(d.writes.every(key=>key===HOME_GUIDE_KEY||key===PROFILE_GUIDE_KEY));
});

test('profile replay and navigation preserve one-time state without changing progress or trial records',()=>{
 const d=device();d.values.set('hku-shop-trial-v75','existing trial');d.values.set('hku-device-progress-v1','existing scores');
 const profile=new ProfileGuideState(d.storage);profile.present();profile.next();profile.previous();assert.equal(profile.index,0);profile.skip();
 const replay=new ProfileGuideState(d.storage,{force:true,freeLook:true});
 assert.equal(replay.active,true);assert.equal(replay.step.id,'profile-trial');assert.equal(replay.count,8);
 replay.present();for(let index=0;index<replay.count;index++)replay.next();
 assert.equal(replay.active,false);
 assert.equal(parseHomeGuideRecord(d.values.get(PROFILE_GUIDE_KEY)!)?.status,'completed');
 assert.equal(d.values.get('hku-shop-trial-v75'),'existing trial');
 assert.equal(d.values.get('hku-device-progress-v1'),'existing scores');
 assert.ok(d.writes.every(key=>key===PROFILE_GUIDE_KEY));
});

test('storage failures keep independent same-tab home and profile completion markers',()=>{
 const blocked:GuideStorage={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}};
 const home=new HomeGuideState(blocked,{seenBefore:false});home.present();home.skip();
 const profile=new ProfileGuideState(blocked);assert.equal(profile.active,true);assert.equal(profile.persistent,false);profile.present();profile.finish();
 assert.equal(new HomeGuideState(blocked,{seenBefore:false}).active,false);
 assert.equal(new ProfileGuideState(blocked).active,false);
 assert.equal(new ProfileGuideState(blocked,{force:true}).active,true);
});

test('absent browser storage also isolates home and profile fallback keys',()=>{
 const home=new HomeGuideState(null,{seenBefore:false});home.skip();
 const profile=new ProfileGuideState(null);assert.equal(profile.active,true);profile.skip();
 assert.equal(new HomeGuideState(null,{seenBefore:false}).active,false);
 assert.equal(new ProfileGuideState(null).active,false);
});

test('profile spotlights match the actual passport controls and contain only presentation actions',()=>{
 assert.deepEqual(PROFILE_GUIDE_STEPS.map(step=>step.id),['profile-best','profile-campus','profile-chapters','profile-records','profile-equipment','profile-titles','profile-full-run']);
 const expected=['profile-achievement','profile-campus','chapter-grid','profile-records67','profile-equipment89','profile-album','footer [data-act="start"]'];
 const state=new ProfileGuideState(device().storage);
 for(let index=0;index<PROFILE_GUIDE_STEPS.length;index++){
  state.index=index;assert.ok(state.step.selectors.every(selector=>selector.startsWith('.student-profile ')));assert.ok(state.step.selectors[0].includes(expected[index]));
  for(const language of ['en','zh'] as const){
   const rendered=homeGuideHTML(state,language,homeGuideLayout({x:300,y:300,width:400,height:60}),PROFILE_GUIDE_HEADING,'profileGuide89');
   assert.ok(rendered.includes(PROFILE_GUIDE_HEADING[language]));
   assert.match(rendered,/aria-labelledby="profileGuide89Title"/);assert.match(rendered,/id="profileGuide89Body"/);
   assert.doesNotMatch(rendered,/homeGuide54Title|homeGuide54Body|data-act=|onclick=|<img/);
   assert.match(rendered,/data-home-guide="skip"/);assert.match(rendered,/data-home-guide="next"/);
  }
 }
});

test('profile trial reminder highlights all store categories without claiming a fresh5-day grant',()=>{
 const state=new ProfileGuideState(device().storage,{freeLook:true});
 assert.equal(state.step.id,'profile-trial');assert.ok(state.step.selectors[0].includes('profile-equipment89'));
 for(const language of ['en','zh'] as const){
  const rendered=homeGuideHTML(state,language,homeGuideLayout({x:500,y:550,width:160,height:36},state.step.cardHeight),PROFILE_GUIDE_HEADING,'profileGuide89');
  assert.match(rendered,/home-guide64-gift/);
  const strong=rendered.match(/<strong class="home-guide64-gift-emphasis">(.*?)<\/strong>/)![1];
  for(const label of language==='en'?['students','skills','celebrations','report cards','home','loading scenes']:['人物','技能','庆祝动作','成绩卡','首页','加载页场景'])assert.ok(strong.includes(label),label);
  assert.match(rendered,language==='en'?/First-visit pass.+Timer never restarts/:/首次进入时开启.+不会重新计时/);
  assert.match(rendered,language==='en'?/Coin unlocks resume after expiry; paid items stay/:/到期恢复金币解锁，已购买内容永久保留/);
 }
});


test('passport best guidance includes adjusted assisted results and keeps skips in history',()=>{
 const step=PROFILE_GUIDE_STEPS.find(step=>step.id==='profile-best')!;
 assert.match(step.body.en,/Assisted scores are adjusted and can count for bests/);
 assert.match(step.body.zh,/辅助成绩折算后可参与最佳/);
 assert.doesNotMatch(step.body.en,/Assisted clears and skips.*outside best/);
 assert.match(step.body.zh,/跳过的记录仍会保留/);
});
