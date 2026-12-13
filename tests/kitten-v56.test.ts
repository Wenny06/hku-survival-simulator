import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {RunnerV2,RUNNER_ENCOUNTERS,ENCOUNTER_GAMES,RUNNER_CONFIG} from '../src/game/runner-v2.ts';
import {arrivalBeat,encounterNPCKey,ARRIVAL_DIALOGUE_SECONDS} from '../src/event-arrival-v53.ts';
import {encounterDialogueBeat,renderVNDialog,ENCOUNTER_DIALOGUE_SECONDS} from '../src/dialogue-v52.ts';
import {QAPilot} from '../src/game/qa-pilot.ts';

test('the unowned kitten speaks its own translated meows, separately from the existing guardian reunion',()=>{
 const cat=RUNNER_ENCOUNTERS.find(e=>e.id==='stray-kitten'),lost=RUNNER_ENCOUNTERS.find(e=>e.id==='lost-kitten');
 assert.ok(cat&&lost);assert.equal(cat.helper,true);assert.notEqual(cat.title.zh,lost.title.zh);assert.match(cat.body.zh,/没有主人/);assert.match(cat.body.en,/stray/);
 const first=arrivalBeat(cat.id,0,'Luna'),reply=arrivalBeat(cat.id,2,'Luna'),thanks=encounterDialogueBeat(cat.id,0,'U10','Luna'),finish=encounterDialogueBeat(cat.id,2.4,'U10','Luna');
 for(const line of [first.line,thanks.line]){assert.match(line.zh,/^喵喵喵（[^（）]+）$/);assert.match(line.en,/^Meow meow meow \([^()]+\)$/)}
 assert.match(thanks.line.zh,/谢谢你，人/);assert.equal(first.side,'right');assert.equal(reply.side,'left');assert.equal(thanks.side,'right');assert.equal(finish.side,'left');assert.equal(thanks.name.zh,'无主小猫');assert.equal(finish.name.zh,'Luna');
 assert.equal(encounterNPCKey(cat.id),'v56-event-stray-kitten');assert.equal(thanks.portraitKey,'v56-event-stray-kitten');assert.equal(encounterNPCKey(lost.id),'v53-event-lost-kitten');assert.doesNotMatch(arrivalBeat(lost.id,0,'Luna').line.zh,/^喵/);
 assert.equal(ARRIVAL_DIALOGUE_SECONDS,4);assert.equal(ENCOUNTER_DIALOGUE_SECONDS,4.8);assert.equal(RUNNER_CONFIG.duration,150);
 const html=renderVNDialog({side:'right',name:thanks.name.zh,line:thanks.line.zh,portraitUrl:'/assets/v56/npcs/stray-kitten.png',portraitKind:'creature'});assert.match(html,/vn56-creature/);assert.doesNotMatch(html,/vn52-full-crop/);
});

test('eleven stories including the stray kitten retain exactly three distinct incidents and three of nine minigames',()=>{
 assert.equal(RUNNER_ENCOUNTERS.length,11);assert.deepEqual([...ENCOUNTER_GAMES],['keys','rps','memory','match','balance','timing','pairs','dalgona','needle']);const seen=new Set<string>(),games=new Set<string>();
 for(let seed=1;seed<=24;seed++){const r=new RunnerV2(seed),pilot=new QAPilot();for(let i=0;i<24000&&r.mode!=='won'&&r.mode!=='lost';i++){pilot.runner(r);r.tick(1/120)}assert.equal(r.mode,'won');assert.equal(r.encounterHistory.length,3);assert.equal(new Set(r.encounterHistory).size,3);assert.equal(new Set(r.encounterGameHistory).size,3);r.encounterHistory.forEach(x=>seen.add(x));r.encounterGameHistory.forEach(x=>games.add(x));}
 assert.deepEqual([...seen].sort(),RUNNER_ENCOUNTERS.map(e=>e.id).sort());assert.deepEqual([...games].sort(),[...ENCOUNTER_GAMES].sort());
});

test('the kitten is a complete original alpha sprite with a grounded small-world display recommendation',()=>{
 const rows=JSON.parse(readFileSync('public/assets/v56/npcs/manifest.json','utf8'));assert.equal(rows.length,1);const r=rows[0];assert.equal(r.key,'v56-event-stray-kitten');assert.equal(r.displayWidth,80);assert.equal(r.width,256);assert.equal(r.height,256);assert.equal(r.baseline,250);
 const out=execFileSync('python',['-c',`import hashlib,json
from PIL import Image
r=json.load(open('public/assets/v56/npcs/manifest.json'))[0]
im=Image.open('public'+r['url']);assert im.mode=='RGBA' and im.size==(256,256)
a=im.getchannel('A');assert a.getextrema()==(0,255);b=a.getbbox();assert b[0]>=8 and b[1]>=8 and b[2]<=250 and b[3]<=250
assert a.getpixel((0,0))==0 and a.getpixel((255,255))==0
assert hashlib.sha256(open('public'+r['url'],'rb').read()).hexdigest()==r['sha256']
assert hashlib.sha256(open(r['source_file'],'rb').read()).hexdigest()==r['source_sha256']
print('complete alpha kitten with source provenance')`],{encoding:'utf8'});assert.match(out,/complete alpha kitten/);
});
