import {DICTIONARY} from './i18n.ts';

Object.assign(DICTIONARY,{
 'classroom.resources':{
  en:'Both bars start at 100. After 3 seconds, energy drains 2/s and stamina 1.65/s. Z restores energy at 12/s before drain. E completes a random food in 1.35s: burger +25, fries +12.5, drink +8.3. The lower bar at 50 / 40 / 30 / 20 / 10 / 0 locks 1 / 2 / 3 / 4 / 5 / 6 reactions. Red edges and a Z or E key cue appear at 50. Recover above each threshold to unlock options; both bars at 0 ends the attempt.',
  zh:'两条状态初始100。3秒后精力每秒减2，体力每秒减1.65。Z睡觉每秒补12精力（再扣自然消耗）；E用1.35秒吃完随机食物：汉堡+25、薯条+12.5、饮料+8.3。较低的一条达到50／40／30／20／10／0时，锁1／2／3／4／5／6个选项。达到50即出现红色环境和Z或E按键提示。恢复超过对应阈值后逐步解锁；两条归零失败。',
 },
 'classroom.controls':{
  en:'1–6 or mouse clicks choose a reaction. Z sleeps/wakes; E eats/stops. The lower bar at 50 / 40 / 30 / 20 / 10 / 0 locks 1–6 options. Replenish during teaching; stop before the professor looks.',
  zh:'1—6或鼠标点击选择举动。Z睡觉／醒来，E吃喝／放下。较低状态达到50／40／30／20／10／0时锁1—6项。只在讲课时补充，教授转身时及时停止。',
 },
 'classroom.hint':{
  en:'At 50 or below, follow the red Z / E reminder. Refill during the lecture; wake up and put food down before the professor looks.',
  zh:'精力或体力达到50时，留意红色Z／E提示。讲课时补充，教授转身前醒来、放下食物。',
 },
 vitalsLocked:{en:'{n} options locked',zh:'{n}个选项已锁定'},
 vitalsLowEnergy:{en:'Low energy · press Z during the lecture',zh:'精力偏低 · 讲课时按Z补充'},
 vitalsLowStamina:{en:'Low stamina · press E during the lecture',zh:'体力偏低 · 讲课时按E补充'},
 vitalsLowBoth:{en:'Low energy and stamina · refill during teaching',zh:'精力与体力偏低 · 讲课时及时补充'},
});
