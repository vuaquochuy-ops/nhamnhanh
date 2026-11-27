import english from './en.json';
import {t as nativeText} from '../../i18n/core';
export type PracticeLanguage='vi'|'en';
export const vietnamese=/[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]/i;
const catalog=english as Record<string,string>,normal=(s:string)=>s.replace(/\s+/g,' ').trim();
const upper=new Map(Object.keys(catalog).map(key=>[key.toLocaleUpperCase('vi-VN'),key]));
const folded=new Map(Object.keys(catalog).map(key=>[key.toLocaleLowerCase('vi-VN'),key]));
const cache=new Map<string,string>();
const numberPattern=/\d+(?:[.,]\d+)?/g;
const escape=(s:string)=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const patterns=Object.entries(catalog).filter(([key])=>/\{[a-z]\}/.test(key)).map(([key,value])=>{
 const names:string[]=[],parts:string[]=[];let pos=0;
 for(const token of key.matchAll(/\{(#|[a-z])\}/g)){
  parts.push(escape(key.slice(pos,token.index)),token[1]==='#'?'(\\d+(?:[.,]\\d+)?)':'(.+?)');names.push(token[1]);pos=token.index!+token[0].length;
 }
 parts.push(escape(key.slice(pos)));
 const prefix=key.slice(0,key.indexOf('{')).toLocaleLowerCase('vi-VN');
 return {key,value,names,prefix,regex:new RegExp('^'+parts.join('')+'$','iu'),weight:key.replace(/\{[^}]+\}/g,'').length};
}).filter(p=>p.weight>2).sort((a,b)=>b.weight-a.weight);
export function hasPracticeCopy(source:string){return vietnamese.test(source)||Object.hasOwn(catalog,normal(source))||upper.has(normal(source));}
function render(template:string,numbers:string[],values:Record<string,string>={},depth=0){
 let index=0;return template.replace(/\{(#|[a-z])\}/g,(token,name)=>name==='#'?(numbers[index++]??token):values[name]===undefined?token:translate(values[name],depth+1));
}
function translate(key:string,depth=0):string{
 if(depth>8)return key;
 const numbers:string[]=[],canonical=key.replace(numberPattern,n=>{numbers.push(n);return '{#}'});
 const exact=catalog[key]??catalog[canonical];
 if(exact!==undefined)return render(exact,numbers,{},depth);
 const known=upper.get(canonical);if(known)return render(catalog[known],numbers,{},depth).toLocaleUpperCase('en-US');
 const insensitive=folded.get(canonical.toLocaleLowerCase('vi-VN'));
 if(insensitive){const result=render(catalog[insensitive],numbers,{},depth);return /^[a-zà-ỹ]/.test(key)?result.charAt(0).toLocaleLowerCase('en-US')+result.slice(1):result;}

 // Compose labels with a result or separator without feeding that result into a generic phrase slot.
 const colon=/^(.+?)(: )([-+−\d√().,% ×÷²³^=]+)$/.exec(key);
 if(colon){const label=translate(colon[1],depth+1);if(!vietnamese.test(label))return label+colon[2]+colon[3];}
 const middot=key.split(/(\s*·\s*)/);if(middot.length>1){const result=middot.map((v,i)=>i%2?v:translate(v.trim(),depth+1)).join('');if(!vietnamese.test(result))return result;}
 const lower=key.toLocaleLowerCase('vi-VN');
 for(const p of patterns){
  if(p.prefix&&!lower.startsWith(p.prefix))continue;
  const m=p.regex.exec(key);if(!m)continue;
  const numeric:string[]=[],values:Record<string,string>={};p.names.forEach((name,i)=>{if(name==='#')numeric.push(m[i+1]);else values[name]=m[i+1]});
  const result=render(p.value,numeric,values,depth);if(!vietnamese.test(result))return result;
 }
 const native=nativeText(key,undefined,'en');if(native!==key&&!vietnamese.test(native))return native;
 const joined=key.split(/( và )/);if(joined.length>1){const result=joined.map((v,i)=>i%2?' and ':translate(v,depth+1)).join('');if(!vietnamese.test(result))return result;}
 return key;
}
export function practiceText(source:string,language:PracticeLanguage):string{
 if(language==='vi'||!source||!hasPracticeCopy(source))return source;
 const key=normal(source);let result=cache.get(key);
 if(result===undefined){
  result=translate(key).replace(/\b1 (questions|seconds|minutes|types|parts|groups|cells|rows|columns|blocks|layers|digits|factors|copies)\b/g,(_,unit)=>'1 '+(unit==='copies'?'copy':unit.slice(0,-1)));
  if(cache.size>=6000)cache.clear();cache.set(key,result);
 }
 return (source.match(/^\s*/)?.[0]??'')+result+(source.match(/\s*$/)?.[0]??'');
}

const searchable=(s:string)=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').toLowerCase();
export function matchesPracticeCourse(course:{id:string;title:string},query:string,language:PracticeLanguage){
 return searchable(course.id+' '+course.title+' '+practiceText(course.title,language)).includes(searchable(query));
}
