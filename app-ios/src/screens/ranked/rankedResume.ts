import {Platform} from 'react-native';

// Nhớ trận Đấu hạng đang chơi trong tab này. Tải lại trang giữa trận thì server
// tính thua (rời trận); lần mở sau đọc mã này để vào thẳng màn kết quả trận đó.
const KEY='ranked:live:v1';
const store=()=>{if(Platform.OS!=='web'||typeof window==='undefined')return null;try{return window.sessionStorage;}catch{return null;}};

export function markRankedLive(id:string){if(!id)return;try{store()?.setItem(KEY,JSON.stringify({id,at:Date.now()}));}catch{/* Không lưu được thì chỉ mất lối quay lại kết quả. */}}
export function clearRankedLive(){try{store()?.removeItem(KEY);}catch{/* bỏ qua */}}
/** Mã trận còn dang dở, chỉ nhận trong 30 phút để không mở lại kết quả quá cũ. */
export function readRankedLive():string|null{
  try{const raw=store()?.getItem(KEY);if(!raw)return null;const v=JSON.parse(raw) as {id?:unknown;at?:unknown};
    if(typeof v.id!=='string'||!v.id||typeof v.at!=='number'||Date.now()-v.at>30*60_000){clearRankedLive();return null;}return v.id;}
  catch{return null;}
}
