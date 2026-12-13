/** The original exported name remains for callers; this is a timed full-store pass. */
export const FIRST_LOOK_COPY={
 notice:{en:'First visit: 24 hours of free access to every student, skill and style. The clock starts on arrival; paid unlocks stay after expiry.',zh:'新设备首次进入起，24小时全商店免费：所有人物、技能和样式均可使用。到期恢复金币解锁，已购买道具保留。'},
 button:{en:'Use free during trial',zh:'限时免费使用'},
 badge:{en:'Limited-time free access',zh:'限时免费'},
 claimed:{en:'Available during your 24-hour pass. Your coins are unchanged.',zh:'已启用24小时限免内容，金币未扣除。'},
} as const;
/** Rounded up so the visible timer never reaches zero before access expires. */
export function formatTrialCountdown75(milliseconds:number){
 const seconds=Math.ceil(Math.max(0,Number.isFinite(milliseconds)?milliseconds:0)/1000);
 const h=Math.floor(seconds/3600),m=Math.floor(seconds%3600/60),s=seconds%60;
 return [h,m,s].map(n=>String(n).padStart(2,'0')).join(':');
}
export const TRIAL_COPY75={
 title:{en:'24-hour all-store pass',zh:'24小时全商店限免'},
 equip:{en:'Equip free',zh:'限免装备'},
 equipped:{en:'Equipped · trial',zh:'已装备·限免'},
 select:{en:'Select free',zh:'限免选择'},
 selected:{en:'Selected · trial',zh:'已选择·限免'},
 expiry:{en:'Coin unlocks resume after expiry. Paid items stay yours.',zh:'到期恢复金币解锁，已购买道具保留。'},
} as const;
