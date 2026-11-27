import AsyncStorage from '@react-native-async-storage/async-storage';
import {Platform} from 'react-native';
import {api} from './api';
import type {RankedBoard,RankedHistory,RankedProfile} from '../engine/ranked';

/**
 * Sảnh Đấu hạng mở ngay (Huy 17/11): nhớ hồ sơ/lịch sử/bảng lần trước của TÀI KHOẢN đã đăng nhập
 * để hiện liền rồi cập nhật ngầm. Khách chỉ nhớ trong phiên đang mở (không ghi xuống máy).
 * Đăng xuất/xoá tài khoản thì xoá sạch, nên máy dùng chung không lộ dữ liệu người trước.
 * App (1.0.2): khách cũng được nhớ xuống máy (điện thoại là máy riêng, danh tính khách gắn với máy),
 * để lần mở app sau bấm tab Đấu hạng là có sảnh ngay. Web giữ như cũ: khách chỉ nhớ trong phiên.
 */
export interface RankedHub {profile:RankedProfile;history:RankedHistory;board:RankedBoard}
const PREFIX='ranked:hub:v1:u:';
const memo=new Map<string,RankedHub>();
let generation=0,guestMissing=false;
const valid=(v:any):v is RankedHub=>!!v?.profile&&Array.isArray(v?.history?.rows)&&!!v?.board;

const GUEST='guest',NATIVE=Platform.OS!=='web';
// Khoá lưu trên máy: tài khoản theo mã; khách chỉ trên app.
const diskKey=(userId:string|null|undefined)=>userId?PREFIX+userId:NATIVE?PREFIX+GUEST:null;
/** Bản đang có trong bộ nhớ (tải sẵn từ Home) để khung hình đầu đã có sảnh. */
export function peekRankedHub(userId:string|null|undefined){return memo.get(userId||GUEST)??null;}
export async function readRankedHub(userId:string|null|undefined):Promise<RankedHub|null>{
 const hit=memo.get(userId||GUEST);if(hit)return hit;
 const k=diskKey(userId);if(!k)return null;
 const gen=generation;
 try{const v=JSON.parse(await AsyncStorage.getItem(k)??'null');if(gen===generation&&valid(v)&&!memo.has(userId||GUEST)){memo.set(userId||GUEST,v);return v;}}catch{/* bộ nhớ máy khoá: tải từ server */}
 return null;
}

export function writeRankedHub(userId:string|null|undefined,hub:RankedHub){
 memo.set(userId||GUEST,hub);
 if(!userId)guestMissing=false;
 const k=diskKey(userId);if(k)void AsyncStorage.setItem(k,JSON.stringify(hub)).catch(()=>{});
}

export async function fetchRankedHub():Promise<RankedHub>{
 const [profile,history,board]=await Promise.all([api<RankedProfile>('ranked/profile'),api<RankedHistory>('ranked/history'),api<RankedBoard>('ranked/board')]);
 return {profile,history,board};
}

/**
 * Tải sẵn từ Home khi đã rảnh. Chỉ đọc (GET ranked/*), không gọi versus/identity nên không tạo khách mới;
 * khách chưa từng vào Đấu hạng nhận 401 thì thôi cả phiên. Mỗi chủ tối đa một lần/phút.
 */
const warmAt=new Map<string,number>();
export function prefetchRankedHub(userId:string|null|undefined){
 const k=userId||GUEST,now=Date.now();
 if(!userId&&guestMissing||now-(warmAt.get(k)??0)<60_000)return;
 warmAt.set(k,now);const gen=generation;
 // App: nạp bản trên máy vào bộ nhớ trước để khung hình đầu của sảnh đã có dữ liệu, rồi mới hỏi server.
 void readRankedHub(userId);
 void fetchRankedHub().then(hub=>{if(gen===generation)writeRankedHub(userId,hub);}).catch((e:{status?:number})=>{if(!userId&&e?.status===401&&gen===generation){guestMissing=true;/* máy chưa/không còn khách: bỏ sảnh khách cũ */memo.delete(GUEST);const k=diskKey(null);if(k)void AsyncStorage.removeItem(k).catch(()=>{});}});
}

export function clearRankedHubs(){
 generation++;memo.clear();warmAt.clear();guestMissing=false;
 void Promise.resolve().then(()=>AsyncStorage.getAllKeys()).then(keys=>AsyncStorage.multiRemove(keys.filter(k=>k.startsWith(PREFIX)))).catch(()=>{});
}
