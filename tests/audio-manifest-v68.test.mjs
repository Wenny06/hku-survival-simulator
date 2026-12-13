import test from 'node:test';
import assert from 'node:assert/strict';
import * as audio from '../src/audio.ts';

const flush=async()=>{for(let n=0;n<50;n++)await Promise.resolve()};
const loader=()=>{assert.equal(typeof audio.loadAudioManifest,'function');return audio.loadAudioManifest};

test('narration metadata uses a bounded loader even when its response body never completes',async t=>{
 t.mock.timers.enable({apis:['setTimeout']});let signal,result=null;
 globalThis.fetch=async(url,options)=>{signal=options.signal;return{ok:true,json:()=>new Promise(()=>{})}};
 const loading=loader()('/optional-narration.json').then(rows=>{result=rows});await flush();assert.equal(result,null);
 t.mock.timers.tick(8000);await loading;assert.deepEqual(result,[]);assert.equal(signal.aborted,true);
});

test('malformed optional narration metadata is ignored without discarding valid manifests',async()=>{
 const valid=[{key:'voice_arrival_hku',duration:10,subtitle:{en:'Next stop.',zh:'下一站。'}}];
 globalThis.fetch=async url=>({ok:url!=='/missing.json',json:async()=>{
  if(url==='/invalid.json')throw Error('Invalid JSON');
  return url==='/valid.json'?valid:url==='/mixed.json'?[null,{},'wrong',{key:''},...valid]:url==='/object.json'?{unexpected:'not an array'}:null;
 }});
 const rows=await Promise.all(['/object.json','/invalid.json','/null.json','/missing.json','/valid.json','/mixed.json'].map(url=>loader()(url)));
 assert.deepEqual(rows,[[],[],[],[],valid,valid]);assert.deepEqual(rows.flat(),[...valid,...valid]);
});
