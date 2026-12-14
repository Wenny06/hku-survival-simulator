import test from 'node:test';
import assert from 'node:assert/strict';
import {HAND_MODE_KEY97,HandModePreference97,controlKeys97,gameplayControl97,tutorialStartAction97} from '../src/game/hand-mode-v97.ts';

class Storage{
 data=new Map<string,string>();
 getItem(key:string){return this.data.get(key)??null}
 setItem(key:string,value:string){this.data.set(key,value)}
}

test('the existing right-handed controls are the default; left-handed selection survives a new visit',()=>{
 const storage=new Storage();storage.setItem('hku-device-progress-v1','existing records');
 const preference=new HandModePreference97(storage);
 assert.equal(preference.mode,'right');
 assert.deepEqual(controlKeys97(),{boss:'Q',sleep:'Z',eat:'E'});
 assert.equal(preference.toggle(),'left');
 assert.deepEqual(controlKeys97(preference.mode),{boss:'P',sleep:'M',eat:'I'});
 const restored=new HandModePreference97(storage);
 assert.equal(restored.mode,'left');
 assert.equal(storage.getItem('hku-device-progress-v1'),'existing records');
 assert.equal(storage.data.size,2);
 assert.equal(restored.toggle(),'right');
 assert.equal(new HandModePreference97(storage).mode,'right');
});

test('blocked, missing or damaged preference storage preserves usable controls',()=>{
 const blocked={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}};
 for(const storage of [null,blocked]){
  const preference=new HandModePreference97(storage);
  assert.equal(preference.mode,'right');
  assert.equal(preference.toggle(),'left');
  assert.equal(preference.mode,'left');
  assert.equal(preference.toggle(),'right');
 }
 for(const raw of ['bad JSON','null','[]','"left"','{"version":1,"mode":"LEFT"}','{"version":2,"mode":"left"}','{"mode":"left"}']){
  const storage=new Storage();storage.setItem(HAND_MODE_KEY97,raw);
  const preference=new HandModePreference97(storage);
  assert.equal(preference.mode,'right',raw);
  preference.toggle();
  assert.equal(new HandModePreference97(storage).mode,'left',raw+' repaired on selection');
 }
});

test('Boss accepts only the selected hand’s skill key and keeps movement unchanged',()=>{
 assert.equal(gameplayControl97('KeyQ','right','boss'),'KeyQ');
 assert.equal(gameplayControl97('KeyP','right','boss'),null);
 assert.equal(gameplayControl97('KeyP','left','boss'),'KeyQ');
 assert.equal(gameplayControl97('KeyQ','left','boss'),null);
 for(const mode of ['right','left'] as const)for(const code of ['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyW','KeyA','KeyS','KeyD','Space','Escape'])assert.equal(gameplayControl97(code,mode,'boss'),code);
});

test('classroom M sleeps and I eats in left-handed mode while Z and E remain the right-handed pair',()=>{
 assert.equal(gameplayControl97('KeyZ','right','classroom'),'KeyZ');
 assert.equal(gameplayControl97('KeyE','right','classroom'),'KeyE');
 assert.equal(gameplayControl97('KeyM','right','classroom'),null);
 assert.equal(gameplayControl97('KeyI','right','classroom'),null);
 assert.equal(gameplayControl97('KeyM','left','classroom'),'KeyZ');
 assert.equal(gameplayControl97('KeyI','left','classroom'),'KeyE');
 assert.equal(gameplayControl97('KeyZ','left','classroom'),null);
 assert.equal(gameplayControl97('KeyE','left','classroom'),null);
 for(const mode of ['right','left'] as const)for(const code of ['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6','Escape'])assert.equal(gameplayControl97(code,mode,'classroom'),code);
});

test('other chapters, intro shortcuts and incident letter prompts retain their physical keys',()=>{
 for(const phase of ['menu','tutorial','boss-tutorial','alarm','metro','runner'])for(const mode of ['right','left'] as const)for(const code of ['KeyQ','KeyP','KeyZ','KeyM','KeyE','KeyI','Space','Enter'])assert.equal(gameplayControl97(code,mode,phase),code,mode+' '+phase+' '+code);
});

test('Space starts the visible regular or Boss introduction using its existing begin action',()=>{
 assert.equal(tutorialStartAction97({phase:'tutorial'},'Space'),'begin');
 assert.equal(tutorialStartAction97({phase:'boss-tutorial'},'Space'),'begin-boss');
 assert.equal(tutorialStartAction97({phase:'tutorial',paused:false,portrait:false,overlay:'',transitioning:false,ended:false,story:false,editable:false},'Space'),'begin');
});

test('Space cannot leave a paused, covered, transitioning, ended or editable introduction',()=>{
 for(const phase of ['tutorial','boss-tutorial']){
  for(const guard of ['paused','portrait','transitioning','ended','story','editable'] as const)assert.equal(tutorialStartAction97({phase,[guard]:true},'Space'),null,phase+' '+guard);
  for(const overlay of ['settings','shop','profile','leaderboard','nickname'])assert.equal(tutorialStartAction97({phase,overlay},'Space'),null,phase+' '+overlay);
 }
});

test('the introduction shortcut ignores unrelated keys and never starts from live gameplay or menus',()=>{
 for(const phase of ['tutorial','boss-tutorial'])for(const code of ['Enter','Escape','KeyQ','KeyP','KeyZ','KeyM','ArrowLeft',' ','Spacebar'])assert.equal(tutorialStartAction97({phase},code),null,phase+' '+code);
 for(const phase of ['menu','sleep','gate','alarm','metro','runner','classroom','boss','report'])assert.equal(tutorialStartAction97({phase},'Space'),null,phase);
});


test('an explicit library hand choice is idempotent and survives another visit',()=>{
 const storage=new Storage(),preference=new HandModePreference97(storage);
 assert.equal(preference.set('left'),'left');
 assert.equal(preference.set('left'),'left','selecting the highlighted option must not toggle it');
 assert.equal(new HandModePreference97(storage).mode,'left');
 assert.equal(preference.set('right'),'right');
 assert.equal(new HandModePreference97(storage).mode,'right');
 const blocked=new HandModePreference97({getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}});
 assert.equal(blocked.set('left'),'left');
 assert.equal(blocked.set('left'),'left');
});
