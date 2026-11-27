import type {Fact} from './types';
/** Counted, indexed domains keep large pools out of the phone's heap. */
export interface Domain<T> extends Iterable<T> {readonly length:number;at(index:number):T}
export function domain<T>(length:number,at:(i:number)=>T,iterate?:()=>Generator<T>):Domain<T>{
 return {length,at(i){if(!Number.isSafeInteger(i)||i<0||i>=length)throw Error('Pool index out of bounds');return at(i);},*[Symbol.iterator](){if(iterate)yield* iterate();else for(let i=0;i<length;i++)yield at(i);}};
}
export const range=(lo:number,hi:number,step=1):number[]=>Array.from({length:Math.max(0,Math.floor((hi-lo)/step)+1)},(_,i)=>lo+i*step);
export function array<T>(items:T[]):Domain<T>{return domain(items.length,i=>items[i]);}
export function map<A,B>(source:Domain<A>,fn:(a:A)=>B):Domain<B>{return domain(source.length,i=>fn(source.at(i)),function*(){for(const x of source)yield fn(x);});}
export function concat<T>(parts:Domain<T>[]):Domain<T>{
 const ends:number[]=[];let n=0;for(const p of parts)ends.push(n+=p.length);
 return domain(n,i=>{let lo=0,hi=ends.length-1;while(lo<hi){const m=(lo+hi)>>>1;if(i<ends[m])hi=m;else lo=m+1;}return parts[lo].at(i-(ends[lo-1]??0));},function*(){for(const p of parts)yield* p;});
}
export function pairs<A,B>(as:A[],bs:B[],accept:(a:A,b:B)=>boolean=()=>true):Domain<[A,B]>{
 const counts=as.map(a=>{let n=0;for(const b of bs)if(accept(a,b))n++;return n;});
 let n=0;const ends=counts.map(c=>n+=c);
 return domain(n,i=>{let lo=0,hi=ends.length-1;while(lo<hi){const m=(lo+hi)>>>1;if(i<ends[m])hi=m;else lo=m+1;}let k=i-(ends[lo-1]??0);for(const b of bs)if(accept(as[lo],b)&&k--===0)return [as[lo],b];throw Error('Invalid pair index');},function*(){for(const a of as)for(const b of bs)if(accept(a,b))yield [a,b];});
}
/** Counts each child but retains only its prefix count, not every tuple. */
export function flat<A,B>(as:A[],child:(a:A)=>Domain<B>):Domain<B>{
 let n=0;const ends=as.map(a=>n+=child(a).length);
 return domain(n,i=>{let lo=0,hi=ends.length-1;while(lo<hi){const m=(lo+hi)>>>1;if(i<ends[m])hi=m;else lo=m+1;}return child(as[lo]).at(i-(ends[lo-1]??0));},function*(){for(const a of as)yield* child(a);});
}
export const fact=(text:string,answer:number,key=text,promptLabel?:string):Fact=>({text,answer,factKey:key,...(promptLabel?{promptLabel}:{})});
export const binary=(op:string,a:number,b:number):Fact=>fact(`${a} ${op} ${b}`,op==='+'?a+b:op==='−'?a-b:op==='×'?a*b:a/b,`${op}:${['+','×'].includes(op)?[a,b].sort((x,y)=>x-y).join(':'):`${a}:${b}`}`);
export function noCarry(a:number,b:number){while(a||b){if(a%10+b%10>=10)return false;a=Math.floor(a/10);b=Math.floor(b/10);}return true;}
export function noBorrow(a:number,b:number){while(a||b){if(a%10<b%10)return false;a=Math.floor(a/10);b=Math.floor(b/10);}return true;}
