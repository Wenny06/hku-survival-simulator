import test from 'node:test';
import assert from 'node:assert/strict';
import {fitImageRect,clippedLogicalRect} from '../src/dialogue-thought-v61.ts';
import {placeThought,thoughtBubbleSize} from '../src/thought-anchor-v61.ts';

test('a square bust bottom-fitted inside a tall portrait box anchors its actual painted head',()=>{
 const painted=fitImageRect({box:{x:52,y:225,width:300,height:470},intrinsicWidth:192,intrinsicHeight:192,objectFit:'contain',objectPosition:'center bottom',alpha:{x:8/192,y:4/192,width:176/192,height:184/192}});
 assert.deepEqual(painted,{x:64.5,y:401.25,width:275,height:287.5});
 // The portrait element starts at225, but the visible head is below its letterbox.
 assert.ok(painted!.y>390);
});

test('cropped full portraits are clipped before scaling to a demo logical plane',()=>{
 const painted=fitImageRect({box:{x:30,y:110,width:150,height:364.25},intrinsicWidth:160,intrinsicHeight:240,objectFit:'contain',objectPosition:'50% 100%',alpha:{x:.1,y:.05,width:.8,height:.9}})!;
 const logical=clippedLogicalRect(painted,[{x:30,y:210,width:150,height:235},{x:0,y:100,width:640,height:360}],{x:0,y:100,width:640,height:360});
 assert.deepEqual(logical,{x:90,y:321,width:240,height:369});
 assert.equal(logical!.width,240);
 assert.equal(logical!.y+logical!.height,690);
});

test('contain, cover and noncentral positions respect source ratio instead of element edges',()=>{
 assert.deepEqual(fitImageRect({box:{x:10,y:20,width:200,height:300},intrinsicWidth:400,intrinsicHeight:200,objectFit:'contain',objectPosition:'left top'}),{x:10,y:20,width:200,height:100});
 assert.deepEqual(fitImageRect({box:{x:10,y:20,width:200,height:300},intrinsicWidth:400,intrinsicHeight:200,objectFit:'cover',objectPosition:'right bottom'}),{x:-390,y:20,width:600,height:300});
 assert.equal(clippedLogicalRect({x:0,y:0,width:10,height:10},[{x:11,y:0,width:20,height:20}],{x:0,y:0,width:1280,height:720}),null);
 assert.equal(fitImageRect({box:{x:0,y:0,width:300,height:470},intrinsicWidth:0,intrinsicHeight:0}),null);
});

test('a dual-speaker quiz leaves the painted protagonist and professor completely clear',()=>{
 const heroRect=fitImageRect({box:{x:52,y:225,width:300,height:470},intrinsicWidth:192,intrinsicHeight:192,objectFit:'contain',objectPosition:'center bottom',alpha:{x:8/192,y:4/192,width:176/192,height:184/192}})!;
 const professor={x:920,y:240,width:285,height:455},headRect={...heroRect,height:64};
 const layout=placeThought({heroRect,headRect,characterRects:[heroRect,professor],bubbleSize:thoughtBubbleSize('我？现在？'),obstacles:[{x:350,y:392,width:580,height:301},{x:30,y:25,width:180,height:45}]});
 assert.ok(layout,'the unoccupied space immediately above the actual head is available');
 for(const actor of [heroRect,professor])assert.ok(layout.x+layout.width<=actor.x||layout.x>=actor.x+actor.width||layout.y+layout.height<=actor.y||layout.y>=actor.y+actor.height,'the full bubble clears every painted actor');
 assert.ok(layout.headDistance<=30,'self-talk remains near the actual head');
 assert.ok(layout.y>300,'transparent element letterboxing cannot pull self-talk up to the remote old position');
});
