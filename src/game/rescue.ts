import {CHAPTERS,type ChapterId} from './device-progress.ts';
import {SKILL_COOLDOWN_SECONDS} from './skills.ts';
export type CompletionMode='standard'|'assisted'|'story';
/** Hell Boss retries remain an unaided challenge; every other chapter and the
 * standard Boss retain their ordinary failure-based rescue options. */
export const chapterRescueAllowed=(chapter:ChapterId,difficulty:'standard'|'hell'='standard')=>chapter!=='boss'||difficulty!=='hell';
export const rescueOptions=(failures:number,allowRescue=true)=>({hint:allowRescue&&failures>=1,assist:allowRescue&&failures>=2,story:allowRescue&&failures>=1});
/** Per-run only. A retry never silently enables help or converts a loss into a clear. */
export class RescueLedger{
 assisted=new Set<ChapterId>();modes:Partial<Record<ChapterId,CompletionMode>>={};
 /** Only the attempt that actually cleared each chapter affects run eligibility. */
 get assistedChapters(){return new Set(CHAPTERS.filter(chapter=>this.modes[chapter]==='assisted'))}
 get skippedChapters(){return new Set(CHAPTERS.filter(chapter=>this.modes[chapter]==='story'))}
 choose(chapter:ChapterId,enabled:boolean,failures:number,allowRescue=true){if(!CHAPTERS.includes(chapter)||enabled&&!rescueOptions(failures,allowRescue).assist)return false;if(enabled)this.assisted.add(chapter);else this.assisted.delete(chapter);return true}
 complete(chapter:ChapterId,assisted=this.assisted.has(chapter)){if(!CHAPTERS.includes(chapter))return;if(assisted)this.assisted.add(chapter);else this.assisted.delete(chapter);this.modes[chapter]=assisted?'assisted':'standard'}
 skip(chapter:ChapterId,failures:number,allowRescue=true){if(!CHAPTERS.includes(chapter)||!rescueOptions(failures,allowRescue).story||this.modes[chapter])return false;this.modes[chapter]='story';return true}
 get kind():CompletionMode{return CHAPTERS.some(c=>this.modes[c]==='story')?'story':CHAPTERS.some(c=>this.modes[c]==='assisted')?'assisted':'standard'}
 get usedKind():CompletionMode{return this.kind}
 reset(){this.assisted.clear();this.modes={}}
}
export const RESCUE_HINTS:Record<ChapterId,{en:string;zh:string}>={
 alarm:{en:'Let the shadow settle, then move away. In the grip, alternate — holding a key will not help.',zh:'等阴影停住再躲。被抓后左右交替，长按不算。'},
 metro:{en:'Use the openings at the ends of the rails. The green marker is you; enter the door fully.',zh:'从栏杆两端绕过去。绿色标记是你，整个人进门才算。'},
 runner:{en:'Jump a little before obstacles. Drag each face piece into its matching camera slot.',zh:'提前一点起跳。拼脸时把碎片拖入摄像框的对应位置。'},
 classroom:{en:'Copy a neighbour when asked. Stop sleeping or eating while the professor turns.',zh:'提问时模仿旁边同学。教授转身，就赶紧停止睡觉或吃东西。'},
 boss:{en:`Watch the next gap, not just your feet. Q is available twice, with a ${SKILL_COOLDOWN_SECONDS}-second cooldown.`,zh:`留意接下来出现的空隙。Q能用两次，效果结束后冷却${SKILL_COOLDOWN_SECONDS}秒。`},
};
export const ASSIST_DETAILS:Record<ChapterId,{en:string;zh:string}>={
 alarm:{en:'Longer shadow warning and a gentler escape ring.',zh:'阴影预警更长，挣脱圆环衰减更慢。'},
 metro:{en:'35 seconds to board. Same route, same crowd.',zh:'上车时间延长到35秒，路线和人群不变。'},
 runner:{en:'150-second race; precise-key events allow 4.5 seconds. Memory still shows for 2 seconds.',zh:'赶课150秒，按键事件放宽到4.5秒；记忆展示仍是2秒。'},
 classroom:{en:'Longer turn and response windows; resources drain more gently.',zh:'转身预警和选择时间更宽裕，精力体力流失更慢。'},
 boss:{en:'Same 35 seconds and two skills, with a lighter coursework storm.',zh:'仍坚持35秒、使用两次技能，作业雨更疏缓。'},
};
