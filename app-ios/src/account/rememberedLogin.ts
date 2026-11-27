import AsyncStorage from '@react-native-async-storage/async-storage';
import {Platform} from 'react-native';
import {parseRememberedLogin} from '../engine/authPolicy';
export const LAST_LOGIN_KEY='nn-last-login';
let writing=Promise.resolve();
export function rememberedLoginNow(){try{return Platform.OS==='web'&&typeof window!=='undefined'?parseRememberedLogin(window.localStorage.getItem(LAST_LOGIN_KEY)):null;}catch{return null;}}
export async function readRememberedLogin(){try{return parseRememberedLogin(await AsyncStorage.getItem(LAST_LOGIN_KEY));}catch{return null;}}
export async function rememberLogin(username:string){if(!/^[a-z0-9_]{3,24}$/.test(username))return;const value=JSON.stringify({username,at:Date.now()});writing=writing.then(()=>AsyncStorage.setItem(LAST_LOGIN_KEY,value)).catch(()=>{});await writing;}
export async function forgetRememberedLogin(username:string){try{await writing;if((await readRememberedLogin())?.username===username)await AsyncStorage.removeItem(LAST_LOGIN_KEY);}catch{}}
