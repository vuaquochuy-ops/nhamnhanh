import { useSyncExternalStore } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Key } from './engine/input';
export type KeyboardLayout = 'calculator'|'phone';
export const KEYBOARD_LAYOUTS: Record<KeyboardLayout, {name:string;rows:Key[][]}> = {
 calculator:{name:'789 ở trên',rows:[['7','8','9'],['4','5','6'],['1','2','3'],['clear','0','del']]},
 phone:{name:'123 ở trên',rows:[['1','2','3'],['4','5','6'],['7','8','9'],['clear','0','del']]},
};
const KEY='keyboard:layout:v1';
let layout:KeyboardLayout='calculator', changed=false;
const listeners=new Set<()=>void>();
let saving=Promise.resolve();
export const getKeyboardLayout=()=>layout;
void AsyncStorage.getItem(KEY).then(value=>{if(!changed&&(value==='phone'||value==='calculator')){layout=value;listeners.forEach(fn=>fn());}}).catch(()=>{});
export function setKeyboardLayout(value:KeyboardLayout){
 changed=true;layout=value;listeners.forEach(fn=>fn());
 saving=saving.then(()=>AsyncStorage.setItem(KEY,value)).catch(()=>{});
}
export function useKeyboardLayout(){return useSyncExternalStore(fn=>{listeners.add(fn);return()=>{listeners.delete(fn);};},getKeyboardLayout,getKeyboardLayout);}
