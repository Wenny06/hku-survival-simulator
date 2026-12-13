/** Navigation, sorting, face puzzle and choice games remain clickable; movement/typed sequences use keys. */
export function pointerActionAllowed(action:string,phase:string,question=false){
 if(action==='skill')return phase==='boss';
 if(/^(step:|qte:)/.test(action))return false;
 if(/^(sort:|piece:|slot:|match:|balance:)/.test(action)||action==='sort-check'||action==='timing-tap')return phase==='runner';
 if(action.startsWith('action:'))return phase==='classroom'&&question&&!['action:sleep','action:eat'].includes(action);
 if(/^(ip:|math:|rps:)/.test(action))return phase==='runner';
 if(action.startsWith('answer:'))return phase==='classroom';
 return true;
}
