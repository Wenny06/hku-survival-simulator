import type {SkillId} from './game/skills.ts';
import {antScaleAt} from './game/skills.ts';
import {paintCannonMortar,type CannonVisualShot,type CannonPoint} from './cannon-mortar.ts';
interface SkillFrame{skill:SkillId;age:number;remaining:number;x:number;y:number;width:number;height:number;preview?:boolean;motif?:CanvasImageSource|null;cannonShots?:readonly CannonVisualShot[];ammo?:number;muzzle?:CannonPoint;projectile?:CanvasImageSource|null}
/** One visual language for the store preview and the actual ability. No opaque
 * fullscreen flashes: the avatar and incoming coursework stay readable. */
export function paintSkillFX(canvas:HTMLCanvasElement,frame:SkillFrame|null){
 const c=canvas.getContext('2d');if(!c)return;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,canvas.width,canvas.height);if(!frame||frame.remaining<=0&&frame.skill!=='cannon')return;
 const f=frame,sx=canvas.width/f.width,sy=canvas.height/f.height;c.setTransform(sx,0,0,sy,0,0);c.save();c.translate(f.x,f.y);
 const a=f.age,r=f.preview?105:69,fade=Math.min(1,f.remaining/.65),gold='#f4c665',mint='#7bddc6',violet='#bea9fa';c.globalAlpha=fade;c.lineCap='round';
 const ring=(radius:number,color:string,w=2,alpha=1,tilt=1)=>{c.save();c.globalAlpha=fade*alpha;c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.ellipse(0,0,radius,radius*tilt,0,0,Math.PI*2);c.stroke();c.restore()};
 const star=(x:number,y:number,size:number,color:string)=>{c.fillStyle=color;c.beginPath();for(let n=0;n<8;n++){const q=n*Math.PI/4,rr=n%2?size*.25:size;const px=x+Math.cos(q)*rr,py=y+Math.sin(q)*rr;n?c.lineTo(px,py):c.moveTo(px,py)}c.closePath();c.fill()};
 const particles=(color:string,count:number,spread=1)=>{for(let i=0;i<count;i++){const q=i*2.399+a*.5,rr=r*(.7+((i*.137+a*.2)%1)*spread);star(Math.cos(q)*rr,Math.sin(q)*rr,2+(i%3),color)}};
 if(f.skill==='cannon'){
  c.restore();
  const shots=f.cannonShots??(f.age>=0&&f.age<.7?[{x:f.x,y:f.y,age:f.age}]:[]);
  paintCannonMortar(c,{x:f.x,y:f.y,width:f.width,height:f.height,preview:f.preview,shots,ammo:f.ammo,muzzle:f.muzzle,projectile:f.projectile});
  return;
 }
 if(f.skill==='ant'){
  const size=antScaleAt(a),radius=(f.preview?70:35)*size+7;
  if(!f.preview)c.translate(0,43*size+4);
  ring(radius,mint,1.6,.8,.4);ring(radius+4,gold,1,.55,.4);
  for(let i=0;i<4;i++){const q=a*.7+i*Math.PI/2;star(Math.cos(q)*(radius+7),Math.sin(q)*(radius+7),2,mint)}
  c.restore();return;
 }
 if(f.motif){c.save();c.globalAlpha=fade*.68;const w=f.preview?238:172;c.drawImage(f.motif,-w/2,-w/2,w,w);c.restore()}
 if(f.skill==='shield'||f.skill==='aegis'){
  const premium=f.skill==='aegis',color=premium?gold:mint;
  const glow=c.createRadialGradient(0,0,r*.72,0,0,r*1.2);glow.addColorStop(0,'transparent');glow.addColorStop(.6,premium?'#f4d67b55':'#86e5cd55');glow.addColorStop(1,'transparent');c.fillStyle=glow;c.fillRect(-r*1.25,-r*1.25,r*2.5,r*2.5);
  ring(r*(1+.015*Math.sin(a*5)),color,2.5,.8);ring(r-8,'#fffbe8',1,.9);c.save();c.rotate(a*.12);c.setLineDash([7,19]);ring(r+7,color,2,.75);c.restore();
  c.strokeStyle=color;c.lineWidth=1.3;for(let i=0;i<6;i++){const q=i*Math.PI/3+a*.15;c.save();c.translate(Math.cos(q)*r*.93,Math.sin(q)*r*.93);c.rotate(q);c.beginPath();for(let n=0;n<=6;n++){const t=n*Math.PI/3;n?c.lineTo(Math.cos(t)*9,Math.sin(t)*9):c.moveTo(9,0)}c.stroke();c.restore()}
  if(premium){for(const side of [-1,1]){c.save();c.scale(side,1);for(let i=0;i<7;i++){c.save();c.translate(r*.72+i*8,-8+i*6);c.rotate(-.5+i*.03);c.fillStyle=i%2?'#fff7d9cc':'#eed184bb';c.beginPath();c.ellipse(0,0,25-i*1.5,6,0,0,Math.PI*2);c.fill();c.restore()}c.restore()}ring(r*.6,gold,2,.8,.25)}particles(premium?'#ffedae':'#d9fff0',14,.5);
 }else if(f.skill==='laser'){
  const top=f.preview?-f.y+8:-f.y+142,height=Math.max(150,-top),beam=f.preview?70:44;
  const glow=c.createLinearGradient(-beam*2,0,beam*2,0);glow.addColorStop(0,'#f9bb4600');glow.addColorStop(.4,'#f6bf5c44');glow.addColorStop(.5,'#fff4bb77');glow.addColorStop(.6,'#f6bf5c44');glow.addColorStop(1,'#f9bb4600');c.fillStyle=glow;c.fillRect(-beam*2,top,beam*4,height-50);
  c.strokeStyle='#fff2bf';c.lineWidth=3;c.beginPath();c.moveTo(0,-78);c.lineTo(0,top);c.stroke();
  for(let i=0;i<5;i++){const p=(a*1.1+i/5)%1,y=-78-p*(height-78),rw=beam*(.65+p*.8);c.save();c.translate(0,y);c.globalAlpha=fade*(1-p)*.9;ring(rw,gold,3,1,.22);ring(rw*.83,'#fff8dd',1,1,.2);c.restore()}
  for(let i=0;i<8;i++){const y=-80-(a*130+i*49)%Math.max(1,height-80);star((i%2?1:-1)*(beam+8),y,4,gold)}
 }else if(f.skill==='slow'){
  ring(r,'#8ac8db',2,.85);ring(r-9,'#efffff',1,.8);for(let i=0;i<12;i++){const q=i*Math.PI/6-a*.09;c.strokeStyle=i%3?'#b1deeb':'#f6e2a6';c.lineWidth=i%3?1.5:3;c.beginPath();c.moveTo(Math.cos(q)*(r-7),Math.sin(q)*(r-7));c.lineTo(Math.cos(q)*r,Math.sin(q)*r);c.stroke()}c.save();c.rotate(-a*.45);c.strokeStyle='#e8fbff';c.lineWidth=2;c.beginPath();c.moveTo(0,-r);c.lineTo(0,-r*.72);c.stroke();c.restore();particles('#d1eff4',10,.35);
 }else if(f.skill==='pulse'){
  for(let layer=0;layer<3;layer++){const p=(a*.55+layer/3)%1;ring(25+p*r*1.45,violet,2,(1-p)*.85);for(let i=0;i<6;i++){const q=i*Math.PI/3-a*(.4+layer*.2),rr=25+p*r*1.45;c.save();c.translate(Math.cos(q)*rr,Math.sin(q)*rr);c.rotate(q+a);c.globalAlpha=fade*(1-p);c.fillStyle='#fff6e5';c.strokeStyle='#bda5e2';c.lineWidth=1;c.fillRect(-4,-6,8,12);c.strokeRect(-4,-6,8,12);c.strokeStyle='#b3c7bb';c.beginPath();c.moveTo(-2,-2);c.lineTo(2,-2);c.moveTo(-2,1);c.lineTo(2,1);c.stroke();c.restore()}}
 }else{
  const p=(a%2.6)/2.6;for(let i=0;i<3;i++){const q=(p+i*.15)%1;ring(35+q*(f.preview?160:750),i%2?'#f6d4ff':violet,3,(1-q)*.65)}c.save();c.rotate(a*.3);for(let n=0;n<8;n++){const q=n*Math.PI/4;star(Math.cos(q)*(r+12),Math.sin(q)*(r+12),n%2?7:12,n%2?'#f2d8ff':'#e0c6ff')}c.restore();particles('#f7e7ff',22,.75);
 }
 c.restore();
 // The full-game overlay never paints over the selected student's body.
 if(!f.preview){c.save();c.globalCompositeOperation='destination-out';c.fillStyle='#000';c.beginPath();c.roundRect(f.x-34,f.y-70,68,132,22);c.fill();c.restore()}
}
