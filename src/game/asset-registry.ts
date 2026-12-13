import {assetUrl} from '../asset-base-v91.ts';
export interface RuntimeAsset {key:string;url:string;width:number;height:number;sourceId:string;sourceCrop?:number[];note?:string}
/** Runtime source of truth: immutable approved-art entries, never CSV path guesses. */
export class AssetRegistry {
 readonly entries:RuntimeAsset[];private byKey:Map<string,RuntimeAsset>;
 constructor(entries:RuntimeAsset[]){this.entries=entries;this.byKey=new Map(entries.map(e=>[e.key,e]));if(this.byKey.size!==entries.length)throw new Error('Duplicate asset key')}
 get(key:string){const a=this.byKey.get(key);if(!a)throw new Error('Missing runtime asset: '+key);return a}
 url(key:string){return assetUrl(this.get(key).url)}
 characterKeys(id:string){return this.entries.filter(e=>e.key.startsWith('char-'+id+'-'))}
}
