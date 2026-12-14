import type {ShopNotices95} from './game/shop-notices-v95.ts';

/** The pointer advertises the active trial even after its notification is read. */
export function homeShopReminderHTML95(trialActive:boolean,notices:Pick<ShopNotices95,'homeUnread'>){
 if(!trialActive)return '';
 return (notices.homeUnread?'<span class="first-look-badge64" aria-hidden="true">1</span>':'')+'<span class="first-look-arrow64" aria-hidden="true"><svg viewBox="0 0 26 28" focusable="false"><path d="M13 2v15M6 13l7 9 7-9"/></svg></span>';
}
