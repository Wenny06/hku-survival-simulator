import test from 'node:test';
import assert from 'node:assert/strict';
import {globalShortcutAction100,isFunctionShortcut100,type FunctionShortcutContext100} from '../src/game/function-shortcuts-v100.ts';

const phases=['menu','sleep','tutorial','alarm','gate','metro','train','runner','classroom','boss-tutorial','boss','result'];

test('language and sound function shortcuts stay available throughout the game',()=>{
 for(const phase of phases){
  assert.equal(globalShortcutAction100('F10',{phase}),'lang',phase);
  assert.equal(globalShortcutAction100('F11',{phase}),'sound',phase);
 }
});

test('F12 follows the classroom and Boss controls in both chapter play and the library',()=>{
 for(const phase of ['classroom','boss','boss-tutorial']){
  assert.equal(globalShortcutAction100('F12',{phase}),'hand-mode',phase);
  assert.equal(globalShortcutAction100('F12',{phase,section:'runner'}),'hand-mode','stale section does not hide '+phase);
 }
 assert.equal(globalShortcutAction100('F12',{phase:'tutorial',section:'classroom'}),'hand-mode');
 for(const phase of phases.filter(phase=>!['classroom','boss','boss-tutorial'].includes(phase))){
  for(const section of ['alarm','metro','runner',undefined])assert.equal(globalShortcutAction100('F12',{phase,section}),null,phase+' '+section);
 }
 for(const phase of ['menu','runner','result'])assert.equal(globalShortcutAction100('F12',{phase,section:'classroom'}),null,'a previous classroom section cannot enable '+phase);
});

test('editing, pause panels and other overlays do not block non-text preference shortcuts',()=>{
 const context=Object.freeze({phase:'classroom',editable:true,paused:true,overlay:'settings'});
 assert.equal(globalShortcutAction100('F10',context),'lang');
 assert.equal(globalShortcutAction100('F11',context),'sound');
 assert.equal(globalShortcutAction100('F12',context),'hand-mode');
 assert.deepEqual(context,{phase:'classroom',editable:true,paused:true,overlay:'settings'});
});

test('a held key, composition or a modifier cannot repeatedly toggle a preference',()=>{
 for(const guard of ['repeat','composing','alt','ctrl','meta','shift'] as const){
  const context:FunctionShortcutContext100={phase:'classroom',[guard]:true};
  for(const code of ['F10','F11','F12']){
   assert.equal(globalShortcutAction100(code,context),null,guard+' '+code);
   assert.equal(isFunctionShortcut100(code),true,'the native default may still be suppressed for '+code);
  }
 }
 for(const code of ['F10','F11','F12'])assert.notEqual(globalShortcutAction100(code,{phase:'boss',repeat:false,composing:false,alt:false,ctrl:false,meta:false,shift:false}),null);
});

test('only the requested physical function keys are recognized; gameplay and legacy key names are untouched',()=>{
 for(const code of ['F10','F11','F12'])assert.equal(isFunctionShortcut100(code),true);
 for(const code of ['F1','F9','F13','f10','110','KeyF','Space','Escape','KeyQ','KeyP','KeyZ','KeyE','KeyM','KeyI','ArrowLeft','']){
  assert.equal(isFunctionShortcut100(code),false,code);
  assert.equal(globalShortcutAction100(code,{phase:'boss'}),null,code);
 }
 assert.equal(globalShortcutAction100('F12',{phase:'MENU'}),null);
});
