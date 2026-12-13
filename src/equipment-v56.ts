import {CHARACTERS,type StudentId} from './game/config.ts';
import {FIXED_CAST,fixedStudent,getSkill,type FixedRoster} from './game/fixed-cast.ts';
import {SKILL_PRICES,isSkillId,type SkillId} from './game/skills.ts';
import {COSMETICS,cosmeticItem,type CampusStyles} from './game/cosmetics.ts';
import type {Workshop} from './game/workshop.ts';
import type {Localizer} from './i18n.ts';

export type EquipmentTab='skills'|'victory'|'report';
export const EQUIPMENT_TABS:readonly EquipmentTab[]=['skills','victory','report'];
export class EquipmentState{
 student:StudentId;tab:EquipmentTab;
 constructor(student:StudentId='M01',tab:EquipmentTab='skills'){this.student=student;this.tab=tab}
 select(student:StudentId){this.student=student}
}
type Art=(key:string,cls?:string,alt?:string)=>string;
const safe=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const ORIGINAL_NAMES:Record<string,string>={M01:'Matthew',F01:'Chloe',M02:'Ethan',F02:'Iris'};
export const equipmentStudentName=(student:StudentId)=>fixedStudent(student)?.en||ORIGINAL_NAMES[student]||student;
export const equipmentSkills=(student:StudentId,roster:FixedRoster)=>(Object.keys(SKILL_PRICES) as SkillId[]).filter(skill=>roster.canEquip(student,skill)).map(getSkill);
export const equipmentStyles=(tab:Exclude<EquipmentTab,'skills'>,styles:CampusStyles)=>COSMETICS.filter(item=>item.category===tab&&!item.retired&&styles.owns(item.id));
/** Changing the gear viewer never selects a student for the game or purchases
 * anything. Equip operations use the same entitlement guards as the shop. */
export function applyEquipmentAction(state:EquipmentState,action:string,roster:FixedRoster,styles:CampusStyles){
 if(action.startsWith('gear-tab:')){const tab=action.slice(9) as EquipmentTab;if(!EQUIPMENT_TABS.includes(tab))return false;state.tab=tab;return true}
 if(action.startsWith('gear-student:')){const student=action.slice(13) as StudentId;if(!roster.unlocked(student))return false;state.select(student);return true}
 if(action.startsWith('gear-skill:')){const skill=action.slice(11);return isSkillId(skill)&&roster.equip(state.student,skill)}
 if(action.startsWith('gear-style:')){const id=action.slice(11),item=cosmeticItem(id);return !!item&&!item.retired&&['victory','report'].includes(item.category)&&roster.unlocked(state.student)&&styles.equip(id,state.student)}
 return false;
}
const victoryKey=(student:StudentId,id:string)=>id==='victory-peace'?'v49-'+student+'-peace':id==='victory-hug'?'v49-'+student+'-hug':'char-'+student+'-victory';
function reportPreview(id:string,student:StudentId,url:(key:string)=>string){
 return `<figure class="gear-report56 ${safe(id)}" style="--gear-report-art:url('${safe(url('v50-'+id))}')"><img src="${safe(url('char-'+student+'-front'))}" alt="" draggable="false"><figcaption><small>HKU</small><b>${safe(equipmentStudentName(student))}</b><span aria-hidden="true">★★★★☆</span></figcaption></figure>`;
}
/** An owned-only library: it has no wallet mutations, prices or purchase path. */
export function equipmentHTML(state:EquipmentState,_wallet:Workshop,roster:FixedRoster,styles:CampusStyles,loc:Localizer,art:Art,url:(key:string)=>string){
 const zh=loc.lang==='zh',student=state.student,name=equipmentStudentName(student),unlocked=roster.unlocked(student),native=getSkill(roster.nativeSkill(student)),skill=roster.skill(student),victory=cosmeticItem(styles.victory(student))!,report=cosmeticItem(styles.report)!;
 const text=(en:string,cn:string)=>zh?cn:en;
 const labels:Record<EquipmentTab,string>={skills:text('Abilities','技能'),victory:text('Celebrations','庆祝动作'),report:text('Report cards','成绩卡')};
 const equipText=(equipped:boolean)=>text(equipped?'Equipped':'Equip',equipped?'已装备':'装备');
 const button=(action:string,label:string,disabled=false,cls='')=>`<button type="button" class="button ${cls}" data-act="${safe(action)}"${action==='gear-close'?` aria-label="${safe(text('Close equipment','关闭装备'))}"`:''}${disabled?' disabled':''}>${label}</button>`;
 const summary=(label:string,value:string)=>`<div><span>${label}</span><b>${safe(value)}</b></div>`;
 const list=state.tab==='skills'?equipmentSkills(student,roster).map(item=>{
  const equipped=skill.id===item.id,signature=native.id===item.id;
  return `<article class="gear-item56 ${equipped?'is-equipped':''}" data-gear-item="skill-${item.id}">${art('v50-icon-'+item.id,'gear-icon56',loc.pick(item))}<div class="gear-item-copy56"><small>${signature?text('Signature · included', '专属技能 · 免费使用'):text('Unlocked ability','已解锁技能')}</small><h3>${safe(loc.pick(item))}</h3><p>${safe(loc.pick(item.description))}</p></div>${button('gear-skill:'+item.id,equipText(equipped),equipped,equipped?'secondary':'primary')}</article>`;
 }).join(''):equipmentStyles(state.tab,styles).map(item=>{
  const equipped=state.tab==='victory'?styles.victory(student)===item.id:styles.report===item.id;
  const preview=state.tab==='victory'?`<div class="gear-victory56">${art(victoryKey(student,item.id),'',name)}</div>`:reportPreview(item.id,student,url);
  return `<article class="gear-item56 gear-kind-${state.tab}56 ${equipped?'is-equipped':''}" data-gear-item="${item.id}">${preview}<div class="gear-item-copy56"><small>${item.price===0?text('Included','免费道具'):text('Unlocked','已解锁')}</small><h3>${safe(loc.pick(item))}</h3><p>${safe(loc.pick(item.description))}</p></div>${button('gear-style:'+item.id,equipText(equipped),equipped,equipped?'secondary':'primary')}</article>`;
 }).join('');
 const pose=state.tab==='victory'?victoryKey(student,styles.victory(student)):'char-'+student+'-front';
 const preview=state.tab==='report'?reportPreview(styles.report,student,url):`<div class="gear-portrait-stage56" style="background-image:url('${safe(url('bg-B07'))}')">${art(pose,'gear-portrait56',name)}</div>`;
 return `<div class="modal-scrim equipment56-scrim"><section class="equipment56 panel" role="dialog" aria-modal="true" aria-labelledby="gearTitle56"><header><div><span class="eyebrow">${text('READY FOR YOUR NEXT CHAPTER','为下一段冒险做好准备')}</span><h2 id="gearTitle56">${text('My Equipment','我的装备')}</h2><p>${text('Choose what you already own. Equipping never spends coins.','挑选已拥有的道具，装备不会花费金币。')}</p></div>${button('gear-close','×',false,'secondary gear-close56')}</header><div class="gear-students56"><strong>${text('Equip for','装备角色')}</strong><div role="group" aria-label="${text('Student equipment viewer','选择查看装备的角色')}">${([...CHARACTERS,...FIXED_CAST.map(s=>s.id)] as StudentId[]).filter(id=>roster.unlocked(id)).map(id=>`<button type="button" class="gear-student56 ${id===student?'selected':''}" data-act="gear-student:${id}" aria-pressed="${id===student}">${safe(equipmentStudentName(id))}</button>`).join('')}</div></div><div class="gear-body56"><aside><h3>${safe(name)}</h3>${preview}<div class="gear-summary56">${summary(text('Ability','技能'),loc.pick(skill))}${summary(text('Celebration','庆祝动作'),loc.pick(victory))}${summary(text('Report card','成绩卡'),loc.pick(report))}</div><p class="gear-scope56">${text('Abilities and celebrations follow this student. The report style applies to every student.','技能与庆祝动作随当前角色保存；成绩卡样式对所有角色生效。')}</p></aside><main><nav class="gear-tabs56" aria-label="${text('Equipment categories','道具分类')}">${EQUIPMENT_TABS.map(tab=>`<button type="button" class="button secondary ${state.tab===tab?'chosen':''}" data-act="gear-tab:${tab}" aria-pressed="${state.tab===tab}">${labels[tab]}</button>`).join('')}</nav><p class="gear-note56">${text('Only unlocked items and this student’s included signature are shown.','只显示已拥有的道具，以及当前角色免费使用的专属技能。')}</p><div class="gear-items56" data-preserve-scroll="gear-${state.tab}">${unlocked?list:`<p class="gear-empty56">${text('Choose an unlocked student above to adjust their equipment.','请在上方选择已解锁的角色，再调整装备。')}</p>`}</div></main></div><footer><span role="status" id="gearNotice56"></span><small>${text('Your equipment is saved in this browser.','装备设置保存在此设备的当前浏览器。')}</small>${button('gear-close',text('Done','完成'),false,'secondary')}</footer></section></div>`;
}
