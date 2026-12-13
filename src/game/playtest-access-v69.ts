import type {ProgressStorage} from './device-progress.ts';

export const PLAYTEST_KEY='hku-playtest-wallet-v69';
export const PLAYTEST_TOKEN='DlEY8JlF3G-uJS2vF13rRrd6tOamdoGR';

/** A deliberate testing link opts only this browser into a local playtest wallet.
 * It grants no real currency and is not account authentication. Existing saves
 * and the ordinary earned-coin balance are never reset or overwritten. */
export function resolvePlaytestAccess(storage:ProgressStorage|null,hash:string,options:{allowActivation?:boolean;query?:string}={}){
 const fragment=new URLSearchParams(hash.replace(/^#/,''));
 const query=new URLSearchParams((options.query||'').replace(/^\?/,''));
 const hashMatch=fragment.get('playtest')===PLAYTEST_TOKEN,queryMatch=query.get('playtest')===PLAYTEST_TOKEN;
 const activated=options.allowActivation!==false&&(hashMatch||queryMatch);
 let unlimitedCoins=false,persistent=false;
 try{const saved=JSON.parse(storage?.getItem(PLAYTEST_KEY)||'null');unlimitedCoins=saved?.version===1&&saved.unlimitedCoins===true;persistent=unlimitedCoins&&!!storage}catch{/* An invalid flag cannot enable the wallet. */}
 if(activated){
  unlimitedCoins=true;
  try{if(storage){storage.setItem(PLAYTEST_KEY,JSON.stringify({version:1,unlimitedCoins:true}));persistent=true}}catch{/* This visit can still test if browser storage is unavailable. */}
  if(hashMatch)fragment.delete('playtest');
  if(queryMatch)query.delete('playtest');
 }
 const rest=fragment.toString();
 const search=query.toString();
 return{unlimitedCoins,persistent,activated,cleanHash:activated&&hashMatch?(rest?'#'+rest:''):hash,cleanSearch:activated&&queryMatch?(search?'?'+search:''):(options.query||'')};
}
