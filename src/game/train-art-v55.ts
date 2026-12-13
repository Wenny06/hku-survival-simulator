import type {StudentId} from './config.ts';

/** These complete generated scene edits repair a shared seated NPC anatomy
 * defect. All other students retain their approved integrated carriage art. */
export const REPAIRED_TRAIN_STUDENTS=['U01','U03','U04','U08'] as const;
export function trainSceneKey(student:StudentId){
 if((REPAIRED_TRAIN_STUDENTS as readonly string[]).includes(student))return 'v55-train-'+student;
 return (student.startsWith('U')?'v47-train-':'v2-train-')+student;
}
