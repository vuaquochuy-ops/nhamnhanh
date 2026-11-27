import { useSyncExternalStore } from 'react';
import type { Key } from './engine/input';
// Store thứ tự bàn phím, không đụng bộ nhớ máy. Tài liệu Luyện tập trong WebView của app chỉ gói module này:
// WebView không đọc được setting app đã lưu, nên NativePracticeScreen truyền setting vào và PracticeDom áp vào đây.
// keyboardLayout.ts thêm phần nạp/lưu setting trên cùng store này cho app và web.
export type KeyboardLayout = 'calculator'|'phone';
export const KEYBOARD_LAYOUTS: Record<KeyboardLayout, {name:string;rows:Key[][]}> = {
 calculator:{name:'789 ở trên',rows:[['7','8','9'],['4','5','6'],['1','2','3'],['clear','0','del']]},
 phone:{name:'123 ở trên',rows:[['1','2','3'],['4','5','6'],['7','8','9'],['clear','0','del']]},
};
export const isKeyboardLayout=(value:unknown):value is KeyboardLayout=>value==='phone'||value==='calculator';
let layout:KeyboardLayout='calculator';
const listeners=new Set<()=>void>();
export const getKeyboardLayout=()=>layout;
/** Đặt thứ tự trong bộ nhớ tạm, không lưu. */
export function applyKeyboardLayout(value:KeyboardLayout){
 if(!isKeyboardLayout(value)||value===layout)return;
 layout=value;listeners.forEach(fn=>fn());
}
export function useKeyboardLayout(){return useSyncExternalStore(fn=>{listeners.add(fn);return()=>{listeners.delete(fn);};},getKeyboardLayout,getKeyboardLayout);}
