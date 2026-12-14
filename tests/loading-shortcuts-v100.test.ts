import test from 'node:test';
import assert from 'node:assert/strict';
import {JournalLoading,loadingSceneHTML} from '../src/loading-journal.ts';
import {Localizer} from '../src/i18n.ts';

test('loading preference controls keep ordinary labels without retired keyboard badges',()=>{
 for(const lang of ['en','zh'] as const){
  const loc=new Localizer(lang),html=loadingSceneHTML({loc,bg:'/assets/scene.png',scene:'day',muted:false},34);
  const language=html.match(/<button\b[^>]*data-load-action="language"[^>]*>[\s\S]*?<\/button>/)?.[0]||'';
  const sound=html.match(/<button\b[^>]*data-load-action="sound"[^>]*>[\s\S]*?<\/button>/)?.[0]||'';
  assert.match(language,new RegExp(`aria-label="${loc.t('language')}"`));
  assert.match(sound,new RegExp(`aria-label="${loc.t('sound')}"`));
  assert.match(sound,/aria-pressed="true"/);
  assert.doesNotMatch(html,/F10|F11|F12|aria-keyshortcuts|tool-key100|loading-function-tool100|hand-mode/);
 }
});

test('retired keys leave loading preferences and browser defaults alone while mouse controls and normal begin remain usable',t=>{
 const keyboard=new Map<string,EventListener>(),clicks=new Map<string,EventListener>();
 const originalWindow=globalThis.window,originalButton=globalThis.HTMLButtonElement;
 class Button{}
 Object.assign(globalThis,{window:{addEventListener:(event:string,listener:EventListener)=>keyboard.set(event,listener),removeEventListener:(event:string,listener:EventListener)=>{if(keyboard.get(event)===listener)keyboard.delete(event)}},HTMLButtonElement:Button});
 t.after(()=>{Object.assign(globalThis,{window:originalWindow,HTMLButtonElement:originalButton})});
 const loc=new Localizer('en'),calls={language:0,sound:0,begin:0};
 const begin={textContent:'',classList:{add(_value:string){}}};
 const root={innerHTML:'',addEventListener:(event:string,listener:EventListener)=>clicks.set(event,listener),removeEventListener:(event:string,listener:EventListener)=>{if(clicks.get(event)===listener)clicks.delete(event)},querySelector:(selector:string)=>selector==='[data-load-action="begin"]'?begin:null};
 const loader=new JournalLoading(root as unknown as HTMLElement,{loc,bg:'',studentName:'Matthew',frames:[],muted:false,onLanguage:()=>{calls.language++;loc.setLanguage(loc.lang==='en'?'zh':'en')},onSound:()=>{calls.sound++},onBegin:()=>{calls.begin++},onPage:()=>{}});
 let prevented=0;
 const press=(code:string,overrides:Partial<KeyboardEvent>={})=>keyboard.get('keydown')!({code,key:code,repeat:false,isComposing:false,altKey:false,ctrlKey:false,metaKey:false,shiftKey:false,target:root,preventDefault(){prevented++},...overrides} as unknown as Event);
 for(const code of ['F1','F9','F10','F11','F12'])press(code);
 press('F11',{repeat:true});press('F10',{ctrlKey:true});press('F12',{shiftKey:true});
 press('ShiftLeft',{key:'Shift'});press('ShiftRight',{key:'Shift'});press('Tab',{shiftKey:true});
 assert.deepEqual(calls,{language:0,sound:0,begin:0});assert.equal(prevented,0,'native function-key behaviour is no longer reserved');
 // A keyboard event without a physical code still must not start loading.
 press('',{key:'F11'});assert.deepEqual(calls,{language:0,sound:0,begin:0});assert.equal(prevented,0);
 clicks.get('click')!({target:{closest:()=>({dataset:{loadAction:'language'}})}} as unknown as Event);
 assert.equal(calls.language,1);assert.equal(loc.lang,'zh');assert.equal(calls.begin,0);
 clicks.get('click')!({target:{closest:()=>({dataset:{loadAction:'sound'}})}} as unknown as Event);
 assert.equal(calls.sound,1);assert.match(root.innerHTML,/aria-pressed="false"/);assert.match(root.innerHTML,/ OFF<\/button>/);assert.equal(calls.begin,0);
 clicks.get('click')!({target:{closest:()=>({dataset:{loadAction:'sound'}})}} as unknown as Event);
 assert.equal(calls.sound,2);assert.match(root.innerHTML,/aria-pressed="true"/);assert.match(root.innerHTML,/ ON<\/button>/);
 press('Space');press('Space');assert.equal(calls.begin,1,'ordinary begin remains idempotent');
 loader.destroy();assert.equal(keyboard.size,0);assert.equal(clicks.size,0);
});
