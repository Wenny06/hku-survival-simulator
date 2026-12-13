import test from 'node:test';
import assert from 'node:assert/strict';
import {startupAudio,type StartupAudio} from '../src/audio-startup-v69.ts';

function mixer(){
 const state={muted:true,volume:0,attempts:0};
 const audio:StartupAudio={setMuted(value){state.muted=value},setVolume(value){state.volume=value},tryAutostart(){state.attempts++}};
 return{audio,state};
}
function storage(values:Record<string,string>={}){
 const data=new Map(Object.entries(values));
 return{data,getItem:(key:string)=>data.get(key)??null,setItem:(key:string,value:string)=>{data.set(key,value)}};
}

test('a reopened page recovers an old mute and zero volume without changing game saves',()=>{
 const save=JSON.stringify({version:1,coins:314,owned:['cast-U10']}),records='[{"id":"best-luna"}]';
 const s=storage({'hku-muted':'true','hku-volume':'0','hku-avatar-workshop-v1':save,'hku-run-records-local-v67':records}),m=mixer();
 assert.equal(startupAudio(m.audio,s),.58);
 assert.deepEqual(m.state,{muted:false,volume:.58,attempts:1});
 assert.equal(s.data.get('hku-muted'),'false');assert.equal(s.data.get('hku-volume'),'0.58');
 assert.equal(s.data.get('hku-avatar-workshop-v1'),save);assert.equal(s.data.get('hku-run-records-local-v67'),records);
 m.audio.setMuted(true);m.audio.setVolume(.2);
 assert.equal(m.state.muted,true,'the player can still mute the current visit');
 assert.equal(m.state.volume,.2);
});

test('valid positive saved levels are retained and unusable levels return to the ordinary gentle volume',()=>{
 for(const level of [.02,.28,.58,1]){
  const m=mixer();assert.equal(startupAudio(m.audio,storage({'hku-volume':String(level)})),level);
  assert.equal(m.state.volume,level);assert.equal(m.state.muted,false);assert.equal(m.state.attempts,1);
 }
 for(const saved of ['','0','-0.3','1.2','NaN','Infinity','not-a-number']){
  const m=mixer();assert.equal(startupAudio(m.audio,storage({'hku-volume':saved})),.58,saved);
  assert.equal(m.state.volume,.58);
 }
 const m=mixer();assert.equal(startupAudio(m.audio,storage()),.58);
});

test('blocked preferences and autoplay do not stop the page or undo the unmuted initial state',()=>{
 for(const s of [null,{getItem(){throw Error('blocked')},setItem(){throw Error('quota')}}]){
  const m=mixer();assert.doesNotThrow(()=>startupAudio(m.audio,s));
  assert.deepEqual(m.state,{muted:false,volume:.58,attempts:1});
 }
 const m=mixer(),s=storage({'hku-volume':'.28'});m.audio.tryAutostart=()=>{m.state.attempts++;throw Error('autoplay denied')};
 assert.equal(startupAudio(m.audio,s),.28);
 assert.deepEqual(m.state,{muted:false,volume:.28,attempts:1});
 assert.equal(s.data.get('hku-muted'),'false');
});
