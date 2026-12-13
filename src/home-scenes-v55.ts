export type HomeScene='day'|'rain'|'sunset'|'night';
export const homeScene=(id:string):HomeScene=>id==='home-rain'?'rain':id==='home-sunset'?'sunset':id==='home-night'?'night':'day';
export const homeSceneKey=(id:string)=>homeScene(id)==='day'?'bg-B13':'v55-home-'+homeScene(id);
/** The same atmosphere decorates the real home and its store preview. Only
 * transform and opacity animate; all particles ignore pointer input. */
export function homeAtmosphereHTML(scene:HomeScene,preview=false){
 const count=scene==='rain'?(preview?18:42):scene==='night'?18:scene==='sunset'?10:0;
 if(!count)return'';
 const particles=Array.from({length:count},(_,i)=>{
  const x=scene==='night'?40+(i*37%58):(i*29+7)%100;
  const y=scene==='night'?3+(i*13%31):3+(i*19%94);
  const duration=scene==='rain'?1.1+(i%7)*.17:scene==='sunset'?8+(i%5)*1.8:2.2+(i%6)*.63;
  // Distribute particles across a complete cycle from the first rendered frame.
  const delay=-(duration*((i*.61803398875)%1));
  return `<i style="--px:${x}%;--py:${y}%;--delay:${delay.toFixed(3)}s;--duration:${duration}s;--turn:${i*41}deg;--size:${scene==='night'?2+i%3:scene==='rain'?1+i%2:7+i%5}px"></i>`;
 }).join('');
 const drops=scene==='rain'?Array.from({length:preview?4:10},(_,i)=>`<b style="--px:${12+i*31%82}%;--py:${i*23%65}%;--delay:${-i*.7}s;--duration:${5+i%4}s"></b>`).join(''):'';
 return `<div class="home-atmosphere55 atmosphere-${scene}${preview?' is-preview':''}" aria-hidden="true">${particles}${drops}</div>`;
}
