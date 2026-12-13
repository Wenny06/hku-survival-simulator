import type {ProgressStorage} from './device-progress.ts';

export const RUN_RECORDS_STORAGE_KEY='hku-run-records-v67';
export const RUN_RECORDS_DATABASE='hku-run-records-v67';
const STORE='runs';
export interface RunRecordsBackend{
 readonly kind:'indexeddb'|'local'|'memory';
 load():Promise<unknown[]>;
 /** The first immutable card for a run ID wins. */
 putIfAbsent(record:{id:string}):Promise<boolean>;
}
const hasId=(row:unknown,id:string)=>!!row&&typeof row==='object'&&'id' in row&&row.id===id;
const copy=<T>(value:T):T=>structuredClone(value);

/** This fallback has no age/count cap. Its owner reports quota failures and
 * retains the unsaved card in memory rather than claiming a successful save. */
export function createLocalRunRecordsBackend(storage:ProgressStorage):RunRecordsBackend{
 const read=():unknown[]=>{
  const raw=storage.getItem(RUN_RECORDS_STORAGE_KEY);
  if(!raw)return[];
  try{const value:unknown=JSON.parse(raw);return Array.isArray(value)?value:[]}catch{return[]}
 };
 return{kind:'local',async load(){return copy(read())},async putIfAbsent(record){
  const snapshot=copy(record),rows=read();
  if(rows.some(row=>hasId(row,snapshot.id)))return false;
  rows.push(snapshot);storage.setItem(RUN_RECORDS_STORAGE_KEY,JSON.stringify(rows));return true;
 }};
}

export function createMemoryRunRecordsBackend(initial:unknown[]=[]):RunRecordsBackend{
 const rows=copy(initial);
 return{kind:'memory',async load(){return copy(rows)},async putIfAbsent(record){
  const snapshot=copy(record);if(rows.some(row=>hasId(row,snapshot.id)))return false;
  rows.push(snapshot);return true;
 }};
}

/** IndexedDB allows each complete card to be written independently. A single
 * readwrite transaction checks and inserts its ID, including across tabs. */
export function createIndexedDBRunRecordsBackend(factory:IDBFactory,databaseName=RUN_RECORDS_DATABASE):Promise<RunRecordsBackend>{
 return new Promise((resolve,reject)=>{
  let settled=false,request:IDBOpenDBRequest;
  const timeout=setTimeout(()=>fail(new Error('Record database open timed out')),2000);
  const fail=(error:unknown)=>{if(settled)return;settled=true;clearTimeout(timeout);reject(error)};
  try{request=factory.open(databaseName,1)}catch(error){fail(error);return}
  request.onupgradeneeded=()=>{
   const db=request.result;
   if(!db.objectStoreNames.contains(STORE))db.createObjectStore(STORE,{keyPath:'id'});
  };
  request.onblocked=()=>fail(new Error('Record database upgrade is blocked'));
  request.onerror=()=>fail(request.error||new Error('Record database could not open'));
  request.onsuccess=()=>{
   const db=request.result;
   if(settled){db.close();return}
   settled=true;clearTimeout(timeout);
   db.onversionchange=()=>db.close();
   resolve({kind:'indexeddb',load:()=>new Promise<unknown[]>((done,error)=>{
    let tx:IDBTransaction;
    try{tx=db.transaction(STORE,'readonly')}catch(reason){error(reason);return}
    let rows:unknown[]=[];
    const read=tx.objectStore(STORE).getAll();
    const timeout=setTimeout(()=>{try{tx.abort()}catch{}error(new Error('Record database read timed out'))},2000);
    read.onsuccess=()=>{rows=read.result};
    tx.oncomplete=()=>{clearTimeout(timeout);done(copy(rows))};
    tx.onabort=()=>{clearTimeout(timeout);error(tx.error||read.error||new Error('Record database read aborted'))};
    tx.onerror=()=>{clearTimeout(timeout);error(tx.error||read.error||new Error('Record database read failed'))};
   }),putIfAbsent:record=>new Promise<boolean>((done,error)=>{
    let tx:IDBTransaction,snapshot:{id:string};
    try{snapshot=copy(record);tx=db.transaction(STORE,'readwrite')}catch(reason){error(reason);return}
    let inserted=false;
    const store=tx.objectStore(STORE),read=store.get(snapshot.id);
    const timeout=setTimeout(()=>{try{tx.abort()}catch{}error(new Error('Record database write timed out'))},2000);
    read.onsuccess=()=>{
     if(read.result!==undefined)return;
     try{store.add(snapshot);inserted=true}catch(reason){try{tx.abort()}catch{}error(reason)}
    };
    tx.oncomplete=()=>{clearTimeout(timeout);done(inserted)};
    tx.onabort=()=>{clearTimeout(timeout);error(tx.error||read.error||new Error('Record database write aborted'))};
    tx.onerror=()=>{clearTimeout(timeout);error(tx.error||read.error||new Error('Record database write failed'))};
   })});
  };
 });
}
