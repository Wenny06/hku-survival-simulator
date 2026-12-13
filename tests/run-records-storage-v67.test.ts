import test from 'node:test';
import assert from 'node:assert/strict';
import {RUN_RECORDS_STORAGE_KEY,createLocalRunRecordsBackend,createMemoryRunRecordsBackend,createIndexedDBRunRecordsBackend} from '../src/game/run-records-storage-v67.ts';

const memory=()=>{const rows=new Map<string,string>();return{rows,getItem:(key:string)=>rows.get(key)??null,setItem:(key:string,value:string)=>{rows.set(key,value)}}};

test('fallback storage retains every card without a count cap and reloads a separate instance',async()=>{
 const storage=memory(),backend=createLocalRunRecordsBackend(storage);
 for(let n=0;n<140;n++)assert.equal(await backend.putIfAbsent({id:'run-'+n}),true);
 assert.equal(backend.kind,'local');assert.equal((await backend.load()).length,140);
 assert.equal((await createLocalRunRecordsBackend(storage).load()).length,140);
 assert.equal(storage.rows.size,1);assert.ok(storage.rows.has(RUN_RECORDS_STORAGE_KEY));
});

test('sequential stale tabs merge current saved cards and cannot overwrite an original run ID',async()=>{
 const storage=memory(),one=createLocalRunRecordsBackend(storage),two=createLocalRunRecordsBackend(storage);
 await two.load();const original={id:'same',report:{score:80}};
 assert.equal(await one.putIfAbsent(original),true);assert.equal(await two.putIfAbsent({id:'other'}),true);
 assert.equal(await two.putIfAbsent({id:'same',report:{score:100}} as typeof original),false);
 assert.deepEqual(await one.load(),[original,{id:'other'}]);
});

test('memory and local cards are defensive snapshots before and after load',async()=>{
 for(const backend of [createMemoryRunRecordsBackend(),createLocalRunRecordsBackend(memory())]){
  const source={id:'a',grades:[{score:91}]};const writing=backend.putIfAbsent(source);source.grades[0].score=0;await writing;
  const first=await backend.load() as typeof source[];assert.equal(first[0].grades[0].score,91);first[0].grades[0].score=1;
  assert.equal((await backend.load() as typeof source[])[0].grades[0].score,91);
 }
 const initial=[{id:'seed',nested:[1]}],backend=createMemoryRunRecordsBackend(initial);initial[0].nested[0]=0;
 assert.deepEqual(await backend.load(),[{id:'seed',nested:[1]}]);
});

test('damaged fallback data is ignored but denied reads and quota failures propagate to its owner',async()=>{
 const storage=memory();for(const raw of ['{','null','{}','"wrong"']){storage.setItem(RUN_RECORDS_STORAGE_KEY,raw);assert.deepEqual(await createLocalRunRecordsBackend(storage).load(),[])}
 const denied=createLocalRunRecordsBackend({getItem(){throw Error('denied')},setItem(){}});
 await assert.rejects(denied.load(),/denied/);await assert.rejects(denied.putIfAbsent({id:'a'}),/denied/);
 const full=createLocalRunRecordsBackend({getItem(){return'[]'},setItem(){throw Error('quota')}});
 await assert.rejects(full.putIfAbsent({id:'a'}),/quota/);
});

test('IndexedDB open errors reject so the owner can select its local fallback',async()=>{
 const factory={open(){throw Error('unavailable')}};
 await assert.rejects(createIndexedDBRunRecordsBackend(factory as unknown as IDBFactory),/unavailable/);
});
