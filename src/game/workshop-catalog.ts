import type {DiyAppearance} from '../avatar-renderer.ts';
import {SKILLS,SKILL_PRICES,type SkillId} from './skills.ts';
export type Gender='male'|'female';
export type WardrobeCategory='hair'|'top'|'bottom'|'onepiece'|'eyes'|'glasses'|'hat'|'bag'|'skill';
export interface ShopItem{id:string;category:WardrobeCategory;gender:Gender|'all';value:number|SkillId;price:number;en:string;zh:string;color:string}
const rows:ShopItem[]=[];
const add=(category:WardrobeCategory,gender:Gender|'all',labels:[string,string][],prices:number[],colors:string[])=>labels.forEach(([en,zh],value)=>rows.push({id:`${gender}-${category}-${value}`,category,gender,value,en,zh,price:prices[value],color:colors[value]||'#8bb7b0'}));
const hairColors=['#75513e','#292c39','#95704c','#c5b794','#506d94','#c9c9d4'];
add('hair','male',[['Chestnut Side Part','棕色微分碎盖'],['Midnight Crop','黑色短寸'],['Wavy Espresso','栗色卷发'],['Ash-blond Curtains','亚麻金中分'],['Blue-black Layers','蓝黑层次长发'],['Silver Curls','银灰卷发']],[0,35,55,70,85,100],hairColors);
add('hair','female',[['Classic Bob','黑色短波波'],['Cocoa Waves','棕色长卷发'],['Champagne Highlights','灰金挑染长发'],['Copper Ponytail','暖铜色马尾'],['Ocean Pixie','蓝色精灵短发'],['Silver Braids','银色双辫']],[0,35,55,70,85,100],['#292c39','#75513e','#b7a083','#a35c43','#507b96','#c9c9d4']);
for(const gender of ['male','female'] as const){
 add('top',gender,[['Cream Tee','奶油白T恤'],['Teal Varsity','蓝绿棒球服'],['Brick Overshirt','砖红衬衫'],['Lavender Hoodie','淡紫卫衣']],[0,50,65,80],['#f1e8cf','#478b80','#bc735b','#a093c6']);
 add('bottom',gender,[['Navy Denim','深蓝牛仔裤'],['Sand Trousers','浅卡其长裤'],['Slate Cargo','石灰工装裤'],gender==='female'?['Denim Skirt','牛仔半裙']:['Campus Shorts','校园短裤']],[0,45,60,65],['#425a75','#c1ae89','#687482','#5a7798']);
 add('onepiece',gender,gender==='female'?[['Sunday Cream Dress','奶油连衣裙'],['Glasshouse Dress','蓝绿连衣裙'],['Brick Pinafore','砖红背带裙'],['Lilac Day Dress','浅紫连衣裙']]:[['Classic Denim Overalls','经典牛仔背带裤'],['Sand Boilersuit','卡其连体工装'],['Navy Overalls','海军蓝背带裤'],['Olive Jumpsuit','橄榄绿连体衣']],[85,105,120,140],gender==='female'?['#e7d8b7','#65a294','#b66e5c','#a8a0c3']:['#5c7e9e','#b9a984','#354d68','#75886d']);
}
add('eyes','all',[['Warm Brown','暖棕'],['Sky Blue','天蓝'],['Golden Hazel','金榛'],['Forest Green','森绿']],[0,30,35,40],['#855a3c','#5d9ab8','#a58a4b','#679c74']);
add('glasses','all',[['No Glasses','不戴眼镜'],['Round Frames','圆框眼镜'],['Square Frames','方框眼镜'],['Sun Club','太阳镜']],[0,35,40,70],['#ddd9c8','#765a4e','#38485b','#334454']);
add('hat','all',[['No Hat','不戴帽子'],['Campus Cap','校园棒球帽'],['Soft Beanie','针织毛线帽'],['Daytrip Bucket Hat','出游渔夫帽']],[0,45,55,65],['#ddd9c8','#4a8290','#b78d69','#d6bd7f']);
add('bag','all',[['Navy Canvas Backpack','海军蓝帆布包'],['Burgundy Satchel','酒红肩包'],['Sunshine Backpack','黄色背包'],['Charcoal Crossbody','深灰斜挎包']],[0,45,55,65],['#344c69','#915565','#e6b94d','#4d5969']);
for(const character of ['M02','M01','F01','F02'] as const){const s=SKILLS[character];rows.push({id:`skill-${s.id}`,category:'skill',gender:'all',value:s.id,price:SKILL_PRICES[s.id],en:s.en,zh:s.zh,color:'#'+s.color.toString(16).padStart(6,'0')})}
export const WORKSHOP_CATALOG:readonly ShopItem[]=rows;
export const WARDROBE_CATEGORIES:WardrobeCategory[]=['hair','top','bottom','onepiece','eyes','glasses','hat','bag','skill'];
export const DEFAULT_APPEARANCE=(gender:Gender='female'):DiyAppearance=>({gender,hair:0,top:0,bottom:0,onepiece:null,eyes:0,glasses:0,hat:0,bag:0});
export const shopItem=(id:string)=>WORKSHOP_CATALOG.find(i=>i.id===id);
export function itemFor(appearance:DiyAppearance,category:Exclude<WardrobeCategory,'skill'>){return WORKSHOP_CATALOG.find(i=>i.category===category&&(i.gender==='all'||i.gender===appearance.gender)&&i.value===appearance[category])}
export function validAppearance(x:unknown):x is DiyAppearance{
 if(!x||typeof x!=='object')return false;const a=x as DiyAppearance;if(!['male','female'].includes(a.gender))return false;
 return (['hair','top','bottom','eyes','glasses','hat','bag'] as const).every(k=>Number.isInteger(a[k])&&a[k]>=0&&a[k]<(k==='hair'?6:4))&&(a.onepiece===null||Number.isInteger(a.onepiece)&&a.onepiece>=0&&a.onepiece<4);
}
export function appearanceItemIds(a:DiyAppearance){return (['hair','top','bottom','onepiece','eyes','glasses','hat','bag'] as const).filter(k=>a[k]!==null).map(k=>itemFor(a,k)!.id)}
export const skillDefinition=(id:SkillId)=>Object.values(SKILLS).find(s=>s.id===id)!;
