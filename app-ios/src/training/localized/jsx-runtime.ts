import {createContext,useContext,type ElementType} from 'react';
import {jsx as base,jsxs as bases,Fragment} from 'react/jsx-runtime';
import {practiceText,hasPracticeCopy,type PracticeLanguage} from './text';
export {Fragment};
export const PracticeLocale=createContext<PracticeLanguage>('vi');
const attributes=['aria-label','aria-description','aria-valuetext','title','placeholder','alt'] as const;
function textChildren(value:unknown,language:PracticeLanguage):unknown{
 if(typeof value==='string')return practiceText(value,language);
 if(!Array.isArray(value))return value;
 const out:unknown[]=[];let run='';
 const flush=()=>{if(run){out.push(practiceText(run,language));run='';}};
 for(const child of value){if(typeof child==='string'||typeof child==='number')run+=String(child);else{flush();out.push(child);}}
 flush();return out;
}
function carriesText(v:unknown):boolean{return typeof v==='string'?hasPracticeCopy(v):Array.isArray(v)&&v.some(carriesText);}
function LocalizedTag({tag,original,multiple}:{tag:ElementType;original:Record<string,any>;multiple:boolean}){
 const renderer=multiple?bases:base;
 const language=useContext(PracticeLocale);
 if(language==='vi')return renderer(tag,original);
 const props:Record<string,any>={...original,children:textChildren(original.children,language)};
 for(const name of attributes)if(typeof original[name]==='string')props[name]=practiceText(original[name],language);
 // Values, IDs, links, data attributes, formulas and callbacks retain their original identity.
 return renderer(tag,props);
}
function local(type:any,props:any,key:any,render:typeof base){
 if(typeof type==='string'&&props&&(carriesText(props.children)||attributes.some(name=>typeof props[name]==='string'&&hasPracticeCopy(props[name]))))return base(LocalizedTag,{tag:type,original:props,multiple:render===bases},key);
 return render(type,props,key);
}
export const jsx=(type:any,props:any,key?:any)=>local(type,props,key,base);
export const jsxs=(type:any,props:any,key?:any)=>local(type,props,key,bases);
