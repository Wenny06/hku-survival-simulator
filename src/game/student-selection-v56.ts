import {isStudentId,type StudentId} from './config.ts';

export type StudentCardActivation='click'|'dblclick';
/** Only the two selection actions on the shared fourteen-student cards are
 * accepted. Equipment, store and passport actions cannot masquerade as cards. */
export function studentFromCardAction(action:string):StudentId|null{
 const match=/^(?:character:(M01|M02|F01|F02)|cast-select:(U0[1-9]|U10))$/.exec(action);
 return match?(match[1]||match[2]) as StudentId:null;
}
/** Single clicks always select or keep the student selected. A real double
 * click opens a completed passport, even when the student started unselected. */
export function opensStudentPassport(next:StudentId,canPractice:boolean,activation:StudentCardActivation){return isStudentId(next)&&canPractice&&activation==='dblclick'}
