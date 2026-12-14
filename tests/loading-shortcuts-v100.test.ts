import test from 'node:test';
import assert from 'node:assert/strict';
import {JournalLoading,loadingSceneHTML} from '../src/loading-journal.ts';
import {Localizer} from '../src/i18n.ts';

test('loading preference controls expose their function shortcuts in either language without adding a hand switch',()=>{
 for(const lang of ['en','zh'] as const){
  const html=loadingSceneHTML({loc:new Localizer(lang),bg:'/assets/scene.png',scene:'day',muted:false},34);
  const language=html.match(/<button\b[^>]*data-load-action="language"[^>]*>[\s\S]*?<\/button>/)?.[0]||'';
  const sound=html.match(/<button\b[^>]*data-load-action="sound"[^>]*>[\s\S]*?<\/button>/)?.[0]||'';
  assert.match(language,/aria-keyshortcuts="F10"/);assert.match(language,/>F10<\/small>/);
  assert.match(sound,/aria-keyshortcuts="F11"/);assert.match(sound,/>F11<\/small>/);
  assert.doesNotMatch(html,/F12|hand-mode/);
 }
});

test('function keys change loader preferences once without also beginning playback; click and key share the same toggle',t=>{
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
 press('F10');assert.equal(calls.language,1);assert.equal(loc.lang,'zh');assert.equal(calls.begin,0);
 press('F11');assert.equal(calls.sound,1);assert.equal(calls.begin,0);assert.match(root.innerHTML,/aria-pressed="false"/);assert.match(root.innerHTML,/ OFF<\/span>/);
 press('F11',{repeat:true});press('F10',{isComposing:true});press('F11',{ctrlKey:true});press('F12');assert.deepEqual(calls,{language:1,sound:1,begin:0});assert.equal(prevented,6);
 clicks.get('click')!({target:{closest:()=>({dataset:{loadAction:'sound'}})}} as unknown as Event);
 assert.equal(calls.sound,2);assert.match(root.innerHTML,/aria-pressed="true"/);assert.match(root.innerHTML,/ ON<\/span>/);assert.equal(calls.begin,0);
 press('Space');press('Space');assert.equal(calls.begin,1,'ordinary begin stays idempotent after preference use');
 loader.destroy();assert.equal(keyboard.size,0);assert.equal(clicks.size,0);
});
