export interface IPCharacter {id:string;names:{en:string;zh:string};category:{en:string;zh:string};silhouetteUrl?:string;revealUrl?:string;creditUrl?:string}
/** Draw question targets from the complete flat bank, without replacement.
 * Fisher–Yates gives every card the same chance at every question position;
 * categories are metadata used only when choosing distractors afterwards. */
export function sampleIPTargets<T>(cards:readonly T[],random:()=>number,count=4):T[]{
 const plan=[...cards];
 for(let i=plan.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[plan[i],plan[j]]=[plan[j],plan[i]];}
 return plan.slice(0,Math.max(0,Math.min(plan.length,Number.isFinite(count)?Math.floor(count):0)));
}
export let IP_CHARACTERS:IPCharacter[]=[
{id:'labubu',names:{en:'Labubu',zh:'Labubu'},category:{en:'Designer toy',zh:'潮玩'}},
{id:'cinnamoroll',names:{en:'Cinnamoroll',zh:'大耳狗'},category:{en:'Sanrio',zh:'三丽鸥'}},
{id:'kuromi',names:{en:'Kuromi',zh:'酷洛米'},category:{en:'Sanrio',zh:'三丽鸥'}},
{id:'hello-kitty',names:{en:'Hello Kitty',zh:'Hello Kitty'},category:{en:'Sanrio',zh:'三丽鸥'}},
{id:'pompompurin',names:{en:'Pompompurin',zh:'布丁狗'},category:{en:'Sanrio',zh:'三丽鸥'}},
{id:'pikachu',names:{en:'Pikachu',zh:'皮卡丘'},category:{en:'Pokémon',zh:'宝可梦'}},
{id:'pooh',names:{en:'Winnie the Pooh',zh:'维尼熊'},category:{en:'Disney',zh:'迪士尼'}},
{id:'spider-man',names:{en:'Spider-Man',zh:'蜘蛛侠'},category:{en:'Marvel',zh:'漫威'}},
];
export function configureIPCharacters(cards:IPCharacter[]){if(cards.length<4||new Set(cards.map(c=>c.id)).size!==cards.length)throw Error('A complete unique local IP card bank is required');IP_CHARACTERS=cards.map(c=>({id:c.id,names:c.names,category:c.category}))}

export let IP_DISTRACTORS:IPCharacter[]=[];
export function configureIPDistractors(names:IPCharacter[]){IP_DISTRACTORS=names.map(c=>({id:c.id,names:c.names,category:c.category}))}
