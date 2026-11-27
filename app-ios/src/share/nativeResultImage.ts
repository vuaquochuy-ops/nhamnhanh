import {File,Paths} from 'expo-file-system';
import {Platform,Share} from 'react-native';
import * as Sharing from 'expo-sharing';

export async function shareNativeResultImage(base64:string,text:string,url:string):Promise<'shared'|'cancelled'|'opened'> {
 if(base64.length>24000000||!base64.startsWith('iVBORw0KGgo'))throw Error('Invalid PNG');
 const file=new File(Paths.cache,`nham-ket-qua-${Date.now()}-${Math.random().toString(36).slice(2)}.png`);
 try{
  file.write(base64,{encoding:'base64'});
  if(Platform.OS==='ios'){
   const result=await Share.share({url:file.uri,message:`${text}\n${url}`});
   return result.action===Share.dismissedAction?'cancelled':'shared';
  }
  await Sharing.shareAsync(file.uri,{mimeType:'image/png',UTI:'public.png'});return 'opened';
 }finally{try{file.delete();}catch{}}
}
