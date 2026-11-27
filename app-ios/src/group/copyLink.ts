import {Platform} from 'react-native';
import * as Clipboard from 'expo-clipboard';
/** Resolve true only when the browser confirms the write. Restore focus and selection after fallback. */
export async function copyText(text:string):Promise<boolean>{
 if(Platform.OS!=='web'){try{return await Clipboard.setStringAsync(text);}catch{return false;}}
 try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);return true;}}catch{}
 if(typeof document==='undefined')return false;
 const active=document.activeElement as HTMLElement|null,selection=document.getSelection(),ranges:Range[]=[];
 if(selection)for(let i=0;i<selection.rangeCount;i++)ranges.push(selection.getRangeAt(i));
 const input=document.createElement('textarea');input.value=text;input.readOnly=true;input.style.cssText='position:fixed;left:-10000px;top:0;opacity:0';
 try{document.body.appendChild(input);input.select();input.setSelectionRange(0,text.length);return document.execCommand('copy')===true;}catch{return false;}
 finally{input.remove();active?.focus?.();if(selection){selection.removeAllRanges();for(const r of ranges)selection.addRange(r);}}
}
