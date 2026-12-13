/** Public manifests keep canonical /assets paths; resolve them at runtime so
 * the same game can be hosted at the domain root or in a GitHub project. */
const deploymentBase=import.meta.env?.BASE_URL??'/';
const withSlash=(base:string)=>base.endsWith('/')?base:base+'/';

export function assetUrl(url:string,base=deploymentBase):string {
 return url.startsWith('/assets/')?withSlash(base)+url.slice(1):url;
}

/** Image.currentSrc includes the host and deployment folder. Crop/head bounds
 * still use the canonical manifest paths, including for sleeping poses. */
export function canonicalAssetPath(url:string,base=deploymentBase):string {
 const path=url.replace(/^[a-z][a-z0-9+.-]*:\/\/[^/]+/i,'').split(/[?#]/,1)[0];
 const prefix=withSlash(base);
 return prefix!=='/'&&path.startsWith(prefix+'assets/')?path.slice(prefix.length-1):path;
}
