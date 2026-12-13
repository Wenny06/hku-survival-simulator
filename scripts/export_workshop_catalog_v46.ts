import {writeFileSync} from 'node:fs';
import {WORKSHOP_CATALOG} from '../src/game/workshop-catalog.ts';
const fields=['id','category','gender','value','price','en','zh','color'] as const;
const cell=(v:unknown)=>'"'+String(v).replaceAll('"','""')+'"';
writeFileSync('docs/workshop-catalog-v46.csv',fields.join(',')+'\n'+WORKSHOP_CATALOG.map(i=>fields.map(k=>cell(i[k])).join(',')).join('\n')+'\n');
writeFileSync('docs/workshop-catalog-v46.json',JSON.stringify(WORKSHOP_CATALOG,null,2)+'\n');
console.log(JSON.stringify({catalogueItems:WORKSHOP_CATALOG.length,starterItems:WORKSHOP_CATALOG.filter(i=>!i.price).length}));
