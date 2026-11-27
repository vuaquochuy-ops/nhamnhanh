import {lazy} from 'react';
import {setHocHanhScreenLoader} from './client';
// Màn Học Hành tách gói riêng. Home tải sẵn gói này; khi đã có thì App dùng thẳng component,
// không qua Suspense (React giữ màn "Đang mở…" tối thiểu ~300 ms dù gói đã tải xong).
type ScreenModule=typeof import('./Screen');
let loaded:ScreenModule|null=null,pending:Promise<ScreenModule>|null=null;
export function loadHocHanhScreen(){return pending??=import('./Screen').then(m=>(loaded=m),e=>{pending=null;throw e;});}
export const LazyHocHanhScreen=lazy(loadHocHanhScreen);
setHocHanhScreenLoader(loadHocHanhScreen);
// Chốt một loại component cho cả phiên: đã lỡ dùng bản lazy thì giữ lazy (đổi loại giữa chừng sẽ dựng lại màn).
let usedLazy=false;
export function hocHanhScreenComponent(){if(!usedLazy&&loaded)return loaded.default;usedLazy=true;return LazyHocHanhScreen;}
