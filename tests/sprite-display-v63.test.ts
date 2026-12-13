import test from 'node:test';
import assert from 'node:assert/strict';
import {spriteClipInsets} from '../src/sprite-display-v63.ts';

test('a crop in a wide celebration thumbnail follows painted pixels rather than the letterboxed element',()=>{
 const q=spriteClipInsets({width:400,height:120},{width:160,height:240},{x:0,y:0,width:140,height:240});assert.ok(q);
 assert.deepEqual(q,{top:0,right:170,bottom:0,left:160});
});
test('bottom-fitted and native-size sprite crops retain their source alignment and untouched height',()=>{
 assert.deepEqual(spriteClipInsets({width:169,height:141},{width:384,height:320},{x:0,y:0,width:300,height:320},'fill'),{top:0,right:36.96875,bottom:0,left:0});
 const bottom=spriteClipInsets({width:200,height:300},{width:384,height:320},{x:0,y:0,width:300,height:320},'contain','50% 100%');assert.ok(bottom);
 assert.ok(Math.abs(bottom.top-133.33333333333331)<1e-8);assert.ok(Math.abs(bottom.right-43.75)<1e-8);assert.equal(bottom.bottom,0);
 assert.equal(spriteClipInsets({width:0,height:0},{width:384,height:320},{x:0,y:0,width:300,height:320}),null);
});
