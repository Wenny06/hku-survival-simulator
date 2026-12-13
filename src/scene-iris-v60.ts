export type IrisStage='idle'|'closing'|'opening';
export interface IrisTiming {closeSeconds?:number;openSeconds?:number}
export const IRIS_CLOSE_SECONDS=.24;
export const IRIS_OPEN_SECONDS=.26;
export const IRIS_FULL_RADIUS=Math.hypot(640,360)+4;
const smooth=(value:number)=>{const t=Math.max(0,Math.min(1,value));return t*t*(3-2*t)};
const duration=(value:number|undefined,fallback:number)=>typeof value==='number'&&Number.isFinite(value)&&value>0?value:fallback;

/** Simulation-clock transition. The callback runs once, exactly at a fully
 * closed aperture; paused, invalid and inactive ticks cannot commit a scene. */
export class IrisClock {
 stage:IrisStage='idle';
 key='';
 private age=0;
 private commit:(()=>void)|null=null;
 private serial=0;
 readonly closeSeconds:number;
 readonly openSeconds:number;
 constructor(timing:IrisTiming={}){this.closeSeconds=duration(timing.closeSeconds,IRIS_CLOSE_SECONDS);this.openSeconds=duration(timing.openSeconds,IRIS_OPEN_SECONDS)}
 get active(){return this.stage!=='idle'}
 get progress(){return this.stage==='idle'?1:Math.min(1,this.age/(this.stage==='closing'?this.closeSeconds:this.openSeconds))}
 /** One means the whole scene is visible; zero means completely black. */
 get aperture(){return this.stage==='idle'?1:this.stage==='closing'?1-smooth(this.progress):smooth(this.progress)}
 request(key:string,commit:()=>void,immediate=false):boolean {
  if(this.active)return false;
  this.serial++;this.key=key;this.age=0;
  if(immediate){commit();return true}
  this.commit=commit;this.stage='closing';return true;
 }
 /** Reveal an already committed first scene, without closing the loader again. */
 open(key:string,immediate=false):boolean {
  if(this.active)return false;
  this.serial++;this.key=key;this.age=0;this.commit=null;this.stage=immediate?'idle':'opening';return true;
 }
 tick(dt:number,paused=false):void {
  if(paused||!this.active||!Number.isFinite(dt)||dt<=0)return;
  let remaining=dt;
  while(this.active&&remaining>0){
   const phaseSeconds=this.stage==='closing'?this.closeSeconds:this.openSeconds;
   const step=Math.min(remaining,Math.max(0,phaseSeconds-this.age));
   this.age+=step;remaining-=step;
   if(this.age<phaseSeconds-1e-9)break;
   this.age=phaseSeconds;
   if(this.stage==='closing'){
    const callback=this.commit,serial=this.serial;this.commit=null;
    try{callback?.()}finally{
     // A cancelled/destroyed transition must never return and reveal a stale scene.
     if(this.serial===serial&&this.stage==='closing'){this.stage='opening';this.age=0}
    }
    if(this.serial!==serial)return;
   }else{this.stage='idle';this.age=0}
  }
 }
 cancel():void{this.serial++;this.stage='idle';this.age=0;this.commit=null}
}

export interface SceneIrisOptions extends IrisTiming {reducedMotion?:()=>boolean}
let nextMaskId=0;
/** Persistent sibling of the UI. Redrawing #interface cannot restart or remove
 * the mask. The owner freezes gameplay and rejects ordinary input while active. */
export class SceneIris {
 readonly clock:IrisClock;
 private readonly overlay:HTMLDivElement;
 private readonly circle:SVGCircleElement;
 private readonly reducedMotion:()=>boolean;
 private destroyed=false;
  private pausedVisual=false;
 constructor(root:HTMLElement,options:SceneIrisOptions={}){
  this.clock=new IrisClock(options);
  const doc=root.ownerDocument,id='scene-iris-mask60-'+(++nextMaskId);
  this.reducedMotion=options.reducedMotion??(()=>!!doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
  this.overlay=doc.createElement('div');this.overlay.className='scene-iris60';this.overlay.setAttribute('aria-hidden','true');
  this.overlay.innerHTML=`<svg viewBox="0 0 1280 720" preserveAspectRatio="none" focusable="false" aria-hidden="true"><defs><mask id="${id}" maskUnits="userSpaceOnUse" mask-type="luminance" x="0" y="0" width="1280" height="720"><rect x="0" y="0" width="1280" height="720" fill="white"/><circle cx="640" cy="360" r="${IRIS_FULL_RADIUS}" fill="black"/></mask></defs><rect x="0" y="0" width="1280" height="720" fill="#000" mask="url(#${id})"/></svg>`;
  this.circle=this.overlay.querySelector('circle')!;
  root.append(this.overlay);this.render();
 }
 get active(){return !this.destroyed&&this.clock.active}
 get stage(){return this.clock.stage}
 get key(){return this.clock.key}
 get progress(){return this.clock.progress}
 get aperture(){return this.clock.aperture}
 request(key:string,commit:()=>void):boolean {
  if(this.destroyed)return false;
  const accepted=this.clock.request(key,()=>{this.render();commit()},this.reducedMotion());this.render();return accepted;
 }
 open(key='initial'):boolean {if(this.destroyed)return false;const accepted=this.clock.open(key,this.reducedMotion());this.render();return accepted}
 tick(dt:number,paused=false):void{if(this.destroyed)return;this.pausedVisual=paused;this.clock.tick(dt,paused);this.render()}
 cancel():void{if(this.destroyed)return;this.clock.cancel();this.render()}
 destroy():void{if(this.destroyed)return;this.clock.cancel();this.destroyed=true;this.overlay.remove()}
 private render():void {
  this.overlay.classList.toggle('is-active',this.active);
  this.overlay.classList.toggle('is-paused',this.pausedVisual);
  this.overlay.dataset.stage=this.clock.stage;this.overlay.dataset.scene=this.clock.key;
  this.overlay.dataset.paused=String(this.pausedVisual);
  this.overlay.dataset.progress=this.clock.progress.toFixed(4);this.overlay.dataset.aperture=this.clock.aperture.toFixed(4);
  this.circle.setAttribute('r',String(IRIS_FULL_RADIUS*this.clock.aperture));
 }
}
