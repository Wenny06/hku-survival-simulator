import test from 'node:test';
import assert from 'node:assert/strict';
import {Localizer} from '../src/i18n.ts';
import {sceneSettingsHTML,settingsSceneTab} from '../src/scene-settings-v63.ts';

test('each localized settings entry opens exactly its matching scene category',()=>{
 for(const language of ['en','zh'] as const){
  const loc=new Localizer(language),html=sceneSettingsHTML(loc,(action,label)=>`<button data-act="${action}">${label}</button>`);
  const actions=[...html.matchAll(/data-act="([^"]+)"/g)].map(match=>match[1]);
  assert.deepEqual(actions.map(action=>settingsSceneTab(action,'menu','settings')),['home','loading']);
  assert.match(html,language==='zh'?/首页场景/:/Homepage scene/);
  assert.match(html,language==='zh'?/加载页场景/:/Loading scene/);
  assert.doesNotMatch(html,/shop-buy|shop-equip|undefined|settings\.homeScene/);
 }
});
test('scene links cannot navigate from gameplay, another overlay or an unknown action',()=>{
 for(const action of ['settings-home-scene','settings-loading-scene']){
  for(const phase of ['alarm','metro','runner','classroom','boss'])assert.equal(settingsSceneTab(action,phase,'settings'),null);
  for(const overlay of ['','shop','equipment','profile'])assert.equal(settingsSceneTab(action,'menu',overlay),null);
 }
 assert.equal(settingsSceneTab('settings-arbitrary','menu','settings'),null);
});
