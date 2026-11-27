import AsyncStorage from '@react-native-async-storage/async-storage';
import {Platform} from 'react-native';
import type {Progress} from './types';
/*
 * App (1.0.2): nhớ tiến độ bản đồ Học Hành xuống máy theo chủ (khách/tài khoản) để lần mở app sau bấm Học Hành
 * là có bản đồ ngay, rồi màn Học Hành vẫn hỏi server và thay bằng tiến độ thật. Web không ghi (đã có bản tải sẵn trong phiên).
 * Tiến độ chỉ để hiện; server vẫn quyết định màn được chơi khi cấp vé. File nhỏ, không kéo màn Học Hành,
 * để AccountProvider dọn được khi đăng xuất/xoá tài khoản.
 */
const PREFIX='hoc-hanh:progress:v1:';
export const NATIVE=Platform.OS!=='web';
const key=(owner:string|null)=>PREFIX+(owner??'guest');
let epoch=0;
/** Tăng mỗi lần dọn tiến độ tài khoản; bản tải sẵn của tài khoản tạo trước mốc này bị bỏ. */
export const hocHanhEpoch=()=>epoch;
export function rememberProgress(owner:string|null,progress:Progress){if(NATIVE)void AsyncStorage.setItem(key(owner),JSON.stringify(progress)).catch(()=>{});}
export async function readProgress(owner:string|null):Promise<Progress|null>{
 if(!NATIVE)return null;
 try{const p=JSON.parse(await AsyncStorage.getItem(key(owner))??'null');return p&&Array.isArray(p.levels)&&Number.isInteger(p.unlocked)?p as Progress:null;}catch{return null;}
}
/** Đăng xuất/xoá tài khoản: bỏ tiến độ đã lưu của các tài khoản (giữ của khách và cấu hình chung). */
export function forgetHocHanhAccounts(){
 epoch++;
 if(NATIVE)void AsyncStorage.getAllKeys().then(keys=>AsyncStorage.multiRemove(keys.filter(k=>k.startsWith(PREFIX)&&k!==key(null)))).catch(()=>{});
}
