import {assetUrl} from './asset-base-v91.ts';
/** A deterministic layered pixel rig for player-made students. No network or external avatar service. */
export interface DiyAppearance{gender:'male'|'female';hair:number;top:number;bottom:number;onepiece:number|null;eyes:number;glasses:number;hat:number;bag:number}
type C=CanvasRenderingContext2D;
const INK='#273a4b',SKIN='#eac3a0',SKINLIGHT='#ffe0bb',SKINDARK='#c78e70';
const H=[['#704833','#a57850','#ccaa77'],['#252c3d','#475065','#707c92'],['#845039','#af7750','#d4a26f'],['#b4a47f','#dacba7','#f5ead2'],['#283f5e','#4d7291','#87a6ba'],['#a7aeb9','#ced5dc','#f1f4ef']];
const HF=[['#292b3c','#4d4b61','#79778c'],['#644332','#9b7150','#c3976d'],['#6b5a4d','#b5a18a','#e3d8bd'],['#874939','#b87750','#deaa74'],['#344d70','#6386a6','#9fbdd0'],['#a4a8bc','#c8d0df','#e9eef3']];
const EYES=['#76503b','#4c88b7','#b39454','#518977'];
const TOP=['#f2e8cd','#4a8d83','#b9694f','#a59cc8'],TOPLIGHT=['#fff8e5','#73b8a3','#df9370','#c6bce1'],TOPDARK=['#c7bca7','#32635f','#884b42','#797598'];
const PANTS=['#43516a','#b6a07c','#7b8790','#4e6888'],PANTSLIGHT=['#63718b','#d5c19c','#a2adb1','#7892ae'];
const BAG=['#344b69','#854a57','#dab855','#535d6b'],BAGLIGHT=['#5a7894','#b67b7d','#f3d980','#7e8795'];
const clean=(n:number,max:number)=>Number.isInteger(n)?Math.max(0,Math.min(max,n)):0;
function normalized(a:DiyAppearance):DiyAppearance{return{gender:a.gender==='female'?'female':'male',hair:clean(a.hair,5),top:clean(a.top,3),bottom:clean(a.bottom,3),onepiece:a.onepiece===null?null:clean(a.onepiece,3),eyes:clean(a.eyes,3),glasses:clean(a.glasses,3),hat:clean(a.hat,3),bag:clean(a.bag,3)}}
function canvas(w:number,h:number){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d')!;x.imageSmoothingEnabled=false;return{canvas:c,ctx:x}}
function rect(c:C,x:number,y:number,w:number,h:number,color:string){c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h))}
function poly(c:C,points:number[][],color:string){c.fillStyle=color;c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));c.closePath();c.fill()}
function ellipse(c:C,x:number,y:number,rx:number,ry:number,color:string){c.fillStyle=color;for(let row=-Math.floor(ry);row<=ry;row++){const k=Math.sqrt(Math.max(0,1-row*row/(ry*ry)))*rx;c.fillRect(Math.round(x-k),Math.round(y+row),Math.max(1,Math.round(k*2)),1)}}
function ring(c:C,x:number,y:number,rx:number,ry:number,w:number,color:string){c.fillStyle=color;for(let row=-Math.floor(ry);row<=ry;row++){const outer=Math.sqrt(Math.max(0,1-row*row/(ry*ry)))*rx,inner=Math.abs(row)<ry-w?Math.sqrt(Math.max(0,1-row*row/((ry-w)*(ry-w))))*(rx-w):0;if(inner>0){c.fillRect(Math.round(x-outer),Math.round(y+row),Math.max(1,Math.round(outer-inner)),1);c.fillRect(Math.round(x+inner),Math.round(y+row),Math.max(1,Math.round(outer-inner)),1)}else c.fillRect(Math.round(x-outer),Math.round(y+row),Math.max(1,Math.round(outer*2)),1)}}
function line(c:C,x:number,y:number,xx:number,yy:number,color:string,width=2){const steps=Math.max(Math.abs(xx-x),Math.abs(yy-y));for(let i=0;i<=steps;i++)rect(c,x+(xx-x)*i/steps,y+(yy-y)*i/steps,width,width,color)}
function limb(c:C,pts:number[][],color:string,width=9,highlight?:string){for(let i=1;i<pts.length;i++){line(c,pts[i-1][0],pts[i-1][1],pts[i][0],pts[i][1],INK,width+3);line(c,pts[i-1][0]+1,pts[i-1][1]+1,pts[i][0]+1,pts[i][1]+1,color,width);if(highlight)line(c,pts[i-1][0]+2,pts[i-1][1]+2,pts[i][0]+2,pts[i][1]+2,highlight,2)}}
function topColor(a:DiyAppearance){return a.onepiece!==null?(a.gender==='female'?['#e4cda8','#5a9b91','#b57057','#a69dc8'][a.onepiece]:['#547894','#b6a07c','#3e5473','#7c8d74'][a.onepiece]):TOP[a.top]}
function hairPalette(a:DiyAppearance){return(a.gender==='female'?HF:H)[a.hair]}

/** Hair back and front are separate layers, so sleeves/headgear never erase its silhouette. */
function hairBack(c:C,a:DiyAppearance,x:number,y:number,s=1,back=false){c.save();c.translate(x,y);c.scale(s,s);const p=hairPalette(a),h=a.hair;
 if(a.gender==='female'){
  if(h===0){poly(c,[[-24,-9],[-23,20],[-18,32],[20,32],[25,21],[23,-10]],INK);poly(c,[[-21,-8],[-20,21],[-15,29],[18,28],[22,19],[20,-9]],p[0]);rect(c,-19,13,4,12,p[1]);rect(c,17,11,3,15,p[1])}
  if(h===1||h===2){for(let i=0;i<4;i++){ellipse(c,-20-i%2*3,11+i*10,8,13,INK);ellipse(c,19+i%2*3,11+i*10,8,13,INK);ellipse(c,-20-i%2*3,10+i*10,6,11,p[0]);ellipse(c,19+i%2*3,10+i*10,6,11,p[0]);rect(c,-22-i%2*3,10+i*10,2,11,p[h===2?2:1]);rect(c,19+i%2*3,10+i*10,2,11,p[h===2?2:1])}}
  if(h===3){ellipse(c,-24,-9,9,12,INK);ellipse(c,-28,5,10,17,INK);ellipse(c,-29,25,8,12,INK);ellipse(c,-24,-9,7,10,p[0]);ellipse(c,-28,5,8,15,p[0]);ellipse(c,-29,24,6,11,p[1]);rect(c,-24,-10,6,4,'#84aeb1')}
  if(h===4){poly(c,[[-23,-7],[-26,4],[-20,18],[-11,21],[16,20],[23,9],[22,-8]],INK);poly(c,[[-20,-7],[-22,4],[-17,15],[16,17],[21,7],[19,-7]],p[0])}
  if(h===5){for(const side of [-1,1])for(let i=0;i<4;i++){ellipse(c,side*(20+i%2*2),15+i*7,6,6,INK);ellipse(c,side*(20+i%2*2),14+i*7,4,5,p[i%2?1:0]);rect(c,side*20-3,40,7,3,'#ac7e91')}}
 }else if(h===4){poly(c,[[-23,-6],[-24,24],[-13,30],[20,25],[23,-8]],INK);poly(c,[[-20,-5],[-21,21],[-12,26],[18,22],[20,-7]],p[0])}
 if(back){ellipse(c,0,-2,23,26,INK);ellipse(c,0,-3,21,24,p[0]);for(let i=0;i<4;i++)line(c,-13+i*8,-14,-16+i*8,16,p[1],2)}c.restore();
}
function hairFront(c:C,a:DiyAppearance,x:number,y:number,s=1,side=false){c.save();c.translate(x,y);c.scale(s,s);const p=hairPalette(a),h=a.hair;
 ellipse(c,0,-18,23,12,INK);ellipse(c,0,-18,21,10,p[0]);
 if(a.gender==='male'){
  if(h===0||h===2||h===3||h===4){poly(c,[[-23,-10],[-13,-25],[3,-27],[17,-21],[24,-12],[22,0],[12,-7],[5,-14],[-2,-6],[-14,0],[-21,7]],INK);poly(c,[[-20,-11],[-12,-22],[4,-24],[16,-19],[21,-11],[20,-3],[12,-10],[6,-18],[-1,-10],[-13,-3],[-19,2]],p[0]);poly(c,[[-15,-14],[-8,-21],[4,-21],[-3,-13],[-14,-6]],p[1]);poly(c,[[8,-21],[17,-17],[20,-11],[10,-16]],p[1]);line(c,-10,-16,-2,-20,p[2],1);if(h===2){ellipse(c,-18,0,6,7,p[0]);ellipse(c,20,-2,5,7,p[0])}}
  if(h===1){poly(c,[[-22,-11],[-18,-22],[16,-22],[22,-12],[20,-4],[14,-9],[8,-6],[2,-10],[-6,-7],[-12,-11],[-20,-4]],p[0]);for(let k=-16;k<18;k+=6)rect(c,k,-18,4,3,p[1])}
  if(h===5){for(let k=-20;k<=20;k+=7){ellipse(c,k,-15-Math.abs(k)*.15,7,8,INK);ellipse(c,k,-15-Math.abs(k)*.15,5,6,p[1]);rect(c,k-1,-20-Math.abs(k)*.15,2,3,p[2])}}
 }else{
  if(h===0){poly(c,[[-22,-10],[-17,-24],[18,-23],[23,-9],[20,-1],[13,-7],[11,-3],[3,-7],[1,-3],[-7,-6],[-9,-2],[-17,-5],[-20,2]],p[0]);for(let k=-15;k<=12;k+=8)line(c,k,-15,k+1,-6,p[1],2)}
  if(h===1||h===2||h===3||h===5){poly(c,[[-23,-9],[-17,-23],[-3,-28],[10,-24],[23,-13],[22,-1],[14,-9],[5,-19],[-5,-8],[-18,4],[-22,12]],p[0]);poly(c,[[-18,-10],[-11,-22],[-2,-23],[-7,-11],[-18,0]],p[1]);poly(c,[[5,-22],[17,-15],[21,-6],[13,-11]],p[1]);line(c,-12,-13,-5,-21,p[h===2?2:1],3);line(c,12,-17,18,-10,p[h===2?2:1],2);if(h===2){line(c,-19,1,-20,21,p[2],2);line(c,19,0,22,23,p[2],2)}}
  if(h===4){poly(c,[[-24,-9],[-19,-22],[-6,-28],[10,-23],[24,-14],[22,-3],[10,-10],[3,-16],[-5,-6],[-15,4],[-22,9]],p[0]);poly(c,[[-18,-13],[-6,-23],[2,-22],[-6,-12],[-17,0]],p[1])}
 }
 if(side){rect(c,-20,0,6,12,p[0]);rect(c,-18,3,2,7,p[1])}c.restore();
}
function head(c:C,a:DiyAppearance,x:number,y:number,s=1,mode='front',tired=false,hungry=false){const side=mode==='side',back=mode==='back',sleep=mode==='sleep';hairBack(c,a,x,y,s,back);if(back){hat(c,a,x,y,s);return}c.save();c.translate(x,y);c.scale(s,s);
 ellipse(c,0,1,21,25,INK);ellipse(c,0,0,19,23,SKIN);ellipse(c,-3,-3,16,20,SKINLIGHT);ellipse(c,side?-14:-20,6,4,7,SKINDARK);ellipse(c,side?-14:-20,5,3,5,SKIN);if(!side){ellipse(c,20,6,4,7,SKINDARK);ellipse(c,20,5,3,5,SKIN)}
 const xs=side?[8]:[-9,9];for(const ex of xs){if(sleep){line(c,ex-4,5,ex+3,5,INK,2);line(c,ex+3,5,ex+5,3,INK,1)}else{rect(c,ex-4,0,8,tired?6:9,'#fff8e9');rect(c,ex-2,1,5,tired?5:8,EYES[a.eyes]);rect(c,ex,1,2,tired?4:6,INK);rect(c,ex-1,1,2,2,'#ffffff');line(c,ex-4,-1,ex+3,-1,INK,2);if(tired)line(c,ex-3,11,ex+3,12,'#b58c88',1)}}
 line(c,side?7:-12,-7,side?16:-5,-8,hairPalette(a)[0],2);if(!side)line(c,6,-8,13,-7,hairPalette(a)[0],2);
 if(side)poly(c,[[17,5],[24,10],[18,13]],SKIN);else rect(c,0,9,2,3,SKINDARK);
 if(hungry)line(c,side?7:-4,20,side?12:4,18,'#9d665a',1);else if(sleep){ellipse(c,side?10:1,18,2,2,'#9e665a')}else{line(c,side?7:-4,18,side?12:3,19,'#9e665a',1);rect(c,side?11:3,17,1,2,'#9e665a')}
 ellipse(c,side?1:-14,13,4,2,'#e8ad9c');if(!side)ellipse(c,14,13,4,2,'#e8ad9c');
 c.restore();hairFront(c,a,x,y,s,side);if(a.glasses&&!sleep){c.save();c.translate(x,y);c.scale(s,s);const col=a.glasses===3?'#384155':'#536171';const exs=side?[9]:[-10,10];for(const ex of exs){if(a.glasses===1){ring(c,ex,5,9,9,2,col);}else{rect(c,ex-9,-3,18,2,col);rect(c,ex-9,11,18,2,col);rect(c,ex-9,-2,2,14,col);rect(c,ex+7,-2,2,14,col);if(a.glasses===3)rect(c,ex-7,-1,14,12,'#354052');if(a.glasses===3)rect(c,ex-5,0,2,8,'#6a8a96')}}line(c,-2,3,2,3,col,2);if(!side)line(c,-21,1,-18,2,col,2);c.restore()}hat(c,a,x,y,s);
}
function hat(c:C,a:DiyAppearance,x:number,y:number,s:number){if(!a.hat)return;c.save();c.translate(x,y);c.scale(s,s);if(a.hat===1){poly(c,[[-24,-15],[-20,-31],[-8,-37],[13,-35],[24,-23],[25,-11],[-23,-11]],INK);poly(c,[[-21,-17],[-18,-29],[-7,-34],[12,-32],[21,-22],[22,-14]],'#538881');rect(c,-23,-14,50,4,'#365d5d');poly(c,[[16,-13],[34,-10],[35,-6],[21,-6]],INK);rect(c,18,-12,15,4,'#72aaa0');rect(c,-5,-27,7,5,'#e3d7aa')}if(a.hat===2){ellipse(c,0,-20,24,20,INK);ellipse(c,0,-21,21,18,'#b77d72');rect(c,-24,-16,48,9,INK);rect(c,-22,-15,44,6,'#d39b89');for(let i=-16;i<19;i+=6)rect(c,i,-14,2,5,'#edb5a0');ellipse(c,0,-40,5,5,'#d39b89')}if(a.hat===3){poly(c,[[-22,-30],[20,-30],[24,-14],[31,-7],[30,-3],[-31,-3],[-32,-7],[-25,-14]],INK);poly(c,[[-20,-28],[18,-28],[22,-12],[27,-7],[-27,-7],[-22,-12]],'#bdc6b3');rect(c,-21,-15,43,4,'#8c9e96');rect(c,-11,-25,9,3,'#e6ecdb')}c.restore()}
function shoe(c:C,x:number,y:number,side=false){poly(c,[[x,y],[x+9,y],[x+13,y+5],[x+13,y+8],[x-2,y+8],[x-2,y+3]],INK);rect(c,x,y+1,9,4,'#e4ddcb');rect(c,x-1,y+6,13,2,'#fcf6df');if(!side){rect(c,x+2,y+1,5,1,'#aaa99e');rect(c,x+2,y+3,5,1,'#aaa99e')}}
function bag(c:C,a:DiyAppearance,x:number,y:number,small=false){const color=BAG[a.bag],light=BAGLIGHT[a.bag],w=small?15:21,h=small?23:31;poly(c,[[x+2,y],[x+w-3,y],[x+w,y+5],[x+w,y+h],[x,y+h],[x,y+5]],INK);rect(c,x+2,y+3,w-4,h-5,color);rect(c,x+3,y+6,3,h-11,light);rect(c,x+4,y+h-11,w-8,7,light);rect(c,x+5,y+h-11,w-10,2,INK);rect(c,x+w/2,y+h-11,2,3,'#e8ca7b');line(c,x+5,y,x+7,y-5,INK,2);line(c,x+7,y-5,x+w-7,y-5,INK,2);line(c,x+w-7,y-5,x+w-5,y,INK,2)}
function shirt(c:C,a:DiyAppearance,x=48,y=58,side=false){const color=topColor(a),jacket=a.onepiece===null&&[1,2].includes(a.top),light=a.onepiece!==null?'#ffffff44':TOPLIGHT[a.top],dark=a.onepiece!==null?'#263f5444':TOPDARK[a.top];
 poly(c,[[x-12,y-3],[x+12,y-3],[x+20,y+5],[x+17,y+40],[x-18,y+40],[x-21,y+5]],INK);poly(c,[[x-11,y],[x+11,y],[x+17,y+6],[x+14,y+37],[x-15,y+37],[x-18,y+6]],color);poly(c,[[x-15,y+4],[x-10,y+1],[x-10,y+33],[x-16,y+35]],light);rect(c,x+11,y+9,4,26,dark);
 rect(c,x-7,y-3,14,7,SKIN);poly(c,[[x-10,y],[x-7,y+7],[x+7,y+7],[x+11,y],[x+4,y+5],[x-4,y+5]],INK);poly(c,[[x-8,y],[x-5,y+5],[x+5,y+5],[x+8,y],[x+3,y+3],[x-3,y+3]],'#ffefd0');
 if(jacket){rect(c,x-5,y+8,11,28,'#f4e8ce');rect(c,x-7,y+7,2,29,dark);rect(c,x+6,y+7,2,29,dark);rect(c,x-16,y+32,9,2,dark);rect(c,x+9,y+32,6,2,dark);if(a.top===2)for(let yy=y+12;yy<y+35;yy+=8)rect(c,x+1,yy,2,2,'#bc936c');if(a.top===1){rect(c,x-17,y+36,33,3,'#d6d1b7');rect(c,x+8,y+11,5,8,'#e3d7b5')}}
 if(a.top===3&&a.onepiece===null){poly(c,[[x-11,y],[x-15,y+7],[x-7,y+14],[x,y+10],[x+7,y+14],[x+15,y+7],[x+11,y]],dark);line(c,x-6,y+7,x-6,y+19,'#eee7df',1);line(c,x+5,y+7,x+5,y+19,'#eee7df',1);rect(c,x-9,y+26,19,8,dark);rect(c,x-7,y+26,15,5,color)}
 if(a.onepiece!==null){if(a.gender==='male'){if(a.onepiece===1||a.onepiece===3){line(c,x,y+5,x,y+35,INK,1);for(let yy=y+11;yy<y+30;yy+=6)rect(c,x+2,yy,2,2,'#e0c29b');rect(c,x-14,y+12,10,8,dark);rect(c,x+5,y+12,10,8,dark);rect(c,x-16,y+31,32,3,dark)}else{rect(c,x-10,y+10,21,28,color);line(c,x-11,y+1,x-9,y+20,dark,3);line(c,x+10,y+1,x+8,y+20,dark,3);rect(c,x-6,y+16,13,11,dark);rect(c,x-5,y+17,11,8,color);rect(c,x-9,y+7,3,3,'#dfc57e');rect(c,x+7,y+7,3,3,'#dfc57e')}}else{rect(c,x-13,y+28,27,3,dark);rect(c,x-3,y+27,6,5,'#d9b56e');if(a.onepiece===2){rect(c,x-7,y+6,15,23,color);line(c,x-10,y,x-7,y+24,'#e8d4b6',3);line(c,x+10,y,x+7,y+24,'#e8d4b6',3);rect(c,x-8,y+7,3,3,'#e3bd72');rect(c,x+6,y+7,3,3,'#e3bd72')}if(a.onepiece===3){poly(c,[[x-5,y+28],[x-12,y+23],[x-12,y+33]],'#dfb8d2');poly(c,[[x+4,y+28],[x+12,y+23],[x+12,y+33]],'#dfb8d2')}}}
 if(side)line(c,x-16,y+8,x+8,y+32,BAG[a.bag],3);else{line(c,x-13,y+2,x-11,y+25,BAG[a.bag],3);line(c,x+13,y+2,x+11,y+25,BAG[a.bag],3)}
}
function full(c:C,a:DiyAppearance,pose:string,frame:number){const side=/right|left|run|jump|stumble/.test(pose),back=pose==='back'||/top_(up|back)/.test(pose),walk=/run|top_/.test(pose),seated=pose==='train_seated',jump=pose==='jump';const f=(frame||Number(pose.match(/\d$/)?.[0])||0)%4;
 c.save();if(/left/.test(pose)){c.translate(96,0);c.scale(-1,1)}const sway=walk?[0,-1,0,1][f]:seated?(frame%2?-1:0):0;c.translate(0,sway);
 bag(c,a,side?22:back?33:65,67,true);const legColor=a.onepiece!==null&&a.gender==='male'?topColor(a):PANTS[a.bottom],legLight=a.onepiece!==null?'#ffffff22':PANTSLIGHT[a.bottom];const skirt=a.gender==='female'&&(a.onepiece!==null||a.bottom===3);
 const left=walk?[[-2,0],[6,-7],[1,0],[-8,-6]][f]:[0,0],right=walk?[[8,-6],[-2,0],[-7,-6],[1,0]][f]:[0,0];
 for(const [n,offset]of [[0,left],[1,right]] as const){const x=36+n*17,y=seated?89:93;if(seated){const knee=n?65:28;limb(c,[[x,y],[knee,105],[knee,111]],legColor,15,legLight);limb(c,[[knee,109],[knee+1,130]],legColor,10,legLight);shoe(c,knee-1,130,side)}else if(jump){limb(c,[[x,y],[x+(n?10:-9),111],[x+(n?18:-16),120]],legColor,10,legLight);shoe(c,x+(n?17:-17),119,side)}else{limb(c,[[x,y],[x+offset[0]*.6,111+offset[1]],[x+offset[0],130+offset[1]]],skirt?SKIN:legColor,10,skirt?SKINLIGHT:legLight);shoe(c,x+offset[0]-1,130+offset[1],side)}}
 if(skirt){const y=a.onepiece===null?94:83,spread=a.onepiece===1?2:a.onepiece===3?12:8;poly(c,[[31,y],[65,y],[66+spread,116],[32-spread,116]],INK);poly(c,[[33,y+2],[63,y+2],[63+spread,113],[35-spread,113]],a.onepiece!==null?topColor(a):PANTS[3]);for(let i=0;i<3;i++)line(c,36+i*10,y+6,34+i*13,110,a.onepiece!==null?'#ffffff2a':PANTSLIGHT[3],1);rect(c,29,111,39,2,'#d3b77c');if(a.onepiece===1)for(let yy=92;yy<110;yy+=6)rect(c,48,yy,2,2,'#ecddaf');if(a.onepiece===3)for(let yy=94;yy<110;yy+=7)for(let xx=33;xx<64;xx+=9)rect(c,xx+(yy%2)*2,yy,2,2,'#ddd4ef')}
 const sleeve=(a.onepiece===null&&a.top===1)?'#e5dcc5':topColor(a),armA=walk?[12,-9,-12,9][f]:pose==='victory'?-20:0,armB=-armA;
 limb(c,seated?[[30,65],[25,87],[39,103]]:[[30,65],[27+armA*.6,81],[29+armA,96]],sleeve,9,TOPLIGHT[a.top]);ellipse(c,seated?41:33+armA,seated?106:98,5,6,INK);ellipse(c,seated?41:33+armA,seated?105:97,4,5,SKIN);
 shirt(c,a,48,seated?54:58,side);if(back){bag(c,a,34,67);head(c,a,48,30,1,'back');c.restore();return}
 const raised=pose==='victory';limb(c,seated?[[60,65],[68,87],[55,103]]:[[60,65],[65+armB*.5,raised?55:81],[63+armB,raised?42:96]],sleeve,9,TOPLIGHT[a.top]);ellipse(c,seated?57:67+armB,seated?106:raised?43:98,5,6,INK);ellipse(c,seated?57:67+armB,seated?105:raised?42:97,4,5,SKIN);if(raised){line(c,69+armB,38,69+armB,33,SKIN,2);line(c,73+armB,38,76+armB,33,SKIN,2)}
 if(seated){bag(c,a,42,108,true);rect(c,42,48,12,12,SKIN);rect(c,44,48,7,12,SKINLIGHT)}head(c,a,48,30,seated?.82:1,side?'side':'front',pose==='tired',pose==='hungry');c.restore();
}
function book(c:C,x:number,y:number,open=true){if(open){poly(c,[[x-21,y-4],[x-2,y],[x+20,y-5],[x+19,y+18],[x,y+23],[x-21,y+17]],INK);poly(c,[[x-18,y-1],[x-2,y+3],[x-2,y+19],[x-18,y+14]],'#ffedca');poly(c,[[x+1,y+3],[x+17,y-2],[x+16,y+15],[x+1,y+19]],'#fbf7e8');for(let i=0;i<3;i++){line(c,x-16,y+4+i*4,x-5,y+7+i*4,'#afa997',1);line(c,x+4,y+6+i*4,x+14,y+3+i*4,'#afa997',1)}}else{rect(c,x-15,y-16,30,40,INK);rect(c,x-12,y-14,25,36,'#598e8a');rect(c,x-9,y-9,19,2,'#dbddbb');rect(c,x-10,y+18,22,3,'#fff1ce')}}
function food(c:C,type:string,x:number,y:number,bite=false){if(type==='burger'){ellipse(c,x,y,12,8,INK);ellipse(c,x,y-1,10,7,'#dfac58');rect(c,x-10,y+2,21,3,'#68a55d');rect(c,x-10,y+5,21,4,'#754d3f');rect(c,x-9,y+9,18,4,'#e2ab58');rect(c,x-6,y-4,2,1,'#ffe6a2');rect(c,x+3,y-3,2,1,'#ffe6a2');if(bite)rect(c,x+7,y-6,7,6,'#00000000')}else if(type==='fries'){rect(c,x-10,y,22,18,INK);poly(c,[[x-8,y+1],[x+10,y+1],[x+7,y+16],[x-5,y+16]],'#c15e4d');for(let i=0;i<5;i++)rect(c,x-8+i*4,y-9-i%2*3,3,15,'#eabf62');rect(c,x-2,y+7,5,5,'#f3d889')}else{poly(c,[[x-10,y-9],[x+11,y-9],[x+7,y+17],[x-6,y+17]],INK);poly(c,[[x-7,y-7],[x+8,y-7],[x+5,y+14],[x-4,y+14]],'#bc6f61');rect(c,x-12,y-11,25,4,'#f4ead4');rect(c,x+2,y-23,3,14,'#60aba9');rect(c,x+4,y-25,7,3,'#60aba9');rect(c,x-4,y-2,12,6,'#e9d4ad')}}
function classroom(c:C,a:DiyAppearance,pose:string,frame:number){const action=pose.replace(/^class_/,''),sleep=action==='sleep',bend=action==='bend',packing=action.startsWith('packing'),tired=action==='tired',hungry=action==='hungry';
 // Chair is part of the complete pose, not a separate scene sticker.
 poly(c,[[46,106],[145,106],[148,157],[44,157]],INK);rect(c,49,110,94,47,'#7d9b9b');rect(c,51,113,88,38,'#9db4ad');
 c.save();c.translate(22,8);c.scale(1.55,1.55);shirt(c,a,48,sleep?75:bend?76:61);c.restore();
 const hx=sleep?92:bend?111:96,hy=sleep?114:bend?112:66;
 if(sleep){c.save();c.translate(hx,hy);c.rotate(-.17);head(c,a,0,0,1.43,'sleep',true,false);c.restore()}else head(c,a,hx,hy,1.43,'front',tired,hungry);
 if(sleep){limb(c,[[63,134],[87,143],[119,139]],topColor(a),13,TOPLIGHT[a.top]);ellipse(c,119,142,8,5,SKIN);limb(c,[[129,133],[111,142],[84,141]],topColor(a),13);ellipse(c,84,143,8,5,SKIN);return}
 if(bend){limb(c,[[129,125],[141,144],[133,155]],topColor(a),12);ellipse(c,132,156,7,5,SKIN);return}
 const x1=60,x2=132,y=123;
 limb(c,[[x1,y],[60,142],[83,143]],a.top===1&&a.onepiece===null?'#e5dcc5':topColor(a),12,TOPLIGHT[a.top]);ellipse(c,85,146,7,5,SKIN);
 let handX=124,handY=144;const eating=action.startsWith('eat_'),water=action==='water',think=action==='thinking';if(eating){handX=127;handY=frame%2?102:122}if(water){handX=126;handY=98}if(think){handX=118;handY=97}
 limb(c,[[x2,y],[145,132],[handX,handY]],a.top===1&&a.onepiece===null?'#e5dcc5':topColor(a),12,TOPLIGHT[a.top]);ellipse(c,handX,handY,7,6,SKIN);
 if(action==='called'){ellipse(c,96,92,3,4,'#a36b5a');line(c,79,52,86,49,hairPalette(a)[0],2);line(c,105,49,111,52,hairPalette(a)[0],2)}
 if(action==='notes'){rect(c,76,140,45,16,INK);rect(c,79,142,39,12,'#fff3d5');line(c,100,142,109,128,'#c99b4f',2);for(let n=0;n<3;n++)rect(c,82,145+n*3,13+n*5,1,'#94a4a0')}
 if(action==='book')book(c,101,128,true);
 if(action==='laptop'){poly(c,[[77,111],[134,111],[142,149],[84,149]],INK);poly(c,[[80,114],[131,114],[138,145],[87,145]],'#7d9caa');rect(c,78,150,67,5,'#526a7f');ellipse(c,110,132,4,4,'#c8d9d6')}
 if(water){poly(c,[[120,79],[132,79],[136,87],[135,113],[118,113],[117,88]],INK);rect(c,120,85,12,25,'#73bbcf');rect(c,122,88,3,17,'#c9e8e7');rect(c,121,76,11,6,'#356d8a')}
 if(eating)food(c,action.slice(4),handX,handY-2,frame%2===1);
 if(packing){const f=Number(action.slice(-1))||frame%3;bag(c,a,117,119);if(f!==2){poly(c,[[118,121],[122,112],[133,110],[139,120]],INK);rect(c,122,116,13,10,'#1e3545')}if(f===0){book(c,102,100,false);limb(c,[[65,120],[84,101],[95,103]],topColor(a),11);ellipse(c,97,104,6,5,SKIN)}if(f===1){book(c,127,119,false);limb(c,[[133,118],[136,104],[128,114]],topColor(a),10);ellipse(c,129,116,6,5,SKIN)}if(f===2){limb(c,[[134,120],[143,132],[129,137]],topColor(a),10);ellipse(c,128,137,7,5,SKIN);rect(c,126,138,12,2,'#e4c57c')}}
 rect(c,34,156,127,4,'#bd9871');rect(c,36,155,123,2,'#e7c79b');
}
const cache=new Map<string,HTMLCanvasElement>();
export function renderDiySprite(appearance:DiyAppearance,pose:string,frame=0):HTMLCanvasElement{
 const a=normalized(appearance),key=JSON.stringify(a)+'|'+pose+'|'+frame;if(cache.has(key))return cache.get(key)!;
 const seated=pose.startsWith('class_')||pose.startsWith('packing')||['tired','hungry','sleep','bend'].includes(pose),portrait=pose==='portrait';const base=canvas(seated?192:portrait?96:96,seated?160:portrait?96:144);
 if(seated)classroom(base.ctx,a,pose.startsWith('packing')?'class_'+pose:pose,frame);else if(portrait){const c=base.ctx;rect(c,31,79,35,17,topColor(a));head(c,a,48,55,1.15,'front')}else{base.ctx.translate(7,20);base.ctx.scale(.86,.86);full(base.ctx,a,pose,frame);}
 const result=canvas(base.canvas.width*2,base.canvas.height*2);result.ctx.drawImage(base.canvas,0,0,result.canvas.width,result.canvas.height);if(cache.size>128)cache.clear();cache.set(key,result.canvas);return result.canvas;
}
const scenes:{room?:HTMLImageElement;train?:HTMLImageElement}={};let loaded:Promise<void>|null=null;
export function loadDiyArt():Promise<void>{if(loaded)return loaded;loaded=Promise.all((['room','train'] as const).map(kind=>new Promise<void>((resolve)=>{const im=new Image();im.onload=()=>{scenes[kind]=im;resolve()};im.onerror=()=>resolve();im.src=assetUrl('/assets/v46/diy-art/'+kind+'-neutral.webp')}))).then(()=>undefined);return loaded}
const roomCache=new Map<string,HTMLCanvasElement>(),trainCache=new Map<string,HTMLCanvasElement>();
export function renderDiyRoom(appearance:DiyAppearance,state:'sleep'|'reach'|'wake',frame=0):HTMLCanvasElement{
 const a=normalized(appearance),key=JSON.stringify(a)+'|'+state+'|'+frame;if(roomCache.has(key))return roomCache.get(key)!;const o=canvas(1280,720),c=o.ctx;
 if(scenes.room)c.drawImage(scenes.room,0,0,1280,720);else{rect(c,0,0,1280,720,'#eee4cf');rect(c,770,15,490,330,'#92d0e2');rect(c,53,415,930,200,'#d3b08a');rect(c,69,433,880,160,'#f2e5c8');rect(c,0,611,1280,110,'#c49666')}
 const breathing=frame%2?1.5:0;c.save();c.translate(235,475+breathing);c.rotate(state==='wake'?-.08:-.35);
 // The torso lies horizontally underneath the restored duvet; only shoulder/sleeve are exposed.
 poly(c,[[25,17],[85,3],[176,45],[171,87],[80,81],[34,57]],INK);poly(c,[[27,20],[84,7],[171,48],[168,82],[80,76],[37,55]],topColor(a));poly(c,[[51,29],[100,35],[137,61],[131,75],[83,62]],a.top===1?'#e5dcc5':TOPLIGHT[a.top]);
 c.save();if(state!=='wake')c.rotate(-.8);head(c,{...a,hat:0,glasses:state==='wake'?a.glasses:0},0,0,2.65,state==='wake'?'front':'sleep');c.restore();c.restore();
 // Reapply the exact generated duvet pixels along its diagonal edge, naturally occluding the torso.
 if(scenes.room){c.save();c.beginPath();c.moveTo(346,598);c.lineTo(377,476);c.lineTo(418,431);c.lineTo(486,421);c.lineTo(539,406);c.lineTo(663,420);c.lineTo(981,464);c.lineTo(981,611);c.lineTo(346,611);c.closePath();c.clip();c.drawImage(scenes.room,0,0,1280,720);c.restore()}
 const reach=state==='reach';c.save();c.translate(340,518+breathing);c.scale(2.6,2.6);limb(c,[[0,0],[reach?23:7,reach?3:5],[reach?36:18,reach?12:4]],a.top===1?'#e5dcc5':topColor(a),10,TOPLIGHT[a.top]);ellipse(c,reach?39:23,reach?17:8,8,5,INK);ellipse(c,reach?39:23,reach?16:7,7,4,SKIN);for(let k=0;k<3;k++)line(c,(reach?36:20)+k*3,reach?16:7,(reach?38:22)+k*3,reach?18:9,SKINDARK,1);c.restore();
 if(state==='sleep'){c.fillStyle='#9eacb766';c.font='bold 22px sans-serif';c.fillText('z',374,373-breathing*2);c.font='bold 16px sans-serif';c.fillText('z',397,352-breathing*2)}
 if(roomCache.size>6)roomCache.clear();roomCache.set(key,o.canvas);return o.canvas;
}
export function renderDiyTrain(appearance:DiyAppearance,frame=0):HTMLCanvasElement{
 const a=normalized(appearance),key=JSON.stringify(a)+'|'+frame;if(trainCache.has(key))return trainCache.get(key)!;const o=canvas(1280,720),c=o.ctx;if(scenes.train)c.drawImage(scenes.train,0,0,1280,720);else{rect(c,0,0,1280,720,'#d2e7df');rect(c,60,150,1160,230,'#a5d5e3');rect(c,60,454,700,62,'#7ba9a2');rect(c,0,620,1280,100,'#718390')}
 const hero=renderDiySprite(a,'train_seated',frame),w=244,h=450,x=430,y=635;c.save();c.globalAlpha=.14;ellipse(c,x+5,y-5,50,8,'#293b49');c.restore();c.drawImage(hero,x-w/2,y-h,w,h);if(trainCache.size>6)trainCache.clear();trainCache.set(key,o.canvas);return o.canvas;
}

/** Call before rebuilding a saved student to release stale intermediate canvas references. */
export function clearDiyRenderCache(){cache.clear();roomCache.clear();trainCache.clear()}
