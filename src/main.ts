import {assetUrl} from './asset-base-v91.ts';
import {HandModePreference97,controlKeys97,gameplayControl97,tutorialStartAction97} from './game/hand-mode-v97.ts';
import './controls-v97.css';
import {homeShopReminderHTML95} from './shop-reminders-v95.ts';
import {NicknameGateState,nicknameGateRequired,nicknameGateHTML} from './nickname-gate-v95.ts';
import {recoverRecordedProgress} from './game/progress-recovery-v95.ts';
import './nickname-gate-v95.css';
import {renderBossSkillReady95,updateBossSkillReady95} from './skill-ready-v95.ts';
import './skill-ready-v95.css';
import './refinements-v95.css';
import {renderStudentCard} from './student-cards-v56';
import {replaceHTMLKeepingSwapLoops} from './persistent-demo-v60';
import {EquipmentState,equipmentHTML,applyEquipmentAction} from './equipment-v56';
import {opensStudentPassport,studentFromCardAction} from './game/student-selection-v56';
import {homeScene,homeSceneKey,homeAtmosphereHTML} from './home-scenes-v55';
import {trainSceneKey} from './game/train-art-v55';
import {PenaltyThoughts,PENALTY_THOUGHT_SECONDS,type PenaltyThoughtScope} from './game/penalty-thoughts-v55';
import {placeThought,thoughtBubbleSize,type ThoughtRect} from './thought-anchor-v61';
import {bedroomThoughtAnchor} from './thought-scene-anchors-v61';
import {worldSpriteThoughtAnchor} from './world-thought-v61';
import {anchorDialogueThoughts} from './dialogue-thought-v61';
import {failureAvatarHTML} from './failure-avatar-v62';
import {sceneSettingsHTML,settingsSceneTab} from './scene-settings-v63';
import {spriteClipForKey} from './sprite-crop-v63';
import {clipSpriteImages} from './sprite-display-v63';
import {FIRST_LOOK_COPY,formatTrialCountdown75} from './free-look-copy-v64';
import {RunRecords,type RunRecord,type RunRecordInput} from './game/run-records-v67';
import {ClearedLoadouts,CLEARED_LOADOUTS_KEY,clearedLoadoutId,type ClearedLoadout} from './game/cleared-loadouts-v80';
import {libraryStudents,syncLibraryClears} from './game/library-access-v80';
import {LibraryState,minigameLibraryHTML,parseLibraryTarget,libraryTargetName,libraryClearedSkills,isLibraryBoss,libraryHandChoiceAvailable102,type LibraryTarget} from './minigame-library-v80';
import './minigame-library-v80.css';
import {LeaderboardClient,LEADERBOARD_PROFILE_KEY} from './game/leaderboard-v82';
import {leaderboardHTML,leaderboardError,type LeaderboardViewState} from './leaderboard-v82';
import './leaderboard-v82.css';
import {runnerEncounterCue} from './game/runner-training-cue-v68';
import {runRecordsHTML,archivedRunCardHTML,legacyRunCardHTML} from './run-records-view-v67';
import {hadHomeVisit} from './game/home-entry-v54';
import {HomeGuideState,HomeGuide,HOME_GUIDE_KEY,HOME_GUIDE_REPLAY} from './home-guide-v54';
import {ProfileGuideState,PROFILE_GUIDE_HEADING} from './profile-guide-v89';
import {ProfessorExpressionCycle,type ProfessorContext} from './game/professor-expressions-v60';
import {arrivalBeat,renderArrivalBubble,encounterNPCKey,ARRIVAL_DIALOGUE_SECONDS} from './event-arrival-v53';
import {ChoiceResultNotice} from './classroom-feedback-v53';
import {previousChapter,rewoundChapters} from './game/chapter-navigation';
import {PAUSE_RESTART_COPY,pauseRestartTarget,restartPausedChapter} from './pause-restart-v74';
import {renderVNDialog,encounterDialogueBeat,portraitAssetKey} from './dialogue-v52';
import {renderFinalReport} from './final-report';
import {metroRenderPlan} from './metro-view';
import Phaser from 'phaser';
import {AudioManager,loadAudioManifest} from './audio';
import {startupAudio} from './audio-startup-v69';
import {resolvePlaytestAccess} from './game/playtest-access-v69';
import {renderVitalsCoach,updateVitalsCoach} from './vitals-coach-v70';
import {Localizer, DICTIONARY, type Language} from './i18n';
import {ACTIONS_V2 as ACTIONS, ClassroomV2 as ClassroomModel, DECISION_SECONDS, FOOD_SECONDS, FOOD_RESTORE, type ActionId} from './game/classroom-v2';
import {AlarmModel, MetroModel, METRO_OCCLUDERS, METRO_EXTRA_OBSTACLES} from './game/commute-v2';
import {RunnerV2 as RunnerModel, RUNNER_CONFIG, ENCOUNTER_OUTCOME_SECONDS, ENCOUNTER_KEYS, encounterStorySeconds, type StairType, type RPSChoice} from './game/runner-v2';
import './copy-v2';
import './copy-v3';
import './copy-v4';
import './copy-v43';
import './copy-v44';
import './copy-v45';
import './copy-v46';
import './copy-v47';
import './copy-v48';
import './copy-v49';
import './copy-v50';
import './copy-v52';
import './copy-v53-mouse';
import './copy-v54';
import './copy-v55';
import './copy-v56';
import './copy-v70';
import {incidentHTML,sortHTML,facePuzzleHTML,newIncidentRenderKey,updateIncidentMotion} from './runner-view';
import './incident-games-v76.css';
import './incident-games-v77.css';
import type {FootballDirection} from './game/escalator-games-v77';
import {ESCALATOR_COPY_V77,footballHTML,updateFootballMotion} from './escalator-ui-v77';
import './escalator-ui-v77.css';
import {paintSkillFX} from './skill-fx';
import {cannonHeldKey,cannonHeldGeometry,CANNON_HELD_ORIGIN} from './cannon-held-v78';
import {ThoughtBubble,type ThoughtContext} from './game/thoughts';
import {CampusStyles,COSMETIC_KEY,cosmeticItem} from './game/cosmetics';
import {CampusShopState,campusShopHTML,shopSkillPreviewLabel,ALL_STUDENTS,type ShopTab} from './campus-shop';
import {RescueLedger,rescueOptions,chapterRescueAllowed} from './game/rescue';
import {rescueHintForSkill,assistDetailForSkill} from './ant-display-copy-v74';
import {StoryBeat,STORY_LINES,CALLOUT_LINES,PLAYER_REPLY_SECONDS,type StoryKind} from './game/story';
import {JournalLoading} from './loading-journal';
import {Workshop,WORKSHOP_KEY,type CoinReward} from './game/workshop';
import {FIXED_CAST,FixedRoster,ROSTER_KEY,fixedStudent,isFixedStudent,castAssetId,preloadFixedAsset,type FixedStudentId} from './game/fixed-cast';
import {castLibraryHTML,castDetailHTML,skillShopHTML} from './cast-ui';
import {trainingChapter,isolatedTrainingStorage,TrainingCoach,keyLabel,trainingControlsText97,trainingControlsCode97,type TrainingCue} from './game/training';
import {TrainingEmbed,trainingHTML} from './training-ui';
import {bossDifficultyName} from './boss-difficulty-v71';
import {renderBossSkillCoach,updateBossSkillCoach} from './boss-skill-coach-v72';
import './boss-skill-coach-v72.css';
import './ant-skill-v74.css';
import {cannonStatus,cannonControls} from './cannon-ui-v75';
import {SHOP_TRIAL_KEY,SHOP_TRIAL_MS} from './game/shop-trial-v75';
import {pointerActionAllowed} from './game/input-policy';
import {chooseLoadingStudent} from './game/loading-student';
import {gradeChapter,gradeRun,type ChapterGrade} from './game/chapter-grades';
import {ACHIEVEMENTS,type LifetimeStats} from './game/achievements';
import {cueAt,trainTransitionLength,canFinishTrain,type NarrationEntry} from './game/narration';
import {DeviceProgress,RunJourney,completedJourneyCount,DEVICE_PROGRESS_KEY,CHAPTERS,type ChapterId} from './game/device-progress';
import {EARNED_TITLES,type EarnedTitleId} from './game/earned-titles';
import {eatingAssetKey} from './game/classroom-appearance';
import {AssignmentBoss,ASSIGNMENTS,BOSS_SKILL_COOLDOWN,bossDuration,parseBossDifficulty,type BossDifficulty} from './game/boss';
import {SkillCharge,SKILLS,PREMIUM_SKILLS,SKILL_DURATION,isPassiveSkill,isCannonSkill,isInstantSkill,ANT_START_SECONDS,ANT_MIN_SCALE,type SkillId} from './game/skills';
import {configureIPCharacters,configureIPDistractors,type IPCharacter} from './game/ip-bank';
import {RecentIPGames} from './game/ip-recent-games-v86';
import {stairFoot,corridorProjection} from './game/scene-layout';
import {CHARACTERS, ROUTES, isStudentId, emptyReport, formatTime, clamp, type CharacterId, type StudentId, type RouteId, type Section} from './game/config';
import './style.css';
import './style-v50.css';
import './loading-book.css';
import './campus-shop-v51.css';
import './final-report.css';
import './style-v51.css';
import './dialogue-v52.css';
import './event-banner-v52.css';
import './style-v52.css';
import './style-v53.css';
import './mouse-swap-v53.css';
import './event-arrival-v53.css';
import './home-guide-v54.css';
import './first-look-v64.css';
import './home-scenes-v55.css';
import './penalty-anchor-v57.css';
import './thought-anchor-v61.css';
import './profile-frame-v55.css';
import './run-records-view-v67.css';
import './student-cards-v56.css';
import './equipment-v56.css';
import './failure-avatar-v62.css';
import './kitten-v56.css';
import './vitals-coach-v70.css';
import {AssetRegistry} from './game/asset-registry';
import {SceneIris} from './scene-iris-v60';
import {phaseUsesIris,worldUsesIris} from './transition-policy-v62';
import './scene-iris-v60.css';
import './shop-alignment-v77.css';
import {QAPilot} from './game/qa-pilot';
import {TimingAuditPilot} from './game/qa-timing-audit';

type Asset={key:string;url:string;width:number;height:number;sourceId:string;note?:string};
type Phase='menu'|'sleep'|'tutorial'|'alarm'|'gate'|'metro'|'train'|'runner'|'classroom'|'boss-tutorial'|'boss'|'result';
const extra:Record<string,{en:string;zh:string}>={
 morning:{en:'A SMALL ADVENTURE. A VERY BIG MORNING.',zh:'一个小冒险，一个大早晨。'},
 equal:{en:'Four free students. Ten collectible looks.',zh:'四位免费主角，十位金币解锁角色。'},
 local:{en:'A playful campus story · no real school systems',zh:'校园趣味模拟 · 不连接真实学校系统'},
 selectFirst:{en:'Choose a student to begin',zh:'先选一位同学再出发'},
 choose:{en:'SELECTED',zh:'已选择'},
 chapterLabel:{en:'YOUR MORNING, IN FOUR CHAPTERS',zh:'你的早晨，共四章'},
 done:{en:'CHAPTER COMPLETE',zh:'本章通过'},
 alarmReady:{en:'Wait for the shadow to lock… then dodge!',zh:'等阴影锁定……然后躲开！'},
 locked:{en:'LOCKED! MOVE!',zh:'已锁定！快躲！'},
 scanLocal:{en:'A local animation. No camera used.',zh:'本地模拟动画，不使用摄像头。'},
 records:{en:'THIS RUN ONLY',zh:'仅统计本局'},
 masterVolume:{en:'Master volume',zh:'总音量'},on:{en:'ON',zh:'开启'},off:{en:'OFF',zh:'关闭'},
 controlsHint:{en:'Esc to pause · sound and language in pause menu',zh:'Esc 暂停 · 暂停菜单可调整语言和声音'},
 simulated:{en:'Game route, not real navigation.',zh:'游戏化路线，不作为真实导航。'},
 newDay:{en:'NEW DAY',zh:'新的一天'},
 startTime:{en:'07:30 · SOMEWHERE IN HONG KONG',zh:'07:30 · 香港的某个角落'},
 you:{en:'YOU',zh:'你'},
 classroomSafe:{en:'A SMALL MIRACLE. YOU’RE SAFE.',zh:'小小奇迹，暂时安全。'},
 three:{en:'3 ESCALATORS · 1 CHECK-IN',zh:'3 段扶梯 · 1 次签到'},
 waterRisk:{en:'Six ways to look busy. None of them last forever.',zh:'六种忙碌的演技，没有一种能一直有效。'},
 pauseReason:{en:'The game paused while you were away.',zh:'离开页面时游戏已自动暂停。'},
 runSubtitle:{en:'Keep moving. The check-in clock keeps ticking.',zh:'继续跑，签到倒计时不会等人。'},
 saved:{en:'SAVED',zh:'已自救'},
 quizNumber:{en:'RESCUE {n} OF 3 · 8 SECONDS',zh:'第{n}／3次自救 · 8秒'},
 tapRate:{en:'Independent taps count. Up to 7 per second.',zh:'每次独立点击有效，每秒最多 7 次。'},
 reportBrand:{en:'HKU SURVIVAL SIMULATOR',zh:'港大生存模拟器'},
 startRoute:{en:'TODAY’S CLASS',zh:'今天的课'},
};Object.assign(DICTIONARY,extra);
const pageQuery=new URLSearchParams(location.search),rehearsal=trainingChapter(pageQuery.get('training'));
const realStorage=(()=>{try{return window.localStorage}catch{return null}})();
const fixture=import.meta.env.DEV&&pageQuery.has('fixture');
const freshVisitorFixture=fixture&&pageQuery.get('visitor')==='new';
const seenBeforeGuide=!freshVisitorFixture&&hadHomeVisit(realStorage,[WORKSHOP_KEY,DEVICE_PROGRESS_KEY,ROSTER_KEY,COSMETIC_KEY,'hku-language','hku-muted','hku-volume']);
const deviceStorage=rehearsal||fixture?isolatedTrainingStorage(freshVisitorFixture?null:realStorage):realStorage;
if(fixture&&!freshVisitorFixture){const base=JSON.parse(deviceStorage?.getItem('hku-avatar-workshop-v1')||'null')||{version:1,avatars:[],claims:[],chapterClaims:[],clearCredits:{},owned:[]};base.coins=5000;if(pageQuery.get('wallet')==='new'){base.owned=[];base.paidSkills=[];base.avatars=[]}base.owned=[...new Set([...(base.owned||[]),...Array.from({length:10},(_,i)=>'cast-U'+String(i+1).padStart(2,'0'))])];deviceStorage?.setItem('hku-avatar-workshop-v1',JSON.stringify(base));}
if(fixture&&['records','library'].includes(pageQuery.get('inspect')||''))deviceStorage?.setItem(DEVICE_PROGRESS_KEY,JSON.stringify({version:1,lastCharacterId:null,students:{}}));
if(fixture&&pageQuery.get('inspect')==='library')deviceStorage?.setItem(CLEARED_LOADOUTS_KEY,JSON.stringify({version:1,students:{}}));
if(fixture&&!freshVisitorFixture&&pageQuery.get('tour-case')==='new')deviceStorage?.setItem(HOME_GUIDE_KEY,'');
const safeGet=(k:string,d:string)=>{try{return deviceStorage?.getItem(k)||d}catch{return d}};
const safeSet=(k:string,v:string)=>{try{deviceStorage?.setItem(k,v)}catch{/* preference only */}};
const loc=new Localizer((rehearsal||fixture&&pageQuery.has('lang')?pageQuery.get('lang'):safeGet('hku-language','en'))==='zh'?'zh':'en');
const handMode97=new HandModePreference97(deviceStorage);
const controlCopy97=(text:string,chapter:ChapterId)=>trainingControlsText97(text,chapter,handMode97.mode);
const audio=new AudioManager();window.addEventListener('pointerdown',()=>{void audio.unlock()},{capture:true});window.addEventListener('keydown',e=>{if(!e.repeat)void audio.unlock()},{capture:true});
let volume=.58;
const ui=document.getElementById('interface')!;
const app=document.getElementById('app')!;
const t=(key:string,vars?:Record<string,string|number>)=>loc.t(key,vars);
const html=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
let ipCatalog:IPCharacter[]=[];let motionScale:Record<string,number>={};let journalLoading:JournalLoading|null=null;
let sceneGeometry:Record<string,{rightHandOrigin?:number[]}>={};let assetRegistry:AssetRegistry;let registry:Asset[]=[];let speechEntries:Record<string,NarrationEntry>={};const urls=new Map<string,string>();
const path=(key:string)=>assetUrl(urls.get(key)||'');
const art=(key:string,cls='',alt='')=>`<img class="art ${cls}" src="${path(key)}" alt="${html(alt)}" draggable="false">`;
const btn=(action:string,label:string,cls='primary',extra='')=>`<button class="button ${cls}" data-act="${action}" ${extra}>${label}</button>`;
const getSkillSafe=(id:string)=>[...Object.values(SKILLS),...PREMIUM_SKILLS].find(x=>x.id===id);
const chapterChargeText=()=>t('skillCharge')+' '+session.charge.quarters*25+'%';
const actionIds=Object.keys(ACTIONS) as ActionId[];
const newRunId=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2);

class GameSession{
 journey=new RunJourney();rescue=new RescueLedger();
 bossDifficulty:BossDifficulty='standard';
 characterId:CharacterId='M01';fixedId:FixedStudentId|null=null;runId=newRunId();get studentId():StudentId{return this.fixedId||this.characterId}get skill(){return this.libraryLoadout?getSkillSafe(this.libraryLoadout.skill)!:roster.skill(this.studentId)}libraryLoadout:ClearedLoadout|null=null;routeId:RouteId='admiralty';hasChosen=false;
 report={...emptyReport(),bossDifficulty:undefined as BossDifficulty|undefined,bossTargetSeconds:undefined as number|undefined,energy:0,runnerHits:0,correctChoices:0,wrongChoices:0,missedChoices:0,questions:0,satiety:0,foodsEaten:0,bossTime:0,bossDestroyed:0,bossSkillUsed:false,deaths:0,coinsEarned:0,chapterGrades:{} as Partial<Record<ChapterId,ChapterGrade>>,earnedTitles:[] as EarnedTitleId[]};attemptId=0;chapterDeaths=Object.fromEntries(CHAPTERS.map(c=>[c,0])) as Record<ChapterId,number>;charge=new SkillCharge();
 recordSaved=false;
 newDay(){this.libraryLoadout=null;this.bossDifficulty='standard';this.recordSaved=false;this.rescue.reset();this.runId=newRunId();this.journey.startFull();this.chapterDeaths=Object.fromEntries(CHAPTERS.map(c=>[c,0])) as Record<ChapterId,number>;this.report={...emptyReport(),bossDifficulty:undefined as BossDifficulty|undefined,bossTargetSeconds:undefined as number|undefined,energy:0,runnerHits:0,correctChoices:0,wrongChoices:0,missedChoices:0,questions:0,satiety:0,foodsEaten:0,bossTime:0,bossDestroyed:0,bossSkillUsed:false,deaths:0,coinsEarned:0,chapterGrades:{} as Partial<Record<ChapterId,ChapterGrade>>,earnedTitles:[] as EarnedTitleId[]};this.charge.reset();this.attemptId++}
}
const browserStorage=()=>deviceStorage;
const playtest=resolvePlaytestAccess(browserStorage(),location.hash,{allowActivation:!rehearsal&&!fixture,query:location.search});
if(playtest.activated){const cleaned=new URL(location.href);cleaned.hash=playtest.cleanHash;cleaned.search=playtest.cleanSearch;history.replaceState(null,'',cleaned.pathname+cleaned.search+cleaned.hash)}
if(freshVisitorFixture&&pageQuery.has('trial-left')){const now=Date.now(),left=Math.max(0,Math.min(SHOP_TRIAL_MS,Number(pageQuery.get('trial-left'))*1000));deviceStorage?.setItem(SHOP_TRIAL_KEY,JSON.stringify({version:1,status:'trial',startedAt:now-SHOP_TRIAL_MS+left,endsAt:now+left}))}
const workshop=new Workshop(browserStorage(),{unlimitedCoins:playtest.unlimitedCoins});
const progress=new DeviceProgress(browserStorage());
const recentIPGames=new RecentIPGames(browserStorage());
// Decide first-visit entitlement before sound preferences create any device keys.
volume=startupAudio(audio,deviceStorage);
window.addEventListener('hashchange',()=>{if(resolvePlaytestAccess(browserStorage(),location.hash,{allowActivation:!rehearsal&&!fixture}).activated)location.reload()});
const refunded=workshop.refundRetiredWardrobe();
const celebrationRefund=workshop.refundRetiredCelebration();
const welcomeCoins=workshop.syncMilestones(progress.getAll()).reduce((n,r)=>n+r.coins,0)+(refunded?.coins||0)+(celebrationRefund?.coins||0);
const roster=new FixedRoster(browserStorage(),workshop);
const styles=new CampusStyles(browserStorage(),workshop);
const runRecords=new RunRecords(browserStorage(),fixture&&pageQuery.get('records-db')==='1'?{databaseName:'hku-run-records-qa-v67'}:rehearsal||fixture?{indexedDB:null}:{});
let leaderboardChanged=()=>{};
const leaderboardClient=new LeaderboardClient({storage:browserStorage(),baseURL:rehearsal||fixture?'':import.meta.env.VITE_LEADERBOARD_API_URL||'',onChange:()=>leaderboardChanged()});
const restoreRecordedBests=()=>{if(recoverRecordedProgress(progress,runRecords.list()))workshop.syncMilestones(progress.getAll());};
const syncLeaderboardBest=async()=>{const current=leaderboardClient.snapshot();if(!current.configured||!current.profile.nickname||!current.profile.persistent)return false;if(!current.profile.registered&&!await leaderboardClient.register())return false;return leaderboardClient.syncBest()};
void runRecords.ready.then(()=>{restoreRecordedBests();leaderboardClient.refreshRecords(runRecords.list());if(!rehearsal&&!fixture)void syncLeaderboardBest()});
const clearedLoadouts=new ClearedLoadouts(browserStorage());
let libraryHistoryReady=false;
const libraryReady=runRecords.ready.then(()=>{syncLibraryClears(progress,clearedLoadouts,runRecords,roster,styles,true);libraryHistoryReady=true});
if(fixture&&pageQuery.has('home')){const key='home-'+pageQuery.get('home');if(cosmeticItem(key)?.category==='home'){workshop.purchaseCosmetic(key);styles.equip(key,'M01')}}
const session=new GameSession();
const remembered=roster.selectedId||progress.lastCharacterId;
if(remembered&&roster.unlocked(remembered)){const fixed=fixedStudent(remembered);session.fixedId=fixed?.id||null;session.characterId=fixed?.base||remembered as CharacterId;session.routeId=progress.getStudent(remembered)?.lastRouteId||'admiralty';session.hasChosen=false;}
const studentName=(id:StudentId=session.studentId)=>fixedStudent(id)?.en||t(id);
const poseAsset=(id:StudentId,pose:string)=>{if(/^run[0-9]+$/.test(pose)){const n=Number(pose.slice(3)),key='v50-'+id+'-run'+n%12;if(urls.has(key))return key;const legacy='v49-'+id+'-run'+n%6;if(urls.has(legacy))return legacy;return 'char-'+id+'-run'+(n%4===3&&id==='M01'?1:n%4)}const key='v49-'+id+'-'+pose;return urls.has(key)?key:'char-'+id+'-'+pose};
const heroKey=(pose:string)=>poseAsset(session.studentId,pose);
const activeVictory=(id:StudentId=session.studentId)=>session.libraryLoadout&&id===session.studentId?session.libraryLoadout.victory:styles.victory(id);
const victoryKey=(id:StudentId=session.studentId)=>poseAsset(id,activeVictory(id)==='victory-peace'?'peace':activeVictory(id)==='victory-hug'?'hug':'victory');
const studentArt=(id:StudentId,pose:string,cls='',alt='')=>art('char-'+id+'-'+pose,cls,alt||studentName(id));
class MorningScene extends Phaser.Scene{
 phase:Phase='menu';section:Section='alarm';phaseAge=0;paused=false;pauseSource='';portrait=false;
 alarm=new AlarmModel();metro=new MetroModel();runner=new RunnerModel();classroom=new ClassroomModel(7025);boss=new AssignmentBoss('M01');
 held=new Set<string>();touchHeld=new Set<string>();lastMode='';endShown=false;overlay='';notice='';noticeTime=0;
 timeline:Array<{at:number;fn:()=>void}>=[];beepTime=0;lastProf='';renderedUI='';
 images=new Map<string,Phaser.GameObjects.Image>();texts=new Map<string,Phaser.GameObjects.Text>();used=new Set<string>();arm!:Phaser.GameObjects.Graphics;cinema!:Phaser.GameObjects.Graphics;g!:Phaser.GameObjects.Graphics;
 frameTick=0;imageLoads:string[]=[];ready=false;qa=import.meta.env.DEV&&['walkthrough','practice'].includes(new URLSearchParams(location.search).get('qa')||'');qaFrames=import.meta.env.DEV?Math.max(1,Math.min(300,Number(pageQuery.get('speed')||300))):300;pilot:QAPilot=new QAPilot();speechText:{en:string;zh:string}|null=null;speechUntil=0;qaLog:Array<Record<string,unknown>>=[];qaFailures=0;qaCase=0;qaDelay=0;lastUIKey='';lastEncounterStage='';matchCursor=0;lastGrade:ChapterGrade|null=null;newTitles:EarnedTitleId[]=[];albumCharacter:StudentId='M01';chargeFrom=0;homeTab:'campus'|'collection'='campus';castViewed:FixedStudentId='U01';skillStudent:StudentId='M01';trainingEmbed:TrainingEmbed|null=null;trainingMode:'demo'|'play'=pageQuery.get('demo')==='0'?'play':'demo';trainingCoach=new TrainingCoach();trainingPilot=new QAPilot();trainingWon=false;trainingLoopAge=0;trainingPulse=0;trainingCueKey='';lastCoins=0;coinRewards:CoinReward[]=[];welcomeNotice=welcomeCoins>0?welcomeCoins:0;refundNotice=refunded?.coins||0;castLoading:FixedStudentId|null=null;castQueue:FixedStudentId|null=null;speechKey='';speechAt=0;lastSleepSound=-10;visualStair=0;visualStairFloor=-1;
 pieceDrag:{id:number;attempt:number;startX:number;startY:number;node:HTMLElement|null;source:HTMLElement}|null=null;dragSuppressUntil=0;
 professorPortrait=new ProfessorExpressionCycle('portrait');professorWorld=new ProfessorExpressionCycle('world');choiceResult=new ChoiceResultNotice();thought=new ThoughtBubble();nextThought=3;lastBabble=-1;babbleStep=0;
 shop=new CampusShopState(browserStorage());shopNotice='';story:StoryBeat|null=null;lastCalloutLine:{en:string;zh:string}=CALLOUT_LINES[0];storySerial=0;dialogueSerial=0;lastSkillExpire=0;replyLine:{en:string;zh:string}|null=null;gentleEffects=safeGet('hku-gentle-effects','false')==='true';
 dalgonaPointer:{id:number;board:Element}|null=null;
 trialWasActive=workshop.trialActive;trialExpirePending=false;trialPollAt=0;
 equipment=new EquipmentState('M01');gearReturnAction='my-gear';gearReturnOverlay:''|'profile'='';homeGuide:HomeGuide|null=null;profileGuide:HomeGuide|null=null;penaltyThoughts=new PenaltyThoughts();penaltyThoughtScope:PenaltyThoughtScope|null=null;
 recordsStudent:StudentId='M01';recordsPage=0;recordsCard:string|null=null;recordsLegacy=false;recordsReturn='profile';
 leaderboard:LeaderboardViewState={tab:'global',nicknameDraft:'',nicknameError:null,page:0};
 nickname95=new NicknameGateState();
 library=new LibraryState();libraryPlay:{target:LibraryTarget;student:StudentId;loadout:ClearedLoadout;route:RouteId;difficulty:BossDifficulty;retries:number}|null=null;libraryWon=false;libraryHome:{student:StudentId;route:RouteId;chosen:boolean}|null=null;
 iris:SceneIris|null=null;bootSceneSetup=true;worldSceneKey='';
 constructor(){super('Morning')}
 preload(){const requested=new URLSearchParams(location.search).get('student'),active=isFixedStudent(requested)&&roster.unlocked(requested as StudentId)?requested:session.fixedId;for(const a of registry){if(!preloadFixedAsset(a.key,active))continue;this.load.image(a.key,assetUrl(a.url));}this.load.on('loaderror',(f:{key:string})=>this.imageLoads.push(f.key));this.load.on('progress',(p:number)=>{journalLoading?.setProgress(p)})}
 async create(){this.g=this.add.graphics().setDepth(6);this.arm=this.add.graphics().setDepth(8);this.cinema=this.add.graphics().setDepth(20);journalLoading?.setProgress(1);const loadedSound=await Promise.race([audio.loadingSuccess(),new Promise<false>(resolve=>setTimeout(()=>resolve(false),500))]);if(loadedSound)await new Promise<void>(resolve=>setTimeout(resolve,Math.min(3000,Math.ceil(audio.loadingSuccessDuration*1000)+60)));this.ready=true;leaderboardChanged=()=>{if(this.ready&&this.phase==='menu'&&(this.overlay==='leaderboard'||this.nicknameRequired95()))this.drawUI()};journalLoading?.destroy();journalLoading=null;this.iris=new SceneIris(app,{reducedMotion:()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches});this.bindInput();this.enter('menu',true);void libraryReady.then(()=>{if(this.ready&&this.phase==='menu'){this.library.sync(this.libraryEntries());this.drawUI()}});document.documentElement.lang=loc.lang==='zh'?'zh-CN':'en';
  if(rehearsal){session.bossDifficulty=parseBossDifficulty(pageQuery.get('boss-difficulty'));const id=pageQuery.get('character');session.fixedId=null;session.characterId=CHARACTERS.includes(id as CharacterId)?id as CharacterId:'M01';if(isFixedStudent(pageQuery.get('student')))this.selectFixed(pageQuery.get('student')!,false);session.routeId=pageQuery.get('route')==='hku'?'hku':'admiralty';session.hasChosen=true;document.body.classList.add('training-child');this.bindTrainingMessages();this.restartTraining();this.postTraining('ready');return;}
  if(this.qa){app.dataset.qa='walkthrough';const qp=new URLSearchParams(location.search);if(qp.get('audit')==='timing')this.pilot=new TimingAuditPilot();session.fixedId=null;session.characterId=(qp.get('character')||'M01') as CharacterId;if(qp.get('student'))this.selectFixed(qp.get('student')!,false);session.routeId=qp.get('route')==='hku'?'hku':'admiralty';session.hasChosen=true;if(fixture&&['ant','cannon'].includes(qp.get('ability')||'')){const id=qp.get('ability') as SkillId;workshop.purchaseFixed('skill-'+id);roster.equip(session.studentId,id)}if(qp.get('qa')==='practice'){const chapter=qp.get('chapter') as ChapterId;if(CHAPTERS.includes(chapter)&&progress.canPractice(session.studentId))this.startPractice(chapter);else this.qa=false;}}
  if(import.meta.env.DEV){const q=new URLSearchParams(location.search),inspect=q.get('inspect');if(inspect){session.bossDifficulty=parseBossDifficulty(q.get('boss-difficulty'));session.fixedId=null;session.characterId=(q.get('character')||'F01') as CharacterId;if(q.get('student'))this.selectFixed(q.get('student')!,false);session.routeId=q.get('route')==='hku'?'hku':'admiralty';session.hasChosen=true;if(fixture&&['ant','cannon'].includes(q.get('ability')||'')){const id=q.get('ability') as SkillId;workshop.purchaseFixed('skill-'+id);roster.equip(session.studentId,id)}
   if(inspect==='profile'){progress.recordCompletion({characterId:session.studentId,routeId:session.routeId,titleId:'first-day',stars:4,score:85});this.homeTab=isFixedStudent(session.studentId)?'collection':'campus';this.overlay='profile'}
   else if(inspect==='cards'){if(q.get('cleared')!=='0')for(const id of [...CHARACTERS,...FIXED_CAST.map(s=>s.id)])progress.recordCompletion({characterId:id,routeId:session.routeId,titleId:'first-day',stars:4,score:85});this.homeTab=q.get('tab')==='collection'?'collection':'campus';this.drawUI()}
   else if(inspect==='records'){
    const {recordFixture}=await import('./game/records-fixture-v67');const testCase=q.get('records-case')||'mixed';
    for(const id of [...CHARACTERS,...FIXED_CAST.map(s=>s.id)]){
     const kinds=testCase==='empty'||testCase==='legacy'?[]:testCase==='assisted'?['assisted','story'] as const:['standard','standard','assisted','story'] as const;
     for(const [index,kind]of kinds.entries()){const snapshot=recordFixture(id,index,kind);await runRecords.append(snapshot);if(id===session.studentId&&kind==='standard')progress.recordCompletion({characterId:id,routeId:snapshot.routeId,titleId:snapshot.overall.titleId,stars:snapshot.overall.stars,score:snapshot.overall.score,chapters:snapshot.report.chapterGrades});}
    }
    if(testCase==='legacy')progress.recordCompletion({characterId:session.studentId,routeId:session.routeId,titleId:'first-day',stars:4.8,score:96});
    if(q.get('records-many')==='1')for(let i=4;i<29;i++)await runRecords.append(recordFixture(session.studentId,i));
    this.recordsStudent=session.studentId;this.recordsReturn=progress.canPractice(session.studentId)?'profile':'';this.overlay='records';this.drawUI();
   }
   else if(inspect==='leaderboard'){
    if(q.get('leaderboard-data')!=='empty'){
     const {recordFixture}=await import('./game/records-fixture-v67');const students=[...CHARACTERS,...FIXED_CAST.map(item=>item.id)] as StudentId[],skills=['shield','laser','slow','pulse','cannon','aegis','supernova','ant'] as SkillId[];
     for(const [index,id]of students.entries()){const record=recordFixture(id,index);if(index!==3)record.loadout={skill:skills[index%skills.length],victory:'victory-classic',report:record.theme};await runRecords.append(record)}
     await runRecords.append(recordFixture('U10',101,'assisted'));await runRecords.append(recordFixture('M01',102,'story'));
    }
    leaderboardClient.refreshRecords(runRecords.list());this.handleLeaderboard('leaderboard:open');
   }
   else if(inspect==='library'){
    if(q.get('cleared')!=='none')for(const id of (q.get('cleared')||'M01,U08').split(',')){if(isStudentId(id)){progress.recordCompletion({characterId:id,routeId:'admiralty',titleId:'morning-survivor',stars:3,score:65});}}
    const students=this.libraryEntries().map(entry=>entry.id);if(students.length)for(const [index,key]of (q.get('cleared-skills')||'').split(',').entries()){const skill=getSkillSafe(key);if(!skill)continue;const id=students[index%students.length];clearedLoadouts.record(id,{skill:skill.id,victory:styles.victory(id),report:styles.report as ClearedLoadout['report']},{source:'clear',completedAt:Date.now()+index,routeId:'admiralty'});}
    syncLibraryClears(progress,clearedLoadouts,runRecords,roster,styles,true);this.openLibrary();
   }
   else if(inspect==='shop'){this.openShop((q.get('tab')||'students') as ShopTab)}
   else if(inspect==='result'){session.newDay();session.bossDifficulty=parseBossDifficulty(q.get('boss-difficulty'));Object.assign(session.report,{bossDifficulty:session.bossDifficulty,bossTargetSeconds:bossDuration(session.bossDifficulty)});for(const chapter of CHAPTERS){session.rescue.complete(chapter);session.report.chapterGrades[chapter]=gradeChapter(chapter,{hits:0,remaining:20,escapeSeconds:2,energy:100,stamina:90,correctChoices:5,questions:5,survivalSeconds:bossDuration(session.bossDifficulty),bossTargetSeconds:bossDuration(session.bossDifficulty),skillAt:10,retries:0,helpGiven:2})}Object.assign(session.report,{totalTime:282,deaths:5,coinsEarned:264,energy:63,satiety:56,trainRemaining:2,checkinRemaining:27,timesPicked:1,helpGiven:2,earnedTitles:['first-day','retry-five','determined-student']});const theme=q.get('theme');if(theme&&cosmeticItem(theme)){workshop.purchaseCosmetic(theme);styles.equip(theme,session.studentId)}this.enter('result')}
   else if(inspect==='scored-journey'&&fixture){
    session.newDay();session.bossDifficulty=parseBossDifficulty(q.get('boss-difficulty'));
    const aided=q.get('assisted')==='all'?[...CHAPTERS]:(q.get('assisted')||'runner').split(',');
    for(const chapter of CHAPTERS.filter(c=>c!=='boss')){
     const assisted=aided.includes(chapter);session.rescue.complete(chapter,assisted);
     session.report.chapterGrades[chapter]=gradeChapter(chapter,{hits:0,remaining:100,escapeSeconds:2,energy:100,stamina:100,correctChoices:5,questions:5,helpGiven:2,assisted});
     session.journey.complete(chapter);session.charge.complete(chapter);
    }
    if(aided.includes('boss')&&session.bossDifficulty!=='hell')session.rescue.choose('boss',true,1);
    this.startBoss();this.boss.elapsed=this.boss.duration;this.boss.mode='won';this.finish(true);
   }
   else if(inspect==='skipped-journey'&&fixture){
    session.newDay();session.bossDifficulty='standard';
    for(const chapter of CHAPTERS.filter(c=>c!=='boss')){session.rescue.skip(chapter,1);session.journey.complete(chapter);session.charge.complete(chapter)}
    this.startBoss();this.boss.mode='lost';this.finish(false);
   }
   else if(inspect==='failure'){const chapter=(q.get('chapter')||'alarm') as ChapterId;if(q.get('practice')==='1')session.journey.startPractice(chapter);if(q.get('assist-before')==='1')session.rescue.choose(chapter,true,3);session.chapterDeaths[chapter]=Math.max(0,Number(q.get('fails')||1)-1);if(chapter==='boss'){for(const c of ['alarm','metro','runner','classroom'] as Section[])session.charge.complete(c);this.startBoss();this.boss.mode='lost'}else{this.startSection(chapter);if(chapter==='alarm')this.alarm.mode='lost';if(chapter==='metro'){this.metro.remaining=0;this.metro.mode='lost'}if(chapter==='runner')this.runner.mode='lost';if(chapter==='classroom'){this.classroom.mode='lost';this.classroom.stats.lossReason=q.get('reason')||'caught-sleep'}}this.finish(false)}
   else if(inspect==='callout'){this.startSection('classroom');this.classroom.elapsed=7.999;this.classroom.tick(.001);this.classroom.suspicion=100;this.classroom.tick(.001);this.frameEvents()}
   else if(inspect==='motion'){this.startSection('runner');this.runner.obstacles=[]}
   else if(inspect==='tutorial'){const section=q.get('section') as Section;this.showTutorial(['alarm','metro','runner','classroom'].includes(section)?section:'alarm')}else if(inspect==='boss-tutorial'){for(const section of ['alarm','metro','runner','classroom'] as Section[])session.charge.complete(section);this.enter('boss-tutorial')}else if(inspect==='sleep')this.enter('sleep');else if(inspect==='alarm'){this.startSection('alarm');if(q.get('state')==='grip'){this.alarm.streak=5;this.alarm.mode='escape';this.alarm.stage='grip'}if(q.get('state')==='press'){this.alarm.stage='press';this.alarm.stageTime=.055;this.alarm.target=630;this.alarm.x=820;this.alarm.resolved=true}}else if(inspect==='gate'||inspect==='train'){this.enter(inspect);this.phaseAge=Math.max(0,Math.min(9,Number(q.get('time')||0)));this.timeline=this.timeline.filter(e=>e.at>this.phaseAge)}else if(inspect==='metro')this.startSection('metro');else if(inspect==='boss'){for(const section of ['alarm','metro','runner','classroom'] as Section[])session.charge.complete(section);this.startBoss();this.boss.elapsed=Math.max(0,Math.min(this.boss.duration-.01,Number(q.get('time')||0)));if(isPassiveSkill(this.boss.skill)&&this.boss.elapsed>=ANT_START_SECONDS)this.boss.tick(.000001);if(q.get('skill')==='1'&&isCannonSkill(this.boss.skill)){this.boss.useSkill();this.boss.tick(.24)}else if(q.get('skill')==='1'&&!isPassiveSkill(this.boss.skill)&&!isInstantSkill(this.boss.skill)){this.boss.useSkill();this.boss.skillRemaining=2.8}}
   else if(inspect==='classroom'){
    this.startSection('classroom');this.classroom=new ClassroomModel(Number(q.get('seed')||7025));const c=this.classroom,state=q.get('state');
    if(state==='vitals'){const value=(key:string)=>{const n=Number(q.get(key)??100);return Number.isFinite(n)?Math.min(100,Math.max(0,n)):100};c.energy=value('energy');c.stamina=value('stamina');c.tick(.001);c.elapsed=Math.max(0,Math.min(50,Number(q.get('time')??4)));if(q.get('professor')==='looking'){c.elapsed=6.86;c.tick(.001)}else if(q.get('professor')==='question'){c.elapsed=7.999;c.tick(.001)}}
    if(state==='question'){c.elapsed=7.98;c.tick(.03)}
    if(state==='choice-result'||state==='choice-max'){c.elapsed=7.999;c.tick(.001);const choice=c.decision?.options.find(v=>v.increase===(state==='choice-max'?'max':50));if(choice)c.selectAction(choice.action);this.frameEvents()}
    if(state==='quiz'){c.elapsed=7.999;c.tick(.001);c.suspicion=100;c.tick(.001);c.consumeEvents()}
    if(state==='sleeping'){c.selectAction('sleep');c.elapsed=6.85}
    if(state==='low'){c.elapsed=4;c.energy=6;c.stamina=8;c.tick(.01)}
    if(state==='energy-empty'||state==='stamina-empty'){c.elapsed=7.98;c.energy=state==='energy-empty'?0:75;c.stamina=state==='stamina-empty'?0:75;c.tick(.03)}
    if(state==='recovery-energy'||state==='recovery-stamina'){c.elapsed=4;c.energy=state==='recovery-energy'?0:75;c.stamina=state==='recovery-stamina'?0:75;c.tick(.01)}
    if(state==='exhausted'){c.elapsed=4;c.energy=0;c.stamina=0;c.tick(.01)}
    if(state==='eating'){c.elapsed=4;c.stamina=60;c.energy=75;c.currentFood=(['burger','fries','cola'].includes(q.get('food')||'')?q.get('food'):'burger') as typeof c.currentFood;c.activeAction='eat';c.foodProgress=Math.max(0,Math.min(FOOD_SECONDS-.001,Number(q.get('progress')||0)));}
   }
   else if(inspect==='runner'){this.startSection('runner');const state=q.get('state');if(state==='door'||state==='puzzle'){this.runner.floor=3;this.runner.distance=RUNNER_CONFIG.lengths[3];this.runner.mode=state;if(state==='puzzle')this.runner.puzzle={pieces:[3,1,4,0,2],placed:[],selected:null}}else if(state==='corridor'){this.runner.floor=3;this.runner.distance=Number(q.get('distance')||0);this.runner.resetObstacles()}else if(state==='stairs'){this.runner.floor=Number(q.get('floor')||0);this.runner.distance=RUNNER_CONFIG.lengths[this.runner.floor];if(['sort','ip','football'].includes(q.get('stair')||''))this.runner.stairPlan[this.runner.floor]=q.get('stair') as StairType;this.runner.beginStair()}else if(state==='encounter'){const desired=q.get('game'),eventKind=q.get('event');if(desired||eventKind){for(let seed=1;seed<600;seed++){const model=new RunnerModel(seed);model.distance=2449;model.tick(.01);if(model.encounter&&(!desired||model.encounter.game===desired)&&(!eventKind||model.encounter.kind===eventKind)){this.runner=model;break}}}else{this.runner.distance=2449;this.runner.tick(.01)}const e=this.runner.encounter,stage=q.get('stage');if(e&&stage){if(['input','preview','round-result'].includes(stage)){e.stage='instructions';e.remaining=.001;this.runner.tick(.002);if(e.game==='memory')e.sequence=['KeyX','Digit2','ArrowLeft','KeyJ','Digit6'];e.stage=stage as typeof e.stage;e.remaining=stage==='preview'?2:e.game==='keys'?3:e.game==='rps'?4:Infinity}else{e.stage=stage as typeof e.stage;e.remaining=stage==='outcome'?ENCOUNTER_OUTCOME_SECONDS:stage==='story'?encounterStorySeconds(e.kind)-(q.get('turn')==='player'?encounterStorySeconds(e.kind)/2+.1:0):RUNNER_CONFIG.eventInstructionTime}}}
   }
  }}
  if(import.meta.env.DEV&&fixture&&pageQuery.get('thought')==='1'){
   const scope=pageQuery.get('thought-scope');if(['stair','incident'].includes(scope||''))this.penaltyThoughtScope=scope as PenaltyThoughtScope;
   const context=(this.phase==='runner'?'runner':this.phase==='classroom'?'classroom':this.phase==='metro'?'metro':this.phase==='boss'?'boss':'alarm') as ThoughtContext;
   this.showThought(context);this.thought.elapsed=3;
  }
  if(import.meta.env.DEV&&new URLSearchParams(location.search).get('paused')==='1')this.setPaused(true,'fixture');
  if(import.meta.env.DEV)(window as unknown as {__HKU:unknown}).__HKU={scene:this,session,registry,model:()=>this.phase==='alarm'?this.alarm:this.phase==='metro'?this.metro:this.phase==='runner'?this.runner:this.phase==='boss'?this.boss:this.classroom,resourceAudit:()=>CHARACTERS.flatMap(c=>ROUTES.map(r=>({character:c,route:r,missing:registry.filter(a=>(a.key.includes(c)||a.key==='bg-B06-'+r)&&!this.textures.exists(a.key)).map(a=>a.key)})))};
  this.bootSceneSetup=false;this.worldSceneKey=this.visualSceneKey();this.iris?.open('initial:'+this.phase);this.mountHomeGuide();
 }
 mountHomeGuide(){
  if(rehearsal||this.qa)return;
  const reviewing=fixture&&pageQuery.has('tour-case'),force=pageQuery.get('guide')==='1';
  const state=new HomeGuideState(deviceStorage,{seenBefore:reviewing?pageQuery.get('tour-case')!=='new':fixture&&!force&&!freshVisitorFixture?true:seenBeforeGuide,force,freeLook:workshop.freeLookAvailable});
  this.homeGuide=new HomeGuide(app,state,{language:()=>loc.lang,canShow:()=>this.phase==='menu'&&!this.overlay&&!this.portrait&&!this.nicknameRequired95(),onPresent:()=>{if(pageQuery.has('guide')){const url=new URL(location.href);url.searchParams.delete('guide');history.replaceState(null,'',url.pathname+url.search+url.hash)}},onStep:()=>audio.play('sfx_ui',.15),onClose:()=>audio.play('sfx_v49_page',.25)});
  this.profileGuide=new HomeGuide(app,new ProfileGuideState(deviceStorage,{freeLook:workshop.freeLookAvailable}),{language:()=>loc.lang,heading:PROFILE_GUIDE_HEADING,idPrefix:'profileGuide89',fallbackFocus:'.student-profile .profile-close',canShow:()=>this.phase==='menu'&&this.overlay==='profile'&&!this.portrait,onStep:()=>audio.play('sfx_ui',.15),onClose:()=>audio.play('sfx_v49_page',.25)});
 }
 focusProfile(){this.profileGuide?.refresh();if(!this.profileGuide?.active)ui.querySelector<HTMLButtonElement>('[data-act="profile-close"]')?.focus()}
 ensureCastTextures(id:FixedStudentId){
  const missing=registry.filter(a=>castAssetId(a.key)===id&&!this.textures.exists(a.key));
  if(!missing.length)return;
  if(this.load.isLoading()){this.castQueue=id;return;}
  this.castLoading=id;for(const a of missing)this.load.image(a.key,assetUrl(a.url));
  this.load.once('complete',()=>{this.castLoading=null;const queued=this.castQueue;this.castQueue=null;if(queued)this.ensureCastTextures(queued);if(this.phase==='menu'&&this.overlay==='library'){this.drawUI();return}if(this.phase==='menu'&&!this.syncHomeStudentSelection()){const active=document.activeElement as HTMLElement|null,action=active?.closest('.student-profile,.equipment56')?active.dataset.act:null;this.drawUI();if(action)[...ui.querySelectorAll<HTMLElement>('[data-act]')].find(node=>node.dataset.act===action)?.focus({preventScroll:true})}});this.load.start();
 }
 selectFixed(id:string,redraw=true){
  if(!isFixedStudent(id)||!roster.unlocked(id))return false;const student=fixedStudent(id)!;session.fixedId=student.id;session.characterId=student.base;session.hasChosen=true;this.homeTab='collection';roster.select(student.id);this.ensureCastTextures(student.id);if(redraw)this.drawUI();return true;
 }
 handleCollection(action:string){
  if(this.phase!=='menu')return false;
  if(action.startsWith('home-tab:')){this.homeTab=action.endsWith('collection')?'collection':'campus';this.overlay='';this.drawUI();return true}
  if(action==='cast-close'){this.overlay='';this.drawUI();return true}
  if(action.startsWith('cast-view:')){const id=action.slice(10);if(isFixedStudent(id)){if(roster.unlocked(id))this.selectHomeStudent(id);else{this.castViewed=id;this.overlay='cast-detail';this.drawUI()}}return true}
  if(action.startsWith('cast-buy:')){const id=action.slice(9);if(isFixedStudent(id)){const free=workshop.freeLookAvailable&&!workshop.owns('cast-'+id),result=workshop.purchaseFixed('cast-'+id);if(result==='bought'||result==='owned'){this.overlay='';this.selectFixed(id,false);this.showNotice(free&&result==='bought'?loc.pick(FIRST_LOOK_COPY.claimed):t('cast.bought'),3);audio.play('sfx_bonus',.65)}else this.showNotice(t('cast.funds'),3);this.drawUI()}return true}
  if(action.startsWith('cast-select:')){this.selectHomeStudent(action.slice(12) as StudentId);return true}
  if(action==='cast-skills'||action.startsWith('cast-skills:')){this.openShop('skills');return true;}
  if(false){const id=action.startsWith('cast-skills:')?action.slice(12) as StudentId:session.studentId;if(roster.unlocked(id)){this.skillStudent=id;this.overlay='skillshop';this.drawUI()}return true}
  if(action.startsWith('cast-skill-buy:')){const skill=action.slice(15) as SkillId,result=workshop.purchaseFixed('skill-'+skill);if(result==='bought'||result==='owned'){roster.equip(this.skillStudent,skill);audio.play('sfx_bonus',.65)}else this.showNotice(t('cast.funds'),3);this.drawUI();return true}
  if(action.startsWith('cast-equip:')){roster.equip(this.skillStudent,action.slice(11) as SkillId);audio.play('sfx_correct',.5);this.drawUI();return true}
  return false;
 }
 syncHomeStudentSelection(){
  const menu=ui.querySelector<HTMLElement>('.menu');if(this.phase!=='menu'||this.overlay||!menu)return false;
  for(const card of menu.querySelectorAll<HTMLElement>('.student-card56')){
   const face=card.querySelector<HTMLButtonElement>('.card-select56'),id=studentFromCardAction(face?.dataset.act||'');if(!face||!id)continue;
   const selected=session.hasChosen&&session.studentId===id,cleared=progress.canPractice(id);card.classList.toggle('selected',selected);face.setAttribute('aria-pressed',String(selected));
   const badge=face.querySelector<HTMLElement>('.selected-tag');if(badge)badge.textContent=cleared?'✧ '+t(selected?'profile.badge':'profile.cleared'):selected?'✓ '+t('choose'):'';
  }
  const selected=session.hasChosen&&(this.homeTab==='collection'?!!session.fixedId:!session.fixedId),hint=menu.querySelector<HTMLElement>('.selection-label>small'),start=menu.querySelector<HTMLButtonElement>('[data-act="start"]');
  if(hint)hint.textContent=workshop.freeLookAvailable?this.trialHomeLabel():t(selected&&progress.canPractice(session.studentId)?'profile.hint':this.homeTab==='collection'?'cast.hint':'equal');
  if(start){start.disabled=!selected||!!this.castLoading;start.textContent=t(this.castLoading?'cast.preparing':'start')+(selected?' · '+studentName():'')}
  this.homeGuide?.refresh();return true;
 }
 selectHomeStudent(id:StudentId,activation:'click'|'dblclick'='click'){
  if(this.phase!=='menu'||!roster.unlocked(id))return;const patch=!this.overlay,previousTab=this.homeTab;this.overlay='';
  if(isFixedStudent(id))this.selectFixed(id,false);else if(CHARACTERS.includes(id as CharacterId)){session.fixedId=null;session.characterId=id as CharacterId;session.hasChosen=true;this.homeTab='campus';roster.select(id)}else return;
  if(opensStudentPassport(id,progress.canPractice(id),activation)){this.overlay='profile';this.drawUI();this.focusProfile()}
  else if(!patch||previousTab!==this.homeTab||!this.syncHomeStudentSelection())this.drawUI();
 }
 handleEquipment(action:string){
  if(action==='my-gear'||action.startsWith('gear:')){if(this.phase!=='menu')return true;const id=action==='my-gear'?(session.hasChosen?session.studentId:'M01'):action.slice(5) as StudentId;if(!roster.unlocked(id))return true;this.equipment=new EquipmentState(id);this.gearReturnAction=action;this.gearReturnOverlay=this.overlay==='profile'?'profile':'';this.overlay='equipment';this.clearInput();this.drawUI();ui.querySelector<HTMLButtonElement>('[data-act="gear-close"]')?.focus();return true}
  if(!action.startsWith('gear-'))return false;if(this.phase!=='menu'||this.overlay!=='equipment')return true;
  if(action==='gear-close'){this.overlay=this.gearReturnOverlay;this.gearReturnOverlay='';this.drawUI();ui.querySelector<HTMLButtonElement>(`${this.overlay==='profile'?'.student-profile ':''}[data-act="${this.gearReturnAction}"]`)?.focus();return true}
  const changed=applyEquipmentAction(this.equipment,action,roster,styles);if(changed){audio.play(action.startsWith('gear-tab:')||action.startsWith('gear-student:')?'sfx_v49_page':'sfx_v49_equip',.4)}this.drawUI();return true;
 }
 menuHTML(){
  const collection=this.homeTab==='collection',selected=session.hasChosen&&(collection?!!session.fixedId:!session.fixedId),home=homeScene(styles.home),libraryOpen=this.libraryUnlocked(),libraryName=loc.pick({en:'Games & Chapters',zh:'游戏与章节'}),libraryLockNote=loc.pick({en:'Complete one full run to unlock Games & Chapters.',zh:'任意人物完整通关一次，即可解锁游戏与章节。'});
  return `<div class="menu-veil home-veil-${home}"></div>${homeAtmosphereHTML(home)}${this.tools(false)}<main class="menu"><div class="eyebrow">${t('morning')}</div><h1>HKU <span>Survival Simulator</span></h1>${loc.lang==='zh'?'<div class="chinese-brand">港大生存模拟器</div>':''}<p class="tagline">${t('tagline')}</p><div class="home-student-tabs"><div><button class="home-tab ${collection?'':'chosen'}" data-act="home-tab:campus">${t('cast.original')}</button><button class="home-tab ${collection?'chosen':''}" data-act="home-tab:collection">${t('cast.library')} <small>${FIXED_CAST.filter(s=>roster.unlocked(s.id)).length}/10</small></button></div><button class="button secondary create-student ${workshop.freeLookAvailable?'first-look-shop64':''}" data-act="shop">${t('shop.open')}${homeShopReminderHTML95(workshop.freeLookAvailable,this.shop.notices)}</button><button class="button secondary create-student owned-gear56" data-act="my-gear">${t('gear.open')}</button>${btn('leaderboard:open',loc.pick({en:'Leaderboard',zh:'排行榜'}),'secondary create-student leaderboard-entry82')}<span class="coin-chip">◉ <small>${t('shop.coins')}</small> <b>${workshop.coinsText}</b></span></div><div class="selection-label"><strong>${t('selectStudent')}</strong><small id="homeTrialClock75">${workshop.freeLookAvailable?this.trialHomeLabel():t(selected&&progress.canPractice(session.studentId)?'profile.hint':collection?'cast.hint':'equal')}</small></div>${collection?castLibraryHTML(workshop,roster,session.hasChosen?session.studentId:null,loc,art,id=>progress.canPractice(id)):`<div class="students">${CHARACTERS.map((c,i)=>renderStudentCard({id:c,index:i,selected:selected&&session.characterId===c,cleared:progress.canPractice(c),loc,art,roster})).join('')}</div>`}<div class="route-row"><div class="route-heading"><strong>${t('selectRoute')}</strong><small>${t('simulated')}</small></div>${ROUTES.map(r=>`<button class="route-card ${session.routeId===r?'selected':''}" data-act="route:${r}">${art(r==='admiralty'?'bg-B07':'bg-B09')}<span><b>${t(r)}</b><small>${t(r+'.detail')}</small></span><i>${session.routeId===r?'✓':'○'}</i></button>`).join('')}</div><div class="menu-bottom"><span>${this.refundNotice?t('cast.refund',{n:this.refundNotice}):this.welcomeNotice?t('coins.welcome',{n:this.welcomeNotice}):''}<small>${t(workshop.persistent?'cast.local':'profile.unavailable')}</small></span>${btn('library:open',(libraryOpen?'':'<span class="library-lock81" aria-hidden="true"><svg viewBox="0 0 20 22" width="14" height="16" focusable="false"><path d="M5 9V6a5 5 0 0 1 10 0v3"/><rect x="2" y="9" width="16" height="11" rx="3"/><path d="M10 13v3"/></svg></span>')+html(libraryName),'secondary library-entry80',libraryOpen?'':`disabled title="${html(libraryLockNote)}" aria-label="${html(libraryName+' · '+libraryLockNote)}"`)}${btn('album',t('album.open'),'secondary album-entry')}${btn('start',t(this.castLoading?'cast.preparing':'start')+(selected?' · '+html(studentName()):''),'primary large',selected&&!this.castLoading?'':'disabled')}</div></main>`;
 }

 clearInput(){if(this.dalgonaPointer){try{this.dalgonaPointer.board.releasePointerCapture(this.dalgonaPointer.id)}catch{}this.dalgonaPointer=null;this.runner.endDalgonaTrace()}this.held.clear();this.touchHeld.clear();this.pieceDrag?.node?.remove();this.pieceDrag=null;this.runner.setBalanceDirection(0);this.trainingEmbed?.send('clear-input')}
 bindInput(){
  window.addEventListener('keydown',e=>{
   if(!e.repeat)audio.input();
   if(this.nicknameRequired95()){
    if(e.code==='Escape'){e.preventDefault();return}
    if(e.code==='Tab'){const nodes=[...ui.querySelectorAll<HTMLElement>('.nickname-gate95 button:not(:disabled),.nickname-gate95 input')],at=nodes.indexOf(document.activeElement as HTMLElement);if(nodes.length){e.preventDefault();nodes[at<0?(e.shiftKey?nodes.length-1:0):(at+(e.shiftKey?-1:1)+nodes.length)%nodes.length].focus()}return}
    if(e.code==='Enter'&&!e.repeat&&!e.isComposing&&((document.activeElement as HTMLElement|null)?.id==='nicknameInput95'||(document.activeElement as HTMLElement|null)?.dataset.act==='nickname:submit')){e.preventDefault();this.handle('nickname:submit')}return;
   }
   if(this.iris?.active&&e.code!=='Escape'){e.preventDefault();return}
   if(['profile','album','cast-detail','skillshop','shop','equipment','records','settings','library','leaderboard'].includes(this.overlay)){
    if(e.code==='Escape'){e.preventDefault();this.handle(this.overlay==='leaderboard'?'leaderboard:close':this.overlay==='library'?'library:close':this.overlay==='settings'?'settings':this.overlay==='records'?'records-close':this.overlay==='album'?'album-close':this.overlay==='profile'?'profile-close':this.overlay==='shop'?'shop-close':this.overlay==='equipment'?'gear-close':'cast-close');return}
    if(e.code==='Tab'){const nodes=[...ui.querySelectorAll<HTMLElement>('.student-profile button:not(:disabled),.achievement-album button:not(:disabled),.cast-detail button:not(:disabled),.fixed-skill-shop button:not(:disabled),.campus-shop button:not(:disabled),.equipment56 button:not(:disabled),.records-panel67 button:not(:disabled),.records-detail67 button:not(:disabled),.rr-legacy67 button:not(:disabled),.settings-panel button:not(:disabled),.settings-panel input:not(:disabled),.minigame-library80 button:not(:disabled),.leaderboard82 button:not(:disabled),.leaderboard82 input:not(:disabled)')],at=nodes.indexOf(document.activeElement as HTMLElement);if(nodes.length){e.preventDefault();nodes[at<0?(e.shiftKey?nodes.length-1:0):(at+(e.shiftKey?-1:1)+nodes.length)%nodes.length].focus()}return}
   }
   if(this.overlay==='leaderboard'){if(e.code==='Enter'&&!e.repeat&&!e.isComposing&&(document.activeElement as HTMLElement|null)?.id==='leaderboardNickname82'){e.preventDefault();this.handle('leaderboard:nickname-save')}return;}
   if(this.overlay==='equipment'||this.overlay==='settings'||this.overlay==='library')return;
   if(this.phase==='menu'&&!this.overlay&&!this.paused&&!this.portrait&&e.altKey&&e.code==='Enter'){const face=(document.activeElement as HTMLElement|null)?.closest<HTMLElement>('[data-card-passport-id]'),id=studentFromCardAction(face?.dataset.act||'');if(id){e.preventDefault();if(!e.repeat)this.selectHomeStudent(id,'dblclick');return}}
   if(e.code==='Space'&&(this.phase==='tutorial'||this.phase==='boss-tutorial')){
    e.preventDefault();
    const editable=!!(e.target as HTMLElement|null)?.closest('input,textarea,select,[contenteditable]:not([contenteditable="false"])');
    const action=tutorialStartAction97({phase:this.phase,paused:this.paused,portrait:this.portrait,overlay:this.overlay,transitioning:!!this.iris?.active,ended:this.endShown,story:!!this.story,editable},e.code);
    if(action&&!e.repeat&&!this.held.has(e.code)){this.held.add(e.code);this.handle(action)}return;
   }
   const focusedIncidentButton=(document.activeElement as HTMLElement|null)?.closest<HTMLButtonElement>('button[data-act]');
   if(this.phase==='runner'&&!this.overlay&&!this.paused&&!this.portrait&&!this.endShown&&this.runner.mode==='encounter'&&['Enter','Space'].includes(e.code)&&focusedIncidentButton&&ui.contains(focusedIncidentButton)&&/^(?:pairs:|needle-)/.test(focusedIncidentButton.dataset.act||'')){
    e.preventDefault();if(!e.repeat&&!focusedIncidentButton.disabled)focusedIncidentButton.click();return;
   }
   if(this.activePhase()&&!this.overlay&&(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space'].includes(e.code)||e.code==='Enter'&&!this.paused))e.preventDefault();
   if(e.repeat||this.held.has(e.code))return;
   this.held.add(e.code);
   if(this.overlay==='records'){if(e.code==='Escape')this.handle('records-close');return}
   if(e.code==='Escape'){if(rehearsal)this.postTraining('pause');else this.togglePause();return}if(this.paused||this.portrait)return;
   this.gameKey(e.code);
  });
  window.addEventListener('keyup',e=>{this.held.delete(e.code);this.trainingEmbed?.key(e.code,false)});
  window.addEventListener('storage',e=>{if(rehearsal||fixture)return;if(e.key===DEVICE_PROGRESS_KEY||e.key===WORKSHOP_KEY||e.key===ROSTER_KEY||e.key===COSMETIC_KEY||e.key===CLEARED_LOADOUTS_KEY){progress.reload();clearedLoadouts.reload();workshop.reload();roster.reload();styles.reload();if(this.phase==='menu'){workshop.syncMilestones(progress.getAll());this.drawUI()}}});
  window.addEventListener('storage',e=>{if(rehearsal||fixture||e.key!==LEADERBOARD_PROFILE_KEY)return;leaderboardClient.reloadProfile();if(this.phase==='menu'){if(this.overlay==='leaderboard')this.leaderboard.nicknameDraft=leaderboardClient.snapshot().profile.nickname||'';this.drawUI()}});
  window.addEventListener('blur',()=>{if(rehearsal){this.clearInput();return}if(this.trainingEmbed&&document.activeElement===this.trainingEmbed.frame){this.held.clear();return}if(this.activePhase())this.setPaused(true,'away');this.clearInput()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&this.activePhase())this.setPaused(true,'away')});
  const moveBoss=(e:PointerEvent)=>{if(this.phase!=='boss'||this.paused||this.portrait||this.endShown||this.iris?.active|| (e.target as HTMLElement).closest('button'))return;const box=app.getBoundingClientRect();this.boss.moveTo((e.clientX-box.left)/box.width*1280,(e.clientY-box.top)/box.height*720);if(rehearsal&&this.trainingMode==='play')this.trainingCoach.clear()};
  app.addEventListener('pointermove',moveBoss);app.addEventListener('pointerdown',moveBoss);
  const release=()=>this.touchHeld.clear();window.addEventListener('pointerup',release);window.addEventListener('pointercancel',release);
  ui.addEventListener('click',e=>{const target=(e.target as HTMLElement).closest<HTMLElement>('[data-act]');if(!target||target.hasAttribute('disabled'))return;const a=target.dataset.act!;if(a.startsWith('piece:')&&performance.now()<this.dragSuppressUntil)return;if(!pointerActionAllowed(a,this.phase,this.classroom.professor==='question'))return;if(e.detail!==0)audio.input();if(rehearsal)this.trainingCoach.clear();this.handle(a)});
  ui.addEventListener('dblclick',e=>{if(this.nicknameRequired95()||this.phase!=='menu'||this.overlay||this.paused||this.portrait||this.iris?.active)return;const face=(e.target as HTMLElement).closest<HTMLElement>('.card-select56[data-card-passport-id]'),id=studentFromCardAction(face?.dataset.act||'');if(!face||!id||face.hasAttribute('disabled'))return;e.preventDefault();this.selectHomeStudent(id,'dblclick')});
  ui.addEventListener('pointerdown',e=>{const button=(e.target as HTMLElement).closest<HTMLElement>('[data-balance]');if(button&&this.phase==='runner'&&!this.paused){this.touchHeld.add(Number(button.dataset.balance)>0?'balance-right':'balance-left');e.preventDefault();audio.input()}});
  const cookiePoint=(board:Element,e:PointerEvent)=>{const b=board.getBoundingClientRect();return{x:(e.clientX-b.left)/b.width*340,y:(e.clientY-b.top)/b.height*300}};
  ui.addEventListener('pointerdown',e=>{const board=(e.target as Element).closest('[data-dalgona-board]');if(!board||e.button!==0||!e.isPrimary||this.dalgonaPointer||this.phase!=='runner'||this.paused||this.portrait||this.endShown||this.runner.encounter?.game!=='dalgona')return;e.preventDefault();const p=cookiePoint(board,e);if(this.runner.startDalgonaTrace(p.x,p.y)){this.dalgonaPointer={id:e.pointerId,board};board.setPointerCapture(e.pointerId);audio.input()}});
  window.addEventListener('pointermove',e=>{const d=this.dalgonaPointer;if(!d||d.id!==e.pointerId||this.paused||this.portrait)return;if((e.buttons&1)===0){endCookie(e);return}const p=cookiePoint(d.board,e);this.runner.moveDalgonaTrace(p.x,p.y)});
  const endCookie=(e:PointerEvent)=>{const d=this.dalgonaPointer;if(!d||d.id!==e.pointerId)return;this.dalgonaPointer=null;this.runner.endDalgonaTrace();try{d.board.releasePointerCapture(e.pointerId)}catch{}};
  window.addEventListener('pointerup',endCookie);window.addEventListener('pointercancel',endCookie);
  ui.addEventListener('pointerdown',e=>{const piece=(e.target as HTMLElement).closest<HTMLElement>('[data-piece]');if(!piece||this.phase!=='runner'||this.runner.mode!=='puzzle'||this.paused)return;e.preventDefault();this.pieceDrag={id:Number(piece.dataset.piece),attempt:session.attemptId,startX:e.clientX,startY:e.clientY,node:null,source:piece}});
  window.addEventListener('pointermove',e=>{const d=this.pieceDrag;if(!d||this.paused||d.attempt!==session.attemptId)return;if(!d.node&&Math.hypot(e.clientX-d.startX,e.clientY-d.startY)>6){const rect=d.source.getBoundingClientRect();d.node=d.source.cloneNode(true) as HTMLElement;d.node.classList.add('puzzle-drag-ghost');d.node.style.width=rect.width+'px';d.node.style.height=rect.height+'px';d.node.style.setProperty('--u',app.clientWidth/1280+'px');document.body.append(d.node);audio.input()}if(d.node){const rect=d.source.getBoundingClientRect();d.node.style.left=e.clientX-rect.width/2+'px';d.node.style.top=e.clientY-rect.height/2+'px';ui.querySelectorAll('.puzzle-slot').forEach(n=>n.classList.remove('drag-over'));document.elementFromPoint(e.clientX,e.clientY)?.closest('.puzzle-slot:not(.placed)')?.classList.add('drag-over')}});
  const finishPieceDrag=(e:PointerEvent,cancel=false)=>{const d=this.pieceDrag;if(!d)return;this.pieceDrag=null;d.node?.remove();ui.querySelectorAll('.puzzle-slot').forEach(n=>n.classList.remove('drag-over'));if(d.node){this.dragSuppressUntil=performance.now()+250;if(!cancel&&d.attempt===session.attemptId&&!this.paused&&this.runner.mode==='puzzle'){const slot=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('[data-slot]:not(.placed)');if(slot){this.runner.selectPiece(d.id);this.runner.placePiece(Number(slot.dataset.slot));audio.input();this.drawUI()}}}};
  window.addEventListener('pointerup',e=>finishPieceDrag(e));window.addEventListener('pointercancel',e=>finishPieceDrag(e,true));
  ui.addEventListener('input',e=>{if((e.target as HTMLInputElement).id==='nicknameInput95'){this.nickname95.draft=(e.target as HTMLInputElement).value;this.nickname95.error=null;return}if((e.target as HTMLInputElement).id==='leaderboardNickname82'){this.leaderboard.nicknameDraft=(e.target as HTMLInputElement).value;this.leaderboard.nicknameError=null;return}if((e.target as HTMLInputElement).id==='volume'){volume=Number((e.target as HTMLInputElement).value);audio.setVolume(volume);safeSet('hku-volume',String(volume))}});
  const resize=()=>{const width=app.clientWidth;app.style.setProperty('--u',`${width/1280}px`);const isPortrait=!rehearsal&&window.innerWidth<window.innerHeight&&window.innerWidth<900;if(isPortrait!==this.portrait){this.portrait=isPortrait;if(isPortrait&&this.activePhase())this.setPaused(true,'rotate');this.drawUI()}};
  window.addEventListener('resize',resize);resize();
 }
 gameKey(code:string){
  if(this.story){if(code==='Enter'||code==='Space')this.skipStory();return}
  if(this.phase==='tutorial'||this.phase==='boss-tutorial'){this.trainingEmbed?.key(code,true);return}
  if(rehearsal){if(this.trainingMode==='demo')return;this.trainingCoach.input(code,this.trainingCue())}
  const mapped=gameplayControl97(code,handMode97.mode,this.phase);if(mapped===null)return;code=mapped;
  if(this.phase==='runner')this.runnerInput(code);
  if(this.phase==='alarm'&&['ArrowLeft','KeyA','ArrowRight','KeyD'].includes(code))this.alarm.escapeTap(['ArrowLeft','KeyA'].includes(code)?'left':'right');
  if(this.phase==='boss'&&code==='KeyQ')this.boss.useSkill();
  if(this.phase==='classroom'){
   if(this.classroom.mode==='quiz'&&/^Digit[1-4]$/.test(code)){const q=this.classroom.quiz;if(q)this.answerQuestion(q.choices[Number(code.slice(-1))-1].id)}
   else if(code==='KeyZ')this.classroom.selectAction('sleep');
   else if(code==='KeyE')this.classroom.selectAction('eat');
   else if(/^Digit[1-6]$/.test(code))this.classroom.selectAction(actionIds[Number(code.slice(-1))-1]);
  }
 }
 postTraining(type:string,data:Record<string,unknown>={}){if(rehearsal&&window.parent!==window)window.parent.postMessage({channel:'hku-training-child',type,...data},location.origin)}
 bindTrainingMessages(){window.addEventListener('message',e=>{
  if(e.origin!==location.origin||e.source!==window.parent||e.data?.channel!=='hku-training-parent')return;const d=e.data;
  if(d.type==='preferences'){
   if((d.mode==='demo'||d.mode==='play')&&d.mode!==this.trainingMode){this.trainingMode=d.mode;this.restartTraining()}
   const lang=d.lang==='zh'?'zh':'en',changed=loc.lang!==lang,wasPaused=this.paused;loc.setLanguage(lang);safeSet('hku-muted',String(!!d.muted));audio.setVolume(Number.isFinite(Number(d.volume))?Number(d.volume):.58);audio.setMuted(!!d.muted);this.paused=!!d.paused;this.clearInput();if(this.paused)audio.pause();else audio.resume();if(changed||wasPaused!==this.paused)this.drawUI();
  }else if(d.type==='restart'){this.trainingMode=d.mode==='play'?'play':'demo';this.restartTraining()}
  else if(d.type==='clear-input')this.clearInput();
  else if(d.type==='stop'){this.paused=true;this.clearInput();audio.stopAll()}
  else if(d.type==='key'&&/^(Key[A-Z]|Digit[0-9]|Arrow(Left|Right|Up|Down)|Space|Enter|Escape)$/.test(d.code)){
   if(!d.down){this.held.delete(d.code);return}if(d.code==='Escape'){this.postTraining('pause');return}if(this.paused||this.endShown||this.held.has(d.code))return;this.held.add(d.code);audio.input();this.gameKey(d.code);
  }
 });}
 restartTraining(){
  if(!rehearsal)return;this.trainingCoach=new TrainingCoach();this.trainingPilot=new QAPilot();this.trainingWon=false;this.trainingLoopAge=0;this.trainingCueKey='';this.paused=false;
  if(rehearsal==='boss'){for(const section of ['alarm','metro','runner','classroom'] as Section[])session.charge.complete(section);this.startBoss()}else this.startSection(rehearsal);
  audio.setMuted(safeGet('hku-muted','false')==='true');this.postTraining('state',{chapter:rehearsal,mode:this.trainingMode,elapsed:0,ended:false});
 }
 mountTraining(){
  if(rehearsal)return;const chapter=this.phase==='boss-tutorial'?'boss':this.section;
  this.trainingEmbed=new TrainingEmbed(ui,chapter,{student:session.studentId,character:session.characterId,route:session.routeId,skill:session.skill.id,bossDifficulty:session.bossDifficulty},{lang:loc.lang,muted:audio.muted,volume,paused:this.paused,handMode:handMode97.mode},data=>{app.dataset.trainingState=JSON.stringify(data)}, {url:path,sound:(key,level)=>audio.play(key,level),stopSound:key=>audio.stopEffect(key),image:key=>this.textures.exists(key)?this.textures.get(key).getSourceImage() as HTMLImageElement:null,pose:heroKey,scale:key=>{const m=key.match(/^v50-(U\d\d|M01|M02|F01|F02)-run/);return m?motionScale[m[1]]||1:1}});this.syncTrainingShell();
 }
 syncTrainingShell(){
  const embed=this.trainingEmbed;if(!embed)return;const chapter=this.phase==='boss-tutorial'?'boss':this.section;
  if(ui.dataset.trainingLang!==loc.lang||ui.dataset.trainingHandMode!==handMode97.mode){const template=document.createElement('div');template.innerHTML=trainingHTML(chapter,loc,session.bossDifficulty,session.skill.id,handMode97.mode);for(const selector of ['.training-story','.training-preview header','.training-preview footer']){const current=ui.querySelector(selector),fresh=template.querySelector(selector);if(current&&fresh)current.replaceWith(fresh)}ui.dataset.trainingLang=loc.lang;ui.dataset.trainingHandMode=handMode97.mode}
  const tools=document.getElementById('trainingTools');if(tools)tools.innerHTML=this.tools();
  const overlays=document.getElementById('trainingOverlays');if(overlays)overlays.innerHTML=(this.paused?this.pauseHTML():'')+(this.portrait?`<div class="portrait-overlay"><div class="rotate-symbol">↻</div><h2>${t('rotateTitle')}</h2></div>`:'');
  embed.sync({lang:loc.lang,muted:audio.muted,volume,paused:this.paused||this.portrait,handMode:handMode97.mode});
 }
 trainingCue():TrainingCue{
  const cue=(id:string,en:string,zh:string,keys:string[],x=875,y=300,wait=false,point?:{x:number;y:number}):TrainingCue=>({id,en:controlCopy97(en,this.phase==='boss'?'boss':this.section),zh:controlCopy97(zh,this.phase==='boss'?'boss':this.section),keys:keys.map(key=>trainingControlsCode97(key,this.phase==='boss'?'boss':this.section,handMode97.mode)),x,y,wait,point});
  if(this.phase==='alarm'){
   const a=this.alarm;if(a.mode==='escape'||a.mode==='escape-jump')return cue('grip','ALTERNATE — fill the ring','左右交替，填满圆环',['ArrowLeft','ArrowRight'],1000,265,true);
   return cue('dodge',a.warningLocked?'MOVE!':'Follow the shadow…',a.warningLocked?'快躲！':'留意阴影……',['KeyA','KeyD'],965,390,a.warningLocked,{x:a.target,y:630});
  }
  if(this.phase==='metro')return cue('walk','Reach the open door','挤进打开的车门',['KeyW','KeyA','KeyS','KeyD'],760,105,true,{x:this.metro.x,y:this.metro.y-80});
  if(this.phase==='runner'){
   const r=this.runner;
   const encounterCue=runnerEncounterCue(r);if(encounterCue)return encounterCue;
   if(r.mode==='escalator'){
    if(r.stairType==='sort')return cue('sort','Click two pictures to swap, then Check Order','鼠标点击两张图片交换，再点检查顺序',['Digit1','Digit2','Digit3','Digit4','Digit5','Enter'],660,650,true);
    return cue(r.stairType,'Choose an answer · wrong = +1s at the door','选择答案，答错在门禁罚1秒',['Digit1','Digit2','Digit3','Digit4'],690,650,true);
   }
   if(r.mode==='puzzle')return cue('puzzle',r.puzzle.selected===null?'Drag a piece, or click it then its matching slot':'Click the matching face slot',r.puzzle.selected===null?'拖动碎片，或先点击碎片再点对应位置':'点击人脸上对应的位置',['Digit1','Digit2','Digit3','Digit4','Digit5'],1000,350,true,{x:640,y:240});
   if(['door','loading','scanning'].includes(r.mode))return cue('door','Your answers decided this wait.','门禁只结算答错的罚时。',[],880,650);
   const obstacle=r.obstacles.find(o=>!o.hit&&o.x>r.distance);
   return cue('jump','JUMP over the obstacle','看准障碍，跳！',['Space'],790,430,!!obstacle&&obstacle.x-r.distance<550&&r.y===0);
  }
  if(this.phase==='classroom'){
   const c=this.classroom;if(c.mode==='quiz')return cue('quiz','Choose the marketing answer','选对营销题，自救继续',['Digit1','Digit2','Digit3','Digit4'],1015,690,true);
   if(c.professor==='question')return cue('reaction','Watch these three classmates','观察旁边三位同学',['Digit1','Digit2','Digit3','Digit4','Digit5','Digit6'],900,345,true,{x:800,y:485});
   if(c.professor==='looking')return cue('turn',c.activeAction==='sleep'||c.activeAction==='eat'?'STOP before he sees you!':'He is turning… stay alert.',c.activeAction==='sleep'||c.activeAction==='eat'?'快停下！别被看见！':'教授转身了，注意观察。',c.activeAction==='sleep'?['KeyZ']:c.activeAction==='eat'?['KeyE']:[],905,330);
   if(c.blockedActions.length)return cue('low','Low energy or stamina locks options · Z / E restores','精力或体力太低，会锁选项 · Z／E补充',['KeyZ','KeyE'],895,325);
   if(c.energy<c.stamina||c.activeAction==='sleep')return cue('sleep','Z sleep / wake · E eat / stop','Z睡觉／醒来 · E吃东西／放下',['KeyZ','KeyE'],900,325,false,{x:253,y:535});
   return cue('food','E eat / stop · Z sleep / wake','E吃东西／放下 · Z睡觉／醒来',['KeyE','KeyZ'],900,325,false,{x:253,y:535});
  }
  if(isCannonSkill(this.boss.skill))return cue('boss','Q fires a vertical cannon · 3 shells · no cooldown','Q发射垂直炮轰 · 3发炮弹 · 无冷却',['Mouse','KeyQ'],675,145,true,{x:this.boss.x,y:this.boss.y-128});
  if(isPassiveSkill(this.boss.skill))return cue('boss','Move through the gaps · Ant shrinks automatically after 10s','鼠标走位穿过夹缝 · 10秒后自动微缩',['ArrowLeft','ArrowRight','Mouse'],675,145,true,{x:this.boss.x,y:this.boss.y-this.boss.avatar.height-12});
  return cue('boss',`Dodge the falling work · Q twice · ${BOSS_SKILL_COOLDOWN}s CD`,`避开作业 · Q可用两次 · 冷却${BOSS_SKILL_COOLDOWN}秒`,['ArrowLeft','ArrowRight','Mouse','KeyQ'],675,145,true,{x:this.boss.x,y:this.boss.y-110});
 }
 drawTrainingCue(){
  if(!rehearsal)return;let node=document.getElementById('trainingCue');if(!node){node=document.createElement('div');node.id='trainingCue';node.className='live-coach';ui.append(node);this.trainingCueKey=''}node.classList.toggle('hidden',this.endShown||this.paused);
  const cue=this.trainingCue(),waiting=!!this.trainingCoach.waiting,key=cue.id+'|'+cue.en+'|'+cue.zh+'|'+cue.keys.join()+'|'+loc.lang+'|'+waiting+'|'+this.trainingMode;
  node.style.left=cue.x/1280*100+'%';node.style.top=cue.y/720*100+'%';node.classList.toggle('coach-waiting',waiting);
  if(key!==this.trainingCueKey){this.trainingCueKey=key;node.innerHTML=`<small>${this.trainingMode==='demo'?'▶ DEMO':waiting?'⌨': '0.7×'}</small><b>${html(loc.pick(cue))}</b><div>${cue.keys.map(k=>`<kbd data-key="${k}">${keyLabel(k)}</kbd>`).join('')}</div>`}
  for(const cap of node.querySelectorAll<HTMLElement>('[data-key]'))cap.classList.toggle('pressed',this.held.has(cap.dataset.key!)||this.trainingMode==='demo'&&Math.floor(this.phaseAge*3)%Math.max(1,cue.keys.length)===cue.keys.indexOf(cap.dataset.key!));
  let marker=document.getElementById('trainingPointer');if(!marker){marker=document.createElement('div');marker.id='trainingPointer';marker.className='training-pointer';marker.textContent='↓';ui.append(marker)}marker.classList.toggle('hidden',!cue.point||this.endShown||this.paused);if(cue.point){marker.style.left=cue.point.x/1280*100+'%';marker.style.top=cue.point.y/720*100+'%'}
 }
 openShop(tab:ShopTab='students'){this.shop.notices.open(tab);this.shop.tab=tab;this.shop.select(session.studentId);this.shopNotice='';this.overlay='shop';audio.play('sfx_v49_page',.5);this.drawUI()}
 handleShop(a:string){
  if(a==='shop'&&this.phase==='menu'){this.openShop();return true}
  if(!a.startsWith('shop-'))return false;if(this.phase!=='menu')return true;
  if(a==='shop-close'){this.overlay='';this.drawUI();audio.play('sfx_v49_page',.4);return true}
  if(this.overlay!=='shop')return true;
  if(a.startsWith('shop-tab:')){this.shop.tab=a.slice(9) as ShopTab;this.shop.notices.visitTab(this.shop.tab);this.shop.pose='idle';this.shop.previewStyle=null;this.shop.previewSkill=null;this.shop.previewRemaining=0;this.shopNotice='';audio.play('sfx_v49_page',.4)}
  else if(a.startsWith('shop-view:')){const id=a.slice(10) as StudentId;if(ALL_STUDENTS.includes(id)){this.shop.select(id);audio.play('sfx_v49_notify',.25)}}
  else if(a.startsWith('shop-preview-skill:')){const id=a.slice(19) as SkillId;if(getSkillSafe(id)){this.shop.trySkill(id);this.playEquippedSkill(id)}}
  else if(a.startsWith('shop-buy-student:')){const id=a.slice(17) as StudentId;if(isFixedStudent(id)){const free=workshop.freeLookAvailable&&!workshop.owns('cast-'+id),result=workshop.purchaseFixed('cast-'+id);this.shopNotice=free&&result==='bought'?loc.pick(FIRST_LOOK_COPY.claimed):t(result==='insufficient'?'shop.notEnough':'shop.unlocked');audio.play(result==='insufficient'?'sfx_wrong':'sfx_v49_unlock',.6)}}
  else if(a.startsWith('shop-use-student:')){const id=a.slice(17) as StudentId;if(roster.unlocked(id)){if(isFixedStudent(id))this.selectFixed(id,false);else{session.fixedId=null;session.characterId=id as CharacterId;session.hasChosen=true;roster.select(id)}this.shopNotice=t('shop.saved');audio.play('sfx_v49_equip',.5)}}
  else if(a.startsWith('shop-buy-skill:')){const id=a.slice(15) as SkillId;if(getSkillSafe(id)){const result=workshop.purchaseFixed('skill-'+id);this.shopNotice=t(result==='insufficient'?'shop.notEnough':'shop.unlocked');audio.play(result==='insufficient'?'sfx_wrong':'sfx_v49_unlock',.6);if(result==='bought'||result==='owned'){if(roster.equip(this.shop.student,id))this.playEquippedSkill(id);this.shop.trySkill(id)}}}
  else if(a.startsWith('shop-equip-skill:')){const id=a.slice(17) as SkillId;if(roster.equip(this.shop.student,id)){this.shop.trySkill(id);this.playEquippedSkill(id);this.shopNotice=t('shop.saved')}else this.shopNotice=t('shop.unlockStudent')}
  else if(a.startsWith('shop-preview-style:')){const id=a.slice(19),item=cosmeticItem(id);if(item){this.shop.previewStyle=id;if(item.category==='victory')this.shop.pose='victory';audio.play(item.category==='victory'?'sfx_v49_victory':'sfx_v49_page',.5)}}
  else if(a.startsWith('shop-buy-style:')){const id=a.slice(15),result=workshop.purchaseCosmetic(id);this.shopNotice=t(result==='insufficient'?'shop.notEnough':'shop.unlocked');if(result==='bought'||result==='owned'){styles.equip(id,this.shop.student);this.shop.previewStyle=id;if(cosmeticItem(id)?.category==='victory')this.shop.pose='victory';audio.play('sfx_v49_unlock',.6)}else audio.play('sfx_wrong',.45)}
  else if(a.startsWith('shop-equip-style:')){const id=a.slice(17);if(styles.equip(id,this.shop.student)){this.shop.previewStyle=id;if(cosmeticItem(id)?.category==='victory')this.shop.pose='victory';audio.play('sfx_v49_equip',.5);this.shopNotice=t('shop.saved')}}
  this.drawUI();return true;
 }
 playEquippedSkill(id:SkillId){audio.play('sfx_v49_equip',.45);audio.play('sfx_skill_'+(id==='aegis'?'shield':id==='supernova'?'laser':isPassiveSkill(id)||isCannonSkill(id)?'pulse':id),.45)}
 retryChapter(){this.handle('retry')}
 completedLoadout():ClearedLoadout{return{skill:this.boss.skill,victory:styles.victory(session.studentId),report:styles.report as ClearedLoadout['report']}}
 archiveJourney(){
  if(!session.journey.claimCompletion())return;
  clearedLoadouts.record(session.studentId,this.completedLoadout(),{routeId:session.routeId});
  const rating=gradeRun(session.report.chapterGrades,session.report.deaths,session.report.bossDifficulty??session.bossDifficulty,session.rescue.modes),kind=session.rescue.usedKind;
  const completion={characterId:session.studentId,routeId:session.routeId,titleId:rating.titleId,stars:rating.stars,score:rating.score,chapters:session.report.chapterGrades,deathsInRun:session.report.deaths};
  if(kind==='standard')progress.recordCompletion(completion);
  else{progress.recordExperience(session.studentId,session.routeId,kind);if(kind==='assisted')progress.restoreBest(completion);}
 }
 saveRunRecord(){
  if(rehearsal||session.journey.mode!=='full'||!session.journey.hasArchived||session.recordSaved)return;
  const modes={...session.rescue.modes},record:RunRecordInput={
   version:1,id:session.runId,studentId:session.studentId,routeId:session.routeId,completedAt:Date.now(),gameVersion:'11.0',bossSeconds:bossDuration(session.bossDifficulty),bossDifficulty:session.bossDifficulty,
   report:structuredClone(session.report),overall:gradeRun(session.report.chapterGrades,session.report.deaths,session.report.bossDifficulty??session.bossDifficulty,modes),kind:session.rescue.usedKind,rescueModes:modes,
   assistedChapters:CHAPTERS.filter(c=>modes[c]==='assisted'),
   skippedChapters:CHAPTERS.filter(c=>modes[c]==='story'),theme:styles.report as RunRecord['theme'],heroKey:victoryKey(),loadout:this.completedLoadout(),
  };
  session.recordSaved=true;
  void runRecords.append(record).then(()=>{if(import.meta.env.DEV){const saved=runRecords.get(record.id);app.dataset.savedRunRecord=JSON.stringify({id:record.id,stored:!!saved,storage:runRecords.storageKind,bossDifficulty:saved?.bossDifficulty,bossSeconds:saved?.bossSeconds,stars:saved?.overall.stars,score:saved?.overall.score,coins:saved?.report.coinsEarned,titles:saved?.report.earnedTitles.length,eligible:saved?.eligible});}leaderboardClient.refreshRecords(runRecords.list());void syncLeaderboardBest();if(this.overlay==='records'||this.overlay==='leaderboard')this.drawUI()});
 }
 continueStory(){const chapter=this.phase as ChapterId;if(rehearsal||!this.endShown||this.story||!CHAPTERS.includes(chapter)||!session.rescue.skip(chapter,session.chapterDeaths[chapter],chapterRescueAllowed(chapter,session.bossDifficulty)))return;this.lastGrade=null;this.lastCoins=0;this.coinRewards=[];if(chapter==='classroom')this.captureClass();this.chargeFrom=session.charge.quarters*25;if(chapter!=='boss')session.charge.complete(chapter);session.journey.complete(chapter);this.archiveJourney();this.newTitles=[];this.saveRunRecord();this.beginStory('continue',chapter,STORY_LINES[chapter].skip,2.3);audio.play('sfx_v49_assist',.65);this.drawUI()}
 beginStory(kind:StoryKind,chapter:ChapterId,line:{en:string;zh:string},duration:number){if(rehearsal)return;this.dialogueSerial++;if(chapter==='classroom'&&kind!=='reply')this.professorPortrait.begin(kind==='callout'?'callout':kind==='failure'?'failure':'success','story:'+this.dialogueSerial);this.lastBabble=-1;this.babbleStep=0;this.thought.clear();this.story=new StoryBeat(kind,chapter,line,duration,session.attemptId);this.clearInput();app.classList.add('has-story')}
 skipStory(){if(!this.story)return;this.story=null;this.lastBabble=-1;app.classList.remove('has-story');this.clearInput();this.drawUI()}
 showThought(context:ThoughtContext){if(this.thought.show(context,session.studentId)){audio.play('sfx_v50_thought',.12);this.lastBabble=-1;this.babbleStep=0}}
 updateThought(dt:number){
  this.thought.tick(dt);this.penaltyThoughts.tick(dt);if(this.thought.remaining<=0)this.penaltyThoughtScope=null;
  if(this.phase==='runner'&&!rehearsal&&!this.endShown){const r=this.runner;if(r.mode!=='escalator')this.penaltyThoughts.discardPending('stair');if(r.mode!=='encounter'||r.encounter?.stage==='outcome')this.penaltyThoughts.discardPending('incident');const safe=r.mode==='escalator'||r.mode==='encounter'&&r.encounter?.stage==='input';const remark=this.penaltyThoughts.take(safe&&this.thought.remaining<=0&&!this.story);if(remark){this.thought.line=remark.line;this.thought.remaining=PENALTY_THOUGHT_SECONDS;this.thought.elapsed=0;this.penaltyThoughtScope=remark.scope;this.nextThought=this.phaseAge+9;this.lastBabble=-1;this.babbleStep=0;audio.play('sfx_v50_thought',.14)}}
  if(rehearsal||this.endShown||this.phaseAge<this.nextThought)return;
  this.nextThought=this.phaseAge+10+Math.random()*3;
  if(this.phase==='runner'){if(['door','loading','puzzle'].includes(this.runner.mode))this.showThought('door');else if(this.runner.mode==='run')this.showThought(this.runner.floor===3?'door':'runner')}
  else if(this.phase==='classroom'){if(this.classroom.professor==='teaching'&&this.classroom.mode==='playing')this.showThought(this.classroom.energy<30?'tired':this.classroom.stamina<30?'hungry':'classroom')}
  else if(['alarm','metro','boss'].includes(this.phase))this.showThought(this.phase as ThoughtContext);
 }
 chatter(speaker:string,elapsed:number,length:number){if(this.paused||this.portrait||elapsed>Math.min(1.65,length*.045)||elapsed<0)return;if(this.lastBabble<0||elapsed-this.lastBabble>.095){this.lastBabble=elapsed;audio.play('sfx_v50_babble_'+speaker+'_'+(this.babbleStep++%6),speaker==='prof'?.22:.16)}}
 storyHTML(){const story=this.story;if(!story)return'';const player=story.chapter!=='classroom'||story.kind==='reply',name=player?studentName():t('story.professor');let line=loc.pick(story.line);if(story.chapter==='classroom'&&story.kind==='failure'){const reason=this.classroom.stats.lossReason;if(reason==='caught-eat')line=t('story.caughtEat');else if(reason==='caught-sleep')line=t('story.caughtSleep')}
  const emotion=story.kind==='failure'||story.kind==='callout'?'worried':story.kind==='reply'?'determined':'happy';
  const portrait=player?portraitAssetKey(session.studentId,emotion):this.professorPortrait.key;
  return renderVNDialog({side:player?'left':'right',name,line,portraitUrl:path(portrait),emotion,portraitKind:player?'bust':this.professorPortrait.kind,secondaryPortraitUrl:!player?path(portraitAssetKey(session.studentId,emotion)):undefined,lineId:'storyLine',progress:story.progress,theme:story.chapter==='classroom'?'classroom':'campus',actionHtml:btn('story-skip',`<kbd>ENTER</kbd> ${t('story.skip')}`,'story-skip')});
 }
 answerQuestion(id:string){const q=this.classroom.quiz,choice=q?.choices.find(v=>v.id===id);if(this.paused||this.story||this.classroom.mode!=='quiz'||!choice)return;this.classroom.answer(id);this.replyLine={en:'I think… '+choice.text.en+'.',zh:'我觉得……'+choice.text.zh+'。'};audio.play('sfx_v50_babble_'+session.characterId+'_2',.25);this.beginStory('reply','classroom',this.replyLine,PLAYER_REPLY_SECONDS);this.drawUI()}
 calledKey(){const key='v49-'+session.studentId+'-called';return urls.has(key)?key:heroKey('front')}
 paintClassDialogue(){this.cinema.setDepth(20).fillStyle(0x214958,.19).fillRect(0,0,1280,720)}
 paintStory(){const b=this.story!;const p=b.progress,age=b.elapsed,win=b.kind==='success'||b.kind==='continue';
  this.cinema.setDepth(20).fillStyle(0x153b50,b.kind==='callout'?.14:.12).fillRect(0,0,1280,720);
  if(b.chapter==='classroom'){
   for(const id of ['hero','story-student','story-prof','dialogue-student','dialogue-prof'])this.images.get(id)?.setVisible(false);
  }else{
   const point=b.chapter==='alarm'?{x:this.alarm.x,y:652}:b.chapter==='metro'?{x:this.metro.x,y:this.metro.y}:b.chapter==='boss'?{x:this.boss.x,y:this.boss.y}:{x:this.images.get('hero')?.x||240,y:this.images.get('hero')?.y||515};
   if(b.chapter==='metro')this.text('story-door',win?'✓':'×',1064,93,47,win?'#69d9ba':'#e99380',25);
   if(b.chapter==='runner'&&!win)this.text('story-late','00:00',970,240,40,'#f0b565',27);
   if(b.chapter==='boss'&&!win)for(let i=0;i<10;i++){const x=point.x-100+(i*79)%220,y=point.y-120+Math.min(1,age/.65)*(i%3*14+105);this.image('story-paper-'+i,'v42-work-'+ASSIGNMENTS[i%ASSIGNMENTS.length].art,x,y,76,76,24,1).setAngle((i%3-1)*14)}
   if(win){for(let i=0;i<16;i++){const angle=i*Math.PI/8,r=30+age*55;this.cinema.setDepth(27).fillStyle(i%2?0xf0c870:0x88d6bc,.8*(1-p)).fillCircle(point.x+Math.cos(angle)*r,point.y-70+Math.sin(angle)*r,2+i%3)}this.text('story-charge',chapterChargeText(),640,490,24,'#fff2c4',27)}else this.text('story-sigh',b.chapter==='alarm'?'z z':'…',point.x,Math.max(190,point.y-105),34,'#f1cf83',27);

  }
 }
 runnerInput(code:string){const r=this.runner;if(this.paused||this.endShown)return;
  if(r.mode==='encounter'){
   if(r.encounter?.game==='dalgona'){if(code==='Space'&&r.encounter.dalgona?.broken)this.handle('dalgona-retry');return}
   if(r.encounter?.game==='needle'){if(code==='Space')r.fireNeedle();return}
   if(r.encounter?.game==='pairs'){const cols=5,count=r.encounter.pairs?.faces.length||0,d:Record<string,number>={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1,ArrowUp:-cols,KeyW:-cols,ArrowDown:cols,KeyS:cols};if(code in d){const n=this.matchCursor+d[code];if(n>=0&&n<count&&(Math.abs(d[code])===cols||Math.floor(n/cols)===Math.floor(this.matchCursor/cols)))this.matchCursor=n;this.drawUI()}else if(code==='Enter'||code==='Space')r.selectPair(this.matchCursor);return}
   if(r.encounter?.game==='timing'){if(code==='Space')r.tapTiming()}else if(r.encounter?.game==='match'){const d:Record<string,number>={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1,ArrowUp:-4,KeyW:-4,ArrowDown:4,KeyS:4};if(code in d){const n=this.matchCursor+d[code];if(n>=0&&n<16&&(Math.abs(d[code])===4||Math.floor(n/4)===Math.floor(this.matchCursor/4)))this.matchCursor=n;this.drawUI()}else if(code==='Enter'||code==='Space')r.selectMatch(this.matchCursor);else if(/^Digit[1-9]$/.test(code)){this.matchCursor=Number(code.slice(-1))-1;r.selectMatch(this.matchCursor)}}else if(r.encounter?.game==='rps'){const n=['Digit1','Digit2','Digit3'].indexOf(code);if(n>=0)r.chooseRPS((['rock','paper','scissors'] as RPSChoice[])[n])}else r.pressEncounter(code);return}
  if(r.mode==='escalator'){
   if(r.stairType==='football'){if(code==='ArrowLeft')r.submitShot('left');else if(code==='ArrowRight')r.submitShot('right');else if(code==='Space')r.submitShot('center');return}
   if(r.stairType==='sort'){if(/^Digit[1-5]$/.test(code))r.selectItem(Number(code.slice(-1))-1);if(code==='Enter')r.checkItemOrder()}
   else if(/^Digit[1-4]$/.test(code)){const i=Number(code.slice(-1))-1;if(r.math)r.answerMath(i);else if(r.ip?.choices[i])r.answerIP(r.ip.choices[i].id)}return;
  }
  if(r.mode==='puzzle'&&/^Digit[1-5]$/.test(code)){const position=Number(code.slice(-1))-1;if(r.puzzle.selected===null){const id=r.puzzle.pieces.filter(n=>!r.puzzle.placed.includes(n))[position];if(id!==undefined)r.selectPiece(id)}else r.placePiece(position);return}
  if(['Space','ArrowUp','KeyW'].includes(code))r.jump();
 }
 async refreshLeaderboard(){
  await runRecords.refresh();restoreRecordedBests();leaderboardClient.refreshRecords(runRecords.list());
  const synced=await syncLeaderboardBest(),afterSync=leaderboardClient.snapshot();
  if(!synced&&afterSync.profile.nickname&&!afterSync.profile.registered&&afterSync.error)this.leaderboard.nicknameError=leaderboardError(afterSync.error,loc);
  if(await leaderboardClient.loadGlobal(this.leaderboard.page*25,25))await leaderboardClient.loadMe();
 }
 handleLeaderboard(action:string){
  if(!action.startsWith('leaderboard:'))return false;
  if(this.phase!=='menu')return true;
  if(action==='leaderboard:open'){
   leaderboardClient.reloadProfile();leaderboardClient.refreshRecords(runRecords.list());
   this.leaderboard.nicknameDraft=leaderboardClient.snapshot().profile.nickname||'';this.leaderboard.nicknameError=null;
   this.overlay='leaderboard';this.clearInput();this.drawUI();void this.refreshLeaderboard();
   ui.querySelector<HTMLButtonElement>('[data-act="leaderboard:close"]')?.focus();return true;
  }
  if(this.overlay!=='leaderboard')return true;
  if(action==='leaderboard:close'){this.overlay='';this.clearInput();this.drawUI();ui.querySelector<HTMLButtonElement>('[data-act="leaderboard:open"]')?.focus();return true}
  if(action==='leaderboard:nickname-save'){
   if(!leaderboardClient.setNickname(this.leaderboard.nicknameDraft)){
    this.leaderboard.nicknameError=leaderboardError(leaderboardClient.snapshot().error,loc)||loc.pick({en:'The nickname could not be saved. Please retry.',zh:'昵称未能保存，请重试。'});this.drawUI();return true;
   }
   this.leaderboard.nicknameError=null;this.leaderboard.nicknameDraft=leaderboardClient.snapshot().profile.nickname||'';this.drawUI();void this.refreshLeaderboard();return true;
  }
  if(action.startsWith('leaderboard:tab:')){const tab=action.slice(16);if(tab==='global'||tab==='personal'){this.leaderboard.tab=tab;this.drawUI();if(tab==='global')void this.refreshLeaderboard()}return true}
  if(action==='leaderboard:refresh'){void this.refreshLeaderboard();return true}
  if(action.startsWith('leaderboard:page:')){const page=Number(action.slice(17)),total=leaderboardClient.snapshot().global?.total||0;if(Number.isInteger(page)&&page>=0&&page<Math.max(1,Math.ceil(total/25))){this.leaderboard.page=page;void this.refreshLeaderboard()}return true}
  return true;
 }
 libraryUnlocked(){return this.libraryEntries().length>0}
 libraryEntries(){return libraryStudents(progress,clearedLoadouts)}
 syncLibrary(){progress.reload();clearedLoadouts.reload();syncLibraryClears(progress,clearedLoadouts,runRecords,roster,styles,libraryHistoryReady);this.library.sync(this.libraryEntries())}
 openLibrary(){
  if(this.phase!=='menu'||!this.libraryUnlocked())return false;
  this.syncLibrary();this.library.route=session.routeId;this.overlay='library';this.clearInput();this.drawUI();
  void runRecords.refresh().then(()=>{this.syncLibrary();if(this.phase==='menu'&&this.overlay==='library')this.drawUI()});
  ui.querySelector<HTMLButtonElement>('[data-act="library:close"]')?.focus();return true;
 }
 handleLibrary(action:string){
  if(!action.startsWith('library:'))return false;
  if(action==='library:return'&&this.libraryPlay){this.leaveLibrary(true);return true}
  if(action==='library:retry'&&this.libraryPlay){this.startLibraryPlay(true);return true}
  if(this.phase!=='menu')return true;
  if(action==='library:open'){this.openLibrary();return true}
  if(this.overlay!=='library')return true;
  const entries=this.libraryEntries();
  if(action==='library:close'){this.overlay='';this.clearInput();this.drawUI();ui.querySelector<HTMLButtonElement>('[data-act="library:open"]')?.focus();return true}
  if(action==='library:back')this.library.back();
  else if(action==='library:start'){this.startLibraryPlay();return true}
  else if(action.startsWith('library:tab:')){const tab=action.slice(12);if(tab==='games'||tab==='chapters'){this.library.tab=tab;this.library.back()}}
  else if(action.startsWith('library:choose:')){const target=parseLibraryTarget(action.slice(15));if(target)this.library.choose(target,entries)}
  else if(action.startsWith('library:student:')){const id=action.slice(16);if(isStudentId(id))this.library.selectStudent(id,entries)}
  else if(action.startsWith('library:hand:')){const mode=action.slice(13);if(!this.castLoading&&libraryHistoryReady&&libraryHandChoiceAvailable102(this.library.selection)&&(mode==='right'||mode==='left'))handMode97.set(mode)}
  else if(action.startsWith('library:skill:'))this.library.selectSkill(action.slice(14),entries);
  else if(action.startsWith('library:difficulty:')){const difficulty=action.slice(19);if(difficulty==='standard'||difficulty==='hell')this.library.bossDifficulty=difficulty}
  if(this.library.selection&&isFixedStudent(this.library.student))this.ensureCastTextures(this.library.student);
  this.clearInput();audio.play('sfx_v49_page',.3);this.drawUI();
  const focus=action.startsWith('library:choose:')?'library:student:'+this.library.student:action;
  [...ui.querySelectorAll<HTMLButtonElement>('.minigame-library80 button')].find(button=>button.dataset.act===focus)?.focus({preventScroll:true});
  return true;
 }
 startLibraryPlay(retry=false){
  if(retry&&!this.libraryPlay)return false;
  if(!retry&&(this.phase!=='menu'||this.overlay!=='library'||this.castLoading||!libraryHistoryReady))return false;
  this.syncLibrary();
  const selected=retry?this.libraryPlay!:null,target=selected?.target||this.library.selection,id=selected?.student||this.library.student,entries=this.libraryEntries();
  if(!target||!parseLibraryTarget(target.kind==='run'||target.kind==='face'?target.kind:target.kind==='chapter'?'chapter:'+target.chapter:target.kind==='incident'?'incident:'+target.game:'stair:'+target.stair)||!id||!progress.canPractice(id))return false;
  const student=entries.find(entry=>entry.id===id);if(!student)return false;
  const boss=isLibraryBoss(target),skill=selected?.loadout.skill||this.library.skillId;
  if(boss&&(!skill||!libraryClearedSkills(entries).includes(skill)))return false;
  const recent=runRecords.list(id).find(record=>record.loadout&&clearedLoadouts.has(id,clearedLoadoutId(record.loadout)))?.loadout,base=recent||student.loadouts[0];
  if(!selected&&!base)return false;
  if(isFixedStudent(id)&&registry.some(asset=>castAssetId(asset.key)===id&&!this.textures.exists(asset.key))){this.ensureCastTextures(id);if(this.phase==='menu')this.drawUI();return false}
  if(!this.libraryHome)this.libraryHome={student:session.studentId,route:session.routeId,chosen:session.hasChosen};
  const loadout:ClearedLoadout=selected?{...selected.loadout}:{skill:boss?skill!:base!.skill,victory:base!.victory,report:base!.report},route=selected?.route||session.routeId,difficulty=selected?.difficulty||this.library.bossDifficulty;
  this.libraryPlay={target:structuredClone(target),student:id,loadout,route,difficulty,retries:retry?(selected?.retries||0)+1:0};
  session.newDay();session.libraryLoadout={...loadout};const fixed=fixedStudent(id);session.fixedId=fixed?.id||null;session.characterId=fixed?.base||id as CharacterId;session.routeId=route;session.hasChosen=true;session.bossDifficulty=difficulty;
  const chapter=target.kind==='chapter'?target.chapter:'runner';session.journey.startPractice(chapter);this.libraryWon=false;this.paused=false;this.overlay='';audio.resume();this.clearInput();
  if(chapter==='boss'){for(const section of ['alarm','metro','runner','classroom'] as Section[])session.charge.complete(section);this.startBoss()}
  else this.startSection(chapter);
  return true;
 }
 leaveLibrary(backToLibrary:boolean){
  if(this.paused)this.setPaused(false);
  const show=()=>{
   const home=this.libraryHome;this.libraryPlay=null;this.libraryHome=null;session.newDay();
   if(home){const id=roster.unlocked(home.student)?home.student:'M01',fixed=fixedStudent(id);session.fixedId=fixed?.id||null;session.characterId=fixed?.base||id as CharacterId;session.routeId=home.route;session.hasChosen=home.chosen&&id===home.student}
   this.paused=false;audio.resume();this.clearInput();this.enter('menu',true);this.library.back();
   if(backToLibrary)this.openLibrary();else this.drawUI();
  };
  if(this.iris&&!this.iris.active)this.iris.request('library:return',show);else show();
 }
 libraryEndHTML(){
  const play=this.libraryPlay!;const text=(en:string,zh:string)=>loc.lang==='zh'?zh:en,won=this.libraryWon;
  const celebration=activeVictory(),title=libraryTargetName(play.target,loc),skillSummary=isLibraryBoss(play.target)?`<div class="library-end-kit80"><b>${html(loc.pick(session.skill))}</b></div>`:'';
  return `<div class="modal-scrim end-scrim"><section class="chapter-outcome library-outcome80 ${won?'is-win':'is-loss'}" data-library-outcome="${won?'won':'lost'}" data-report-theme="${play.loadout.report}"><div class="outcome-art">${won?art(victoryKey(),'outcome-character victory-'+celebration):failureAvatarHTML(session.studentId,path)}<i>${won?'✦':'…'}</i><span>${html(studentName())}</span></div><div class="outcome-content" data-preserve-scroll="library-end"><span class="eyebrow">${text('GAMES & CHAPTERS','游戏与章节')}</span><h2>${html(title)}</h2><h3>${text(won?'Challenge complete!':'Try again!',won?'挑战完成！':'再试一次！')}</h3><p>${text('Time played','本次用时')} ${formatTime(session.report.totalTime)}</p>${skillSummary}<p class="library-end-note80">${text('This practice does not change full-run records or coins.','本次练习不影响整局成绩与金币。')}</p><div class="outcome-actions">${btn('library:retry',text('Play again','再玩一次'),'primary')}${btn('library:return',text('Choose another game','更换游戏'),'secondary')}${btn('menu',text('Back to home','返回首页'),'text-button')}</div></div></section></div>`;
 }
 activePhase(){return !['menu','result'].includes(this.phase)}
 handleRecords(action:string){
  if(action!=='records'&&!action.startsWith('records-'))return false;
  if(this.phase!=='menu')return true;
  if(action==='records'){
   this.recordsReturn=this.overlay==='profile'?'profile':'';this.recordsStudent=session.studentId;this.recordsPage=0;this.recordsCard=null;this.recordsLegacy=false;this.overlay='records';
   void runRecords.refresh().then(()=>{restoreRecordedBests();if(this.overlay==='records')this.drawUI()});
  }else if(this.overlay!=='records')return true;
  else if(action==='records-close'){this.overlay=this.recordsReturn;this.recordsCard=null;this.recordsLegacy=false}
  else if(action==='records-back'){this.recordsCard=null;this.recordsLegacy=false}
  else if(action.startsWith('records-student:')){const id=action.slice(16);if([...CHARACTERS,...FIXED_CAST.map(s=>s.id)].some(student=>student===id)){this.recordsStudent=id as StudentId;this.recordsPage=0;this.recordsCard=null;this.recordsLegacy=false}}
  else if(action.startsWith('records-open:')){const id=action.slice(13),record=runRecords.get(id);if(record?.studentId===this.recordsStudent){this.recordsCard=id;this.recordsLegacy=false}}
  else if(action==='records-legacy'){if(progress.getStudent(this.recordsStudent)?.bestStars){this.recordsCard=null;this.recordsLegacy=true}}
  else if(action.startsWith('records-page:')){const page=Number(action.slice(13));if(Number.isInteger(page)&&page>=0)this.recordsPage=page}
  this.clearInput();audio.play('sfx_v49_page',.35);this.drawUI();
  if(action==='records-close')ui.querySelector<HTMLButtonElement>('[data-act="records"]')?.focus();
  else if(action==='records')ui.querySelector<HTMLButtonElement>('.records-panel67 [data-act="records-close"]')?.focus();
  else if(action.startsWith('records-open:')||action==='records-legacy')ui.querySelector<HTMLButtonElement>('[data-act="records-back"]')?.focus();
  else if(action==='records-back')ui.querySelector<HTMLButtonElement>('.rr-students67 .chosen')?.focus();
  else ui.querySelector<HTMLButtonElement>(`[data-act="${action}"]`)?.focus();
  return true;
 }
 recordsHTML(){
  const common={loc,art,name:studentName,starHTML:(n:number)=>this.starHTML(n)},record=this.recordsCard?runRecords.get(this.recordsCard):null,legacy=progress.getStudent(this.recordsStudent);
  if(record?.studentId===this.recordsStudent)return archivedRunCardHTML({...common,record,url:path,persistent:runRecords.persistent});
  if(this.recordsLegacy&&legacy)return legacyRunCardHTML({...common,student:this.recordsStudent,legacy});
  return runRecordsHTML({...common,student:this.recordsStudent,records:runRecords.list(this.recordsStudent),legacy,persistent:runRecords.persistent,page:this.recordsPage});
 }
 trialHomeLabel(){return loc.pick({en:`All-store free trial · ${formatTrialCountdown75(workshop.trialRemainingMs)} left`,zh:`全商店限时免费 · 剩余 ${formatTrialCountdown75(workshop.trialRemainingMs)}`})}
 syncTrialAccess(force=false){
  const now=Date.now();if(!force&&now<this.trialPollAt)return;this.trialPollAt=now+250;
  const active=workshop.trialActive;if(this.trialWasActive&&!active)this.trialExpirePending=true;this.trialWasActive=active;
  const clock=ui.querySelector<HTMLElement>('[data-shop-trial-clock75]');if(clock)clock.textContent=formatTrialCountdown75(workshop.trialRemainingMs);
  if(this.phase==='menu'){
   if(active)this.setText('homeTrialClock75',this.trialHomeLabel());
   if(this.trialExpirePending){this.trialExpirePending=false;roster.normalizeAccess();styles.normalizeAccess();
    if(!roster.unlocked(session.studentId)){session.fixedId=null;session.characterId='M01';session.hasChosen=false;this.homeTab='campus';roster.select('M01')}
    if(!roster.unlocked(this.shop.student))this.shop.select(session.studentId);
    if(!roster.unlocked(this.equipment.student))this.equipment.student=session.studentId;
    this.shopNotice=loc.pick({en:'The 5-day trial has ended. Purchased items are yours to keep.',zh:'5天免费体验已结束，已购买内容永久保留。'});this.drawUI();
   }
  }
 }
 setPaused(p:boolean,source=''){this.paused=p;app.classList.toggle('game-paused',p);this.pauseSource=source;this.clearInput();if(p)audio.pause();else audio.resume();this.drawUI()}
 restartCurrentChapter(){if(this.libraryPlay){if(this.paused&&!this.endShown)this.startLibraryPlay(true);return}restartPausedChapter({phase:this.phase,paused:this.paused,ended:this.endShown,archived:session.journey.hasArchived,portrait:this.portrait,transitioning:!!this.iris?.active,rehearsal:!!rehearsal},{startSection:chapter=>this.startSection(chapter),startBoss:()=>this.startBoss()})}
 returnPreviousChapter(){if(this.libraryPlay)return;const target=previousChapter(this.phase,this.section);if(!this.paused||!target||this.endShown||!session.journey.rewind(target))return;for(const chapter of rewoundChapters(target)){delete session.report.chapterGrades[chapter];delete session.rescue.modes[chapter]}session.charge.reset();for(const chapter of ['alarm','metro','runner','classroom'] as Section[])if(session.report.chapterGrades[chapter]||session.rescue.modes[chapter])session.charge.complete(chapter);if(CHAPTERS.indexOf(target)<=1)session.report.trainRemaining=0;if(CHAPTERS.indexOf(target)<=2){session.report.checkinRemaining=0;session.report.helpGiven=0;session.report.runnerHits=0}if(CHAPTERS.indexOf(target)<=3){session.report.survivalTime=0;session.report.energy=0;session.report.satiety=0;session.report.timesPicked=0;session.report.rescued=false}session.report.bossTime=0;session.report.bossDestroyed=0;session.report.bossSkillUsed=false;this.paused=false;audio.resume();this.clearInput();this.showTutorial(target as Section);audio.play('sfx_v52_scene_turn',.5)}
 togglePause(){if(this.activePhase())this.setPaused(!this.paused)}
 handle(a:string){
  if(this.nicknameRequired95()&&!['lang','sound'].includes(a)){if(a==='nickname:submit'){const pending=this.nickname95.submit(leaderboardClient);this.drawUI();void pending.then(ok=>{if(ok){this.overlay='';void syncLeaderboardBest()}this.drawUI();if(!ok)ui.querySelector<HTMLInputElement>('#nicknameInput95')?.focus();this.homeGuide?.refresh()})}return}
  if(this.phase==='menu')this.syncTrialAccess(true);
  if(this.iris?.active&&!['pause','resume','lang','sound','hand-mode'].includes(a))return;
  if(this.overlay==='leaderboard'&&!a.startsWith('leaderboard:')&&!['lang','sound'].includes(a))return;
  if(this.overlay==='library'&&!a.startsWith('library:')&&!['lang','sound'].includes(a))return;
  if(this.overlay==='records'&&!a.startsWith('records-')&&!['lang','sound'].includes(a))return;
  if(this.overlay==='settings'&&!['settings','lang','sound','motion','home-guide','settings-home-scene','settings-loading-scene'].includes(a))return;
  if(a==='hand-mode'){this.clearInput();handMode97.toggle();app.dataset.handMode=handMode97.mode;this.drawUI();ui.querySelector<HTMLButtonElement>('.tools [data-act="hand-mode"]')?.focus({preventScroll:true});return}
  if(a==='lang'){loc.setLanguage(loc.lang==='en'?'zh':'en');safeSet('hku-language',loc.lang);document.documentElement.lang=loc.lang==='zh'?'zh-CN':'en';document.title=t('brand');this.drawUI();return}
  if(a==='sound'){audio.setMuted(!audio.muted);safeSet('hku-muted',String(audio.muted));this.drawUI();return}
  if(a==='previous-chapter'){this.returnPreviousChapter();return}
  if(a==='restart-chapter'){this.restartCurrentChapter();return}
  if(a==='pause'){this.togglePause();return}if(a==='resume'){if(!this.portrait)this.setPaused(false);return}
  if(a==='home-guide'&&this.phase==='menu'){this.overlay='';this.homeTab='campus';this.drawUI();this.homeGuide?.start();return}
  const sceneTab=settingsSceneTab(a,this.phase,this.overlay);if(sceneTab){this.openShop(sceneTab);return}
  if(a==='settings'){const opening=this.overlay!=='settings';this.clearInput();this.overlay=opening?'settings':'';this.drawUI();ui.querySelector<HTMLButtonElement>(opening?'.settings-panel [data-act="settings"]':'.tools [data-act="settings"]')?.focus();return}
  if(a==='menu'&&this.libraryPlay){this.leaveLibrary(false);return}
  if(this.handleLeaderboard(a))return;
  if(this.handleLibrary(a))return;
  if(a==='menu'){this.paused=false;audio.resume();this.overlay='';this.enter('menu');return}
  if(a==='training-restart'){this.trainingEmbed?.send('restart');return}
  if(a==='motion'){this.gentleEffects=!this.gentleEffects;app.classList.toggle('gentle-home55',this.gentleEffects);safeSet('hku-gentle-effects',String(this.gentleEffects));this.drawUI();return}
  if(a==='story-skip'){this.skipStory();return}
  if(this.paused||this.portrait||this.story)return;
  if(this.handleRecords(a))return;
  if(this.handleEquipment(a))return;
  if(this.handleShop(a))return;
  if(this.handleCollection(a))return;
  if(a.startsWith('character:')&&this.phase==='menu'){this.selectHomeStudent(a.slice(10) as StudentId);return}
  if(a==='album'){this.albumCharacter=session.studentId;this.overlay='album';this.drawUI();ui.querySelector<HTMLButtonElement>('[data-act="album-close"]')?.focus();return}
  if(a==='album-close'){this.overlay='';this.drawUI();return}
  if(a.startsWith('album-student:')){const id=a.slice(14) as StudentId;if(roster.unlocked(id)){this.albumCharacter=id;this.drawUI()}return}
  if(a==='profile-close'){this.overlay='';this.drawUI();ui.querySelector<HTMLButtonElement>(`[data-act="${session.fixedId?'cast-select:'+session.studentId:'character:'+session.characterId}"]`)?.focus();return}
  if(a.startsWith('chapter:')&&this.phase==='menu'&&this.overlay==='profile'){this.startPractice(a.slice(8) as ChapterId);return}
  if(a==='practice-menu'){this.paused=false;audio.resume();this.enter('menu');if(progress.canPractice(session.studentId)){this.overlay='profile';this.drawUI();this.focusProfile()}return}

  if(a.startsWith('route:')){session.routeId=a.split(':')[1] as RouteId;this.drawUI();return}
  if(a==='start'&&session.hasChosen&&!this.castLoading){session.newDay();this.enter('sleep');return}
  if(a==='start-day'){this.showTutorial('alarm');return}
  if(a==='begin'){this.startSection(this.section);return}
  if(a.startsWith('boss-difficulty:')){if(this.phase!=='boss-tutorial'||this.paused)return;const difficulty=parseBossDifficulty(a.slice('boss-difficulty:'.length));if(session.bossDifficulty===difficulty)return;session.bossDifficulty=difficulty;this.trainingEmbed?.destroy();this.trainingEmbed=null;delete ui.dataset.trainingLang;this.drawUI();return}
  if(a==='boss-options'){if(this.phase!=='boss'||!this.endShown||this.lastGrade)return;session.report.retries++;this.enter('boss-tutorial',true);return}
  if(a==='begin-boss'){this.startBoss();return}
  if(a==='skill'){this.boss.useSkill();return}
  if(a==='skip'){this.phase==='gate'?this.showTutorial('metro'):this.showTutorial('runner');return}
  if(a==='retry-assist'){const chapter=this.phase as ChapterId;if(session.rescue.choose(chapter,true,session.chapterDeaths[chapter],chapterRescueAllowed(chapter,session.bossDifficulty))){audio.play('sfx_v49_assist',.7);this.retryChapter()}return}
  if(a==='rescue-story'){this.continueStory();return}
  if(a==='retry-standard'){session.rescue.choose(this.phase as ChapterId,false,0);this.retryChapter();return}
  if(a==='retry'&&this.libraryPlay){this.startLibraryPlay(true);return}
  if(this.libraryPlay&&['retry-assist','rescue-story','retry-standard','next','again','boss-options'].includes(a))return;
  if(a==='retry'){if(session.journey.mode==='practice'&&this.lastGrade){session.runId=newRunId();session.chapterDeaths[this.phase as ChapterId]=0;session.report.coinsEarned=0;}else session.report.retries++;if(this.phase==='boss')this.startBoss();else this.startSection(this.section);return}
  if(a==='next'&&session.journey.mode==='practice'){this.handle('practice-menu');return}
  if(a==='next'){this.phase==='alarm'?this.enter('gate'):this.phase==='metro'?this.enter('train'):this.phase==='runner'?this.showTutorial('classroom'):this.phase==='classroom'?this.enter('boss-tutorial'):this.enter('result');return}
  if(a==='again'){session.newDay();this.enter('sleep');return}
  if(a.startsWith('step:')){this.runnerInput(a.slice(5));return}
  if(a.startsWith('qte:')){this.runnerInput(a.slice(4));return}
  if((a.startsWith('dalgona-')||a.startsWith('needle-')||a.startsWith('football:'))&&(this.paused||this.portrait||this.endShown))return;
  if(a==='dalgona-retry'){const e=this.runner.encounter;if(this.phase!=='runner'||this.runner.mode!=='encounter'||e?.stage!=='input'||e.game!=='dalgona'||!e.dalgona?.broken)return;this.clearInput();if(this.runner.retryDalgona())this.drawUI();return}
  if(a==='needle-fire'){this.runner.fireNeedle();return}
  if(a.startsWith('football:')){this.runner.submitShot(a.slice(9) as FootballDirection);return}
  if(a.startsWith('pairs:')&&(this.paused||this.portrait||this.endShown))return;
  if(a.startsWith('pairs:')){this.matchCursor=Number(a.slice(6));this.runner.selectPair(this.matchCursor);return}
  if(a.startsWith('match:')){this.matchCursor=Number(a.slice(6));this.runner.selectMatch(this.matchCursor);return}
  if(a==='timing-tap'){this.runner.tapTiming();return}
  if(a.startsWith('balance:'))return;
  if(a.startsWith('rps:')){this.runner.chooseRPS(a.slice(4) as RPSChoice);return}
  if(a.startsWith('sort:')){this.runner.selectItem(Number(a.slice(5)));this.drawUI();return}
  if(a==='sort-check'){this.runner.checkItemOrder();this.drawUI();return}
  if(a.startsWith('ip:')){this.runner.answerIP(a.slice(3));return}
  if(a.startsWith('math:')){this.runner.answerMath(Number(a.slice(5)));return}
  if(a.startsWith('piece:')){this.runner.selectPiece(Number(a.slice(6)));this.drawUI();return}
  if(a.startsWith('slot:')){this.runner.placePiece(Number(a.slice(5)));this.drawUI();return}
  if(a.startsWith('action:')){this.classroom.selectAction(a.split(':')[1] as ActionId);return}
  if(a.startsWith('answer:')){this.answerQuestion(a.split(':')[1]);return}
 }
 enter(phase:Phase,immediate=false){
  if(!immediate&&!this.bootSceneSetup&&!rehearsal&&this.iris&&phaseUsesIris(this.phase,phase)){if(this.iris.active)return;this.clearInput();this.iris.request('phase:'+phase,()=>this.enter(phase,true));return}
  app.classList.toggle('game-paused',this.paused);
  if(this.qa)this.qaLog.push({phase,character:session.studentId,template:session.characterId,route:session.routeId,totalTime:session.report.totalTime,retries:session.report.retries});this.trainingEmbed?.destroy();this.trainingEmbed=null;this.story=null;this.choiceResult.clear();this.thought.clear();this.nextThought=phase==='runner'?2.7:3.2;this.lastBabble=-1;this.phase=phase;this.phaseAge=0;this.speechText=null;this.speechKey='';this.speechAt=0;this.endShown=false;this.timeline=[];this.notice='';this.noticeTime=0;this.lastMode='';this.lastProf='';this.lastUIKey='';this.renderedUI='';this.overlay='';this.clearInput();session.attemptId++;
  app.classList.toggle('dreaming',phase==='sleep');app.classList.toggle('gentle-home55',this.gentleEffects);this.penaltyThoughtScope=null;
  const music=phase==='menu'?'menu:'+homeScene(styles.home):phase==='tutorial'?'demo:'+this.section:phase==='boss-tutorial'?'demo:boss':phase;
  audio.setScene(music,{restartEffects:true});if(rehearsal)audio.setMuted(safeGet('hku-muted','false')==='true');
  if(phase==='gate'){
   this.timeline=[{at:5,fn:()=>audio.play('sfx_gate')},{at:7.2,fn:()=>this.showTutorial('metro')}];
  }
  if(phase==='train')this.timeline=[{at:.65,fn:()=>this.speak('voice_arrival_'+session.routeId)}];
  if(phase==='boss-tutorial')audio.play('sfx_charge_full',.8);

  this.worldSceneKey=this.visualSceneKey();this.drawUI();this.paint();
 }
 visualSceneKey(){if(this.phase==='menu')return 'home:'+homeScene(styles.home);if(this.phase==='runner'){if(this.libraryPlay?.target.kind==='run')return 'runner:'+session.routeId+':arcade:run';const mode=['door','loading','scanning'].includes(this.runner.mode)?'door':this.runner.mode;return 'runner:'+session.routeId+':'+this.runner.floor+':'+mode}return this.phase+':'+this.section+':'+session.routeId}
 transitionWorld(){if(this.bootSceneSetup||rehearsal||!this.iris||this.endShown||this.story||!['menu','runner'].includes(this.phase)||['won','lost'].includes(this.runner.mode)&&this.phase==='runner')return false;const key=this.visualSceneKey();if(key===this.worldSceneKey)return false;if(this.iris.active)return true;if(!worldUsesIris(this.worldSceneKey,key)){this.worldSceneKey=key;this.clearInput();return false}this.clearInput();return this.iris.request(key,()=>{this.worldSceneKey=key;this.frameEvents();this.paint();this.updateUI()})}
 speak(key:string){audio.voice(key);this.speechKey=key;this.speechAt=this.phaseAge;const entry=speechEntries[key];this.speechText=entry?.subtitle||null;this.speechUntil=this.phaseAge+(entry?.duration||2);}
 trainLength(){return trainTransitionLength(speechEntries['voice_arrival_'+session.routeId]?.duration||10)}
 showTutorial(section:Section){this.section=section;this.enter('tutorial')}
 startSection(section:Section){
  this.section=section;if(section==='runner'){this.penaltyThoughts.reset();this.penaltyThoughtScope=null}delete session.rescue.modes[section];delete session.report.chapterGrades[section];this.lastGrade=null;this.newTitles=[];this.lastCoins=0;this.coinRewards=[];this.lastSleepSound=-10;this.paused=false;audio.resume();
  if(section==='alarm'){this.alarm=new AlarmModel();this.alarm.assisted=session.rescue.assisted.has(section)}
  if(section==='metro'){this.metro=new MetroModel();this.metro.assisted=session.rescue.assisted.has(section);this.metro.remaining=this.metro.duration;this.beepTime=0}
  if(section==='runner'){
   const seed=this.qa||rehearsal&&this.trainingMode==='demo'?7025:Math.floor(Math.random()*0xffffffff);
   this.runner=new RunnerModel(seed,undefined,!rehearsal&&!this.qa?(candidates,count)=>recentIPGames.selectPlan(candidates,count):undefined);
   this.runner.assisted=session.rescue.assisted.has(section);this.runner.remaining=this.runner.duration;if(this.libraryPlay&&this.libraryPlay.target.kind!=='chapter')this.runner.startArcade(this.libraryPlay.target);
  }
  if(section==='classroom'){this.classroom=new ClassroomModel(this.qa||rehearsal&&this.trainingMode==='demo'?7025:Math.floor(Math.random()*0xffffffff));this.classroom.assisted=session.rescue.assisted.has(section)}
  this.enter(section);
 }
 startPractice(chapter:ChapterId){
  if(this.castLoading||!CHAPTERS.includes(chapter)||!progress.canPractice(session.studentId))return;
  session.newDay();session.journey.startPractice(chapter);
  if(chapter==='boss'){for(const section of ['alarm','metro','runner','classroom'] as Section[])session.charge.complete(section);this.enter('boss-tutorial')}
  else this.showTutorial(chapter);
 }
 startBoss(){if(!chapterRescueAllowed('boss',session.bossDifficulty))session.rescue.assisted.delete('boss');Object.assign(session.report,{bossDifficulty:session.bossDifficulty,bossTargetSeconds:bossDuration(session.bossDifficulty)});delete session.rescue.modes.boss;delete session.report.chapterGrades.boss;this.lastGrade=null;this.newTitles=[];this.lastCoins=0;this.coinRewards=[];this.paused=false;audio.resume();this.boss=new AssignmentBoss(session.characterId,this.qa||rehearsal&&this.trainingMode==='demo'?7025:Math.floor(Math.random()*0xffffffff),session.charge.ready,session.skill.id,session.bossDifficulty);this.boss.assisted=session.rescue.assisted.has('boss');this.lastSkillExpire=0;this.enter('boss')}
 finish(win:boolean){
  if(this.endShown)return;this.endShown=true;this.clearInput();this.timeline=[];const chapter=this.phase as ChapterId;if(!CHAPTERS.includes(chapter))return;
  if(this.libraryPlay){this.libraryWon=win;this.lastGrade=null;this.newTitles=[];this.lastCoins=0;this.coinRewards=[];audio.setScene(this.phase+':complete',{restartEffects:true});audio.play('sfx_'+(win?'clear_':'fail_')+chapter,.65);this.drawUI();return}
  if(rehearsal){this.trainingWon=win;this.trainingLoopAge=0;audio.setScene(this.phase+':complete',{restartEffects:true});audio.play('sfx_'+(win?'clear_':'fail_')+chapter,.65);this.postTraining('outcome',{won:win,chapter});this.drawUI();return}
  this.chargeFrom=session.charge.quarters*25;const before=new Set(progress.getStudent(session.studentId)?.titles||[]);
  const c=this.classroom,r=this.runner,m=this.metro,b=this.boss,a=this.alarm;
  const delta:Partial<LifetimeStats>={};
  if(!win){session.report.deaths++;session.chapterDeaths[chapter]++;delta.deaths=1;if(chapter==='boss')delta.bossDeaths=1;}
  if(chapter==='classroom'){Object.assign(delta,{waterUses:c.stats.actionCounts.water,sleepSeconds:c.stats.sleepSeconds,foods:c.foodsEaten,burgers:c.foodCounts.burger,rescues:c.rescuesSucceeded,caughtEating:c.stats.lossReason==='caught-eat'?1:0,caughtSleeping:c.stats.lossReason==='caught-sleep'?1:0})}
  if(chapter==='runner')delta.helped=r.helpGiven;if(chapter==='boss')delta.workCleared=b.destroyed;
  progress.recordAttempt(session.studentId,delta,session.routeId);
  if(win){
   const metrics=chapter==='alarm'?{hits:a.hits,escapeSeconds:a.escapeElapsed}:chapter==='metro'?{remaining:m.remaining,bumps:m.bumps}:chapter==='runner'?{remaining:r.remaining,hits:r.hits,wrongAnswers:r.wrongAnswers,helpGiven:r.helpGiven}:chapter==='classroom'?{energy:c.energy,stamina:c.stamina,correctChoices:c.stats.correctChoices,questions:c.stats.questions,timesPicked:c.timesPicked}:{survivalSeconds:b.elapsed,bossTargetSeconds:b.duration,skillUsed:b.skillUsed,skillAt:b.skillAt};
   session.rescue.complete(chapter,chapter==='alarm'?a.assisted:chapter==='metro'?m.assisted:chapter==='runner'?r.assisted:chapter==='classroom'?c.assisted:b.assisted);this.lastGrade=gradeChapter(chapter,{...metrics,retries:session.chapterDeaths[chapter],assisted:session.rescue.modes[chapter]==='assisted',bossDifficulty:session.bossDifficulty});session.report.chapterGrades[chapter]=this.lastGrade;
   if(chapter!=='boss')session.charge.complete(chapter);
   if(chapter==='boss')Object.assign(session.report,{bossTime:b.elapsed,bossDestroyed:b.destroyed,bossSkillUsed:b.skillUsed,bossDifficulty:b.difficulty,bossTargetSeconds:b.duration});
   if(chapter==='metro')session.report.trainRemaining=m.remaining;
   if(chapter==='runner')Object.assign(session.report,{checkinRemaining:r.remaining,runnerHits:r.hits,helpGiven:r.helpGiven});
   if(chapter==='classroom')this.captureClass();session.journey.complete(chapter);
   this.archiveJourney();
  }
  this.coinRewards=[...(win&&this.lastGrade?[workshop.rewardChapter(session.runId,chapter,this.lastGrade.stars,session.journey.mode==='practice',session.rescue.assisted.has(chapter))].filter((r):r is CoinReward=>!!r):[]),...workshop.syncMilestones(progress.getAll())];this.lastCoins=this.coinRewards.reduce((n,r)=>n+r.coins,0);session.report.coinsEarned+=this.lastCoins;
  this.newTitles=(progress.getStudent(session.studentId)?.titles||[]).filter(id=>!before.has(id));session.report.earnedTitles=[...new Set([...session.report.earnedTitles,...this.newTitles])];this.saveRunRecord();
  audio.setScene(this.phase+':complete',{restartEffects:true});audio.play('sfx_'+(win?'clear_':'fail_')+chapter,.85);if(win&&session.charge.quarters*25>this.chargeFrom)audio.play(session.charge.ready?'sfx_charge_full':'sfx_charge_quarter',.65);this.beginStory(win?'success':'failure',chapter,STORY_LINES[chapter][win?'win':'loss'],win?1.5:2.2);this.drawUI();
 }
 captureClass(){const c=this.classroom;Object.assign(session.report,{survivalTime:c.elapsed,timesPicked:c.timesPicked,closeCalls:c.stats.closeCalls,rescued:c.stats.wasRescued,maxSuspicion:c.stats.maxSuspicion,actionTimes:{...c.stats.actionTimes},actionCounts:{...c.stats.actionCounts},energy:c.energy,correctChoices:c.stats.correctChoices,wrongChoices:c.stats.wrongChoices,missedChoices:c.stats.missedChoices,questions:c.stats.questions,satiety:c.satiety,foodsEaten:c.foodsEaten})}
 frameEvents(){
  if(this.transitionWorld())return;
  if(this.phase==='alarm'){for(const e of this.alarm.consumeEvents()){if(e==='grip')audio.setScene('alarm:grip');audio.play(e==='press'?'sfx_press':e==='hit'||e==='grip-timeout'?'sfx_wrong':e==='struggle'?'sfx_ui':'sfx_dodge');if(e==='hit')!this.gentleEffects&&this.cameras.main.shake(100,.004);}if(this.alarm.mode==='won'||this.alarm.mode==='lost')this.finish(this.alarm.mode==='won');const key=this.alarm.mode;if(key!==this.lastUIKey){this.lastUIKey=key;this.clearInput();this.drawUI()}}
  if(this.phase==='metro'){for(const e of this.metro.consumeEvents()){if(e==='bump'){audio.play('sfx_metro_bump',.4);this.showThought('metro-bump')}}if(this.metro.mode!=='playing')this.finish(this.metro.mode==='won')}
  if(this.phase==='runner'){
   const r=this.runner,m=r.mode,stage=r.encounter?.stage||'',stageChanged=stage!==this.lastEncounterStage,modeChanged=m!==this.lastMode;
   if(this.penaltyThoughtScope&&(this.penaltyThoughtScope==='stair'?m!=='escalator':m!=='encounter'||stage==='outcome')){this.thought.clear();this.penaltyThoughtScope=null}
   const events=r.consumeEvents();if(!rehearsal){if(m==='escalator')this.penaltyThoughts.note(session.studentId,'stair',r.floor+':'+r.stairType,events,this.frameTick);else if(m==='encounter'&&r.encounter?.game!=='rps')this.penaltyThoughts.note(session.studentId,'incident',r.floor+':'+r.encounter?.id,events,this.frameTick);}
   if(stageChanged||modeChanged){this.clearInput();if(stageChanged){this.lastEncounterStage=stage;this.matchCursor=0;this.lastBabble=-1}this.lastMode=m;audio.setScene(m==='escalator'?'runner:escalator':m==='run'?'runner:steps':m==='encounter'?(stage==='outcome'?'runner:dialogue':'runner:event'):'runner:still');if(stageChanged&&stage==='alert')audio.play('sfx_v52_crisis',.7)}

   for(const e of events){
    if(e==='jump')audio.play('sfx_jump');if(e==='hit'){this.showThought('runner-bump');audio.play('sfx_stumble');!this.gentleEffects&&this.cameras.main.shake(100,.003)}
    if(e==='encounter:match:clear')audio.play('sfx_v50_match',.5);if(e==='encounter:timing:hit')audio.play('sfx_v50_timing',.5);if(e==='encounter:balance:steady')audio.play('sfx_v50_balance',.4);
    if(e==='tap')audio.play('sfx_ui',.25);if(e==='penalty'||e==='penalty:queued'||e==='puzzle:wrong'||e==='ip:wrong'||e==='math:wrong')audio.play('sfx_wrong',.6);
    if(e.startsWith('encounter:outcome:'))audio.play('sfx_v52_resolved',.65);if(e==='ip:correct')audio.play('sfx_stair_ip',.5);if(e==='math:correct')audio.play('sfx_stair_math',.5);if(e==='sort:correct'||e==='sort:match')audio.play('sfx_stair_sort',.5);if(e==='mode:run'&&r.floor>0)audio.play('sfx_stair_step',.5);
    if(e==='bonus')audio.play('sfx_bonus');if(e==='encounter:correct'||e==='math:correct'||e==='ip:correct'||e==='puzzle:placed')audio.play('sfx_correct',.4);
    if(e==='mode:loading'){audio.play('sfx_gate',.55);audio.play('sfx_door');this.speak('door_open')}if(e==='signed')audio.play('sfx_scan');
   }
   const key=[r.mode,r.floor,r.encounter?.id,r.encounter?.stage,r.encounter?.stage==='outcome'?Math.floor((ENCOUNTER_OUTCOME_SECONDS-r.encounter.remaining)/2.4):r.encounter?.stage==='story'?Math.floor((encounterStorySeconds(r.encounter.kind)-r.encounter.remaining)/(encounterStorySeconds(r.encounter.kind)/2)):0,r.encounter?.index,r.encounter?.failures,r.encounter?.player,r.encounter?.match?.tiles.join(),r.encounter?.match?.selected,r.encounter?.match?.cleared,r.encounter?.timing?.hits,r.itemOrder?.order.join(),r.itemOrder?.locked.join(),r.itemOrder?.selected,r.itemOrder?.lastCheck,!!r.itemOrder?.checkFeedback,r.encounter?newIncidentRenderKey(r.encounter):'',r.football?.goals,r.football?.shot,r.football?.keeper,r.football?.pending,r.football?.lastResult,r.ip?.id,r.challengeFeedback?.correct,r.challengeFeedback?.choice,r.math?.question,r.puzzle.placed.join(),r.puzzle.selected].join('|');if(key!==this.lastUIKey){if(r.encounter?.stage==='outcome'||r.encounter?.stage==='story'){this.lastBabble=-1;this.babbleStep=0}this.lastUIKey=key;this.drawUI()}
   if(m==='won'||m==='lost')this.finish(m==='won');
  }
  if(this.phase==='classroom'){
   const c=this.classroom;for(const e of c.consumeEvents()){
    if(e.type==='warning')audio.play('sfx_mic',.5);if(e.type==='question')audio.play('sfx_ui',.65);
    if(e.type==='choice'){audio.play(e.correct?'sfx_correct':'sfx_wrong',.65);if(e.en&&e.zh)this.choiceResult.show({en:e.en,zh:e.zh},!!e.correct)}
    if(e.type==='food-complete')audio.play('sfx_correct',.25);
    if(e.type==='quiz-correct'){audio.play('sfx_correct');this.beginStory('success','classroom',DICTIONARY['story.correct'],1.1)}if(e.type==='called'){this.clearInput();if(c.mode==='quiz'){this.lastCalloutLine=CALLOUT_LINES[(this.storySerial++ +Math.floor(Math.random()*CALLOUT_LINES.length))%CALLOUT_LINES.length];this.beginStory('callout','classroom',this.lastCalloutLine,2.1);audio.play('sfx_v49_callout',.7)}}
    if(e.type==='action'&&(e.action!=='sleep'||e.key==='stop'))audio.stopEffect('sfx_v54_snore');
    if(e.type==='action'&&e.key!=='stop'){if(e.action==='sleep')this.lastSleepSound=this.phaseAge;const key:Record<string,string>={notes:'sfx_write',water:'sfx_water',laptop:'sfx_keyboard',book:'sfx_page',eat:'sfx_v54_eat_'+c.currentFood,sleep:'sfx_v54_snore'};if(e.action&&key[e.action])audio.play(key[e.action],.5)}
   }
   if(c.activeAction==='sleep'&&this.phaseAge-this.lastSleepSound>2.4){this.lastSleepSound=this.phaseAge;audio.play('sfx_v54_snore',.32)}
   const key=c.mode+'|'+c.professor+'|'+c.decision?.id+'|'+c.foodsEaten;if(key!==this.lastUIKey){this.lastUIKey=key;this.clearInput();this.drawUI()}
   if(c.mode==='won'||c.mode==='lost')this.finish(c.mode==='won');
  }
 }
 bossEvents(){for(const e of this.boss.consumeEvents()){if(e==='skill-ready')audio.skillReady();if(e==='skill')audio.play('sfx_skill_'+(this.boss.skill==='aegis'?'shield':this.boss.skill==='supernova'?'laser':this.boss.skill),.85);if(e==='cannon-shot')audio.play('sfx_skill_pulse',.65);if(e==='ant-awaken')audio.play('sfx_skill_pulse',.45);if(e==='supernova-burst'){audio.play('sfx_skill_pulse',.65);!this.gentleEffects&&this.cameras.main.flash(100,220,210,255,false)}if(e==='hit')!this.gentleEffects&&this.cameras.main.shake(120,.004)}if(this.boss.mode!=='playing')this.finish(this.boss.mode==='won')}
 showNotice(s:string,seconds:number){this.notice=s;this.noticeTime=seconds}
 update(_time:number,delta:number){
  if(!this.ready)return;this.syncTrialAccess();
  if(this.iris?.active){this.iris.tick(Math.min(delta/1000,.05),this.paused||this.portrait);app.dataset.phase=this.phase;app.dataset.paused=String(this.paused);app.dataset.audio=JSON.stringify(audio.playbackState);if(this.iris.stage!=='closing'){this.paint();this.updateUI()}return}
  const frames=this.qa?this.qaFrames:rehearsal&&import.meta.env.DEV?Math.max(1,Math.min(100,Number(pageQuery.get('training-speed')||1))):1;
  for(let subframe=0;subframe<frames;subframe++){this.simulate(Math.min(delta/1000,!this.qa&&this.phase==='train'?1:.05)*(rehearsal&&this.trainingMode==='play'?.7:1));if(this.iris?.active)break}
  if(this.iris?.stage==='closing')return;
  this.paint();this.updateUI();if(rehearsal){const dt=Math.min(delta/1000,.05);if(this.endShown&&!this.paused&&this.trainingMode==='demo'){this.trainingLoopAge+=dt;if(this.trainingLoopAge>2.5)this.restartTraining()}this.trainingPulse+=dt;if(this.trainingPulse>.35){this.trainingPulse=0;this.postTraining('state',{chapter:rehearsal,phase:this.phase,mode:this.trainingMode,waiting:!!this.trainingCoach.waiting,elapsed:this.phaseAge,ended:this.endShown,won:this.trainingWon})}}
 }
 simulate(dt:number){if(fixture&&pageQuery.has('still'))dt=0;this.frameTick++;app.dataset.phase=this.phase;app.dataset.handMode=handMode97.mode;app.dataset.elapsed=this.phaseAge.toFixed(3);app.dataset.paused=String(this.paused);app.dataset.delta=String(dt);app.dataset.character=session.studentId;app.dataset.characterName=studentName();app.dataset.customAppearance='null';app.dataset.skill=session.skill.id;app.dataset.coins=String(workshop.coins);app.dataset.route=session.routeId;app.dataset.practice=session.journey.practiceChapter||'';app.dataset.voice=JSON.stringify(audio.voiceState);app.dataset.audio=JSON.stringify(audio.playbackState);app.dataset.qaLog=JSON.stringify(this.qaLog);app.dataset.model=JSON.stringify(this.phase==='alarm'?{x:this.alarm.x,target:this.alarm.target,stage:this.alarm.stage,stageTime:this.alarm.stageTime,hits:this.alarm.hits,streak:this.alarm.streak,mode:this.alarm.mode,escapeProgress:this.alarm.escapeProgress,escapeRemaining:this.alarm.escapeRemaining}:this.phase==='metro'?{x:this.metro.x,y:this.metro.y,remaining:this.metro.remaining}:this.phase==='runner'?{mode:this.runner.mode,floor:this.runner.floor,distance:this.runner.distance,y:this.runner.y,remaining:this.runner.remaining,progress:this.runner.climbProgress,hits:this.runner.hits,encounter:this.runner.encounter?{...this.runner.encounter,sequence:this.runner.encounter.game==='memory'&&this.runner.encounter.stage==='input'?[]:this.runner.encounter.sequence}:null,sort:this.runner.itemOrder?{...this.runner.itemOrder,answer:undefined}:null,math:this.runner.math,ip:this.runner.ip,football:this.runner.football,wrongAnswers:this.runner.wrongAnswers,doorWait:this.runner.doorWait,puzzle:this.runner.puzzle}:this.phase==='boss'?{mode:this.boss.mode,avatarScale:this.boss.avatarScale,avatar:this.boss.avatar,difficulty:this.boss.difficulty,duration:this.boss.duration,elapsed:this.boss.elapsed,skillUsed:this.boss.skillUsed,skillUses:this.boss.skillUses,cannonShots:this.boss.cannonShots,skillCooldown:this.boss.skillCooldown,skillRemaining:this.boss.skillRemaining,skillReady:this.boss.skillReady,hazards:this.boss.hazards.length,x:this.boss.x,y:this.boss.y}:{mode:this.classroom.mode,elapsed:this.classroom.elapsed,suspicion:this.classroom.suspicion,energy:this.classroom.energy,satiety:this.classroom.satiety,stamina:this.classroom.stamina,blockedActions:this.classroom.blockedActions,lowVitals:this.classroom.lowVitals,foodsEaten:this.classroom.foodsEaten,foodProgress:this.classroom.foodProgress,activeAction:this.classroom.activeAction,professor:this.classroom.professor,decision:this.classroom.decision});
  app.dataset.assisted=String(session.rescue.assisted.has(this.phase as ChapterId));app.dataset.completionModes=JSON.stringify(session.rescue.modes);app.classList.toggle('has-story',!!this.story);app.dataset.story=this.story?JSON.stringify({kind:this.story.kind,elapsed:this.story.elapsed,chapter:this.story.chapter}):'';
  const professorContext:ProfessorContext|null=this.phase!=='classroom'?null:this.story&&this.story.kind!=='reply'?this.story.kind==='callout'?'callout':this.story.kind==='failure'?'failure':'success':!this.story&&this.classroom.mode==='quiz'?'quiz':null;if(professorContext){this.professorPortrait.use(professorContext,this.story?'story:'+this.dialogueSerial:'quiz:'+this.classroom.rescuesUsed+':'+this.classroom.quiz?.question.en);this.professorPortrait.tick(dt,this.paused||this.portrait)}else if(this.professorPortrait.active)this.professorPortrait.end();if(this.phase==='classroom'){this.professorWorld.use(this.classroom.professor,'world:'+this.classroom.professor+':'+(this.classroom.decision?.id??this.classroom.rescuesUsed));this.professorWorld.tick(dt,this.paused||this.portrait||!!this.story)}else this.professorWorld.end();
  this.choiceResult.tick(dt,this.paused||this.portrait);
  if(this.story){if(!this.paused&&!this.portrait){this.story.tick(dt);if(this.story.done){this.story=null;this.lastBabble=-1;this.clearInput();this.drawUI()}}return}
  if(this.phase==='menu'&&!this.paused){this.shop.tick(dt)}
  const trainingWait=rehearsal?this.trainingCoach.visit(this.trainingCue(),this.trainingMode==='play'):false;app.dataset.trainingWaiting=String(trainingWait);
  if(!this.paused&&!this.portrait&&!this.endShown&&!trainingWait){
   this.phaseAge+=dt;this.updateThought(dt);this.noticeTime=Math.max(0,this.noticeTime-dt);
   const due=this.timeline.filter(q=>q.at<=this.phaseAge);this.timeline=this.timeline.filter(q=>q.at>this.phaseAge);const attempt=session.attemptId;for(const q of due){if(attempt===session.attemptId)q.fn()}if(this.iris?.active)return;
   const held=(...keys:string[])=>keys.some(k=>this.held.has(k)||this.touchHeld.has(k));
   if(rehearsal&&this.trainingMode==='demo'){if(this.phase==='alarm')this.trainingPilot.alarm(this.alarm,dt);if(this.phase==='runner')this.trainingPilot.runner(this.runner);if(this.phase==='classroom')this.trainingPilot.classroom(this.classroom);if(this.phase==='boss'){this.trainingPilot.boss(this.boss);if(this.boss.elapsed>11&&this.boss.skillReady)this.boss.useSkill()}}
   if(this.qa&&this.phase==='alarm')this.pilot.alarm(this.alarm,dt);
   if(this.qa&&this.phase==='runner'){this.pilot.runner(this.runner);if(this.pilot instanceof TimingAuditPilot)app.dataset.qaTrace=JSON.stringify(this.pilot.trace)}
   if(this.qa&&this.phase==='boss')this.pilot.boss(this.boss);
   if(this.qa&&this.phase==='classroom')this.pilot.classroom(this.classroom);
   if(this.phase==='alarm'){session.report.totalTime+=dt;this.alarm.move(Number(held('KeyD','ArrowRight','right'))-Number(held('KeyA','ArrowLeft','left')),dt);this.alarm.tick(dt)}
   if(this.phase==='metro'){
    session.report.totalTime+=dt;if(rehearsal&&this.trainingMode==='demo')this.trainingPilot.metro(this.metro,dt);else if(this.qa)this.pilot.metro(this.metro,dt);else this.metro.tick(dt,Number(held('KeyD','ArrowRight','right'))-Number(held('KeyA','ArrowLeft','left')),Number(held('KeyS','ArrowDown','down'))-Number(held('KeyW','ArrowUp','up')));
    if(this.metro.remaining<=Math.min(24,(speechEntries.voice_close_recorded?.duration||14.21)+.4)&&!this.speechKey){this.speak('voice_close_recorded')}
    if(this.metro.remaining<=10){this.beepTime-=dt;if(this.beepTime<=0){audio.play('sfx_gate',.22);this.beepTime=this.metro.remaining<=5?.32:.8}}
   }
   if(this.phase==='runner'){if(this.runner.encounter?.game==='balance'&&!this.qa&&!(rehearsal&&this.trainingMode==='demo'))this.runner.setBalanceDirection((Number(held('KeyD','ArrowRight','balance-right'))-Number(held('KeyA','ArrowLeft','balance-left'))) as -1|0|1);if(this.runner.active)session.report.totalTime+=dt;this.runner.tick(dt)}
   if(this.phase==='classroom'){if(['playing','quiz'].includes(this.classroom.mode))session.report.totalTime+=dt;this.classroom.tick(dt)}
   if(this.phase==='boss'){session.report.totalTime+=dt;const dx=Number(held('ArrowRight','KeyD'))-Number(held('ArrowLeft','KeyA')),dy=Number(held('ArrowDown','KeyS'))-Number(held('ArrowUp','KeyW'));if(dx||dy)this.boss.moveTo(this.boss.x+dx*700*dt,this.boss.y+dy*700*dt);this.boss.tick(dt);this.bossEvents();if(import.meta.env.DEV)app.dataset.audio=JSON.stringify(audio.playbackState)}
   this.frameEvents();if(this.iris?.active)return;
   if(this.phase==='train'&&audio.voiceState?.started)this.phaseAge=Math.max(this.phaseAge,.65+audio.voiceState.elapsed);
   if(this.phase==='train'&&canFinishTrain(this.phaseAge,speechEntries['voice_arrival_'+session.routeId]?.duration||10,audio.voiceState)){audio.play('sfx_door');this.showTutorial('runner')}
  }
  if(this.qa&&!this.paused&&!this.portrait){
   this.qaDelay+=dt;
   if(this.endShown&&this.qaDelay>.8&&session.journey.mode!=='practice'){if((this.phase==='alarm'&&this.alarm.mode==='lost')||(this.phase==='metro'&&this.metro.mode==='lost')||(this.phase==='runner'&&this.runner.mode==='lost')||(this.phase==='classroom'&&this.classroom.mode==='lost')||(this.phase==='boss'&&this.boss.mode==='lost')){this.qaFailures++;this.qaLog.push({failure:this.phase});if(this.qaFailures<3)this.handle('retry');}else this.handle('next');this.qaDelay=0;}
   else if(this.phase==='menu'&&this.qaDelay>.5&&session.journey.mode!=='practice'){this.handle('start');this.qaDelay=0;}
   else if(this.phase==='sleep'&&this.qaDelay>1.2){this.handle('start-day');this.qaDelay=0;}
   else if(this.phase==='boss-tutorial'&&this.qaDelay>1.2){if(fixture&&pageQuery.has('boss-difficulty'))this.handle('boss-difficulty:'+parseBossDifficulty(pageQuery.get('boss-difficulty')));this.handle('begin-boss');this.qaDelay=0;}
   else if(this.phase==='tutorial'&&this.qaDelay>1.2){this.handle('begin');this.qaDelay=0;}
   if(this.phase==='result')app.dataset.qaResult=JSON.stringify({character:session.studentId,name:studentName(),skill:session.skill.id,route:session.routeId,...session.report,normalSpeed:this.qaFrames===1,bossAudit:{difficulty:this.boss.difficulty,duration:this.boss.duration,spawned:this.boss.spawned,peakVisible:this.boss.peakVisible,destroyed:this.boss.destroyed},incidentAudit:{stories:[...this.runner.encounterHistory],games:[...this.runner.encounterGameHistory]},missingImages:this.imageLoads,failures:this.qaFailures,log:this.qaLog});
  }
 }
 image(id:string,key:string,x:number,y:number,w:number,h?:number,depth=2,originY=.5,alpha=1){
  this.used.add(id);let im=this.images.get(id);if(!im){im=this.add.image(0,0,key);this.images.set(id,im)}
  im.setCrop().setTexture(key).setPosition(x,y).setOrigin(.5,originY).setDepth(depth).setAlpha(alpha).setVisible(true).setAngle(0).setFlipX(false);
  const tex=this.textures.get(key).getSourceImage() as HTMLImageElement,match=key.match(/^v50-(U\d\d|M01|M02|F01|F02)-run/),scale=match?(motionScale[match[1]]||1):1;im.setDisplaySize(w*scale,(h??w*tex.height/tex.width)*scale);if(/^(?:v49|v50)-(U\d\d|M01|M02|F01|F02)-(run|peace|hug|called)/.test(key)&&originY===1)im.setOrigin(.5,282/288);const crop=spriteClipForKey(key);if(crop)im.setCrop(crop.x,crop.y,crop.width,crop.height);return im;
 }
 text(id:string,s:string,x:number,y:number,size=22,color='#203951',depth=6,align='center'){
  this.used.add(id);let tx=this.texts.get(id);if(!tx){tx=this.add.text(x,y,s,{fontFamily:'Trebuchet MS, Arial, sans-serif',fontSize:size,color,align});this.texts.set(id,tx)}tx.setText(s).setPosition(x,y).setFontSize(size).setColor(color).setDepth(depth).setOrigin(align==='left'?0:.5,.5).setVisible(true);return tx;
 }
 bg(key:string,x=640,id='background'){return this.image(id,key,x,360,1280,720,0)}
 actor(pose:string,x:number,y:number,w=130,depth=4){return this.image('hero',heroKey(pose),x,y,w,pose.startsWith('top_')?77:undefined,depth,1)}
 paint(){
  if(!this.g)return;this.used.clear();this.g.clear();this.arm.clear();this.cinema.clear();const age=this.phaseAge,ad=session.routeId==='admiralty',id=session.characterId;
  if(this.phase==='menu')this.bg(homeSceneKey(styles.home));
  else if(this.phase==='result')this.bg('bg-B13');
  else if(this.phase==='sleep'||this.phase==='alarm'){
   const frame=this.phase==='alarm'&&this.alarm.stage==='press'?1:Math.floor(age*.38)%2;
   this.bg(session.fixedId?'v47-bedroom-'+session.fixedId+'-'+(this.phase==='alarm'&&this.alarm.stage==='press'?'reach':'sleep')+'-'+frame:'v2-bedroom-'+id+'-'+frame);
   if(this.phase==='alarm'){
    const a=this.alarm,y=661;
    if(a.stage==='warning'||a.stage==='press'){this.g.fillStyle(a.warningLocked?0xdc864e:0x778982,.25).fillEllipse(a.target,y-7,a.timing.handWidth,24);this.g.lineStyle(2,0xe4ac57,.85).strokeEllipse(a.target,y-7,a.timing.handWidth,24)}
    if(a.mode==='escape'||a.mode==='escape-jump'){
     const jump=a.mode==='escape-jump'?Math.min(1,a.jumpTime/.65):0,wiggle=a.mode==='escape'?Math.sin(a.escapeElapsed*38)*(4+a.escapeProgress*.045):0;
     this.image('clock-gripped','v4-alarm-grip',a.x+wiggle,y+3,210,197,8,1).setAngle(wiggle*.65).setAlpha(1-jump);
     if(jump>0)this.image('clock-freed','prop-P01-1',a.x+Math.sin(jump*3)*145,y-180*Math.sin(jump*Math.PI),94,undefined,9,1).setAngle(jump*230);
    }else this.image('clock','prop-P01-'+(a.stage==='press'&&a.resolved&&a.hits?3:Math.floor(age*9)%2+1),a.x,y,88,undefined,7,1);
    if(a.stage==='press'||a.stage==='recover'){
     const k=a.stage==='press'?Math.min(1,a.stageTime/.12):Math.max(0,1-a.stageTime/a.timing.recover);
     const handY=290+(y-25-290)*k;
     this.image('slap-hand','v2-alarm-hand',a.target,handY,126,160,8,.6).setOrigin(.48,.6);
    }
   }
  }else if(this.phase==='tutorial'){
   this.bg(this.section==='alarm'?(session.fixedId?'v47-bedroom-'+session.fixedId+'-sleep-0':'v2-bedroom-'+id+'-0'):this.section==='metro'?'bg-B04':this.section==='runner'?(ad?'bg-B07':'bg-B09'):(ad?'bg-B11':'bg-B12'));
   if(this.section!=='alarm')this.image('intro-portrait',heroKey('portrait'),280,450,166,166,3);
  }else if(this.phase==='gate'){
   if(age<1.8){this.bg('bg-B03-0');this.actor('idle_left',820-age*140,660,280)}
   else if(age<3.3){this.bg('bg-B03-1');this.actor('back',820+(age-1.8)*65,660-(age-1.8)*42,220-(age-1.8)*18)}
   else{
    const opened=age>=5,key=opened?'v2-gate-open':'v2-gate-wide';this.bg(key);const p=clamp((age-3.3)/1.7,0,1),exit=clamp((age-5.05)/2.15,0,1),x=age<5.05?450+350*p:800+330*exit;this.actor(age>4.86&&age<5.22?'idle_right':'run'+Math.floor(age*16)%12,x,559,190);
    if(age>4.9&&age<5.25){this.g.setDepth(5).fillStyle(0x64bac3,1).fillRoundedRect(844,411,30,19,3);this.g.fillStyle(0xf6d47b,1).fillRect(850,417,8,6)}
    if(x>972)this.image('gate-front',key,640,360,1280,720,6).setCrop(996,416,155,156);
   }
  }else if(this.phase==='metro'){
   const m=this.metro;this.bg('bg-B04');
   this.image('train-door','prop-P02-'+(m.mode==='lost'?8:10),1065,99,126,105,2);
   this.g.setDepth(2).fillStyle(m.remaining<=10?0xeeb24f:0x41aa9a,.2+.08*Math.sin(age*5)).fillRoundedRect(m.goal.x,m.goal.y,m.goal.w,m.goal.h,5);
   this.text('goal-arrow','↑',1060,177,26,'#2d8279',5);
   for(const item of metroRenderPlan(m.npcs,{x:m.x,y:m.y,key:heroKey('top_'+m.direction+(m.moving?Math.floor(age*8)%2:0))})){const image=this.image(item.id,item.key,item.x,item.y,item.width,item.height,3+item.sortY/1000,item.origin);if(item.crop)image.setCrop(item.crop.x,item.crop.y,item.crop.w,item.crop.h);if(item.angle)image.setAngle(item.angle)}
   this.g.setDepth(6).fillStyle(0x36c581,1).fillTriangle(m.x-7,m.y-85,m.x+7,m.y-85,m.x,m.y-74);this.g.lineStyle(2,0xffffff,.9).strokeTriangle(m.x-7,m.y-85,m.x+7,m.y-85,m.x,m.y-74);
  }else if(this.phase==='train'){
   const arrivalAt=this.trainLength()-3.2;if(age<arrivalAt){this.bg(trainSceneKey(session.studentId),640+Math.sin(age*1.5)*1.5);this.g.setDepth(7).lineStyle(2,0xd7f3ed,.3).strokeCircle(1080,140,15+Math.sin(age*5)*3)}
   else{this.bg('v3-arrival-'+session.routeId);this.actor('run'+Math.floor(age*16)%12,230+Math.min(3.2,age-arrivalAt)*90,646,210)}
  }else if(this.phase==='runner')this.paintRunner();
  else if(this.phase==='classroom')this.paintClassroom();
  else if(this.phase==='boss')this.paintBoss();
  else if(this.phase==='boss-tutorial')this.bg('bg-B13');
  if(this.story)this.paintStory();
  for(const[k,v]of this.images)if(!this.used.has(k))v.setVisible(false);for(const[k,v]of this.texts)if(!this.used.has(k))v.setVisible(false);
 }
 paintClassroom(){
  const c=this.classroom;this.bg(session.routeId==='admiralty'?'bg-B11':'bg-B12');
  if(c.mode==='quiz'){this.paintClassDialogue();return}
  this.professorWorld.use(c.professor,'world:'+c.professor+':'+(c.decision?.id??c.rescuesUsed));
  this.image('prof',this.professorWorld.key,c.professor==='teaching'?620:706,458,99,176,2,1);
  if(session.routeId==='admiralty')this.image('lectern-front','bg-B11',640,360,1280,720,3).setCrop(575,386,130,73);
  const peers=CHARACTERS.filter(id=>id!==session.characterId),defaultPoses=['notes','laptop','book'];
  peers.forEach((id,i)=>{const pose=c.decision?.npcActions[i]||defaultPoses[i],x=500+i*300;
   if(pose==='bend')this.image('seated'+i,'v3-bend-'+id,x,568,240,200,4,1);
   else this.image('seated'+i,'char-'+id+'-class_'+pose,x,515,169,141,4,1);
  });
  const asleep=c.mode==='playing'&&c.activeAction==='sleep',eating=c.mode==='playing'&&c.activeAction==='eat',pose=c.activeAction||'idle';
  if(eating)this.image('hero',session.fixedId?heroKey('class_eat_'+c.currentFood+'-'+(Math.floor(c.foodProgress/FOOD_SECONDS*4)%2)):eatingAssetKey(session.characterId,c.currentFood,c.foodProgress,FOOD_SECONDS),240,515,169,141,5,1);
  else if(pose==='bend'&&!c.lowVitals)this.image('hero',session.fixedId?heroKey('class_bend'):'v3-bend-'+session.characterId,240,567,240,200,5,1);
  else{const depletedPose=!asleep&&!eating&&c.lowVitals?(c.lowEnergy&&(!c.lowStamina||c.energy<=c.stamina)?'tired':'hungry'):null;
   this.image('hero',session.fixedId?heroKey('class_'+(depletedPose|| (asleep?'sleep':pose))):depletedPose?'v43-'+session.characterId+'-'+depletedPose:asleep?'v2-sleep-'+session.characterId:'char-'+session.characterId+'-class_'+pose,240,515,169,141,5,1);
  }
  if(asleep)this.text('sleep-z','z z',255,407-Math.sin(this.phaseAge*2)*3,18,'#4d7590',7);
 }
 paintBoss(){
  const b=this.boss,age=this.phaseAge,avatar=b.avatar,centerY=b.y-avatar.centerOffset;
  const hues=[0x54bfd0,0x9a8cdb,0x45bbaa,0xe8a45e,0x618fd3,0x7cae60,0xc66b85,0x50b5b8];
  this.bg(session.routeId==='admiralty'?'bg-B11':'bg-B12');
  const g=this.g.setDepth(3),fx=this.arm.setDepth(8);
  // A lit, glassy playfield retains the campus room instead of flattening it white.
  for(let row=0;row<30;row++)g.fillStyle(0xc8e8eb,.60+row*.007).fillRect(0,130+row*20,1280,21);
  g.lineStyle(1,0x69b2bc,.24);
  for(let x=-600;x<=1900;x+=150)g.lineBetween(640+(x-640)*.1,140,x,720);
  for(const y of [173,221,281,359,459,590,714])g.lineBetween(0,y,1280,y);
  g.fillStyle(0xffffff,.12).fillRect(9,140,1262,5);
  const pressure=b.stage===2?0xea8469:0x4caaaf;
  g.lineStyle(3,0x326e87,.7).strokeRoundedRect(13,140,1254,568,12);
  for(const x of [21,1254])for(let i=0;i<13;i++)g.fillStyle(i<=b.elapsed/30*13?pressure:0x91b9bc,.5+.2*Math.sin(age*4+i)).fillRect(x,166+i*38,5,23);
  // Subtle moving wind strokes add depth without hiding incoming work.
  g.lineStyle(2,0xffffff,.25);for(let i=0;i<16;i++){const x=35+(i*193)%1200,y=150+(age*(70+b.stage*35)+i*83)%540;g.lineBetween(x,y,x-7,y+31)}
  for(const warning of b.warnings){
   const pulse=.58+.16*Math.sin(age*24);for(const x of warning.xs){g.fillStyle(0xe48b24,pulse).fillRect(x-30,147,60,8);g.lineStyle(3,0xc57016,pulse).lineBetween(x,163,x,218);this.text('warn-'+warning.id+'-'+x,'!',x,175,24,'#913b16',5)}
   g.lineStyle(5,0x137253,.96).lineBetween(warning.gap-58,158,warning.gap+58,158);
  }
  b.hazards.forEach(w=>{
   const color=hues[w.kind],trail=18+w.vy*.06;
   g.lineStyle(3,color,.15).lineBetween(w.x,w.y-5,w.x-w.vx*.1,w.y-trail);
   g.fillStyle(0x244a68,.12).fillEllipse(w.x+6,w.y+w.h*.27,w.w*.7,11);
   this.image('work-'+w.id,'v42-work-'+ASSIGNMENTS[w.kind].art,w.x,w.y,w.w,w.h,5).setAngle(w.angle*180/Math.PI+Math.sin(age*2+w.id)*3);
   if(w.y>centerY-145&&w.y<centerY+80)this.text('paper-'+w.id,loc.pick(ASSIGNMENTS[w.kind]),w.x,w.y+w.h*.42,11,'#fffdf0',6).setStroke('#31566a',3).setFontStyle('bold');
  });
  for(const p of b.bursts){const progress=1-p.life/.48;for(let i=0;i<10;i++){const a=i*Math.PI/5+p.kind,dist=8+progress*(35+i%3*12);g.fillStyle(i%3?0xf8f0c5:hues[p.kind],(1-progress)*.85).fillRect(p.x+Math.cos(a)*dist,p.y+Math.sin(a)*dist,4+i%2*3,4+i%2*3)}g.lineStyle(2,hues[p.kind],1-progress).strokeCircle(p.x,p.y,12+progress*43)}
  const ant=isPassiveSkill(b.skill),scale=b.avatarScale;
  g.fillStyle(0x276b83,.18).fillEllipse(b.x,b.y+3,63*scale,14*scale);g.lineStyle(2,0xb9eeec,.9).strokeEllipse(b.x,b.y+3,Math.max(ant?24:0,67*scale),Math.max(ant?7:0,16*scale));
  this.image('hero',isCannonSkill(b.skill)?cannonHeldKey(session.studentId):heroKey('front'),b.x,b.y,avatar.width,avatar.height,7,isCannonSkill(b.skill)?CANNON_HELD_ORIGIN:1);
  if(ant&&b.elapsed>=ANT_START_SECONDS)this.text('ant-locator74','ANT ▾',b.x,b.y-avatar.height-13,11,'#285d63',9).setStroke('#fff8df',3);
  fx.fillStyle(0xffffff,.7).fillCircle(b.x,centerY,Math.max(1,3*scale));
 }

 paintRunner(){
  const r=this.runner,ad=session.routeId==='admiralty',m=r.mode;let ground=654;
  if(['door','loading','puzzle','scanning'].includes(m)){
   this.bg(ad?'bg-B08':'bg-B10');this.image('hero',heroKey('idle_right'),ad?1048:1100,ad?545:620,(ad?255:250)*2/3,ad?255:250,4,1);
   if(m==='loading'&&r.modeTime<.8){const rx=ad?1055:1247,ry=ad?382:430,k=Math.min(1,r.modeTime/.35);this.g.setDepth(6).fillStyle(0x58cfa0,.3).fillCircle(rx,ry,17+Math.sin(r.modeTime*12)*3);this.g.fillStyle(0xfff9e9,1).fillRoundedRect(rx-34+20*k,ry-12,28,18,3);this.g.fillStyle(0x397c99,1).fillRect(rx-32+20*k,ry-10,24,4);this.g.fillStyle(0xc8dcd8,1).fillCircle(rx-25+20*k,ry,3);this.g.lineStyle(2,0x7e9e99,1).lineBetween(rx-19+20*k,ry-1,rx-9+20*k,ry-1)}
   if(m==='scanning'){this.image('face-scan',heroKey('portrait'),718,355,216,216,6);this.g.setDepth(7).lineStyle(3,0x4ba997).strokeRoundedRect(602,239,232,232,15);const sy=247+(this.phaseAge*105)%215;this.g.lineStyle(2,0x5bd4b8).lineBetween(608,sy,828,sy)}
   return;
  }
  if(m==='seated'||m==='won'){this.bg(ad?'bg-B11':'bg-B12');this.image('arrival-seat',heroKey('class_idle'),240,540,169,141,4,1);return}
  this.bg(r.floor===3?(ad?'bg-B08':'bg-B10'):(ad?'bg-B07':'bg-B09'));
  if(m==='escalator'){
   if(this.visualStairFloor!==r.floor){this.visualStairFloor=r.floor;this.visualStair=0}
   this.visualStair+=(r.climbProgress/100-this.visualStair)*.22;
   const moving=r.elapsed-r.lastStepAt<.55,pose=moving?'run'+Math.floor(this.phaseAge*16)%12:'idle_right',p=stairFoot(session.routeId,this.visualStair);
   this.actor(pose,p.x,p.y,139);return;
  }
  let heroX=300,heroH=194,depth=4;
  if(r.floor===3){const p=corridorProjection(session.routeId,r.distance);heroX=p.x;ground=p.y;heroH=p.heroHeight}
  for(const[i,o]of r.obstacles.entries()){
   const p=r.floor===3?corridorProjection(session.routeId,o.x):{x:heroX+o.x-r.distance,y:ground,scale:1};
   if(p.x< -180||p.x>1450)continue;
   const key=o.kind==='phone'?'student-phone':o.kind==='cart'?'prop-P03-3':o.kind==='doublebox'?'prop-P03-2':o.kind==='box'?'prop-P03-0':'v3-obstacle-'+o.kind;
   const w=o.w*p.scale,h=o.h;
   if(o.hit){this.image('obstacle'+i,key,p.x+42,p.y+12,w*.8,h*.45,2,1,.28);continue}
   const dog=o.kind==='dog'&&(o.vx??0)<0;this.image('obstacle'+i,key,p.x,p.y-(dog?Math.abs(Math.sin(this.phaseAge*17))*4:0),w,h,3,1).setFlipX(dog);if(dog){this.g.setDepth(3).lineStyle(2,0x81a39e,.6).lineBetween(p.x+25,p.y-28,p.x+51,p.y-28)}
  }
  if(m==='encounter'&&r.encounter){
   const e=r.encounter,kind=e.kind==='travel-card'?'books':e.kind,done=e.stage==='outcome';
   const key=encounterNPCKey(e.kind,done),cat=e.kind==='stray-kitten',npcWidth=e.kind==='sausage-vendor'?280:cat?80:key.startsWith('v53-event-')?143:160;
   const slide=e.stage==='alert'?Math.min(1,r.modeTime/.5):1;
   const progress=done?Math.min(1,(ENCOUNTER_OUTCOME_SECONDS-e.remaining)/.45):0,walk=done&&['visitor','vendor'].includes(kind)?(ENCOUNTER_OUTCOME_SECONDS-e.remaining)*70:0;this.image('encounter-person',key,heroX+185+(1-slide)*300+walk,ground,npcWidth,kind==='sausage-vendor'?233:cat?80:214,4,1,done&&kind==='grandmother'?progress:1);if(done&&kind==='grandmother'&&progress<1)this.image('grandma-fallen','v2-event-grandmother',heroX+185,ground,160,214,4,1,1-progress);
   if(done&&kind!=='grandmother'&&kind!=='stray-kitten'&&kind!=='sausage-vendor'){
    if(kind==='visitor')this.text('directions','→',heroX+270,ground-120,40,'#329c91',6);
    else{const oy=ground-50-Math.sin(Math.min(1,(ENCOUNTER_OUTCOME_SECONDS-e.remaining)/ENCOUNTER_OUTCOME_SECONDS)*Math.PI)*80;if(kind==='travel-card'){this.g.setDepth(6).fillStyle(0x57b6c1,1).fillRoundedRect(heroX+145,oy-10,32,21,3);this.g.fillStyle(0xf5d27b,1).fillRect(heroX+151,oy-5,7,7)}else{const object=kind==='books'||kind==='assignment'?'prop-P03-5':'v3-obstacle-bag';this.image('returned-object',object,heroX+160,oy,48,48,6)}}
   }
  }
  const pose=r.mode==='lost'||r.stumble>0?'stumble':r.y>0?'jump':m==='encounter'?'idle_right':'run'+Math.floor(this.phaseAge*16)%12;
  this.image('hero',heroKey(pose),heroX,ground-r.y,heroH*2/3,heroH,depth,1);
  if(m==='encounter'&&r.encounter?.stage==='outcome')for(const id of ['hero','encounter-person','grandma-fallen','returned-object'])this.images.get(id)?.setVisible(false);
  if(r.bonus>0)this.image('speed','prop-P03-14',heroX-105,ground-70,65,undefined,5,.5,.8);
 }
 keyName(k:string){return({Space:'SPACE',ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓'} as Record<string,string>)[k]||k.replace('Key','').replace('Digit','')}
 runnerHTML(){
  const r=this.runner,m=r.mode,arcade=r.arcadeSelection;let s=`${this.tools()}${this.timerHTML()}<div class="chip left-info"><small>${t(session.routeId)}</small><b id="floor"></b></div>${!arcade||arcade.kind==='run'?'<div class="chip crash-chip" id="crashes"></div>':''}${!arcade?'<div class="route-progress"><i id="routeProgress"></i></div>':''}`;
  if(m==='escalator'){
   const stairTitle=r.stairType==='football'?loc.pick(ESCALATOR_COPY_V77.football):t(r.stairType==='sort'?'stairSort':r.stairType==='ip'?'stairIP':'stairMath');
   s+=`<section class="climb-panel panel ${r.football?'football-climb77':r.ip?'ip-climb':r.itemOrder?'sort-climb':''}"><span class="eyebrow">${arcade?loc.pick({en:'GAMES & CHAPTERS',zh:'游戏与章节'}):t('floor',{n:r.floor+1})}</span><h2>${stairTitle}</h2><div class="meter"><i id="climbProgress"></i></div><div class="climb-meta"><b id="climbPercent"></b><small>${t('pendingPenalty')}: <b id="penaltyQueued"></b></small></div>`;
   if(r.football)s+=footballHTML(r.football,loc,{shooterUrl:path('v78-football-shooter'),keeperUrl:path('v78-football-keeper')},r.challengeFeedback?.kind==='football');
   else if(r.ip){const q=r.ip,revealed=r.challengeFeedback?.correct,card=ipCatalog.find(c=>c.id===q.id)!;s+=`<div class="ip-question"><div><span class="eyebrow">${t('questionNo',{n:q.level+1})}</span><p>${loc.pick(q.category)}</p><img class="ip-silhouette" src="${assetUrl((revealed?card.revealUrl:card.silhouetteUrl)||'')}" alt="${revealed?html(loc.pick(card.names)):t('stairIP')}">${card.creditUrl?`<a class="ip-credit76" href="${html(assetUrl(card.creditUrl))}" target="_blank" rel="noopener noreferrer">${loc.pick({en:'Image credits',zh:'素材署名'})}</a>`:''}</div><div class="ip-options">${q.choices.map((c,i)=>btn('ip:'+c.id,`<kbd>${i+1}</kbd>${html(loc.pick(c.names))}`,'primary',r.challengeFeedback?'disabled':'')).join('')}</div></div>`}
   else if(r.math){s+=`<span class="eyebrow question-label">${t('questionNo',{n:r.math.level+1})} · ${loc.pick(r.math.topic)}</span><h3 class="math-question">${r.math.question}</h3><div class="math-options">${r.math.choices.map((n,i)=>btn('math:'+i,`<kbd>${i+1}</kbd>${n}`,'primary',r.challengeFeedback?'disabled':'')).join('')}</div>`}
   else if(r.itemOrder)s+=sortHTML(r.itemOrder,loc,art);

   if(r.challengeFeedback&&!r.football)s+=`<div class="stair-feedback ${r.challengeFeedback.correct?'correct':'wrong'}">${t(r.challengeFeedback.correct?'correctAnswer':'queuedPenalty')}</div>`;
   s+='</section>';
  }else if(m==='encounter'&&r.encounter){s+=incidentHTML(r.encounter,loc,art,this.matchCursor);if(r.encounter.stage==='story'){const beat=arrivalBeat(r.encounter.kind,encounterStorySeconds(r.encounter.kind)-r.encounter.remaining,studentName());s+=renderArrivalBubble({side:beat.side,name:loc.pick(beat.name),line:loc.pick(beat.line),hero:r.encounter.kind==='sausage-vendor'?{x:300,y:395}:{x:300,y:460},npc:r.encounter.kind==='sausage-vendor'?{x:510,y:388}:{x:485,y:440},turn:beat.index})}if(r.encounter.stage==='outcome'){const beat=encounterDialogueBeat(r.encounter.kind,ENCOUNTER_OUTCOME_SECONDS-r.encounter.remaining,session.studentId,studentName());s+=renderVNDialog({side:beat.side,name:loc.pick(beat.name),line:loc.pick(beat.line),portraitUrl:path(beat.portraitKey),portraitKind:beat.side==='right'?(r.encounter.kind==='stray-kitten'?'creature':'full'):'bust',emotion:beat.emotion,lineId:'encounterLine',progress:beat.progress,turn:beat.index})}
  }else if(m==='run')s+=`<div class="runner-controls keyboard-caps"><span class="button control jump">${t('jump')} <kbd>SPACE</kbd></span></div>`;
  else if(m==='puzzle')s+=this.puzzleHTML();
  else if(['door','loading','scanning'].includes(m))s+=`<section class="door-card panel"><span class="eyebrow">${t('floor',{n:3})}</span><h2>${t(m==='door'?'door.forgot':m==='loading'?'checkin.loading':'checkin.success')}</h2><p>${t(m==='door'?'penaltyDoor':'notice.madeIt')}</p><div class="door-count" id="doorCount"></div></section>`;
  return s;
 }
 puzzleHTML(){return facePuzzleHTML(this.runner.puzzle,loc,path(heroKey('portrait')))}

 classroomHTML(){
  const c=this.classroom,status=c.professor==='teaching'?'classroomLecture':c.professor==='looking'?'classroomLooking':c.professor==='question'?'classroomChoose':'classroomFeedback';
  return `<div id="vitalsWarning" class="vitals-warning hidden" aria-hidden="true"></div>${this.tools()}${this.timerHTML()}<div class="chip left-info suspicion"><span>${t('suspicion')}<b id="suspicion"></b></span><div class="meter"><i id="suspicionbar"></i></div></div><div class="chip energy-chip"><span>${t('energy')}<b id="energy"></b></span><div class="meter"><i id="energybar"></i></div></div><div class="chip satiety-chip"><span>${t('satiety')}<b id="satiety"></b></span><div class="meter"><i id="satietybar"></i></div></div><div class="class-state ${c.professor==='looking'||c.decision?'attention':''}"><b id="profState">${t(status)}</b><span id="decisionClock"></span><div class="meter"><i id="decisionBar"></i></div></div><div class="class-feedback" id="classFeedback"></div><div id="classResultNotice" class="class-result-notice hidden" role="status" aria-live="polite"></div><div class="class-rescues" id="classRescues"></div>${renderVitalsCoach(handMode97.mode)}<div class="nap-button button secondary keyboard-caps" id="napButton">zZ ${t('nap')} <kbd>${controlKeys97(handMode97.mode).sleep}</kbd></div><div class="eat-button button secondary keyboard-caps" id="eatButton">${t('eat')} <kbd>${controlKeys97(handMode97.mode).eat}</kbd></div><div class="action-grid">${actionIds.map((a,i)=>`<button class="action-card" data-act="action:${a}" id="action-${a}"><kbd>${i+1}</kbd>${a==='bend'?'<span class="bend-icon"><svg width="32" height="32" viewBox="0 0 32 32" aria-hidden="true"><circle cx="19" cy="7" r="4" fill="#4e8284"/><path d="M10 10L18 15L22 25M10 10L8 22L4 28M18 15L28 20" fill="none" stroke="#4e8284" stroke-width="3" stroke-linecap="round"/><path d="M25 27h5" stroke="#d3a357" stroke-width="3"/></svg></span>':art('ui-U02-'+(12+i))}<span><b>${loc.pick(ACTIONS[a as keyof typeof ACTIONS])}</b></span><small class="reaction-lock hidden">${t('vitalActionLocked')}</small></button>`).join('')}</div><div id="quizLayer">${c.mode==='quiz'&&!this.story?this.quizHTML():''}</div>`;
 }
 handModeTool97(){
  const targetLeft=handMode97.mode==='right',label=loc.pick(targetLeft?{en:'Left',zh:'左手'}:{en:'Right',zh:'右手'}),name=loc.pick(targetLeft?{en:'Switch to left-handed mode · P skill, M sleep, I eat',zh:'切换为左手模式 · P技能、M睡觉、I吃东西'}:{en:'Switch to right-handed mode · Q skill, Z sleep, E eat',zh:'切换为右手模式 · Q技能、Z睡觉、E吃东西'});
  return btn('hand-mode',`<svg class="hand-mode-icon97" viewBox="0 0 30 28" aria-hidden="true" focusable="false"><path d="M10 14V6a2 2 0 0 1 4 0v7-9a2 2 0 0 1 4 0v9-7a2 2 0 0 1 4 0v8-4a2 2 0 0 1 4 0v9c0 5-4 7-8 7-4 0-6-2-8-4l-5-5a2 2 0 0 1 3-3l2 2Z"/></svg><small>${label}</small>`,'tool hand-mode-tool97'+(targetLeft?' is-left':''),`aria-label="${html(name)}" title="${html(name)}" data-hand-mode="${handMode97.mode}"`);
 }
 tools(pausable=true){if(rehearsal)return '';const handModeVisible=this.phase==='classroom'||this.phase==='boss'||this.phase==='boss-tutorial'||this.phase==='tutorial'&&this.section==='classroom';return `<div class="tools">${btn('lang',loc.lang==='en'?'中文':'EN','tool',`aria-label="${t('language')}"`)}${btn('sound',art('ui-U02-'+(audio.muted?19:18)),'tool',`aria-label="${t('sound')}"`)}${handModeVisible?this.handModeTool97():''}${pausable?btn('pause','<svg class="pause-icon95" viewBox="0 0 28 28" aria-hidden="true" focusable="false"><rect x="5" y="4" width="6" height="20" rx="1" fill="#fffcf0" stroke="#2c4b5e" stroke-width="2.2"/><rect x="17" y="4" width="6" height="20" rx="1" fill="#fffcf0" stroke="#2c4b5e" stroke-width="2.2"/></svg>'+'<small class="pause-shortcut95">Esc</small>','tool pause-tool95',`aria-label="${t('pause')} (Esc)" aria-keyshortcuts="Escape" title="${t('pause')} · Esc"`):btn('settings',art('ui-U02-20'),'tool',`aria-label="${t('settings')}"`)}</div>`}
 chapterNo(){return ['alarm','metro','runner','classroom'].indexOf(this.section)+1}
 nicknameRequired95(){return this.phase==='menu'&&!rehearsal&&!fixture&&!this.qa&&nicknameGateRequired(leaderboardClient.snapshot())}
 drawUI(){
  const gate95=this.nicknameRequired95();if(gate95)this.nickname95.prefill(leaderboardClient.snapshot());
  const focused=document.activeElement as HTMLElement|null,nicknameFocus95=focused?.id==='nicknameInput95'?{start:(focused as HTMLInputElement).selectionStart,end:(focused as HTMLInputElement).selectionEnd}:null,nicknameButton95=!!focused?.closest('.nickname-gate95 button'),settingsFocus=this.overlay==='settings'&&focused?.closest('.settings-panel')?(focused.id==='volume'?'volume':focused.dataset.act):null;
  const leaderboardFocus=this.overlay==='leaderboard'&&focused?.closest('.leaderboard82')?{action:focused.dataset.act,input:focused.id==='leaderboardNickname82',start:(focused as HTMLInputElement).selectionStart,end:(focused as HTMLInputElement).selectionEnd}:null;
  if(this.phase==='menu')audio.setScene('menu:'+homeScene(styles.home));
  const scrollPositions=[...ui.querySelectorAll<HTMLElement>('[data-preserve-scroll]')].map(n=>({id:n.dataset.preserveScroll!,top:n.scrollTop}));const p=this.phase;if((p==='tutorial'||p==='boss-tutorial')&&this.trainingEmbed&&ui.querySelector('#trainingMount')){this.syncTrainingShell();return}let s='';
  if(p==='menu'){
   s=this.menuHTML();
  }else if(p==='sleep'){
   s=`${this.tools()}<div class="scene-marker">${t('startTime')}</div><div class="sleep-start"><span class="eyebrow">${t('newDay')}</span><h2>${t('notice.day')}</h2><p>${t('notice.wakeUp')}</p>${btn('start-day',t('startDay')+' →','primary large')}</div>`;
  }else if(p==='tutorial'){
   s=trainingHTML(this.section,loc,session.bossDifficulty,session.skill.id,handMode97.mode);
  }else if(p==='gate'||p==='train'){
   s=`${this.tools()}<div class="scene-marker">${t(p+'.title')}</div>${p==='train'?'<div class="train-audio-progress"><i id="trainAudioBar"></i></div>':`<div class="transition-caption"><b id="transitionTitle">${t(p+'.subtitle')}</b><p id="broadcast"></p></div>`}${btn('skip',t('skip')+' ›','skip')}`;
  }else if(p==='alarm'){
   s=`${this.tools()}<div class="chip left-info alarm-chip"><span>${t('drowsiness')} <b id="drowsy"></b></span><div class="meter"><i id="drowsybar"></i></div></div><div class="chip timer small" id="alarmstreak"></div><div class="chip hit-chip" id="hits"></div><div class="floating-hint" id="alarmHint"></div><section class="escape-meter hidden" id="escapeMeter"><h2>${t('escapeTitle')}</h2><svg viewBox="0 0 140 140" aria-hidden="true"><circle class="ring-track" cx="70" cy="70" r="58"/><circle class="ring-fill" id="escapeRing" cx="70" cy="70" r="58"/><text id="escapePercent" x="70" y="68" text-anchor="middle">0%</text><text id="escapeClock" x="70" y="91" text-anchor="middle">6.0s</text></svg><p>${t('escapeHint')}</p></section><div class="move-buttons keyboard-caps"><span class="button control" id="alarmLeft">← <kbd>A</kbd></span><span class="button control" id="alarmRight"><kbd>D</kbd> →</span></div>`;
  }else if(p==='metro'){
   s=`${this.tools()}${this.timerHTML()}<aside class="chip metro-info"><div><small>${t('chapter',{n:2})}</small><b>${t('station.'+session.routeId)}</b></div><div class="metro-controls-note"><span class="metro-key-group">${['KeyW','KeyA','KeyS','KeyD'].map(k=>`<kbd data-move-key="${k}">${k.slice(-1)}</kbd>`).join('')}</span><small>${loc.lang==='zh'?'或':'OR'}</small><span class="metro-key-group">${[['ArrowUp','↑'],['ArrowLeft','←'],['ArrowDown','↓'],['ArrowRight','→']].map(([k,v])=>`<kbd data-move-key="${k}">${v}</kbd>`).join('')}</span></div></aside><div class="broadcast" id="metroBroadcast"></div>`;
  }else if(p==='runner'){s=this.runnerHTML();
  }else if(p==='classroom'){s=this.classroomHTML();
  }else if(p==='boss-tutorial'){
   s=trainingHTML('boss',loc,session.bossDifficulty,session.skill.id,handMode97.mode);
  }else if(p==='boss'){
   const skill=session.skill;s=`<canvas id="bossFXCanvas" width="1280" height="720" aria-hidden="true"></canvas>${this.tools()}${this.timerHTML()}<div class="chip left-info boss-label"><small>${t('finale')} · ${html(bossDifficultyName(this.boss.difficulty,loc))}</small><b>${t('bossTitle')}</b></div><div class="boss-stage" id="bossStage"></div><div class="boss-skill">${this.chargeHTML(isPassiveSkill(skill.id)?0:this.boss.skillReady?100:0)}${isPassiveSkill(skill.id)?`<div class="ant-passive-title74" id="antPassiveTitle74"><small>${loc.pick({en:'PASSIVE · AUTOMATIC',zh:'被动 · 自动生效'})}</small><b>${loc.pick(skill)}</b></div>`:btn('skill',`<kbd>${controlKeys97(handMode97.mode).boss}</kbd> ${loc.pick(skill)}`,'primary','id="skillButton"')}<span id="skillClock"></span>${renderBossSkillReady95(handMode97.mode)}${renderBossSkillCoach(handMode97.mode)}<strong id="skillCountdown" class="skill-countdown hidden" role="timer"></strong></div><p class="boss-move-hint">${isCannonSkill(skill.id)?cannonControls(loc,handMode97.mode):isPassiveSkill(skill.id)?loc.pick({en:'Move with the mouse · Ant automatically awakens after 10 seconds',zh:'鼠标移动 · 开战10秒后自动微缩，无需按键'}):controlCopy97(t('bossControls'),'boss')}</p>`;
  }else if(p==='result')s=this.resultHTML();
  if(['alarm','metro','runner','classroom'].includes(p)&&!this.endShown)s+=`<div class="run-charge-hud">${this.chargeHTML(session.charge.quarters*25)}</div>`;
  if(this.overlay==='profile'&&p==='menu')s+=this.profileHTML();
  if(this.overlay==='records'&&p==='menu')s+=this.recordsHTML();
  if(this.overlay==='leaderboard'&&p==='menu')s+=leaderboardHTML({state:this.leaderboard,loc,url:path,snapshot:leaderboardClient.snapshot()});
  if(this.overlay==='album')s+=this.albumHTML();
  if(this.overlay==='cast-detail'&&p==='menu')s+=castDetailHTML(this.castViewed,workshop,roster,loc,art);
  if(this.overlay==='skillshop'&&p==='menu')s+=skillShopHTML(this.skillStudent,workshop,roster,loc);
  if(this.overlay==='library'&&p==='menu')s+=minigameLibraryHTML(this.library,libraryStudents(progress,clearedLoadouts),loc,art,path,!!this.castLoading||!libraryHistoryReady,handMode97.mode);
  if(this.overlay==='equipment'&&p==='menu')s+=equipmentHTML(this.equipment,workshop,roster,styles,loc,art,path);
  if(this.overlay==='shop'&&p==='menu')s+=campusShopHTML(this.shop,workshop,roster,styles,loc,art,path,session.studentId);
  if(this.endShown&&!this.story)s+=this.endHTML();
  if(this.story)s+=this.storyHTML();
  if(CHAPTERS.includes(p as ChapterId)&&session.rescue.assisted.has(p as ChapterId)&&!this.endShown)s+=`<span class="assisted-hud">✧ ${t('rescue.active')}</span>`;
  if(this.paused&&!rehearsal&&p!=='tutorial'&&p!=='boss-tutorial')s+=this.pauseHTML();
  if(this.overlay==='settings'&&!this.paused)s+=`<div class="modal-scrim"><section class="panel settings-panel" role="dialog" aria-modal="true" aria-labelledby="settingsTitle68"><span class="eyebrow">${t('settings')}</span><h2 id="settingsTitle68">${t('brand')}</h2>${this.settingsHTML()}${btn('settings',t('close'),'primary')}<small>${t('clean')}</small></section></div>`;
  if(this.portrait&&p!=='tutorial'&&p!=='boss-tutorial')s+=`<div class="portrait-overlay"><div class="rotate-symbol">↻</div><h2>${t('rotateTitle')}</h2><p>${t('rotateBody')}</p></div>`;
  if(['alarm','metro','runner','classroom','boss','gate','train'].includes(p)&&!this.endShown&&!this.story)s+='<div id="thoughtBubble" class="thought-bubble hidden" aria-live="off"></div>';if(!['menu','result'].includes(p))s+='<div class="speech-subtitle hidden" id="speechSubtitle"></div>';if(gate95)s+=nicknameGateHTML({state:this.nickname95,snapshot:leaderboardClient.snapshot(),loc,url:path});replaceHTMLKeepingSwapLoops(ui,s);for(const saved of scrollPositions){const node=ui.querySelector<HTMLElement>(`[data-preserve-scroll="${saved.id}"]`);if(node)node.scrollTop=saved.top}if(p==='tutorial'||p==='boss-tutorial')this.mountTraining();if(rehearsal)this.drawTrainingCue();this.updateUI();if(gate95){const target=ui.querySelector<HTMLInputElement>('#nicknameInput95');if(nicknameButton95)ui.querySelector<HTMLButtonElement>('.nickname-gate95 [data-act="lang"]')?.focus({preventScroll:true});else{target?.focus({preventScroll:true});if(nicknameFocus95&&nicknameFocus95.start!==null&&nicknameFocus95.end!==null)target?.setSelectionRange(nicknameFocus95.start,nicknameFocus95.end)}}this.homeGuide?.refresh();this.profileGuide?.refresh();if(this.overlay==='settings'&&settingsFocus){const target=settingsFocus==='volume'?ui.querySelector<HTMLElement>('.settings-panel #volume'):ui.querySelector<HTMLElement>(`.settings-panel [data-act="${settingsFocus}"]`);target?.focus()}if(this.overlay==='leaderboard'&&leaderboardFocus){const target=leaderboardFocus.input?ui.querySelector<HTMLInputElement>('#leaderboardNickname82'):[...ui.querySelectorAll<HTMLButtonElement>('.leaderboard82 button')].find(node=>node.dataset.act===leaderboardFocus.action);target?.focus({preventScroll:true});if(target instanceof HTMLInputElement&&leaderboardFocus.start!==null&&leaderboardFocus.end!==null)target.setSelectionRange(leaderboardFocus.start,leaderboardFocus.end)}
 }
 timerHTML(){return `<div class="chip timer"><span>${this.phase==='classroom'?t('classEnds'):art('ui-U02-6')}</span><b id="clock"></b></div><div class="urgent hidden" id="urgent"></div>`}
 settingsHTML(){return `<div class="settings-line"><span>${t('language')}</span>${btn('lang',loc.lang==='en'?'English → 简体中文':'简体中文 → English','secondary')}</div><div class="settings-line"><span>${t('sound')}</span>${btn('sound',t(audio.muted?'off':'on'),'secondary')}</div><label class="settings-line"><span>${t('masterVolume')}</span><input id="volume" type="range" min="0" max="1" step="0.02" value="${volume}"></label><div class="settings-line"><span>${t('settings.motion')}</span>${btn('motion',t(this.gentleEffects?'on':'off'),'secondary')}</div>${this.phase==='menu'?`${sceneSettingsHTML(loc,btn)}<div class="settings-line"><span>${t('guide.title')}</span>${btn('home-guide',loc.pick(HOME_GUIDE_REPLAY),'secondary')}</div>`:''}`}
 pauseHTML(){const previous=previousChapter(this.phase,this.section),available=!this.libraryPlay&&!!previous&&!this.endShown&&!session.journey.hasArchived,restart=pauseRestartTarget({phase:this.phase,paused:this.paused,ended:this.endShown,archived:session.journey.hasArchived,portrait:this.portrait,transitioning:!!this.iris?.active,rehearsal:!!rehearsal});return `<div class="modal-scrim"><section class="panel pause-panel"><span class="eyebrow">${t('pause')}</span><h2>${t('pausedTitle')}</h2><p>${t(this.pauseSource==='away'?'pauseReason':'pausedBody')}</p>${this.settingsHTML()}<div class="button-row">${btn('resume',t('resume')+' →','primary large')}${restart?btn('restart-chapter',loc.pick(PAUSE_RESTART_COPY),'secondary restart-chapter74'):''}${btn(this.libraryPlay?'library:return':'menu',this.libraryPlay?loc.pick({en:'Games & Chapters',zh:'返回游戏与章节'}):t('menu'),'secondary')}</div>${this.libraryPlay?'':btn('previous-chapter',`← ${t('pause.previous')}${previous?' · '+t(previous==='boss'?'bossTitle':previous+'.title'):''}`,'secondary previous-chapter',available?'':'disabled')}<small>${t(available?'pause.rewindNote':!previous?'pause.firstChapter':'controlsHint')}</small></section></div>`}

 starHTML(value:number){const n=Math.max(0,Math.min(5,value));return `<span class="fraction-stars" aria-label="${n.toFixed(1)} / 5"><span>★★★★★</span><i style="width:${n/5*100}%">★★★★★</i></span><small class="star-number">${n.toFixed(1)}/5</small>`}
 chargeHTML(value:number,animate=false,from=value){return `<div class="charge-label"><span>✦ ${t('charge.collect')}</span></div><div class="charge-meter ${value>=100?'ready':''} ${animate?'animate':''}" role="progressbar" aria-label="${t('skillCharge')}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(value)}" style="--charge-from:${from}%;--charge-to:${value}%"><i style="width:${value}%"></i><em>✦</em></div>`}
 gradeHTML(g:ChapterGrade){return `<div class="chapter-grade"><span>${t('grade.chapter')}</span><div>${this.starHTML(g.stars)}<b>${g.score}/100</b></div>${g.assisted?`<small>${loc.pick({en:"Assisted score adjusted · max 3★",zh:"辅助成绩已折算 · 本关最高3星"})}</small>`:""}<details class="grade-rubric"><summary>${t('grade.rules')}</summary>${g.parts.map(p=>`<p><span>${loc.pick(p)}</span><b>${p.max===0&&p.points<0?p.points:p.points+"/"+p.max}</b></p>`).join('')}</details></div>`}
 outcomeHTML(win:boolean){const chapter=this.phase as ChapterId,prop={alarm:'ui-U02-6',metro:'v4-item-travel-card',runner:'v4-item-student-card',classroom:'ui-U02-16',boss:'v42-work-paper'}[chapter];return `<div class="outcome-vignette ${win?'success':'failure'} outcome-${chapter}" aria-hidden="true"><div class="outcome-sparkles">✦ <i>✧</i> ✦ <i>✧</i></div>${win?`<div class="outcome-packer">${[0,1,2].map(n=>art(session.fixedId?heroKey('packing'+n):'v45-pack-'+session.characterId+'-'+n,'outcome-pack frame-'+n)).join('')}</div>`:failureAvatarHTML(session.studentId,path,true)}${art(prop,'outcome-prop')}<span class="outcome-mark">${win?'✦':chapter==='classroom'?'!':chapter==='alarm'?'z Z':'…'}</span></div>`}
 endHTML(){
  if(this.libraryPlay)return this.libraryEndHTML();
  if(rehearsal)return `<div class="modal-scrim training-outcome"><section class="panel">${this.outcomeHTML(this.trainingWon)}<h2>${t(this.trainingWon?'training.win':'training.loss')}</h2>${btn('training-restart',t('training.restart'),'primary')}<small>${t('training.safe')}</small></section></div>`;
  const chapter=this.phase as ChapterId,story=session.rescue.modes[chapter]==='story',won=this.lastGrade!==null||story,practice=session.journey.mode==='practice',hardBoss=!chapterRescueAllowed(chapter,session.bossDifficulty),options=rescueOptions(session.chapterDeaths[chapter],!hardBoss);let why=story?loc.pick(STORY_LINES[chapter].skip):t((won?'clear.':'fail.')+chapter);
  if(!won&&chapter==='classroom'){const reason=this.classroom.stats.lossReason;why=t(reason==='caught-eat'?'caughtEating':reason==='caught-sleep'?'caughtSleeping':reason==='exhausted'?'exhausted':reason==='wrong-answer'?'emergency.wrong':reason==='quiz-timeout'?'emergency.timeout':'emergency.second')}
  return `<div class="modal-scrim end-scrim"><section class="chapter-outcome ${won?'is-win':'is-loss'}"><div class="outcome-art">${won?art(victoryKey(),'outcome-character victory-'+styles.victory(session.studentId)):failureAvatarHTML(session.studentId,path)}<i>${won?'✦':'…'}</i><span>${html(studentName())}</span></div><div class="outcome-content" data-preserve-scroll="end"><span class="eyebrow">${t(story?'rescue.storyLabel':won?session.rescue.assisted.has(chapter)?'rescue.assistedLabel':practice?'practice.done':'done':'failedTitle')}</span><h2>${why}</h2>${this.lastGrade?this.gradeHTML(this.lastGrade):story?`<p>${t('rescue.storyScore')}</p>`:`<p>${t('sectionRetry')}</p>`}${!won&&options.hint?`<div class="rescue-hint"><b>✧ ${t('rescue.hint')}</b><p>${loc.pick(rescueHintForSkill(chapter,session.skill.id,handMode97.mode))}</p></div>`:''}${won&&!practice?`<div class="clear-charge">${this.chargeHTML(session.charge.quarters*25,true,this.chargeFrom)}<small>${t(session.charge.ready?'charge.full':'charge.growing')}</small></div>`:''}${this.lastCoins?`<div class="coin-earned">◉ ${t('coins.earned',{n:this.lastCoins})}<small>${t('shop.coins')}: ${workshop.coinsText}</small></div>`:''}<div class="outcome-actions">${won?practice?btn('retry',t('practice.again'),'primary'):btn('next',t('continue'),'primary'):btn('retry-standard',hardBoss?loc.pick({en:'Keep challenging',zh:'继续挑战'}):t('rescue.standard'),'primary')}${!won&&chapter==='boss'?btn('boss-options',loc.pick({en:'Change Boss difficulty',zh:'更换Boss难度'}),'secondary'):''}${!won&&options.assist?btn('retry-assist','✧ '+t('rescue.assist'),'secondary'):''}${!won&&options.story?btn('rescue-story',t('rescue.story'),'text-button'):''}${practice&&(!hardBoss||won)?btn('practice-menu',t('practice.menu'),'text-button'):''}</div>${!won&&options.assist?`<p class="assist-detail">${loc.pick(assistDetailForSkill(chapter,session.skill.id,handMode97.mode))}</p><small class="rescue-reward-note">${t('rescue.note')}</small>`:''}<small class="outcome-campus">${t(session.routeId)}</small></div></section></div>`;
 }

 quizHTML(){const q=this.classroom.quiz;if(!q)return'';this.professorPortrait.use('quiz','quiz:'+this.classroom.rescuesUsed+':'+q.question.en);return renderVNDialog({side:'right',name:t('story.professor'),line:loc.pick(q.question),portraitUrl:path(this.professorPortrait.key),portraitKind:this.professorPortrait.kind,secondaryPortraitUrl:path(portraitAssetKey(session.studentId,'worried')),emotion:'worried',theme:'classroom',lineId:'quizQuestion',counterHtml:`${t('story.rescueCount',{n:this.classroom.rescuesUsed})}<b id="quizClock">${this.classroom.quizRemaining.toFixed(1)}</b>`,choicesHtml:q.choices.map((v,i)=>btn('answer:'+v.id,`<kbd>${i+1}</kbd>${html(loc.pick(v.text))}`,'quiz-option')).join(''),thought:t('story.surprised')})}

 profileHTML(){
  const record=progress.getStudent(session.studentId);if(!record||!progress.canPractice(session.studentId))return'';
  return `<div class="modal-scrim profile-scrim"><section class="panel student-profile" role="dialog" aria-modal="true" aria-labelledby="profileTitle"><header class="profile-header">${art(heroKey('portrait'),'profile-avatar',studentName())}<div><span class="eyebrow">${t('profile.cleared')}</span><h2 id="profileTitle">${html(t('profile.heading',{name:studentName()}))}</h2><p>${t('profile.days',{n:completedJourneyCount(record)})}${record.assistedRuns?' · '+t('report.historyAssisted',{n:record.assistedRuns}):''}${record.storyRuns?' · '+t('report.historyStory',{n:record.storyRuns}):''}</p></div>${btn('profile-close','×','secondary profile-close',`aria-label="${t('profile.close')}"`)}</header><div class="profile-achievement"><div><span class="eyebrow">${t('profile.latest')}</span><h3>${html(loc.pick(EARNED_TITLES[record.latestTitleId]))}</h3></div><div class="profile-best"><small>${t('profile.best')}</small>${record.bestStars>0?`<b>${this.starHTML(record.bestStars)}</b><span>${record.bestScore}/100</span>`:`<span>${t('profile.noStandard')}</span>`}</div></div><div class="profile-title-list" aria-label="${t('profile.earned')}">${record.titles.map(id=>`<span>✧ ${html(loc.pick(EARNED_TITLES[id]))}</span>`).join('')}</div><div class="profile-campus"><strong>${t('profile.campus')}</strong><div>${ROUTES.map(r=>btn('route:'+r,t(r),'secondary '+(session.routeId===r?'chosen':''),`aria-pressed="${session.routeId===r}"`)).join('')}</div></div><h3 class="profile-chapter-heading">${t(this.castLoading?'cast.preparing':'profile.chapters')}</h3><div class="chapter-grid">${CHAPTERS.map((chapter,i)=>`<button class="chapter-card" data-act="chapter:${chapter}" ${this.castLoading?'disabled':''}><span>${chapter==='boss'?t('finale'):t('chapter',{n:i+1})}</span><b>${t(chapter==='boss'?'bossTitle':chapter+'.title')}</b></button>`).join('')}</div><p class="profile-practice-note">${t('profile.note')}</p><div class="profile-links67">${btn('album',t('album.open'),'secondary profile-album')}${btn('records',loc.pick({en:'Play records',zh:'游玩记录'}),'secondary profile-records67')}${btn('gear:'+session.studentId,loc.pick({en:'Equipment',zh:'装备'}),'secondary profile-equipment89')}</div><footer><small>${t(progress.persistent?'profile.local':'profile.unavailable')}</small>${btn('start',t('profile.fullDay'),'primary')}</footer></section></div>`;
 }
 albumHTML(){
  const id=this.albumCharacter,record=progress.getStudent(id),earned=new Set(record?.titles||[]);const overallIds:EarnedTitleId[]=['hku-legend','campus-pro','morning-survivor','determined-student','against-the-odds'];
  return `<div class="modal-scrim album-scrim"><section class="panel achievement-album" role="dialog" aria-modal="true" aria-labelledby="albumHeading"><header><div><span class="eyebrow">HKU SURVIVAL SIMULATOR</span><h2 id="albumHeading">${t('album.title')}</h2></div>${btn('album-close','×','secondary',`aria-label="${t('album.close')}"`)}</header><p>${t('album.intro')}</p><div class="album-students">${([...CHARACTERS,...FIXED_CAST.filter(s=>roster.unlocked(s.id)).map(s=>s.id)] as StudentId[]).map(c=>btn('album-student:'+c,studentArt(c,'portrait')+html(studentName(c)),'secondary '+(id===c?'chosen':''))).join('')}</div><div class="album-summary"><b>${html(studentName(id))}</b><span>${t('album.count',{n:record?.achievements.length||0,total:ACHIEVEMENTS.length})}</span></div><h3>${t('album.overallTitles')}</h3><div class="album-overall">${overallIds.map(k=>`<div class="title-badge ${earned.has(k)?'earned':'locked'}"><span>${earned.has(k)?'★':'◇'}</span><b>${loc.pick(EARNED_TITLES[k])}</b><small>${t('album.title.'+k)}</small><small>${t(earned.has(k)?'album.earned':'album.locked')}</small></div>`).join('')}</div>${['journey','classroom','challenge'].map(cat=>`<h3>${t('album.'+cat)}</h3><div class="achievement-grid">${ACHIEVEMENTS.filter(a=>a.category===cat).map(a=>`<article class="achievement-card ${earned.has(a.id)?'earned':'locked'}"><span class="badge-symbol">${earned.has(a.id)?'✦':'◇'}</span><div><b>${loc.pick(a)}</b><p>${loc.pick(a.condition)}</p><small>${t(earned.has(a.id)?'album.earned':'album.locked')}</small></div></article>`).join('')}</div>`).join('')}<footer>${t(progress.persistent?'profile.local':'profile.unavailable')}</footer></section></div>`;
 }
 resultHTML(){const r=session.report,rating=gradeRun(r.chapterGrades,r.deaths,r.bossDifficulty??'standard',session.rescue.modes),kind=session.rescue.usedKind;
  return `<div class="result-shade"></div>${this.tools(false)}${renderFinalReport({report:r,loc,theme:styles.report,skinUrl:path('v50-'+styles.report),heroHtml:art(victoryKey(),'fr-hero'),name:studentName(),routeName:t(session.routeId),kind,rescueModes:session.rescue.modes,overall:rating,starHTML:n=>this.starHTML(n),buttonsHtml:btn('album',t('album.open'),'secondary')+btn('again',t('playAgain'),'primary')+btn('menu',t('changeStudent'),'secondary'),persistent:progress.persistent})}`;
 }
 setText(id:string,value:string){const el=document.getElementById(id);if(el&&el.textContent!==value)el.textContent=value}
 setBar(id:string,value:number){const el=document.getElementById(id);if(el)el.style.width=clamp(value,0,100)+'%'}
 updateThoughtBubble(){
  const node=document.getElementById('thoughtBubble');if(!node)return;
  const eligible=this.thought.remaining>0&&!this.paused&&!this.story&&!this.endShown
   &&!(this.phase==='runner'&&!['run','door','loading','puzzle'].includes(this.runner.mode)&&!this.penaltyThoughtScope)
   &&!(this.phase==='classroom'&&this.classroom.professor!=='teaching');
  node.classList.add('near-hero61');node.classList.remove('near-hero57');
  node.classList.toggle('runner-penalty-thought55',!!this.penaltyThoughtScope);
  node.dataset.penaltyScope=this.penaltyThoughtScope||'';
  node.classList.toggle('hidden',!eligible);if(!eligible)return;
  const text=loc.pick(this.thought.line),hero=this.images.get('hero'),background=this.images.get('background');
  const anchor=this.phase==='alarm'&&background?.visible&&this.used.has('background')
   ?bedroomThoughtAnchor(background.texture.key)
   :hero?.visible&&this.used.has('hero')?worldSpriteThoughtAnchor({x:hero.x,y:hero.y,width:hero.displayWidth,height:hero.displayHeight,originX:hero.originX,originY:hero.originY,flipX:hero.flipX,url:path(hero.texture.key)}):null;
  const surface=ui.getBoundingClientRect(),obstacles:ThoughtRect[]=[];
  if(surface.width>0&&surface.height>0){
   const selectors='.tools,.chip,.floating-hint,.escape-meter,.class-state,.action-grid,.nap-button,.eat-button,.class-rescues,.run-charge-hud,.climb-panel,.door-card,.puzzle-copy,.camera-kiosk,.puzzle-tray,.broadcast,.speech-subtitle,.class-result-notice,.class-feedback';
   for(const element of ui.querySelectorAll<HTMLElement>(selectors)){
    const style=getComputedStyle(element),rect=element.getBoundingClientRect();
    if(element.classList.contains('hidden')||style.display==='none'||style.visibility==='hidden'||Number(style.opacity)===0||rect.width<=0||rect.height<=0)continue;
    obstacles.push({x:(rect.left-surface.left)*1280/surface.width,y:(rect.top-surface.top)*720/surface.height,width:rect.width*1280/surface.width,height:rect.height*720/surface.height});
   }
  }
  const layout=anchor&&placeThought({...anchor,bubbleSize:thoughtBubbleSize(text),obstacles});
  node.classList.toggle('hidden',!layout);node.dataset.anchorStatus=layout?'near-head':'no-visible-space';
  if(!layout)return;
  for(const [name,value]of Object.entries({x:layout.x,y:layout.y,width:layout.width,height:layout.height,'tail-x':layout.tailX,'tail-y':layout.tailY,'tail-angle':layout.tailAngle,'tail-length':layout.tailLength}))node.style.setProperty('--thought-'+name,String(value));
  node.dataset.heroRect=JSON.stringify(anchor.heroRect);node.dataset.headRect=JSON.stringify(anchor.headRect);node.dataset.headDistance=layout.headDistance.toFixed(2);
  node.textContent=text.slice(0,Math.max(1,Math.floor(this.thought.elapsed*36)));this.chatter(session.characterId,this.thought.elapsed,text.length);
 }
 updateUI(){
  ui.querySelectorAll<HTMLElement>('[data-move-key]').forEach(node=>node.classList.toggle('pressed',this.held.has(node.dataset.moveKey||'')));
  const storyProgress=ui.querySelector<HTMLElement>('.vn52-progress i');if(storyProgress&&this.story)storyProgress.style.width=(this.story.progress*100)+'%';
  if(this.overlay==='shop'){const node=document.getElementById('shopAvatar') as HTMLImageElement|null;if(node){const chosenVictory=this.shop.previewStyle?.startsWith('victory-')?this.shop.previewStyle:styles.victory(this.shop.student);const cannonPreview=this.shop.previewSkill==='cannon';const key=cannonPreview?cannonHeldKey(this.shop.student):this.shop.pose==='victory'?chosenVictory==='victory-peace'?poseAsset(this.shop.student,'peace'):chosenVictory==='victory-hug'?poseAsset(this.shop.student,'hug'):victoryKey(this.shop.student):poseAsset(this.shop.student,'front'),src=path(key);if(src&&node.getAttribute('src')!==src)node.setAttribute('src',src);const factor=this.shop.previewScale;node.style.height='calc('+(280*factor)+'*var(--u))';node.style.width='calc('+(187*factor)+'*var(--u))';node.style.bottom=cannonPreview?'calc(4.25*var(--u))':''}this.setText('shopNotice',this.shopNotice);this.setText('shopSkillCountdown',shopSkillPreviewLabel(this.shop,loc));document.getElementById('shopEffects')?.classList.toggle('active',!!this.shop.previewSkill)}
  this.updateThoughtBubble();
  if(this.story){let text=loc.pick(this.story.line);if(this.story.chapter==='classroom'&&this.story.kind==='failure'){if(this.classroom.stats.lossReason==='caught-eat')text=t('story.caughtEat');else if(this.classroom.stats.lossReason==='caught-sleep')text=t('story.caughtSleep')}this.setText('storyLine',fixture&&pageQuery.has('still')?text:text.slice(0,Math.max(1,Math.floor(this.story.elapsed*60))));this.chatter(this.story.chapter==='classroom'&&this.story.kind!=='reply'?'prof':session.characterId,this.story.elapsed,text.length)}else if(this.phase==='classroom'&&this.classroom.mode==='quiz')this.chatter('prof',8-this.classroom.quizRemaining,loc.pick(this.classroom.quiz?.question||{en:'',zh:''}).length);
  if(this.phase==='runner'&&this.runner.encounter?.stage==='outcome'){const beat=encounterDialogueBeat(this.runner.encounter.kind,ENCOUNTER_OUTCOME_SECONDS-this.runner.encounter.remaining,session.studentId,studentName()),text=loc.pick(beat.line);this.setText('encounterLine',fixture&&pageQuery.has('still')?text:text.slice(0,Math.max(1,Math.floor(beat.progress*2.4*60))));const bar=ui.querySelector<HTMLElement>('.vn52-progress i');if(bar)bar.style.width=beat.progress*100+'%';this.chatter(beat.side==='left'?session.characterId:'prof',beat.progress*2.4,text.length)}
  if(this.phase==='runner'&&this.runner.encounter?.stage==='story'){const beat=arrivalBeat(this.runner.encounter.kind,encounterStorySeconds(this.runner.encounter.kind)-this.runner.encounter.remaining,studentName()),text=loc.pick(beat.line);this.setText('eventArrivalLine',text);this.chatter(beat.side==='left'?session.characterId:'prof',beat.progress*(encounterStorySeconds(this.runner.encounter.kind)/2),text.length)}
  if(this.phase==='classroom'&&this.professorPortrait.active){const image=ui.querySelector<HTMLImageElement>('.vn52-classroom.vn52-right .vn52-figure>img'),url=path(this.professorPortrait.key);if(image&&url){if(image.getAttribute('src')!==url)image.src=url;image.parentElement?.classList.toggle('vn52-full-crop',this.professorPortrait.kind==='full');image.dataset.professorExpression=this.professorPortrait.key}}
  if(this.phase==='runner'){if(this.runner.encounter)updateIncidentMotion(ui,this.runner.encounter,loc);if(this.runner.football)updateFootballMotion(ui,this.runner.football,loc,this.runner.challengeFeedback?.kind==='football')}
  clipSpriteImages(ui);anchorDialogueThoughts(ui);
  const fxCanvas=document.getElementById(this.overlay==='shop'?'shopFXCanvas':'bossFXCanvas') as HTMLCanvasElement|null;
  if(fxCanvas){
   const preview=this.overlay==='shop',b=this.boss,skill=preview?this.shop.previewSkill:b.skill,passive=!!skill&&isPassiveSkill(skill);
   const shot=!!skill&&isCannonSkill(skill),shotAge=preview?this.shop.previewElapsed<4.5?this.shop.previewElapsed%1.5:99:b.fireAt===null?99:b.elapsed-b.fireAt;
   const age=shot?shotAge:passive?(preview?this.shop.previewBossElapsed:b.elapsed):preview&&skill?SKILL_DURATION[skill]-this.shop.previewRemaining:b.skillDuration-b.skillRemaining;
   const remaining=shot?1:preview?this.shop.previewRemaining:passive&&b.elapsed>=ANT_START_SECONDS?1:b.skillRemaining;
   const motif=skill&&this.textures.exists('v50-fx-'+skill)?this.textures.get('v50-fx-'+skill).getSourceImage() as HTMLImageElement:null;
   const held=cannonHeldGeometry(preview?this.shop.student:session.studentId,{x:preview?162:b.x,feetY:preview?329:b.y,width:preview?187:b.avatar.width,height:preview?280:b.avatar.height});
   const rocket=this.textures.exists('v78-rocket')?this.textures.get('v78-rocket').getSourceImage() as HTMLImageElement:null;
   paintSkillFX(fxCanvas,skill?{muzzle:held.muzzle,projectile:rocket,skill,age,remaining,x:preview?162:b.x,y:preview?passive?329-124*this.shop.previewScale:205:b.y-b.avatar.centerOffset,width:preview?324:1280,height:preview?342:720,preview,motif,cannonShots:shot?(preview?shotAge<.7?[{x:162,y:205,age:shotAge}]:[]:b.cannonShots.map(s=>({x:s.x,y:s.y,age:b.elapsed-s.at}))):undefined,ammo:shot?preview?Math.max(0,3-Math.floor(this.shop.previewElapsed/1.5)):b.skillUsesLeft:undefined}:null);
  }
  const speech=document.getElementById('speechSubtitle');if(speech){const entry=speechEntries[this.speechKey],clock=audio.voiceState,elapsed=clock?.key===this.speechKey&&!clock.failed?clock.elapsed:this.phaseAge-this.speechAt,cue=cueAt(entry?.cues,elapsed),text=entry?.cues?cue?loc.pick(cue):'':this.speechText&&this.phaseAge<this.speechUntil?loc.pick(this.speechText):'',live=!['classroom','boss','boss-tutorial'].includes(this.phase)&&!this.endShown&&!!text;speech.classList.toggle('hidden',!live);speech.textContent=live?text:'';this.setText('metroBroadcast','')}
  if(this.phase==='train')this.setBar('trainAudioBar',Math.min(100,this.phaseAge/this.trainLength()*100));
  if(this.phase==='gate'||this.phase==='train'){this.setText('broadcast','');this.setText('transitionTitle',t(this.phase==='train'&&this.phaseAge>=7?'arrivedCaption':this.phase+'.subtitle'))}
  if(this.phase==='alarm'){
   const a=this.alarm;this.setText('drowsy',a.drowsiness+'%');this.setBar('drowsybar',a.drowsiness);this.setText('alarmstreak',t('streak')+' '+a.streak+' / 5');this.setText('hits',t('hits')+' '+a.hits+' / 2');this.setText('alarmHint',t(a.mode==='escape'?'escapeHint':a.warningLocked?'locked':'alarmReady'));
   document.getElementById('alarmHint')?.classList.toggle('hidden',a.mode==='escape'||a.mode==='escape-jump');document.getElementById('escapeMeter')?.classList.toggle('hidden',a.mode!=='escape');this.setText('escapePercent',Math.round(a.escapeProgress)+'%');this.setText('escapeClock',a.escapeRemaining.toFixed(1)+'s');document.getElementById('escapeRing')?.setAttribute('stroke-dashoffset',String(364.425*(1-a.escapeProgress/100)));
   for(const side of ['left','right'] as const)document.getElementById(side==='left'?'alarmLeft':'alarmRight')?.classList.toggle('flash-key',a.mode==='escape'&&a.nextEscapeSide===side);
  }
  let seconds=999;
  if(this.phase==='metro'){seconds=this.metro.remaining;this.setText('metroBroadcast','')}
  if(this.phase==='runner'){
   const r=this.runner;seconds=r.remaining;this.setText('floor',r.arcadeSelection?loc.pick({en:'Minigame practice',zh:'小游戏练习'}):t('floor',{n:r.mode==='escalator'?r.floor+1:r.floor}));this.setText('crashes',t('crashes')+' '+r.hits+'/'+RUNNER_CONFIG.maxHits);this.setBar('routeProgress',r.progress*100);this.setBar('climbProgress',r.climbProgress);this.setText('climbPercent',Math.floor(r.climbProgress)+'%');this.setText('doorCount',r.mode==='door'?String(Math.max(0,Math.ceil(r.doorWait-r.modeTime))):r.mode==='loading'?'…':'✓');this.setText('penaltyQueued',r.doorWait+'s');
   if(r.encounter){const e=r.encounter;this.setText('eventReadClock',t('readingTime',{n:Math.ceil(e.remaining)}));this.setBar('eventReadBar',e.remaining/(e.stage==='story'?RUNNER_CONFIG.eventStoryTime:RUNNER_CONFIG.eventInstructionTime)*100);if(Number.isFinite(e.remaining)){this.setText('qteClock',e.remaining.toFixed(1)+'s');this.setBar('qteProgress',e.remaining/(e.stage==='preview'?RUNNER_CONFIG.memoryPreview:e.game==='rps'?RUNNER_CONFIG.rpsChoiceTime:r.assisted?4.5:RUNNER_CONFIG.encounterSymbolTime)*100)}if(e.game==='rps'){const showing=e.opponent??(['rock','paper','scissors'] as const)[Math.floor(this.phaseAge*7)%3],img=ui.querySelector<HTMLImageElement>('.rps-spin');if(img&&img.getAttribute('src')!==path('v50-rps-'+showing))img.src=path('v50-rps-'+showing)}if(e.balance){const marker=document.getElementById('balanceMarker'),tray=document.getElementById('balanceTray');if(marker)marker.style.left=(50+e.balance.position*44)+'%';if(tray)tray.style.transform='translateX(-50%) rotate('+e.balance.position*16+'deg)';this.setBar('balanceProgress',e.balance.progress/e.balance.target*100)}if(e.timing){const marker=document.getElementById('timingMarker');if(marker)marker.style.left=e.timing.position*100+'%';ui.querySelectorAll('#timingTargets i').forEach((node,i)=>node.classList.toggle('done',i<e.timing!.hits))}}

  }
  if(this.phase==='classroom'){
   const c=this.classroom;seconds=c.remaining;this.setText('suspicion',Math.ceil(c.suspicion)+'%');this.setBar('suspicionbar',c.suspicion);this.setText('energy',Math.ceil(c.energy)+'%');this.setBar('energybar',c.energy);this.setText('satiety',Math.ceil(c.satiety)+'%');this.setBar('satietybar',c.satiety);
   const status=c.professor==='teaching'?'classroomLecture':c.professor==='looking'?'classroomLooking':c.professor==='question'?'classroomChoose':'classroomFeedback';this.setText('profState',t(status));
   this.setText('decisionClock',c.decision?c.decision.remaining.toFixed(1)+'s':c.professor==='looking'?'!':'');this.setBar('decisionBar',c.decision?c.decision.remaining/DECISION_SECONDS*100:c.professor==='looking'?c.warningRemaining/c.lookingSeconds*100:0);
   this.setText('classFeedback',!this.choiceResult.active&&c.feedback?loc.pick(c.feedback):'');const resultNode=document.getElementById('classResultNotice');if(resultNode){resultNode.classList.toggle('hidden',!this.choiceResult.active);resultNode.classList.toggle('is-wrong',!this.choiceResult.correct);this.setText('classResultNotice',this.choiceResult.active?loc.pick(this.choiceResult.line!):'')}
   for(const a of actionIds){const card=document.getElementById('action-'+a) as HTMLButtonElement|null;if(!card)continue;card.disabled=c.mode!=='playing'||c.professor==='feedback'||c.blockedActions.includes(a as keyof typeof ACTIONS);card.classList.toggle('chosen',c.activeAction===a);card.classList.toggle('vital-locked',c.blockedActions.includes(a as keyof typeof ACTIONS));card.querySelector('.reaction-lock')?.classList.toggle('hidden',!c.blockedActions.includes(a as keyof typeof ACTIONS))}
   const nap=document.getElementById('napButton') as HTMLButtonElement|null;if(nap){nap.classList.toggle('chosen',c.activeAction==='sleep');nap.disabled=c.mode!=='playing'||c.professor==='feedback'||c.professor==='question';nap.innerHTML=`zZ ${t(c.activeAction==='sleep'?'sleepWake':'nap')} <kbd>${controlKeys97(handMode97.mode).sleep}</kbd>`}
   const eat=document.getElementById('eatButton') as HTMLButtonElement|null;if(eat){eat.classList.toggle('chosen',c.activeAction==='eat');eat.disabled=c.mode!=='playing'||c.professor==='feedback'||c.professor==='question'||(c.stamina>=100&&c.activeAction!=='eat');const food=t('food'+c.currentFood.charAt(0).toUpperCase()+c.currentFood.slice(1));eat.innerHTML=`${t(c.activeAction==='eat'?'stopEating':'eat')} <kbd>${controlKeys97(handMode97.mode).eat}</kbd><small>${c.activeAction==='eat'?t('foodEating',{food,percent:Math.floor(c.foodProgress/FOOD_SECONDS*100)}):t('foodReady',{food,gain:Math.round(FOOD_RESTORE[c.currentFood]*10)/10})}</small>`}
   updateVitalsCoach(ui,c,loc,this.paused||this.portrait,this.gentleEffects,handMode97.mode);
   document.getElementById('energybar')?.parentElement?.classList.toggle('critical',c.energyWarning);document.getElementById('satietybar')?.parentElement?.classList.toggle('critical',c.staminaWarning);
   this.setText('classRescues',t('emergency.available',{n:c.rescuesRemaining}));this.setText('quizClock',c.quizRemaining.toFixed(1));
  }
  if(this.phase==='boss'){
   const b=this.boss;updateBossSkillReady95(ui,b,loc,this.paused||this.portrait,this.gentleEffects,handMode97.mode);seconds=b.remaining;
   if(isPassiveSkill(b.skill)){
    this.lastSkillExpire=0;document.getElementById('skillCountdown')?.classList.add('hidden');
    const ready=b.elapsed>=ANT_START_SECONDS,scale=b.avatarScale,progress=ready?(1-scale)/(1-ANT_MIN_SCALE)*100:b.elapsed/ANT_START_SECONDS*100;
    const meter=ui.querySelector<HTMLElement>('.boss-skill .charge-meter');
    if(meter){meter.setAttribute('aria-valuenow',String(Math.round(progress)));meter.setAttribute('aria-label',loc.pick({en:ready?'Ant shrinking progress':'Ant awakening',zh:ready?'微缩进度':'蚁人觉醒'}));meter.classList.toggle('ready',ready);const fill=meter.querySelector<HTMLElement>('i');if(fill)fill.style.width=progress+'%'}
    const label=ui.querySelector<HTMLElement>('.boss-skill .charge-label span');if(label)label.textContent=loc.pick(ready?{en:'ANT · PERSISTENT',zh:'ANT · 持续生效'}:{en:'ANT · AWAKENING',zh:'ANT · 即将觉醒'});
    this.setText('skillClock',ready?loc.pick({en:`Body ${Math.round(scale*100)}% · until this attempt ends`,zh:`体型${Math.round(scale*100)}% · 持续至本场结束`}):loc.pick({en:`Automatically starts in ${Math.max(0,ANT_START_SECONDS-b.elapsed).toFixed(1)}s`,zh:`${Math.max(0,ANT_START_SECONDS-b.elapsed).toFixed(1)}秒后自动微缩`}));
    this.setText('bossStage',t('bossStage'+b.stage));document.getElementById('bossStage')?.classList.toggle('overload',b.stage===2);
    updateBossSkillCoach(ui,b,loc,this.paused||this.portrait,this.gentleEffects,handMode97.mode);
   }else if(isCannonSkill(b.skill)){
    this.lastSkillExpire=0;document.getElementById('skillCountdown')?.classList.add('hidden');
    document.getElementById('skillClock')?.classList.remove('skill-ending');this.setText('skillClock',cannonStatus(b.skillUsesLeft,loc,handMode97.mode));
    const meter=ui.querySelector<HTMLElement>('.boss-skill .charge-meter'),amount=b.skillUsesLeft/3*100;if(meter){meter.setAttribute('aria-valuenow',String(amount));meter.setAttribute('aria-label',loc.pick({en:'Cannon shells remaining',zh:'剩余炮弹'}));meter.classList.toggle('ready',b.skillReady);const fill=meter.querySelector<HTMLElement>('i');if(fill)fill.style.width=amount+'%'}
    const button=document.getElementById('skillButton') as HTMLButtonElement|null;if(button)button.disabled=!b.skillReady;
    this.setText('bossStage',t('bossStage'+b.stage));document.getElementById('bossStage')?.classList.toggle('overload',b.stage===2);updateBossSkillCoach(ui,b,loc,this.paused||this.portrait,this.gentleEffects,handMode97.mode);
   }else{if(b.skillRemaining>0&&b.skillRemaining<=3){const n=Math.ceil(b.skillRemaining);if(n!==this.lastSkillExpire&&!this.paused){this.lastSkillExpire=n;audio.play('sfx_v52_skill_warning',.42)}}else this.lastSkillExpire=0;document.getElementById('skillClock')?.classList.toggle('skill-ending',b.skillRemaining>0&&b.skillRemaining<=3);const countdown=document.getElementById('skillCountdown');if(countdown){countdown.classList.toggle('hidden',b.skillRemaining<=0);countdown.classList.toggle('skill-ending',b.skillRemaining>0&&b.skillRemaining<=3);countdown.textContent=t(b.skillRemaining<=3?'skill.ending52':'skill.remaining52',{n:b.skillRemaining.toFixed(1)})}const meter=ui.querySelector<HTMLElement>('.boss-skill .charge-meter'),charge=b.skillRemaining>0?b.skillRemaining/b.skillDuration*100:b.skillUsesLeft>0?(1-b.skillCooldown/BOSS_SKILL_COOLDOWN)*100:0;if(meter){meter.setAttribute('aria-valuenow',String(Math.round(charge)));meter.classList.toggle('ready',b.skillReady);const fill=meter.querySelector<HTMLElement>('i');if(fill)fill.style.width=charge+'%';}this.setText('bossStage',t('bossStage'+b.stage));document.getElementById('bossStage')?.classList.toggle('overload',b.stage===2);const button=document.getElementById('skillButton') as HTMLButtonElement|null;if(button)button.disabled=!b.skillReady;this.setText('skillClock',t('skillCharges',{n:b.skillUsesLeft})+' · '+(b.skillRemaining>0?t('skillActive',{n:b.skillRemaining.toFixed(1)}):b.skillCooldown>0?t('skillCooling',{n:b.skillCooldown.toFixed(1)}):b.skillUsesLeft>0?t('skillReady'):t('skillUsed')));updateBossSkillCoach(ui,b,loc,this.paused||this.portrait,this.gentleEffects,handMode97.mode)}
  }
  if(rehearsal)this.drawTrainingCue();
  this.setText('clock',formatTime(seconds));document.getElementById('clock')?.classList.toggle('danger',seconds<=10);const urgent=document.getElementById('urgent');if(urgent){urgent.classList.toggle('hidden',seconds>5||seconds<=0||this.endShown||this.paused||this.phase==='classroom'||this.phase==='boss');urgent.textContent=String(Math.ceil(seconds))}
 }

}

function loadingHTML(manifest:Asset[],journalAssets:Asset[]){
 audio.setScene('journal:'+styles.loading.replace('loading-',''));
 const id=chooseLoadingStudent(browserStorage()),get=(key:string)=>assetUrl([...manifest,...journalAssets].find(a=>a.key===key)?.url||'');
 app.style.setProperty('--u',app.clientWidth/1280+'px');journalLoading=new JournalLoading(ui,{loc,bg:get('v51-'+styles.loading)||get('v50-'+styles.loading),scene:styles.loading.replace('loading-',''),studentName:t(id),frames:[0,1,2].map(n=>get('v45-pack-'+id+'-'+n)),muted:audio.muted,onLanguage:()=>{loc.setLanguage(loc.lang==='en'?'zh':'en');safeSet('hku-language',loc.lang);audio.input()},onSound:()=>{audio.input();audio.setMuted(!audio.muted);safeSet('hku-muted',String(audio.muted));audio.setScene('journal:'+styles.loading.replace('loading-',''));void audio.unlock()},onBegin:()=>{audio.setScene('journal:'+styles.loading.replace('loading-',''));void audio.unlock();audio.input()},onPage:()=>{void audio.unlock();audio.play('sfx_v49_stamp',.6)}});
}

async function boot(){
 try{
  audio.setScene('journal:'+styles.loading.replace('loading-',''));audio.tryAutostart();
  const loadingAssets:Asset[]=await fetch(assetUrl('/assets/v45/loading/manifest.json')).then(r=>{if(!r.ok)throw Error('Missing loading art');return r.json()});const journalAssets:Asset[]=[...await fetch(assetUrl('/assets/v49/journal/manifest.json')).then(r=>r.json()),...await fetch(assetUrl('/assets/v50/scenes-cards/manifest.json')).then(r=>{if(!r.ok)throw Error('Missing scene art');return r.json()}),...await fetch(assetUrl('/assets/v51/manifest.json')).then(r=>{if(!r.ok)throw Error('Missing journal scenes');return r.json()})];if(fixture&&pageQuery.has('load-scene')){const key='loading-'+pageQuery.get('load-scene');if(cosmeticItem(key)){workshop.purchaseCosmetic(key);styles.equip(key,session.studentId)}}loadingHTML(loadingAssets,journalAssets);
  if(fixture&&pageQuery.has('load-progress'))journalLoading?.setProgress(Number(pageQuery.get('load-progress'))/100);
  if(import.meta.env.DEV&&new URLSearchParams(location.search).get('inspect')==='loading')return;
  registry=await fetch(assetUrl('/assets/manifest.json')).then(r=>{if(!r.ok)throw Error('Asset manifest unavailable');return r.json()});registry.push(...loadingAssets,...journalAssets,...await fetch(assetUrl('/assets/v56/npcs/manifest.json')).then(r=>{if(!r.ok)throw Error('Missing kitten artwork');return r.json()}),...await fetch(assetUrl('/assets/v55/home/manifest.json')).then(r=>{if(!r.ok)throw Error('Missing home scenery');return r.json()}),...await fetch(assetUrl('/assets/v55/train/manifest.json')).then(r=>{if(!r.ok)throw Error('Missing repaired train art');return r.json()}),...await fetch(assetUrl('/assets/v54/professor/manifest.json')).then(r=>{if(!r.ok)throw Error('Missing professor expressions');return r.json()}),...await fetch(assetUrl('/assets/v53/npcs/manifest.json')).then(r=>{if(!r.ok)throw Error('Missing event characters');return r.json()}),...await fetch(assetUrl('/assets/v52/expressions/manifest.json')).then(r=>{if(!r.ok)throw Error('Missing emotion portraits');return r.json()}));for(const part of ['motion-a','motion-b'])registry.push(...await fetch(assetUrl('/assets/v49/'+part+'/manifest.json')).then(r=>{if(!r.ok)throw Error('Missing new movement art');return r.json()}));for(const part of ['icons-fx','motion-a','motion-b'])registry.push(...await fetch(assetUrl('/assets/v50/'+part+'/manifest.json')).then(r=>{if(!r.ok)throw Error('Missing V5 artwork: '+part);return r.json()}));motionScale=Object.assign({},...await Promise.all(['motion-a','motion-b'].map(part=>fetch(assetUrl('/assets/v50/'+part+'/render-scale.json')).then(r=>r.json()))));for(const file of ['root-manifest.json','scenes-manifest.json','sleep-manifest.json']){const r=await fetch(assetUrl('/assets/v2/'+file));if(r.ok)registry.push(...await r.json());}
  for(const file of ['scenes','props','bend']){const r=await fetch(assetUrl('/assets/v3/'+file+'/manifest.json'));if(!r.ok)throw Error('Missing V3 '+file+' manifest');registry.push(...await r.json())}
  registry.push(...await fetch(assetUrl('/assets/v4/interaction/manifest.json')).then(r=>{if(!r.ok)throw Error('Missing V4 interaction art');return r.json()}));
  registry.push(...await fetch(assetUrl('/assets/v42/boss/manifest.json')).then(r=>{if(!r.ok)throw Error('Missing coursework art');return r.json()}));
  registry.push(...await fetch(assetUrl('/assets/v76/npcs/manifest.json')).then(r=>{if(!r.ok)throw Error('Missing sausage vendor artwork');return r.json()}));
  registry.push(...await fetch(assetUrl('/assets/v78/manifest.json')).then(r=>{if(!r.ok)throw Error('Missing held launcher artwork');return r.json()}));
  registry.push(...await fetch(assetUrl('/assets/v75/manifest.json')).then(r=>{if(!r.ok)throw Error('Missing Cannon artwork');return r.json()}));
  registry.push(...await fetch(assetUrl('/assets/v74/manifest.json')).then(r=>{if(!r.ok)throw Error('Missing Ant ability artwork');return r.json()}));
  registry.push(...await fetch(assetUrl('/assets/v43/vitals/manifest.json')).then(r=>{if(!r.ok)throw Error('Missing classroom resource poses');return r.json()}));
  for(const part of ['cast-a','cast-b'])registry.push(...await fetch(assetUrl('/assets/v47/'+part+'/manifest.json'+(part==='cast-b'?'?revision=v63':'?revision=v68'))).then(r=>{if(!r.ok)throw Error('Missing fixed character art');return r.json()}));
  registry.push(...await fetch(assetUrl('/assets/v44/eating/manifest.json')).then(r=>{if(!r.ok)throw Error('Missing eating animation poses');return r.json()}));
  ipCatalog=(await Promise.all(['/assets/v3/ip/manifest.json','/assets/v4/ip-expansion/manifest.json','/assets/v48/ip-heroes/manifest.json','/assets/v48/ip-toons/manifest.json','/assets/v76/ip/manifest.json'].map(url=>fetch(assetUrl(url)).then(r=>{if(!r.ok)throw Error('Missing local IP cards: '+url);return r.json()})))).flat();configureIPCharacters(ipCatalog);configureIPDistractors((await fetch(assetUrl('/assets/v3/ip/distractors.json')).then(r=>r.json())).filter((c:IPCharacter)=>!ipCatalog.some(target=>target.id===c.id)));
  for(const c of ipCatalog)for(const type of ['silhouette','reveal'] as const)registry.push({key:'v3-ip-'+c.id+'-'+type,url:(type==='silhouette'?c.silhouetteUrl:c.revealUrl)!,width:320,height:400,sourceId:'web-ip-'+c.id});
  sceneGeometry=await fetch(assetUrl('/assets/v2/scene-geometry.json')).then(r=>r.json());assetRegistry=new AssetRegistry(registry);for(const a of assetRegistry.entries)urls.set(a.key,a.url);speechEntries=Object.fromEntries((await Promise.all(['/assets/audio/manifest.json','/assets/v45/audio/manifest.json','/assets/v46/audio/manifest.json','/assets/v49/audio/manifest.json','/assets/v50/audio/manifest.json','/assets/v52/audio/manifest.json','/assets/v54/audio/manifest.json','/assets/v56/audio/manifest.json'].map(url=>loadAudioManifest<NarrationEntry>(url)))).flat().map((e:NarrationEntry)=>[e.key,e]));
  await runRecords.ready;if(import.meta.env.DEV)app.dataset.recordsStorage=runRecords.storageKind;
  new Phaser.Game({type:Phaser.AUTO,parent:'game',width:1280,height:720,backgroundColor:'#eaf3ed',pixelArt:true,roundPixels:true,render:{antialias:false,pixelArt:true,roundPixels:true},scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:MorningScene,banner:false,audio:{noAudio:true},fps:{target:60,forceSetTimeOut:false}});
 }catch(e){ui.innerHTML=`<div class="loading"><h1>${t('brand')}</h1><p>${html(String(e))}</p><p>Run <code>npm run dev</code> from the project folder.</p></div>`}
}
void boot();
