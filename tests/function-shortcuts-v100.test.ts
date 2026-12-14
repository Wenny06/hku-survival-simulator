import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as retiredShortcuts from '../src/game/function-shortcuts-v100.ts';
import * as retiredBadges from '../src/function-tools-v100.ts';

const source=(path:string)=>readFileSync(new URL(path,import.meta.url),'utf8');

test('retired preference shortcuts cannot expose keyboard actions or toolbar badges',()=>{
 assert.deepEqual(Object.keys(retiredShortcuts),[]);
 assert.deepEqual(Object.keys(retiredBadges),[]);
 const main=source('../src/main.ts');
 assert.doesNotMatch(main,/HandShortcut102|handShortcut102|handShortcutAvailable102|function-shortcuts-v100|function-tools-v100/);
 const retiredStyle=source('../src/function-tools-v100.css');
 assert.doesNotMatch(retiredStyle,/\.tool-key100|\.hand-mode-label101|\.hand-mode-emblem101/);
});

test('hand switching remains clickable with a target label below the logo and no shortcut annotation',()=>{
 const main=source('../src/main.ts'),from=main.indexOf(' handModeTool97(){'),to=main.indexOf('\n tools(pausable=true)',from);
 assert.ok(from>=0&&to>from);
 const button=main.slice(from,to);
 assert.match(button,/btn\('hand-mode',/);
 assert.match(button,/<\/svg>\s*<small\b[^>]*>\$\{label\}<\/small>/);
 assert.doesNotMatch(button,/Shift|F10|F11|F12|aria-keyshortcuts|tool-key100|hand-mode-label101|hand-mode-emblem101/);
 assert.match(main,/if\(a==='hand-mode'\)/);
});
