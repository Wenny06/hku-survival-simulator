export interface StorageLike{getItem(key:string):string|null;setItem(key:string,value:string):void}
export const RECENT_IP_GAMES_KEY='hku-ip-recent-games-v86';
const MAX_GAMES=2,MAX_PLAN_IDS=64,MAX_ID_LENGTH=128,MAX_STORED_LENGTH=20000;
const validId=(id:unknown):id is string=>typeof id==='string'&&id.length>0&&id.length<=MAX_ID_LENGTH;

function knownGames(games:unknown,known:ReadonlySet<string>):string[][]{
 if(!Array.isArray(games))return[];
 const valid:string[][]=[];
 for(const game of games.slice(-MAX_GAMES)){
  if(!Array.isArray(game)||game.length>MAX_PLAN_IDS)continue;
  const ids=[...new Set(game.filter((id):id is string=>validId(id)&&known.has(id)))];
  if(ids.length)valid.push(ids);
 }
 return valid;
}
function parse(raw:string|null,known:ReadonlySet<string>):string[][]{
 if(typeof raw!=='string'||raw.length>MAX_STORED_LENGTH)return[];
 try{const value:unknown=JSON.parse(raw);if(!value||typeof value!=='object'||Array.isArray(value)||!('version'in value)||value.version!==1||!('games'in value))return[];return knownGames(value.games,known);}catch{return[];}
}

/** One shared instance serves real Guess Who games across characters and routes.
 * The caller supplies a full uniform permutation only when a game actually
 * begins; constructors, previews and demos never reserve cards automatically. */
export class RecentIPGames{
 private games:string[][]=[];
 private persistent:boolean;
 private readonly storage:StorageLike|null;
 constructor(storage:StorageLike|null){this.storage=storage;this.persistent=!!storage;}

 selectPlan<T extends{id:string}>(shuffledCandidates:readonly T[],count=4):T[]{
  if(!Number.isFinite(count)||count<=0)return[];
  const seen=new Set<string>(),cards:T[]=[];
  for(const card of shuffledCandidates){if(!card||!validId(card.id)||seen.has(card.id))continue;seen.add(card.id);cards.push(card);}
  const wanted=Math.min(Math.floor(count),cards.length,MAX_PLAN_IDS);if(!wanted)return[];
  if(this.storage&&this.persistent)try{this.games=parse(this.storage.getItem(RECENT_IP_GAMES_KEY),seen);}catch{this.persistent=false;}
  this.games=knownGames(this.games,seen);
  const exclusions=[...this.games];let available:T[]=[];
  for(;;){const recent=new Set(exclusions.flat());available=cards.filter(card=>!recent.has(card.id));if(available.length>=wanted||!exclusions.length)break;exclusions.shift();}
  const plan=available.slice(0,wanted);if(!plan.length)return[];
  this.games=[...this.games,plan.map(card=>card.id)].slice(-MAX_GAMES);
  if(this.storage&&this.persistent)try{this.storage.setItem(RECENT_IP_GAMES_KEY,JSON.stringify({version:1,games:this.games}));}catch{this.persistent=false;}
  return plan;
 }
}
