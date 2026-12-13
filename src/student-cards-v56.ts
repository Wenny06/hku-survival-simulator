import type {StudentId} from './game/config.ts';
import {fixedStudent,getSkill,type FixedRoster} from './game/fixed-cast.ts';
import type {Localizer} from './i18n.ts';

type Art=(key:string,cls?:string,alt?:string)=>string;
export interface StudentCardOptions{
 id:StudentId;index:number;selected:boolean;cleared:boolean;
 loc:Localizer;art:Art;roster:FixedRoster;
}
const escape=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
/** The selection face and equipment control are siblings. Opening equipment
 * therefore cannot implicitly select a student or invoke the cleared passport. */
export function renderStudentCard({id,index,selected,cleared,loc,art,roster}:StudentCardOptions){
 const student=fixedStudent(id),name=student?loc.pick(student):loc.t(id);
 const quote=(student?loc.pick(student.quote):loc.t(id+'.detail')).replace(/^[“"]|[”"]$/g,'');
 const action=(student?'cast-select:':'character:')+id;
 const badge=cleared?'✧ '+loc.t(selected?'profile.badge':'profile.cleared'):selected?'✓ '+loc.t('choose'):'';
 const equip=loc.lang==='zh'?'装备':'EQUIP',equipLabel=loc.lang==='zh'?name+'的装备':'Equipment for '+name;
 const hint=loc.lang==='zh'?'双击角色卡，查看通关详情':'Double-click for clear details';
 return `<article class="student-card student-card56${selected?' selected':''}" data-student="${id}"><button type="button" class="card-select56" data-act="${action}" aria-pressed="${selected}" aria-label="${escape(name)}" ${cleared?`data-card-passport-id="${id}" aria-keyshortcuts="Alt+Enter" aria-describedby="card-clear-hint67-${id}"`:''}><span class="student-num">${String(index+1).padStart(2,'0')}</span>${art('char-'+id+'-front','student-image',name)}<b>${escape(name)}</b><small class="student-quote56">“${escape(quote)}”</small><span class="student-skill">◇ ${escape(loc.pick(getSkill(roster.nativeSkill(id))))}</span><span class="selected-tag">${escape(badge)}</span></button><button type="button" class="card-gear56" data-act="gear:${id}" aria-label="${escape(equipLabel)}">${equip}</button>${cleared?`<small id="card-clear-hint67-${id}" class="card-clear-hint67">${escape(hint)}</small>`:''}</article>`;
}
