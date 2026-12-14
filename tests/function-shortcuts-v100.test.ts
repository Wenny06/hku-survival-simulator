import test from 'node:test';
import assert from 'node:assert/strict';
import {HandShortcut102,type HandShortcutKeyEvent102} from '../src/game/function-shortcuts-v100.ts';

const key=(code:string,options:Partial<HandShortcutKeyEvent102>={}):HandShortcutKeyEvent102=>({code,...options});

test('either Shift key switches hands exactly once on release, never on keydown',()=>{
 for(const code of ['ShiftLeft','ShiftRight']){
  const shortcut=new HandShortcut102();
  assert.equal(shortcut.down(key(code,{shiftKey:true}),true),undefined);
  assert.equal(shortcut.up(key(code),true),true);
  assert.equal(shortcut.up(key(code),true),false,'a duplicate release has no pending press');
  shortcut.down(key(code),true);assert.equal(shortcut.up(key(code),true),true,'a later independent tap remains usable');
 }
});

test('Shift with Tab, typing, movement or browser keys never changes handedness',()=>{
 for(const code of ['Tab','KeyM','KeyI','KeyP','KeyA','ArrowLeft','Space','Enter','F10','F11','F12']){
  for(const shift of ['ShiftLeft','ShiftRight']){
   const shortcut=new HandShortcut102();
   shortcut.down(key(shift),true);shortcut.down(key(code,{shiftKey:true}),true);
   assert.equal(shortcut.up(key(code,{shiftKey:true}),true),false);
   assert.equal(shortcut.up(key(shift),true),false,shift+' + '+code);
   shortcut.down(key(shift),true);assert.equal(shortcut.up(key(shift),true),true,'the next tap recovers');
  }
 }
 for(const code of ['KeyA','ArrowRight','Tab']){
  const shortcut=new HandShortcut102();
  shortcut.down(key(code),true);shortcut.down(key('ShiftLeft'),true);
  assert.equal(shortcut.up(key('ShiftLeft'),true),false,'a key held before Shift also forms a chord');
  shortcut.up(key(code),true);
 }
});

test('modifier chords, key repeats, duplicate downs and composition cannot trigger the shortcut',()=>{
 for(const flag of ['ctrlKey','altKey','metaKey','isComposing','repeat'] as const){
  const shortcut=new HandShortcut102();
  shortcut.down(key('ShiftLeft',{[flag]:true}),true);assert.equal(shortcut.up(key('ShiftLeft'),true),false,flag+' at press');
  shortcut.down(key('ShiftLeft'),true);assert.equal(shortcut.up(key('ShiftLeft',{[flag]:true}),true),false,flag+' at release');
 }
 const shortcut=new HandShortcut102();
 shortcut.down(key('ShiftRight'),true);shortcut.down(key('ShiftRight',{repeat:true}),true);assert.equal(shortcut.up(key('ShiftRight'),true),false);
 shortcut.down(key('ShiftRight'),true);shortcut.down(key('ShiftRight'),true);assert.equal(shortcut.up(key('ShiftRight'),true),false);
});

test('pressing both Shifts is a chord regardless of release order',()=>{
 for(const releaseOrder of [['ShiftLeft','ShiftRight'],['ShiftRight','ShiftLeft']]){
  const shortcut=new HandShortcut102();
  shortcut.down(key('ShiftLeft'),true);shortcut.down(key('ShiftRight'),true);
  for(const code of releaseOrder)assert.equal(shortcut.up(key(code),true),false);
  shortcut.down(key('ShiftRight'),true);assert.equal(shortcut.up(key('ShiftRight'),true),true);
 }
});

test('a Shift tap must start and end in a supported context',()=>{
 for(const [atPress,atRelease]of [[false,false],[false,true],[true,false],[true,true]]){
  const shortcut=new HandShortcut102();
  shortcut.down(key('ShiftLeft'),atPress);assert.equal(shortcut.up(key('ShiftLeft'),atRelease),atPress&&atRelease);
 }
 const shortcut=new HandShortcut102();
 assert.equal(shortcut.up(key('ShiftLeft'),true),false,'a stray keyup cannot invent a press');
});

test('focus, scene and pointer cancellation cannot leave a pending toggle',()=>{
 const shortcut=new HandShortcut102();
 shortcut.down(key('ShiftLeft'),true);shortcut.cancelChord();assert.equal(shortcut.up(key('ShiftLeft'),true),false);
 shortcut.down(key('ShiftLeft'),true);shortcut.reset();assert.equal(shortcut.up(key('ShiftLeft'),true),false);
 shortcut.down(key('KeyA'),true);shortcut.reset();shortcut.down(key('ShiftRight'),true);assert.equal(shortcut.up(key('ShiftRight'),true),true,'reset clears stale held movement keys');
 shortcut.down(key('ShiftRight'),true);shortcut.up(key('KeyZ'),true);assert.equal(shortcut.up(key('ShiftRight'),true),false,'an observed chord release also cancels a candidate');
});

test('removed function keys and unrelated keys have no shortcut action or event side effects',()=>{
 for(const code of ['F10','F11','F12','F1','Space','Escape','KeyQ','KeyP','KeyZ','KeyE','KeyM','KeyI','ArrowLeft','Shift','']){
  const shortcut=new HandShortcut102(),event=Object.freeze(key(code));
  assert.equal(shortcut.down(event,true),undefined);assert.equal(shortcut.up(event,true),false,code);
  assert.deepEqual(event,{code});
 }
});
