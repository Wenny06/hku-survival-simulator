export interface ChoiceResultLine{en:string;zh:string}
export const CHOICE_RESULT_SECONDS=3;
/** A presentation clock: it never changes classroom decisions or quiz timers. */
export class ChoiceResultNotice{
 line:ChoiceResultLine|null=null;
 remaining=0;
 correct=false;
 get active(){return this.remaining>0&&this.line!==null}
 show(line:ChoiceResultLine,correct:boolean){this.line={...line};this.correct=correct;this.remaining=CHOICE_RESULT_SECONDS}
 tick(dt:number,paused=false){if(!paused&&Number.isFinite(dt)&&dt>0){this.remaining=Math.max(0,this.remaining-dt);if(this.remaining===0)this.line=null}}
 clear(){this.line=null;this.remaining=0}
}
