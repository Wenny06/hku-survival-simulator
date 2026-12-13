import test from 'node:test';
import assert from 'node:assert/strict';
import {HomeGuideState,HOME_GUIDE_KEY,HOME_GUIDE_STEPS,shouldShowHomeGuide,parseHomeGuideRecord,homeGuideLayout,homeGuideHTML,type GuideStorage} from '../src/home-guide-v54.ts';

function device(){const values=new Map<string,string>();const writes:string[]=[];return{values,writes,storage:{getItem:(key:string)=>values.get(key)||null,setItem:(key:string,value:string)=>{writes.push(key);values.set(key,value)}} as GuideStorage}}
test('new devices see the tour once; returning devices do not get a new unsolicited tour',()=>{
 const first=device(),state=new HomeGuideState(first.storage,{seenBefore:false});assert.equal(state.active,true);assert.equal(first.writes.length,0);state.present();assert.equal(parseHomeGuideRecord(first.values.get(HOME_GUIDE_KEY)!)?.status,'started');
 assert.equal(new HomeGuideState(first.storage,{seenBefore:false}).active,false);assert.equal(new HomeGuideState(device().storage,{seenBefore:true}).active,false);assert.equal(new HomeGuideState(first.storage,{seenBefore:true,force:true}).active,true);
 assert.equal(shouldShowHomeGuide({seenBefore:false,record:null}),true);assert.equal(shouldShowHomeGuide({seenBefore:true,record:null}),false);assert.equal(shouldShowHomeGuide({seenBefore:true,record:{version:1,status:'completed'},force:true}),true);
});
test('skip, completion, backwards navigation and replay write only presentation state',()=>{
 const d=device(),state=new HomeGuideState(d.storage,{seenBefore:false});state.present();state.previous();assert.equal(state.index,0);state.next();state.previous();assert.equal(state.step.id,'students');state.skip();assert.equal(state.active,false);assert.equal(parseHomeGuideRecord(d.values.get(HOME_GUIDE_KEY)!)?.status,'skipped');
 state.start();state.present();for(let i=0;i<HOME_GUIDE_STEPS.length;i++)state.next();assert.equal(state.active,false);assert.equal(parseHomeGuideRecord(d.values.get(HOME_GUIDE_KEY)!)?.status,'completed');assert.ok(d.writes.every(key=>key===HOME_GUIDE_KEY));assert.equal(d.values.size,1);
 const before=state.index;state.next();state.previous();assert.equal(state.index,before);state.start();assert.equal(state.index,0);assert.equal(state.active,true);
});
test('blocked storage retains a same-tab completion marker instead of repeating the guide',()=>{
 const blocked:GuideStorage={getItem(){throw Error('denied')},setItem(){throw Error('denied')}};const state=new HomeGuideState(blocked,{seenBefore:false});assert.equal(state.active,true);assert.equal(state.persistent,false);state.present();state.skip();assert.equal(new HomeGuideState(blocked,{seenBefore:false}).active,false);assert.equal(new HomeGuideState(blocked,{seenBefore:false,force:true}).active,true);
 assert.equal(parseHomeGuideRecord('not json'),null);assert.equal(parseHomeGuideRecord('{"version":2,"status":"completed"}'),null);
});
test('spotlights and callouts stay within the game plane and keep ordinary home targets clear',()=>{
 const examples=[{x:55,y:230,width:1170,height:270},{x:260,y:505,width:950,height:92},{x:975,y:160,width:275,height:44},{x:124,y:165,width:120,height:36},{x:590,y:650,width:110,height:42},{x:1090,y:21,width:165,height:48},{x:995,y:647,width:245,height:55}];
 for(const target of examples){const l=homeGuideLayout(target);assert.ok(l.card.x>=20&&l.card.x+l.card.width<=1260);assert.ok(l.card.y>=20&&l.card.y+l.card.height<=700);assert.ok(l.focus.x>=0&&l.focus.x+l.focus.width<=1280);assert.ok(l.focus.y>=0&&l.focus.y+l.focus.height<=720);assert.ok(l.card.y+l.card.height<=l.focus.y||l.card.y>=l.focus.y+l.focus.height,'callout clears target');assert.ok(!/NaN|Infinity/.test(l.arrow+l.arrowHead));}
});
test('every guide step has concise bilingual copy and only guide actions, never game click actions',()=>{
 const d=device(),state=new HomeGuideState(d.storage,{seenBefore:false});assert.deepEqual(HOME_GUIDE_STEPS.map(s=>s.id),['students','passport','card-gear','my-gear','campus','shop','collection','library','leaderboard','album','tools','start']);
 for(let n=0;n<HOME_GUIDE_STEPS.length;n++){state.index=n;for(const language of ['en','zh'] as const){const h=homeGuideHTML(state,language,homeGuideLayout({x:500,y:300,width:100,height:70}));assert.match(h,/aria-modal="true"/);assert.match(h,/fill-rule="evenodd"/);assert.match(h,/data-home-guide="skip"/);assert.match(h,/data-home-guide="previous"/);assert.match(h,/data-home-guide="next"/);assert.doesNotMatch(h,/data-act=|<img|onclick=/);assert.ok(state.step.title[language]);assert.ok(state.step.body[language]);}}
});
test('the pointer has one connected solid head pointing at the spotlight above and below',()=>{
 const targets=[{x:55,y:230,width:1170,height:270},{x:80,y:440,width:68,height:32},{x:1060,y:155,width:120,height:40},{x:22,y:300,width:12,height:20},{x:1200,y:22,width:60,height:44},{x:1080,y:650,width:150,height:46}];
 const numbers=(path:string)=>(path.match(/-?\d+(?:\.\d+)?/g)||[]).map(Number);
 const cross=(a:number[],b:number[],p:number[])=>(b[0]-a[0])*(p[1]-a[1])-(b[1]-a[1])*(p[0]-a[0]);
 for(const rect of targets){const layout=homeGuideLayout(rect),shaft=numbers(layout.arrow),head=numbers(layout.arrowHead),tip=head.slice(0,2),left=head.slice(2,4),right=head.slice(4,6),end=shaft.slice(4,6),control=shaft.slice(2,4);
  assert.equal(shaft.length,6);assert.equal(head.length,6);assert.match(layout.arrowHead,/Z$/);assert.ok(Math.abs(cross(tip,left,right))>20,'head remains a readable nondegenerate triangle');
  const signs=[cross(tip,left,end),cross(left,right,end),cross(right,tip,end)];assert.ok(signs.every(n=>n>=-.2)||signs.every(n=>n<=.2),'shaft ends within the filled head, with no detached V or crossing');
  const base=[(left[0]+right[0])/2,(left[1]+right[1])/2],axis=[tip[0]-base[0],tip[1]-base[1]],tangent=[tip[0]-control[0],tip[1]-control[1]];
  assert.ok((axis[0]*tangent[0]+axis[1]*tangent[1])/(Math.hypot(...axis)*Math.hypot(...tangent))>.999,'head follows the shaft tangent');
  assert.ok(tip[0]>=layout.focus.x&&tip[0]<=layout.focus.x+layout.focus.width);assert.ok(Math.min(Math.abs(tip[1]-layout.focus.y),Math.abs(tip[1]-layout.focus.y-layout.focus.height))<=6.01,'tip approaches the selected control without crossing its border');
 }
});
test('equipment and actual double-click passport guidance is present without changing first-device persistence',()=>{
 const byId=(id:string)=>HOME_GUIDE_STEPS.find(s=>s.id===id)!;
 assert.match(byId('students').body.en,/once to select/);assert.match(byId('passport').body.en,/Double-click a cleared student card/);assert.match(byId('collection').body.zh,/单击选择角色.+双击已通关人物卡/);
 for(const id of ['passport','collection'])for(const lang of ['en','zh'] as const)assert.doesNotMatch(byId(id).title[lang]+' '+byId(id).body[lang],/click again|card again|再点一次|再次点击|选中后再/i);
 assert.match(byId('card-gear').selectors[0],/\[data-act\^="gear:"\]/);assert.match(byId('card-gear').body.zh,/已解锁.+技能.+庆祝.+成绩卡/);
 assert.match(byId('my-gear').selectors[0],/my-gear/);assert.match(byId('my-gear').body.en,/without buying/);assert.equal(HOME_GUIDE_KEY,'hku-home-guide-v54');
});

test('a live first-visit trial leads the tour and emphasizes the full-store 24-hour entitlement in red markup',()=>{
 const d=device(),state=new HomeGuideState(d.storage,{seenBefore:false,freeLook:true});
 assert.equal(state.active,true);assert.equal(state.step.id,'first-look-gift');assert.equal(state.count,HOME_GUIDE_STEPS.length+1);
 for(const language of ['en','zh'] as const){
  const rendered=homeGuideHTML(state,language,homeGuideLayout({x:1000,y:160,width:120,height:42}));
  assert.match(rendered,/home-guide64-gift/);assert.match(rendered,/<strong class="home-guide64-gift-emphasis">/);assert.match(rendered,/1 \/ 13/);
  assert.ok(rendered.includes(language==='zh'?'24小时全商店免费':'24 hours of free store access'));
  assert.ok(rendered.includes(language==='zh'?'首次进入起':'From your first visit'));
 }
 state.present();state.next();assert.equal(state.step.id,'students');state.skip();assert.equal(d.writes.length,2);assert.ok(d.writes.every(k=>k===HOME_GUIDE_KEY));
 const redeemed=new HomeGuideState(device().storage,{seenBefore:true,force:true,freeLook:false});
 assert.equal(redeemed.step.id,'students');assert.equal(redeemed.count,HOME_GUIDE_STEPS.length);
});

test('current home entries explain the locked chapter library and both leaderboard scopes',()=>{
 const byId=(id:string)=>HOME_GUIDE_STEPS.find(step=>step.id===id)!;
 const library=byId('library'),leaderboard=byId('leaderboard');
 assert.match(library.selectors[0],/library:open/);
 assert.match(library.body.zh,/完整通关后解锁.+小锁/);
 assert.match(library.body.zh,/小游戏与关卡分开.+已通关人物.+只有Boss.+通关过的技能/);
 assert.match(library.body.en,/Only Boss.+skill used in a cleared run/);
 assert.match(leaderboard.selectors[0],/leaderboard:open/);
 assert.match(leaderboard.body.en,/when connected.+this browser.+top 10/);
 assert.match(leaderboard.body.zh,/联网后.+每位玩家最佳整局.+本浏览器.+前10/);
});

test('first-visit emphasis lists every trial category and distinguishes paid unlocks after expiry',()=>{
 const state=new HomeGuideState(device().storage,{seenBefore:false,freeLook:true});
 for(const language of ['en','zh'] as const){
  const rendered=homeGuideHTML(state,language,homeGuideLayout({x:990,y:160,width:120,height:40},state.step.cardHeight));
  const strong=rendered.match(/<strong class="home-guide64-gift-emphasis">(.*?)<\/strong>/)![1];
  for(const label of language==='en'?['students','skills','celebrations','report cards','home','loading scenes']:['人物','技能','庆祝动作','成绩卡','首页','加载页场景'])assert.ok(strong.includes(label),label);
  assert.match(rendered,language==='en'?/After expiry, coin unlocks resume; paid items stay/:/到期恢复金币解锁，已购买内容永久保留/);
 }
});
