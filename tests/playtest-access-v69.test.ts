import test from 'node:test';
import assert from 'node:assert/strict';
import {PLAYTEST_KEY,PLAYTEST_TOKEN,resolvePlaytestAccess} from '../src/game/playtest-access-v69.ts';

class Storage{
 data=new Map<string,string>();
 getItem(key:string){return this.data.get(key)??null}
 setItem(key:string,value:string){this.data.set(key,value)}
}

test('ordinary links and invalid tokens leave normal visitors and every saved value unchanged',()=>{
 const storage=new Storage();storage.setItem('hku-device-progress-v1','existing records');storage.setItem('hku-avatar-workshop-v1','existing coins');
 const before=[...storage.data];
 for(const hash of ['','#home','#playtest=yes','#playtest='+PLAYTEST_TOKEN.toLowerCase()]){
  const result=resolvePlaytestAccess(storage,hash);assert.equal(result.unlimitedCoins,false);assert.equal(result.activated,false);assert.equal(result.cleanHash,hash);assert.deepEqual([...storage.data],before);
 }
 for(const raw of ['true','{bad','{"version":2,"unlimitedCoins":true}','{"version":1,"unlimitedCoins":"true"}']){storage.setItem(PLAYTEST_KEY,raw);assert.equal(resolvePlaytestAccess(storage,'').unlimitedCoins,false)}
});

test('the deliberate link persists only a browser-local flag, preserves saves, and can be removed from the address',()=>{
 const storage=new Storage();storage.setItem('hku-device-progress-v1','records');storage.setItem('hku-avatar-workshop-v1','coins');storage.setItem('hku-first-look-v64','one gift');
 const result=resolvePlaytestAccess(storage,'#playtest='+PLAYTEST_TOKEN+'&section=home');
 assert.equal(result.unlimitedCoins,true);assert.equal(result.activated,true);assert.equal(result.persistent,true);assert.equal(result.cleanHash,'#section=home');
 assert.equal(storage.getItem('hku-device-progress-v1'),'records');assert.equal(storage.getItem('hku-avatar-workshop-v1'),'coins');assert.equal(storage.getItem('hku-first-look-v64'),'one gift');
 assert.equal(resolvePlaytestAccess(storage,'').unlimitedCoins,true,'the normal homepage retains testing on this browser');
 assert.equal(resolvePlaytestAccess(new Storage(),'').unlimitedCoins,false,'another browser remains normal');
 assert.equal(resolvePlaytestAccess(storage,'#playtest='+PLAYTEST_TOKEN).cleanHash,'');
});

test('fixtures can refuse link activation and storage denial enables testing only for the current visit',()=>{
 const hash='#playtest='+PLAYTEST_TOKEN,storage=new Storage();
 assert.equal(resolvePlaytestAccess(storage,hash,{allowActivation:false}).unlimitedCoins,false);assert.equal(storage.getItem(PLAYTEST_KEY),null);
 const denied={getItem(){throw Error('blocked')},setItem(){throw Error('blocked')}};
 const current=resolvePlaytestAccess(denied,hash);assert.equal(current.unlimitedCoins,true);assert.equal(current.persistent,false);assert.equal(current.activated,true);
 assert.equal(resolvePlaytestAccess(denied,'').unlimitedCoins,false);assert.equal(resolvePlaytestAccess(null,hash).unlimitedCoins,true);
});

test('query activation survives sign-in return URLs and removes only its own query parameter',()=>{
 const storage=new Storage(),query='?lang=zh&playtest='+PLAYTEST_TOKEN;
 const result=resolvePlaytestAccess(storage,'#home',{query});
 assert.equal(result.activated,true);assert.equal(result.unlimitedCoins,true);assert.equal(result.cleanSearch,'?lang=zh');assert.equal(result.cleanHash,'#home');
 assert.equal(resolvePlaytestAccess(new Storage(),'',{query:'?playtest=invalid'}).unlimitedCoins,false);
 assert.equal(resolvePlaytestAccess(new Storage(),'',{query,allowActivation:false}).activated,false);
});
