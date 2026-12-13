import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {RecentIPGames,RECENT_IP_GAMES_KEY,type StorageLike} from '../src/game/ip-recent-games-v86.ts';
import {sampleIPTargets} from '../src/game/ip-bank.ts';
import {randomSeed} from '../src/game/config.ts';

class MemoryStorage implements StorageLike{
 value:string|null=null;reads=0;writes=0;blockRead=false;blockWrite=false;
 getItem(key:string){assert.equal(key,RECENT_IP_GAMES_KEY);this.reads++;if(this.blockRead)throw Error('blocked');return this.value;}
 setItem(key:string,value:string){assert.equal(key,RECENT_IP_GAMES_KEY);this.writes++;if(this.blockWrite)throw Error('quota');this.value=value;}
}
const bank=Array.from({length:46},(_,index)=>({id:'card-'+index}));
const ids=(cards:readonly{id:string}[])=>cards.map(card=>card.id);
const saved=(games:string[][])=>JSON.stringify({version:1,games});
function assertThreeWindows(plans:readonly string[][]){for(let n=2;n<plans.length;n++)assert.equal(new Set(plans.slice(n-2,n+1).flat()).size,12,'every three consecutive four-card games must be disjoint');}

test('history is inert until real selection and remains shared across instances and reloads',()=>{
 const storage=new MemoryStorage(),first=new RecentIPGames(storage),second=new RecentIPGames(storage),before=JSON.stringify(bank),plans:string[][]=[];
 assert.equal(storage.reads,0);assert.equal(storage.writes,0);
 for(let game=0;game<60;game++){
  const service=game%3===0?new RecentIPGames(storage):game%2?first:second,candidates=sampleIPTargets(bank,randomSeed(game),bank.length),plan=service.selectPlan(candidates);
  assert.equal(plan.length,4);assert.equal(new Set(ids(plan)).size,4);assert.ok(plan.every(card=>candidates.includes(card)));plans.push(ids(plan));
  assert.deepEqual(JSON.parse(storage.value!).games,plans.slice(-2));
 }
 assertThreeWindows(plans);assert.equal(storage.reads,60);assert.equal(storage.writes,60);assert.equal(JSON.stringify(bank),before);
});

test('filtering a uniform full permutation keeps every eligible card exactly equally likely',()=>{
 const cards=['a','b','c','d','e','f'].map(id=>({id})),counts=new Map(cards.map(card=>[card.id,0]));let permutations=0;
 function visit(prefix:typeof cards,remaining:typeof cards){
  if(remaining.length){for(let index=0;index<remaining.length;index++)visit([...prefix,remaining[index]],remaining.filter((_,i)=>i!==index));return;}
  const storage=new MemoryStorage();storage.value=saved([['a'],['b']]);const chosen=new RecentIPGames(storage).selectPlan(prefix,1);assert.equal(chosen.length,1);counts.set(chosen[0].id,counts.get(chosen[0].id)!+1);permutations++;
 }
 visit([],cards);assert.equal(permutations,720);assert.equal(counts.get('a'),0);assert.equal(counts.get('b'),0);for(const id of ['c','d','e','f'])assert.equal(counts.get(id),180);
});

test('the actual full material bank retains MJ and Niu Lai reachability without repeats in any three games',()=>{
 const parts=['v3/ip','v4/ip-expansion','v48/ip-heroes','v48/ip-toons','v76/ip'];
 const cards:{id:string}[]=parts.flatMap(part=>JSON.parse(readFileSync(new URL('../public/assets/'+part+'/manifest.json',import.meta.url),'utf8')));assert.equal(cards.length,46);
 const service=new RecentIPGames(null),counts=new Map(cards.map(card=>[card.id,0])),plans:string[][]=[];
 for(let game=0;game<10000;game++){const plan=ids(service.selectPlan(sampleIPTargets(cards,randomSeed(game),cards.length)));plans.push(plan);for(const id of plan)counts.set(id,counts.get(id)!+1);}
 assertThreeWindows(plans);assert.ok(counts.get('michael-jackson')!>0);assert.ok(counts.get('niulai')!>0);
 const expected=10000*4/cards.length;for(const [id,count]of counts)assert.ok(Math.abs(count-expected)<expected*.15,id+' remains symmetric over repeated games');
});

test('a quota failure preserves newer tab memory instead of rereading stale saved games',()=>{
 const storage=new MemoryStorage();storage.value=saved([ids(bank.slice(0,4)),ids(bank.slice(4,8))]);storage.blockWrite=true;const service=new RecentIPGames(storage),plans=[ids(bank.slice(0,4)),ids(bank.slice(4,8))];
 for(let game=0;game<6;game++)plans.push(ids(service.selectPlan(bank)));
 assertThreeWindows(plans);assert.deepEqual(plans[2],ids(bank.slice(8,12)));assert.deepEqual(plans[3],ids(bank.slice(0,4)));assert.equal(storage.reads,1);assert.equal(storage.writes,1);assert.deepEqual(JSON.parse(storage.value!).games,plans.slice(0,2));
 const blocked=new MemoryStorage();blocked.blockRead=true;const fallback=new RecentIPGames(blocked),memoryPlans=[];
 for(let game=0;game<9;game++)memoryPlans.push(ids(fallback.selectPlan(bank)));assertThreeWindows(memoryPlans);assert.equal(blocked.reads,1);assert.equal(blocked.writes,0);
});

test('malformed, unknown and oversized stored history is bounded and cannot exclude nonexistent cards',()=>{
 for(const raw of ['invalid-json','null','[]',saved([]),JSON.stringify({version:2,games:[ids(bank.slice(0,4))]}),JSON.stringify({version:1,games:'wrong'}),JSON.stringify({version:1,games:[Array(65).fill('card-0')]})]){
  const storage=new MemoryStorage();storage.value=raw;assert.deepEqual(ids(new RecentIPGames(storage).selectPlan(bank)),ids(bank.slice(0,4)));
 }
 const storage=new MemoryStorage();storage.value=JSON.stringify({version:1,games:[['card-40'],['unknown',null,{},'card-0','card-0'],['card-1','retired']]});
 assert.deepEqual(ids(new RecentIPGames(storage).selectPlan(bank)),ids(bank.slice(2,6)));assert.deepEqual(JSON.parse(storage.value!).games,[['card-1'],ids(bank.slice(2,6))]);
});

test('small legacy banks drop the oldest exclusions only as needed and never record empty attempts',()=>{
 const storage=new MemoryStorage(),service=new RecentIPGames(storage),small=bank.slice(0,8),a=ids(service.selectPlan(small)),b=ids(service.selectPlan(small)),c=ids(service.selectPlan(small));
 assert.deepEqual(a,ids(bank.slice(0,4)));assert.deepEqual(b,ids(bank.slice(4,8)));assert.deepEqual(c,a);assert.deepEqual(JSON.parse(storage.value!).games,[b,c]);
 assert.equal(service.selectPlan(bank.slice(0,3)).length,3);const before=storage.value,reads=storage.reads,writes=storage.writes;
 for(const count of [0,-1,.5,NaN,Infinity])assert.deepEqual(service.selectPlan(bank,count),[]);assert.deepEqual(service.selectPlan([]),[]);assert.equal(storage.value,before);assert.equal(storage.reads,reads);assert.equal(storage.writes,writes);
 const candidates=[bank[0],bank[0],bank[1],bank[2],bank[3]];assert.deepEqual(ids(new RecentIPGames(null).selectPlan(candidates)),ids(bank.slice(0,4)));
});
