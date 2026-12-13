import {readFile,readdir,stat,rm} from 'node:fs/promises';
import {join,relative,resolve} from 'node:path';
const root=process.cwd(),publicAssets=join(root,'public/assets'),dist=join(root,'dist'),protectedURLs=new Set();
const visit=async(dir,fn)=>{for(const entry of await readdir(dir,{withFileTypes:true})){const path=join(dir,entry.name);if(entry.isDirectory())await visit(path,fn);else await fn(path)}};
const walk=value=>{if(Array.isArray(value))for(const child of value)walk(child);else if(value&&typeof value==='object'){for(const key of ['url','silhouetteUrl','revealUrl','fallbackUrl','oggUrl','masterUrl'])if(typeof value[key]==='string'&&value[key].startsWith('/assets/'))protectedURLs.add(value[key]);for(const child of Object.values(value))if(child&&typeof child==='object')walk(child)}};
await visit(publicAssets,async path=>{if(path.endsWith('.json')){try{walk(JSON.parse(await readFile(path,'utf8')))}catch{/* authoring notes may not be JSON manifests */}}});
let removed=0,bytes=0;
await visit(join(dist,'assets'),async path=>{
 const rel=relative(dist,path).replaceAll('\\','/'),url='/'+rel;
 // Keep the reproducible source repository unchanged. Only the deployment copy
 // omits master-image/proof directories; registered images/audio always win.
 if((/(^|\/)(sources|proofs)(\/|$)/.test(rel)||/\/(contact[-_].*|.*[-_]contact|.*[-_]proof)\.(png|webp|jpg)$/i.test(rel))&&!protectedURLs.has(url)){
  bytes+=(await stat(path)).size;await rm(path);removed++;
 }
});
for(const url of protectedURLs){const path=resolve(dist,'.'+url);if(!path.startsWith(dist+'/'))throw Error('Invalid runtime asset URL');await stat(path)}
let total=0;await visit(dist,async path=>{total+=(await stat(path)).size});
if(total>=250*1024*1024)throw Error(`Deployment remains too large: ${total} bytes`);
console.log(JSON.stringify({distribution:'runtime only',registeredURLsVerified:protectedURLs.size,authoringFilesOmitted:removed,bytesOmitted:bytes,expandedBytes:total}));
