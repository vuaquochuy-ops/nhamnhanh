import type {Config,Level} from './types';
export function validateConfig(c:Config){
 if(c.nac.length!==145||c.levels.length!==346||!c.version)throw Error('Cấu hình Học Hành không hợp lệ.');
 const ids=new Set(c.nac.map(n=>n.id));
 c.levels.forEach((l,i)=>{if(l.no!==i+1||l.nac&&!ids.has(l.nac)||l.nac&&!(l.mocCau!>0)||l.slots&&(Object.values(l.slots).reduce((a,b)=>a+b,0)!==20||Object.keys(l.slots).some(id=>!ids.has(id)||!(l.mocCauTheoNac?.[id]!>0))))throw Error(`Invalid level ${l.no}`);});return c;
}
export function levelSize(l:Level,poolSize:(id:string)=>number){return l.nac?Math.max(8,Math.min(20,poolSize(l.nac))):20;}
export const required=(n:number)=>Math.ceil(.8*n);
export const scoreFor=(counted:number,n:number)=>Math.floor(counted/n*20)/2;
export const failedAlready=(missed:number,n:number)=>missed>n-required(n);
