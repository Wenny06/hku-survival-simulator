import {HomeGuideState,type GuideStorage,type HomeGuideStep} from './home-guide-v54.ts';

export const PROFILE_GUIDE_KEY='hku-profile-guide-v89';
export const PROFILE_GUIDE_HEADING={en:'YOUR CAMPUS PASSPORT',zh:'通关详情小向导'};
export const PROFILE_TRIAL_GUIDE_STEP:HomeGuideStep={
 id:'profile-trial',selectors:['.student-profile .profile-equipment89'],
 title:{en:'Your 5-day pass continues',zh:'5天全商店限免，继续有效'},
 body:{en:'First-visit pass: all students, skills, celebrations, report cards, home and loading scenes free for 5 days. Timer never restarts. Coin unlocks resume after expiry; paid items stay.',zh:'首次进入时开启的5天限免，在这里同样有效：全部人物、技能、庆祝动作、成绩卡、首页与加载页场景均可使用。不会重新计时；到期恢复金币解锁，已购买内容永久保留。'},
 emphasis:{en:'all students, skills, celebrations, report cards, home and loading scenes free for 5 days',zh:'全部人物、技能、庆祝动作、成绩卡、首页与加载页场景均可使用'},
 cardHeight:264,
};
export const PROFILE_GUIDE_STEPS:readonly HomeGuideStep[]=[
 {id:'profile-best',selectors:['.student-profile .profile-achievement'],title:{en:'Your best full adventure',zh:'最好的一次，留在这里'},body:{en:'See this student’s latest title and best full run. Assisted scores are adjusted and can count for bests; skipped runs stay in history.',zh:'这里展示该角色最近获得的称号与整局最佳成绩。辅助成绩折算后可参与最佳；跳过的记录仍会保留。'}},
 {id:'profile-campus',selectors:['.student-profile .profile-campus'],title:{en:'Pick a campus for practice',zh:'先选这次练习的校区'},body:{en:'Choose Admiralty Centre or HKU Main Campus before opening a chapter. The highlighted campus is selected.',zh:'先选择海富中心或港大本部，再进入章节练习。亮起的校区就是当前选择。'}},
 {id:'profile-chapters',selectors:['.student-profile .chapter-grid'],title:{en:'Practice one chapter',zh:'想练哪关，直接进入'},body:{en:'Open any of the five chapters for practice. A single-chapter attempt does not replace your best full-run record.',zh:'五个关卡都能单独练习。单章练习不会替代完整游玩的最佳记录。'}},
 {id:'profile-records',selectors:['.student-profile .profile-records67'],title:{en:'Revisit your scorecards',zh:'游玩记录，重看成绩卡'},body:{en:'Open this student’s best scorecard and previous runs. Records show stars, scores and the way each run was cleared.',zh:'查看该角色的最佳成绩卡与历次记录，重看星级、总分和每次的通关方式。'}},
 {id:'profile-equipment',selectors:['.student-profile .profile-equipment89'],title:{en:'Get your equipment ready',zh:'出发前，再搭配装备'},body:{en:'Open My Equipment to choose a skill, celebration and report style. Equipping available items costs no coins.',zh:'打开“我的装备”，按分类调整技能、庆祝动作和成绩卡。装备已有或限免内容不会扣金币。'}},
 {id:'profile-titles',selectors:['.student-profile .profile-album'],title:{en:'Keep every small victory',zh:'称号与成就，慢慢收集'},body:{en:'Your titles are listed above. Open the Achievement Album to see this student’s achievements and remaining goals.',zh:'已获得的称号列在上方。打开成就图鉴，还能查看该角色的成就与尚未完成的目标。'}},
 {id:'profile-full-run',selectors:['.student-profile footer [data-act="start"]'],title:{en:'Start another full adventure',zh:'再完整冒险一次'},body:{en:'Start again with this student and selected campus. A new full clear can improve your overall best.',zh:'使用当前角色与选定校区，重新完整游玩。完整通关后，可以刷新整局最佳成绩。'}},
];

/** First entry to any student passport gets one presentation-only tour. It is
 * independent from the home tour and never creates or renews a store trial. */
export class ProfileGuideState extends HomeGuideState{
 constructor(storage:GuideStorage|null,options:{freeLook?:boolean;force?:boolean}={}){
  super(storage,{seenBefore:false,force:options.force,storageKey:PROFILE_GUIDE_KEY,steps:options.freeLook?[PROFILE_TRIAL_GUIDE_STEP,...PROFILE_GUIDE_STEPS]:PROFILE_GUIDE_STEPS});
 }
}
