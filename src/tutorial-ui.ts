import {GuidedPractice,LESSONS} from './game/tutorial';
import type {ChapterId} from './game/device-progress';
import type {Localizer} from './i18n';
import {getSkill} from './game/fixed-cast';
import type {SkillId} from './game/skills';
import {legacyBossRules} from './ant-display-copy-v74';
const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
const keyLabel=(k:string)=>({ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Space:'SPACE',Enter:'ENTER'} as Record<string,string>)[k]||k.replace('Key','').replace('Digit','');
export function tutorialHTML(chapter:ChapterId,loc:Localizer,practice:GuidedPractice,skill:{id?:SkillId;en:string;zh:string;description:{en:string;zh:string}}){
 const title=loc.t(chapter==='boss'?'bossTitle':chapter+'.title');const bossRules=legacyBossRules(loc,skill.id);
 return `<div class="tutorial-shade guide-shade"></div><section class="panel guided-tutorial"><header><div><span class="eyebrow">${loc.t('guide.controls')} · ${chapter==='boss'?loc.t('finale'):loc.t('chapter',{n:['alarm','metro','runner','classroom'].indexOf(chapter)+1})}</span><h2>${title}</h2></div><div class="guide-modes"><button class="button secondary" data-act="guide-loop" id="guideLoop">${loc.t('guide.loop')}</button><button class="button primary" data-act="guide-try" id="guideTry">${loc.t('guide.try')}</button></div></header><div class="guide-layout"><div class="guide-copy"><span class="guide-step" id="guideStep"></span><h3 id="guideTitle"></h3><p id="guideBody"></p><p class="guide-feedback" id="guideFeedback" role="status" aria-live="polite"></p><nav><button class="button secondary" data-act="guide-back">${loc.t('guide.back')}</button><button class="button secondary" data-act="guide-replay">${loc.t('guide.restart')}</button><button class="button primary" data-act="guide-next" id="guideNext">${loc.t('guide.next')}</button></nav><details class="guide-rules"><summary>${loc.t('guide.rules')}</summary>${chapter==='classroom'?`<p>${loc.t('classroom.description')}</p><p>${loc.t('classroom.controls')}</p><p>${loc.t('classroom.resources')}</p><p>${loc.t('classroom.choices')}</p>`:chapter==='boss'?`<p>${bossRules.description}</p><p>${bossRules.controls}</p><b>${loc.pick(skill)}</b><p>${loc.pick(skill.description)}</p>`:`<p>${loc.t(chapter+'.description')}</p><p>${loc.t(chapter+'.controls')}</p>${LESSONS[chapter].map(l=>`<p><b>${loc.pick(l.title)}</b> ${loc.pick(l.body)}</p>`).join('')}`}</details></div><div class="guide-stage"><div class="guide-stage-label"><b id="guideMode"></b><span id="guideSpeed"></span></div><canvas id="guideCanvas" width="800" height="370" role="img" aria-label="${esc(title)}"></canvas><div class="guide-inputs" id="guideInputs"></div><p class="guide-safety">${loc.t('guide.safe')}</p></div></div><footer><small>${loc.t('guide.skip')}</small><button class="button primary large" data-act="${chapter==='boss'?'begin-boss':'begin'}">${loc.t('guide.begin')}</button></footer></section>`;
}
/** Looping Canvas demonstration and a separate slow, input-driven training scene. */
export class TutorialPlayer{
 private root:HTMLElement;private canvas:HTMLCanvasElement|null;private ctx:CanvasRenderingContext2D|null;private cache=new Map<string,HTMLImageElement>();private url:(key:string)=>string;private hero:(pose:string)=>string;private lang:Localizer;private lastKey='';private phaseId:string;private route:string;private ability:SkillId;
 practice:GuidedPractice;
 constructor(root:HTMLElement,practice:GuidedPractice,loc:Localizer,url:(key:string)=>string,hero:(pose:string)=>string,route:string,phaseId:string,ability:SkillId='slow'){this.root=root;this.practice=practice;this.lang=loc;this.url=url;this.hero=hero;this.route=route;this.phaseId=phaseId;this.ability=ability;this.canvas=root.querySelector('#guideCanvas');this.ctx=this.canvas?.getContext('2d')||null;this.canvas?.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType==='mouse')this.point(e)});this.canvas?.addEventListener('pointerdown',e=>{e.preventDefault();this.point(e)});this.sync();this.paint()}
 private point(e:PointerEvent){if(!this.canvas)return;const r=this.canvas.getBoundingClientRect();this.practice.pointer((e.clientX-r.left)/r.width*800,(e.clientY-r.top)/r.height*370);this.sync()}
 press(code:string,held=false){this.practice.key(code,held);this.sync()}
 release(code:string){this.practice.release(code)}
 command(action:string){if(action==='guide-loop')this.practice.setMode(true);else if(action==='guide-try')this.practice.setMode(false);else if(action==='guide-back')this.practice.step(-1);else if(action==='guide-next'&&(this.practice.auto||this.practice.complete))this.practice.step(1);else if(action==='guide-replay')this.practice.reset();else if(action.startsWith('guide-input:'))this.press(action.slice(12));this.lastKey='';this.sync()}
 tick(dt:number){this.practice.tick(dt);this.sync();this.paint()}
 private set(id:string,text:string){const q=this.root.querySelector<HTMLElement>('#'+id);if(q)q.textContent=text}
 private sync(){
  const p=this.practice,l=p.lesson,key=[p.index,p.auto,p.complete,p.mistake,p.progress,p.memoryVisible,p.pieceSelection,this.lang.lang].join('|');if(key===this.lastKey)return;this.lastKey=key;
  this.root.dataset.lesson=l.kind;this.root.dataset.lessonMode=p.auto?'demo':'guided';this.root.dataset.lessonComplete=String(p.complete);this.root.dataset.lessonStep=String(p.index);this.root.dataset.lessonPhase=this.phaseId;
  this.set('guideStep',this.lang.t('guide.step',{n:p.index+1,total:p.count}));this.set('guideTitle',this.lang.pick(l.title));this.set('guideBody',this.lang.pick(l.body)+(l.kind==='skill'?' '+this.lang.pick(getSkill(this.ability))+': '+this.lang.pick(getSkill(this.ability).description):''));this.set('guideMode',this.lang.t(p.auto?'guide.demo':'guide.slow'));this.set('guideSpeed',p.auto?'↻':'0.4×');
  this.set('guideFeedback',p.auto?'':p.complete?this.lang.t('guide.complete'):p.mistake?this.lang.lang==='en'?'Try again — follow the highlighted controls.':'再试一次，跟着高亮提示操作。':this.lang.t('guide.progress'));
  const next=this.root.querySelector<HTMLButtonElement>('#guideNext');if(next)next.disabled=!p.auto&&!p.complete;
  this.root.querySelector('#guideLoop')?.classList.toggle('chosen',p.auto);this.root.querySelector('#guideTry')?.classList.toggle('chosen',!p.auto);
  const controls=this.root.querySelector('#guideInputs');if(controls){let labels:string[]=[];if(l.kind==='math')labels=['158','162','168','178'];if(l.kind==='ip')labels=this.lang.lang==='zh'?['玉桂狗','拉布布','小熊维尼','钢铁侠']:['Cinnamoroll','Labubu','Winnie the Pooh','Iron Man'];if(l.kind==='quiz')labels=this.lang.lang==='zh'?['价格','恐慌','幻灯片','拖延']:['Price','Panic','PowerPoint','Procrastination'];if(l.kind==='rps')labels=['✊','✋','✌'];const safe=l.kind==='observe'?['Digit1','Digit2','Digit5']:[];
   const bank=l.kind==='memory'?['KeyJ','KeyX','Digit6','ArrowLeft','Digit2']:[...new Set(l.keys)];
   controls.innerHTML=bank.map((k,i)=>`<button class="button guide-key ${safe.includes(k)?'example-safe':''} ${p.pressed.at(-1)===k?'recent':''}" data-act="guide-input:${k}" ${p.auto||p.complete||l.kind==='memory'&&p.memoryVisible?'disabled':''}><kbd>${keyLabel(k)}</kbd>${labels[i]?`<span>${labels[i]}</span>`:''}${l.kind==='puzzle'?`<span>${this.lang.lang==='en'?(p.pieceSelection===null?'Piece ':'Slot '):(p.pieceSelection===null?'碎片':'位置')}${i+1}</span>`:''}</button>`).join('');}
 }
 private load(key:string){let i=this.cache.get(key);if(!i){const src=this.url(key);if(!src)return null;i=new Image();i.src=src;this.cache.set(key,i)}return i.complete&&i.naturalWidth?i:null}
 private draw(key:string,x:number,y:number,w:number,h:number){const c=this.ctx!,i=this.load(key);if(i)c.drawImage(i,Math.round(x-w/2),Math.round(y-h),w,h)}
 private label(s:string,x:number,y:number,size=20,color='#28465a'){const c=this.ctx!;c.fillStyle=color;c.font=`700 ${size}px "Trebuchet MS",sans-serif`;c.textAlign='center';c.fillText(s,x,y)}
 private cursor(x:number,y:number){const c=this.ctx!,a=this.practice.age; c.save();c.translate(x,y);c.fillStyle='#fffcf1';c.strokeStyle='#28566e';c.lineWidth=2;c.beginPath();c.moveTo(0,0);c.lineTo(0,24);c.lineTo(7,18);c.lineTo(12,30);c.lineTo(18,27);c.lineTo(12,16);c.lineTo(22,16);c.closePath();c.fill();c.stroke();c.strokeStyle='#f5b953';c.globalAlpha=.8*(1-a%1);c.beginPath();c.arc(3,4,12+a%1*15,0,Math.PI*2);c.stroke();c.restore()}
 private ring(x:number,y:number,n:number){const c=this.ctx!;c.lineWidth=10;c.strokeStyle='#d5e5dc';c.beginPath();c.arc(x,y,45,0,Math.PI*2);c.stroke();c.strokeStyle='#42ad9c';c.beginPath();c.arc(x,y,45,-Math.PI/2,-Math.PI/2+Math.PI*2*n);c.stroke();this.label(Math.round(n*100)+'%',x,y+6,20)}
 private paint(){
  const c=this.ctx;if(!c)return;const p=this.practice,k=p.lesson.kind,a=p.age,auto=p.auto,t=auto?a:a*.4,z=this.lang.lang==='zh',ad=this.route==='admiralty';c.imageSmoothingEnabled=false;c.clearRect(0,0,800,370);
  const bg=p.chapter==='alarm'?(this.hero('front').includes('char-U')?'v47-bedroom-'+this.hero('front').split('-')[1]+'-sleep-0':'v2-bedroom-'+this.hero('front').split('-')[1]+'-0'):p.chapter==='metro'?'bg-B04':p.chapter==='runner'?(ad?'bg-B07':'bg-B09'):(ad?'bg-B11':'bg-B12');this.draw(bg,400,370,800,450);c.fillStyle='#edf7f21c';c.fillRect(0,0,800,370);
  const cycle=(a%6.5)/6.5,n=auto?Math.min(1,cycle*1.6):Math.min(1,p.progress/p.lesson.goal),hero=(pose:string,x:number,y:number,w=90,h=135)=>this.draw(this.hero(pose),x,y,w,h);
  if(k==='dodge'||k==='escape'){
   c.fillStyle='#f2d9a7';c.fillRect(0,295,800,75);const x=k==='dodge'?(auto?350+(a>2?Math.min(1,(a-2)/1.2)*190:0):350+(p.pointerX-240)):400+Math.sin(a*24)*n*13;
   c.fillStyle='#b1876470';c.beginPath();c.ellipse(350,315,65,10,0,0,Math.PI*2);c.fill();this.draw('prop-P01-1',x,330,68,74);
   this.draw('v2-alarm-hand',k==='escape'?400:350,k==='escape'?334:80+Math.max(0,Math.min(1,(a-3)*2))*250,95,125);
   if(k==='escape'){this.ring(650,180,n);this.label('←  →',400,245,30);this.cursor(420,283)}else{this.label(a<1.25?(z?'等待阴影锁定……':'Wait for the shadow to lock…'):(z?'落点锁定，快移动！':'LOCKED — move now!'),400,60);this.cursor(530,285)}
  }else if(k==='metro'){
   const x=auto?140+Math.min(1,Math.max(0,(cycle-.35)/.5))*520:p.pointerX,y=auto?315-Math.min(1,cycle/.35)*190:p.pointerY;this.draw('v3-obstacle-bag',420,245,60,68);hero('top_up'+Math.floor(t*5)%2,x,y,52,65);c.fillStyle='#38be83';c.beginPath();c.moveTo(x-7,y-79);c.lineTo(x+7,y-79);c.lineTo(x,y-69);c.fill();c.strokeStyle='#46c5a3';c.lineWidth=4;c.strokeRect(614,66,115,55);this.label(z?'25秒内进入车厢':'25s · board the carriage',480,45);this.cursor(658,120);
  }else if(k==='jump'){
   c.fillStyle='#f0e1c3';c.fillRect(0,310,800,60);const y=310-(auto?Math.sin(Math.min(1,Math.max(0,(a-1.5)/2))*Math.PI)*170:p.complete?140*Math.max(.1,Math.abs(Math.sin(a*2))):0);this.draw('prop-P03-0',450-(auto?a*50%390:0),310,65,72);hero('jump',280,y);this.label('SPACE / ↑ / W',400,65,24);this.cursor(285,310);
  }else if(['keys','memory','rps'].includes(k)){
   hero('idle_right',170,330);this.draw('v2-event-'+(k==='memory'?'books':k==='rps'?'vendor':'visitor'),650,330,150,200);
   if(k==='rps'){this.label(p.complete?'✊':(['✊','✋','✌'])[Math.floor(a*5)%3],430,150,54);this.label(z?'布胜石头':'Paper beats rock',430,220,24)}
   else{const visible=k!=='memory'||auto?a%6.5<2||k==='keys':p.memoryVisible;const seq=p.lesson.keys;seq.forEach((s,i)=>{c.fillStyle=p.progress>i?'#bfe8cc':'#fffbed';c.fillRect(270+i*75,125,64,70);c.strokeStyle='#79a49b';c.lineWidth=2;c.strokeRect(270+i*75,125,64,70);this.label(visible?keyLabel(s):p.pressed[i]?keyLabel(p.pressed[i]):'?',302+i*75,170,24)});this.label(k==='memory'?(visible?z?'记忆2秒':'Memorise for 2s':z?'填写不限时；总时钟继续':'Recall untimed · race clock runs'):z?'整组按键3秒':'3s for the sequence',450,245,19);this.cursor(315,194)}
  }else if(k==='sort'){
   hero('run'+Math.floor(t*6)%4,630-n*180,335-n*100);const items=['v4-item-travel-card','v4-item-student-card','ui-U02-6','prop-P03-5','ui-U02-13'];items.forEach((s,i)=>{const index=n>=.7?i:i===0?1:i===1?0:i;this.draw(items[index],100+i*110,210,70,70);this.label(String(i+1),100+i*110,246,18)});this.label(z?'点选两个位置交换，再检查':'Select two positions, then check',350,80,21);this.cursor(100+Math.sin(a*2)*55,240);
  }else if(k==='math'||k==='ip'){
   hero('run'+Math.floor(t*6)%4,690,325-n*110);c.fillStyle='#fffbeded';c.fillRect(95,45,490,250);if(k==='math'){this.label('12 × 14 = ?',340,155,37);this.label('158    162    168    178',340,230,24)}else{const image=this.load('v3-ip-labubu-silhouette');if(image)c.drawImage(image,240,65,150,187);else this.draw('char-F02-back',330,250,100,150);this.label(z?'潮玩 · 我是谁？':'ART TOYS · WHO AM I?',340,75,20)}this.cursor(k==='math'?410:330,265);
  }else if(k==='puzzle'){
   const portrait=this.load(this.hero('portrait'));if(portrait){for(let i=0;i<5;i++){const w=200/5,dx=auto||i<p.progress?0:Math.sin(i*2+1)*70,dy=auto||i<p.progress?0:100;c.drawImage(portrait,i*portrait.width/5,0,portrait.width/5,portrait.height,300+i*w+dx,60+dy,w-2,200)}}c.strokeStyle='#49a694';c.lineWidth=3;c.strokeRect(294,54,212,212);this.label(z?'碎片 → 摄像位置':'Piece → camera slot',400,320,23);this.cursor(375,200);
  }else if(['observe','nap','eat','wake','quiz'].includes(k)){
   this.draw('v2-prof-'+(k==='observe'||k==='quiz'||k==='wake'?'scan':'board'),620,204,58,103);
   const pose=k==='nap'||k==='wake'&& !p.complete?'sleep':k==='eat'?'eat_burger-0':k==='quiz'?'called':'idle';hero('class_'+pose,190,318,150,125);['notes','water','book'].forEach((s,i)=>{this.draw('char-'+(['M01','F01','M02'])[i]+'-class_'+s,360+i*155,295,130,108);if(k==='observe')this.label((['1','2','5'])[i],360+i*155,180,27,'#238d76')});
   if(k==='quiz'){c.fillStyle='#fffcefed';c.fillRect(250,45,370,115);this.label(z?'哪个属于营销4P？':'Which belongs to the 4 Ps?',435,88,21);this.label(z?'1  价格     2  恐慌':'1  Price     2  Panic',435,132,23);this.cursor(345,147)}else{const val=k==='eat'?50+n*25:k==='nap'?45+n*45:k==='wake'?80:100;c.fillStyle='#e1e9dc';c.fillRect(35,45,180,15);c.fillStyle='#4bb09d';c.fillRect(35,45,180*val/100,15);this.label(k==='eat'?z?'体力 +25':'Stamina +25':z?'精力':'Energy',125,35,18);this.cursor(k==='observe'?360:k==='eat'?190:230,330)}
  }else{
   c.fillStyle='#d5edefb3';c.fillRect(0,0,800,370);const x=auto?400+Math.sin(t*1.7)*160:p.pointerX,y=auto?320:p.pointerY;
   for(let i=0;i<12;i++){const wx=40+(i*157)%740,wy=(a*(auto?90:38)+i*71)%430-60;this.draw('v42-work-'+(['paper','assignment','group','presentation'])[i%4],wx,wy,55,55)}hero('front',x,y,65,98);
   if(k==='skill'&&(auto?a>2:p.complete)){
    c.strokeStyle='#'+getSkill(this.ability).color.toString(16).padStart(6,'0');c.lineWidth=4;
    if(this.ability==='laser'){c.fillStyle='#ffdb7d40';c.fillRect(x-42,10,84,y-35);c.fillStyle='#fff5c9';c.fillRect(x-5,10,10,y-35);for(let i=0;i<3;i++){c.beginPath();c.ellipse(x,y-45-(a*125+i*90)%250,80,15,0,0,Math.PI*2);c.stroke()}}
    else if(this.ability==='shield'||this.ability==='aegis'||this.ability==='slow'){for(const r of [60,70]){c.beginPath();c.arc(x,y-45,r,0,Math.PI*2);c.stroke()}if(this.ability==='slow'){c.beginPath();c.moveTo(x,y-45);c.lineTo(x+25,y-65);c.moveTo(x,y-45);c.lineTo(x,y-85);c.stroke()}if(this.ability==='aegis')for(const side of [-1,1])for(let i=0;i<5;i++){c.beginPath();c.ellipse(x+side*(60+i*9),y-42+i*4,18,5,side*.2,0,Math.PI*2);c.stroke()}}
    else for(let i=0;i<3;i++){c.globalAlpha=1-(a*.55+i/3)%1;c.beginPath();c.arc(x,y-45,30+((a*.55+i/3)%1)*(this.ability==='supernova'?800:220),0,Math.PI*2);c.stroke()}
    c.globalAlpha=1;this.label(this.lang.pick(getSkill(this.ability)),400,72,24)
   }else this.cursor(x+10,y-50);this.label(k==='skill'?'Q':z?'移动鼠标／手指／方向键':'Mouse / touch / arrows',400,355,20);
  }
  if(!auto&&p.complete){c.fillStyle='#297d6c';c.fillRect(625,12,160,34);this.label(z?'✓ 完成':'✓ COMPLETE',705,36,17,'#ffffff')}
 }
}
