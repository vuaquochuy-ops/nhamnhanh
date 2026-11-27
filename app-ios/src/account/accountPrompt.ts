import AsyncStorage from '@react-native-async-storage/async-storage';
const COUNT='auth:solo-count:v1',DAY='auth:prompt-day:v1';
let count=0,lastDay='',loaded:Promise<void>|null=null,writing=Promise.resolve();
const completed=new Set<string>();
export const promptDay=(now=new Date())=>`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
export function warmSoloCount(){return loaded??=(async()=>{try{const stored=Number(await AsyncStorage.getItem(COUNT));const keys=(await AsyncStorage.getAllKeys()).filter(k=>k.startsWith('sprint-history:v1:')||k.startsWith('solo-history:v1:'));let historical=0;for(const[,raw]of await AsyncStorage.multiGet(keys)){try{const h=JSON.parse(raw??'null');if(Number.isSafeInteger(h?.plays)&&h.plays>=0)historical+=h.plays;}catch{}}count=Math.max(Number.isSafeInteger(stored)?stored:0,historical);lastDay=await AsyncStorage.getItem(DAY)??'';}catch{}})();}
export async function recordSoloCompletion(id:string){await warmSoloCount();if(completed.has(id))return;completed.add(id);count++;const value=String(count);writing=writing.then(()=>AsyncStorage.setItem(COUNT,value)).catch(()=>{});}
export async function soloLifetimeCount(){await warmSoloCount();return count;}
export function promptedToday(day=promptDay()){return lastDay===day;}
export function claimPromptToday(day=promptDay()){if(lastDay===day)return false;lastDay=day;writing=writing.then(()=>AsyncStorage.setItem(DAY,day)).catch(()=>{});return true;}
