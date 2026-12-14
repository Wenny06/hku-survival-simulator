import {DICTIONARY} from './i18n';
import {SKILL_COOLDOWN_SECONDS} from './game/skills.ts';
Object.assign(DICTIONARY,{
 'training.before':{en:'BEFORE YOUR NEXT CHAPTER',zh:'下一章，先来试试'},'training.live':{en:'THE REAL CHAPTER · REHEARSAL',zh:'真实关卡 · 预演'},
 'training.watch':{en:'Watch full demo',zh:'看完整示范'},'training.try':{en:'Try the chapter',zh:'自己试玩'},'training.restart':{en:'Restart rehearsal',zh:'重新试玩'},
 'training.safe':{en:'A separate rehearsal. Your coins and records stay safe.',zh:'独立试玩，不影响金币与通关记录。'},'training.begin':{en:'Start real chapter',zh:'开始正式挑战'},
 'training.demo':{en:'Watch the whole flow, or take over with Try the chapter.',zh:'看完整流程，或选择“自己试玩”接手。'},'training.manual':{en:'Your turn · slow motion · follow the on-screen keycaps',zh:'轮到你了 · 慢动作 · 跟随画面按键'},'training.esc':{en:'ESC pause',zh:'ESC暂停'},
 'training.completed':{en:'Chapter complete! Replay, or start your real run.',zh:'试玩通关！可以重试，也可以正式出发。'},'training.failed':{en:'Try again — this rehearsal has no cost.',zh:'再试一次，试玩不会扣除任何东西。'},
 'training.win':{en:'Nice rehearsal!',zh:'试玩成功！'},'training.loss':{en:'One more try?',zh:'再试一次？'},
 'alarm.controls':{en:'A / D or ← / → to move. Alternate left and right when grabbed.',zh:'A／D或←／→移动。被抓住后交替按左右键。'},
 'metro.controls':{en:'WASD or arrow keys to move. Reach the upper-right carriage door.',zh:'WASD或方向键移动，进入右上方车门。'},
 'runner.controls':{en:'Space / ↑ jump. Follow the displayed keyboard keys. 1–5 swaps items; Enter checks. 1–4 answers questions. 1–5 selects a face piece, then a matching slot.',zh:'Space／↑跳跃；跟随显示按键操作。1—5交换物品，Enter检查；1—4答题；1—5选头像碎片，再按对应位置。'},
 'classroom.controls':{en:'1–6 choose a reaction. Z sleep / wake; E eat / stop. Esc pauses.',zh:'1—6选择举动，Z睡觉／醒来，E吃东西／放下，Esc暂停。'},
 puzzleHint:{en:'Press a piece number, then the matching slot number.',zh:'按碎片编号，再按对应位置编号。'},
 sortHint:{en:'Press two item numbers to swap. ENTER checks the order.',zh:'按两件物品的编号交换，Enter检查顺序。'},
 eventHowRps:{en:'Press 1 rock, 2 paper or 3 scissors within four seconds. Win to continue.',zh:'4秒内按1石头、2布或3剪刀，赢一局继续。'},
 'cast.skillHelp':{en:`Keep your signature skill, or buy another. Two uses per boss attempt; The effect finishes, then a full ${SKILL_COOLDOWN_SECONDS}s cooldown begins before the next use. Purchases are permanent and shared.`,zh:`使用专属技能，或购买其他技能。每次Boss可用两次，技能效果结束后，再完整冷却${SKILL_COOLDOWN_SECONDS}秒才可再次释放。购买永久有效，角色共享。`},
 bossDescription:{en:`Survive 35 seconds of coursework. Move with the mouse or arrow keys. Q activates your skill: two uses with a ${SKILL_COOLDOWN_SECONDS}-second cooldown. A hit ends the attempt.`,zh:`在作业雨中坚持35秒。鼠标或方向键移动，Q释放技能。可用两次，冷却${SKILL_COOLDOWN_SECONDS}秒；被砸中则重试。`},
 bossControls:{en:'Move: mouse / WASD / arrows · Skill: Q · ESC pause',zh:'鼠标／WASD／方向键移动 · Q技能 · ESC暂停'},
 skillCharges:{en:'{n} / 2 uses left',zh:'剩余{n}／2次'},skillCooling:{en:'Cooldown {n}s',zh:'冷却{n}秒'},skillActive:{en:'Active {n}s',zh:'生效{n}秒'},skillUsed:{en:'Both uses spent',zh:'两次已用完'},
});
