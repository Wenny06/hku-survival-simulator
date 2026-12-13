import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {configureIPCharacters,type IPCharacter} from '../src/game/ip-bank.ts';
import {RunnerV2,RUNNER_CONFIG,type RunnerIPPlanSelector} from '../src/game/runner-v2.ts';
import {RecentIPGames,RECENT_IP_GAMES_KEY} from '../src/game/ip-recent-games-v86.ts';

const cards:IPCharacter[]=['v3/ip','v4/ip-expansion','v48/ip-heroes','v48/ip-toons','v76/ip'].flatMap(part=>JSON.parse(readFileSync(new URL('../public/assets/'+part+'/manifest.json',import.meta.url),'utf8')));
configureIPCharacters(cards);
class Storage {data=new Map<string,string>();writes=0;getItem(key:string){return this.data.get(key)??null}setItem(key:string,value:string){this.writes++;this.data.set(key,value)}}
const openIP=(r:RunnerV2,arcade:boolean)=>{if(arcade)assert.ok(r.startArcade({kind:'stair',stair:'ip'}));else{r.floor=r.stairPlan.indexOf('ip');r.beginStair()}};

test('formal and library IP attempts share a reload-persistent three-game exclusion window',()=>{
 const storage=new Storage(),plans:string[][]=[];
 for(let game=0;game<30;game++){
  const history=new RecentIPGames(storage),r=new RunnerV2(game*37+5,undefined,(order,count)=>history.selectPlan(order,count));
  const before=storage.writes;assert.equal(r.ip,null);assert.equal(storage.writes,before);openIP(r,game%2===1);
  const targets:string[]=[];for(let question=0;question<4;question++){targets.push(r.ip!.id);assert.ok(r.answerIP(r.ip!.answerId));r.tick(1.1)}
  assert.equal(storage.writes,before+1);assert.equal(new Set(targets).size,4);plans.push(targets);
  if(plans.length>=3)assert.equal(new Set(plans.slice(-3).flat()).size,12);
  assert.equal(JSON.parse(storage.getItem(RECENT_IP_GAMES_KEY)!).games.length,Math.min(game+1,2));
 }
});

test('unused Runner constructors and unrelated minigames do not consume recent IP plans',()=>{
 const storage=new Storage(),history=new RecentIPGames(storage),selector:RunnerIPPlanSelector=(order,count)=>history.selectPlan(order,count);
 for(let seed=0;seed<20;seed++){
  new RunnerV2(seed,undefined,selector);
  const running=new RunnerV2(seed,undefined,selector);running.startArcade({kind:'run'});running.tick(.1);
  const football=new RunnerV2(seed,undefined,selector);football.startArcade({kind:'stair',stair:'football'});
  const incident=new RunnerV2(seed,undefined,selector);incident.startArcade({kind:'incident',game:'needle'});incident.tick(RUNNER_CONFIG.eventInstructionTime);
 }
 assert.equal(storage.writes,0);assert.equal(storage.getItem(RECENT_IP_GAMES_KEY),null);
 const r=new RunnerV2(5,undefined,selector);openIP(r,true);assert.equal(storage.writes,1);
});

test('wrong answers and re-entering the same IP attempt preserve its plan without advancing history',()=>{
 const storage=new Storage(),history=new RecentIPGames(storage),r=new RunnerV2(17,undefined,(order,count)=>history.selectPlan(order,count));openIP(r,true);
 const id=r.ip!.id,saved=storage.getItem(RECENT_IP_GAMES_KEY),wrong=r.ip!.choices.find(choice=>choice.id!==r.ip!.answerId)!;
 assert.equal(r.answerIP(wrong.id),false);r.tick(1.1);assert.equal(r.ip!.id,id);assert.equal(storage.getItem(RECENT_IP_GAMES_KEY),saved);assert.equal(storage.writes,1);
 r.beginStair('ip');assert.equal(r.ip!.id,id);assert.equal(storage.writes,1);
});

test('a failed plan provider leaves the original playable four-question selection intact',()=>{
 for(const selector of [()=>{throw Error('unavailable')},()=>[]] as RunnerIPPlanSelector[]){
  const r=new RunnerV2(77,undefined,selector);openIP(r,true);const targets:string[]=[];
  for(let question=0;question<4;question++){targets.push(r.ip!.id);assert.ok(r.answerIP(r.ip!.answerId));r.tick(1.1)}
  assert.equal(new Set(targets).size,4);assert.equal(r.mode,'won');
 }
});
