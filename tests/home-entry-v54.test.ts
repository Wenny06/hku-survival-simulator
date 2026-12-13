import test from 'node:test';
import assert from 'node:assert/strict';
import {hadHomeVisit} from '../src/game/home-entry-v54.ts';
import {HomeGuideState,HOME_GUIDE_KEY} from '../src/home-guide-v54.ts';
test('first-device eligibility is snapshotted before boot writes; returning players need an explicit replay',()=>{
 const values=new Map<string,string>(),storage={getItem:(k:string)=>values.get(k)??null,setItem:(k:string,v:string)=>{values.set(k,v)}};
 const firstVisit=hadHomeVisit(storage,['progress','coins']);values.set('coins','saved coins');
 assert.equal(firstVisit,false);const first=new HomeGuideState(storage,{seenBefore:firstVisit});assert.equal(first.active,true);first.present();first.skip();assert.equal(new HomeGuideState(storage,{seenBefore:true}).active,false);
 assert.equal(values.get('coins'),'saved coins');const forced=new HomeGuideState(storage,{seenBefore:true,force:true});assert.equal(forced.active,true);forced.present();forced.finish();assert.equal(JSON.parse(values.get(HOME_GUIDE_KEY)!).status,'completed');assert.equal(values.get('coins'),'saved coins');
 assert.equal(hadHomeVisit(null,['coins']),false);assert.equal(hadHomeVisit({getItem(){throw Error('blocked')}},['coins']),false);
});
