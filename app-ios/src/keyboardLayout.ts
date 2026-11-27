import AsyncStorage from '@react-native-async-storage/async-storage';
import { applyKeyboardLayout, isKeyboardLayout, type KeyboardLayout } from './keyboardLayoutStore';
export { KEYBOARD_LAYOUTS, getKeyboardLayout, useKeyboardLayout, type KeyboardLayout } from './keyboardLayoutStore';
const KEY='keyboard:layout:v1';
let changed=false;
let saving=Promise.resolve();
void AsyncStorage.getItem(KEY).then(value=>{if(!changed&&isKeyboardLayout(value))applyKeyboardLayout(value);}).catch(()=>{});
export function setKeyboardLayout(value:KeyboardLayout){
 changed=true;applyKeyboardLayout(value);
 saving=saving.then(()=>AsyncStorage.setItem(KEY,value)).catch(()=>{});
}
