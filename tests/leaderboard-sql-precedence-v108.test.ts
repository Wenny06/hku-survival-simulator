import test from 'node:test';
import assert from 'node:assert/strict';
import {readdirSync,readFileSync} from 'node:fs';

// @>, <@ and || share precedence with -> / ->> in PostgreSQL. A JSON
// extraction on their right must be grouped before the comparison/concat.
const unsafeRightExtraction=/(?:@>|<@|\|\|)\s+[A-Za-z_][A-Za-z_0-9.]*\s*->>?/;

test('leaderboard migrations never apply JSON extraction to an ungrouped containment result',()=>{
 assert.ok(unsafeRightExtraction.test("v_assisted @> p_run->'assistedChapters'"));
 assert.ok(!unsafeRightExtraction.test("v_assisted @> (p_run->'assistedChapters')"));
 const folder=new URL('../supabase/migrations/',import.meta.url);
 for(const name of readdirSync(folder).filter(name=>name.endsWith('.sql'))){
  assert.doesNotMatch(readFileSync(new URL(name,folder),'utf8'),unsafeRightExtraction,name);
 }
});

test('both a fresh V107 upgrade and the installed-database repair group the assisted-list operands',()=>{
 for(const name of ['202612140001_hku_leaderboard_assisted_scoring.sql','202612140002_hku_leaderboard_json_precedence_fix.sql']){
  const sql=readFileSync(new URL('../supabase/migrations/'+name,import.meta.url),'utf8');
  assert.ok(sql.includes("((p_run->'assistedChapters') @> v_assisted) and (v_assisted @> (p_run->'assistedChapters'))"),name);
 }
});
