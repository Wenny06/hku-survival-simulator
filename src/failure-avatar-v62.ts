import type {StudentId} from './game/config.ts';

/** All playable identities already have an authored, genuinely worried face.
 * A failed chapter must never substitute its neutral front or another student.
 * These portraits are also used by the matching failure-story dialogue. */
export const FAILURE_STUDENTS=['M01','F01','M02','F02','U01','U02','U03','U04','U05','U06','U07','U08','U09','U10'] as const;
export type FailureStudent=typeof FAILURE_STUDENTS[number];
const failureStudent=(student:StudentId):FailureStudent=>FAILURE_STUDENTS.includes(student as FailureStudent)?student as FailureStudent:'M01';
export const failureAvatarKey=(student:StudentId)=>`v52-portrait-${failureStudent(student)}-worried`;
const escapeAttribute=(value:string)=>value.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));

/** A dejected bust beside the fail panel, with one shoulder-droop gesture.
 * The image never cycles during a line. Compact is for the embedded practice
 * outcome vignette, and uses the very same student's expression. */
export function failureAvatarHTML(student:StudentId,path:(key:string)=>string,compact=false){
 const id=failureStudent(student),key=failureAvatarKey(id);
 return `<div class="failure-avatar62${compact?' failure-avatar62-compact':''}" data-failure-student="${id}" data-failure-expression="dejected" aria-hidden="true"><svg class="failure-cloud62" viewBox="0 0 96 55" focusable="false"><path d="M22 35C7 35 5 17 18 12 18-1 38-5 46 7 60-6 79 1 79 14 98 16 98 36 80 36Z"/><path class="failure-rain62" d="M27 43l-4 7M48 43l-4 7M69 43l-4 7"/></svg><img class="failure-portrait62" src="${escapeAttribute(path(key))}" alt="" draggable="false"><span class="failure-slump-lines62"><i></i><i></i><i></i></span></div>`;
}
