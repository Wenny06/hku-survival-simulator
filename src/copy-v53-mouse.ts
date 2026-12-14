import {DICTIONARY} from './i18n.ts';
Object.assign(DICTIONARY,{
 'sortHint':{en:'Mouse-click two pictures to swap. Then click Check Order to reveal and lock correct places. A check adds +1s if no new correct places are found; previously locked places do not count as new.',zh:'用鼠标点击两张图片交换位置。排好顺序后，再点“检查顺序”，才显示并锁定正确位置。检查后没有新增正确位置，门禁罚时+1秒；已锁定的位置不算新增。'},
 'sort.demo':{en:'Mouse click · click · swap',zh:'鼠标点击两图 · 交换位置'},
 'eventHowMatch':{en:'Mouse-click a picture, then an adjacent picture to swap them. Match at least 3 in a row in each of 3 rounds to continue.',zh:'用鼠标先点一张图，再点相邻的一张图，交换位置。每轮连成至少三个，完成三轮即可继续。'},
 'event.matchRounds':{en:'Rounds completed {n} / {total}',zh:'已完成轮次 {n} / {total}'},
 'event.swap':{en:'Mouse-click two neighbouring pictures to swap',zh:'鼠标点击相邻的两张图片，交换位置'},
 'event.matchSwapOnly':{en:'Swap only to make a match of 3 or more.',zh:'只有能连成三个的图标才能交换。'},
});
