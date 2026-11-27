import {useEffect,useSyncExternalStore} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {pencilAvailable,preparePencil} from './native';
type Mode='keys'|'pencil';
const key='input:pencil:v1',listeners=new Set<()=>void>();
let state={mode:'keys' as Mode,ready:false,preparing:false,error:''},initialized=false,request:Promise<void>|null=null,choice=0;
const publish=(patch:Partial<typeof state>)=>{state={...state,...patch};listeners.forEach(f=>f());};
async function prepare(){
  if(state.ready)return;
  if(request){publish({preparing:true,error:''});return request;}
  publish({preparing:true,error:''});
  request=preparePencil().then(()=>publish({ready:true,preparing:false})).catch(()=>{
    publish({ready:false,preparing:false,error:'Chưa tải được bộ nhận chữ. Kết nối mạng rồi thử lại nhé.'});
    throw new Error('Pencil model unavailable');
  }).finally(()=>{request=null;});
  return request;
}
export async function choosePencilMode(mode:Mode){
  const version=++choice;
  if(mode==='pencil'){
    if(!pencilAvailable)return;
    try{await prepare();}catch{return;}
    if(version!==choice)return;
  }
  publish({mode,error:'',...(mode==='keys'?{preparing:false}:{})});
  try{await AsyncStorage.setItem(key,mode);}catch{}
}
function initialize(){
  if(initialized||!pencilAvailable)return;initialized=true;const version=choice;
  void AsyncStorage.getItem(key).then(async value=>{
    if(choice!==version||value!=='pencil')return;
    try{await prepare();if(choice===version)publish({mode:'pencil'});}catch{}
  }).catch(()=>{});
}
export function usePencilPreference(){
  useEffect(initialize,[]);
  const current=useSyncExternalStore(f=>{listeners.add(f);return()=>{listeners.delete(f);};},()=>state,()=>state);
  return {...current,available:pencilAvailable};
}
