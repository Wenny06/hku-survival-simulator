import type {StudentId} from './config.ts';
import type {ThoughtContext} from './thoughts.ts';
import {CAMPUS_THOUGHTS} from './personality-campus-v62.ts';
import {FANTASY_THOUGHTS} from './personality-fantasy-v62.ts';

export type PersonalityStudentId=Exclude<StudentId,`diy-${string}`>;
export interface StudentThoughtLine {context:ThoughtContext;en:string;zh:string}

/** Each real student has 24 own-voice scene thoughts. The sixteen mistake
 * remarks live in PENALTY_THOUGHTS; together they form a 40-line library. */
export const STUDENT_THOUGHTS:Readonly<Record<PersonalityStudentId,readonly StudentThoughtLine[]>>={
 ...CAMPUS_THOUGHTS,...FANTASY_THOUGHTS,
};
export const PERSONALITY_STUDENT_IDS=Object.keys(STUDENT_THOUGHTS) as PersonalityStudentId[];
export function studentThoughtPool(student:StudentId,context:ThoughtContext):readonly StudentThoughtLine[]{
 const lines=STUDENT_THOUGHTS[student as PersonalityStudentId];
 return lines?lines.filter(line=>line.context===context):[];
}
