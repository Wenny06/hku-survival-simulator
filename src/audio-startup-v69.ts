import type {ProgressStorage} from './game/device-progress.ts';

export interface StartupAudio {
 setMuted(value:boolean):void;
 setVolume(value:number):void;
 tryAutostart():void;
}

/** A new page opens with audible sound settings. Later mute/volume actions in
 * that visit remain under the player's control. Autoplay itself is still subject
 * to the browser; AudioManager's existing gesture handlers retry when needed. */
export function startupAudio(audio:StartupAudio,storage:ProgressStorage|null):number{
 let saved:number=NaN;
 try{const raw=storage?.getItem('hku-volume');if(raw!==null&&raw!==undefined)saved=Number(raw)}catch{/* Use the ordinary volume when preferences are unavailable. */}
 const volume=Number.isFinite(saved)&&saved>0&&saved<=1?saved:.58;
 audio.setMuted(false);
 audio.setVolume(volume);
 try{storage?.setItem('hku-muted','false')}catch{/* Sound remains usable for this visit. */}
 try{storage?.setItem('hku-volume',String(volume))}catch{/* Preference writes are optional. */}
 try{audio.tryAutostart()}catch{/* An autoplay denial must never prevent startup. */}
 return volume;
}
