import {DICTIONARY} from './i18n';
Object.assign(DICTIONARY,{
 energy:{en:'Energy',zh:'精力'},satiety:{en:'Stamina',zh:'体力'},
 ratingRule:{en:'5★ needs full energy, 60s survived and no call-out.',zh:'五星需要满精力、生存60秒且未被点名。'},
 'classroom.description':{en:'Make it through one minute of class. React to questions and stay aware of your surroundings. Energy and stamina start full, then slowly drain after three seconds. Nap to restore energy; eat or drink to restore stamina. You have one eight-second marketing rescue if called on.',zh:'撑过一分钟课堂，及时回应提问，留意身旁。精力和体力开局满格，三秒后持续缓慢下降。睡觉补精力，吃喝补体力。被点名时，有一次八秒营销题自救机会。'},
 'classroom.controls':{en:'1–6 choose a reaction. Z toggles sleep; E toggles food. One empty bar locks three reactions until replenished. Both empty ends the attempt.',zh:'1—6选择举动，Z切换睡觉，E切换吃喝。任一条归零会锁住三个举动，补充后解锁；两条归零则失败。'},
 'classroom.hint':{en:'Red edges warn when a bar falls below 10. Keep yourself going.',zh:'状态低于10时会出现红色边缘预警，记得及时补充。'},
 vitalsLocked:{en:'3 reactions locked · replenish the empty bar',zh:'三个举动已锁定 · 请补充耗尽的状态'},
 vitalsLowEnergy:{en:'Running on fumes. Time for a nap.',zh:'困得快撑不住了，找机会睡一会儿。'},
 vitalsLowStamina:{en:'Stomach rumbling. Grab a bite.',zh:'肚子饿得咕咕叫，找机会吃点东西。'},
 vitalsLowBoth:{en:'Sleepy and hungry. Recharge soon.',zh:'又困又饿，尽快补充。'},
 vitalActionLocked:{en:'Locked',zh:'已锁定'},
 exhausted:{en:'Energy and stamina ran out. Retry the classroom.',zh:'精力和体力都耗尽了，重新挑战课堂。'},
 foodReady:{en:'Next: {food}',zh:'接下来：{food}'},
 foodEating:{en:'{food} · {percent}%',zh:'{food} · {percent}%'},
});
