import {t} from '../i18n/core';
import {File,Paths} from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import {Share} from 'react-native';
export type VictoryImage={uri:string};
export async function prepareVictoryImage(_root:any,svg:any):Promise<VictoryImage>{
 const data=await new Promise<string>((resolve,reject)=>{if(!svg?.toDataURL)return reject(Error('Ảnh chưa sẵn sàng.'));svg.toDataURL((value:string)=>value?resolve(value):reject(Error('Chưa tạo được ảnh.')));});
 const file=new File(Paths.cache,`nham-vinh-danh-${Date.now()}-${Math.random().toString(36).slice(2)}.png`);file.write(data,{encoding:'base64'});return {uri:file.uri};
}
export function releaseVictoryImage(image:VictoryImage){try{new File(image.uri).delete();}catch{}}
export async function shareVictoryImage(image:VictoryImage,text:string):Promise<'success'|'cancel'|'download'|'opened'>{
 if(await Sharing.isAvailableAsync()){await Sharing.shareAsync(image.uri,{mimeType:'image/png',UTI:'public.png',dialogTitle:t('Ngai vàng Nhẩm Nhanh')});return 'opened';}
 const result=await Share.share({message:t(text)});return result.action===Share.dismissedAction?'cancel':'success';
}
