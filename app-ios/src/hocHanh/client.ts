import AsyncStorage from '@react-native-async-storage/async-storage';
import {api} from '../account/api';
import {trackEngagement} from '../account/track';
import type {Config,Progress,Receipt,Submission,Ticket} from './types';
import {NATIVE,hocHanhEpoch,readProgress,rememberProgress} from './progressCache';
export {forgetHocHanhAccounts} from './progressCache';
const QUEUE='hoc-hanh:pending:v1';
type Pending={owner:string|null;submission:Submission};
let serial=Promise.resolve();
function locked<T>(fn:()=>Promise<T>):Promise<T>{const next=serial.then(fn);serial=next.then(()=>{},()=>{});return next;}
const key=(owner:string|null)=>'hoc-hanh:summary:v1:'+(owner??'guest');
export interface HomeSummary {unlocked:number;gradeLabel:string;title?:string;done:number;total:number}
export async function cachedSummary(owner:string|null){try{return JSON.parse(await AsyncStorage.getItem(key(owner))??'null') as HomeSummary|null;}catch{return null;}}
export async function cacheSummary(owner:string|null,progress:Progress,config?:Config){
 const l=config?.levels[progress.unlocked-1],old=await cachedSummary(owner);
 const summary:HomeSummary={unlocked:progress.unlocked,gradeLabel:l?.gradeLabel??progress.gradeLabel??old?.gradeLabel??'Lớp 1',title:l?.title??progress.levelTitle??(old?.unlocked===progress.unlocked?old?.title:undefined),done:l?progress.levels.filter(p=>p.passes&&config!.levels[p.level_no-1].grade===l.grade).length:progress.gradeDone??old?.done??0,total:l?config!.levels.filter(p=>p.grade===l.grade).length:progress.gradeTotal??old?.total??14};
 if(warm&&warm.owner===owner)warm={...warm,data:{...warm.data,progress}};// bản tải sẵn luôn theo tiến độ mới nhất
 rememberProgress(owner,progress);
 await AsyncStorage.setItem(key(owner),JSON.stringify(summary));return summary;
}
async function readQueue():Promise<Pending[]>{try{const value=JSON.parse(await AsyncStorage.getItem(QUEUE)??'[]');return Array.isArray(value)?value.filter(x=>x?.submission?.ticketId):[];}catch{return [];}}
export async function rememberSubmission(owner:string|null,submission:Submission){return locked(async()=>{const rows=await readQueue();if(!rows.some(x=>x.submission.ticketId===submission.ticketId)){rows.push({owner,submission});await AsyncStorage.setItem(QUEUE,JSON.stringify(rows));}});}
export async function sendSubmission(owner:string|null,submission:Submission){
 const receipt=await api<Receipt>('hoc-hanh',{action:'finish',submission});
 await locked(async()=>{const rows=await readQueue();await AsyncStorage.setItem(QUEUE,JSON.stringify(rows.filter(x=>x.submission.ticketId!==submission.ticketId)));});
 return receipt;
}
/** Trường đo của một lượt đã có biên nhận (17/11): tách hết giờ khỏi sai, số câu đã làm, điểm nửa (score2 = điểm × 2). */
export function finishMeasure(receipt:Receipt,submission:Submission){
 return {levelNo:receipt.levelNo,ticketId:receipt.ticketId,result:receipt.result,n:receipt.n,counted:receipt.counted,wrong:receipt.wrong,skip:receipt.skip,late:receipt.late,score:receipt.score,score2:Math.round(receipt.score*2),passedBefore:receipt.previousBest!==null,answered:submission.answers.length,timeout:submission.answers.filter(a=>a.action==='timeout').length};
}
export async function retryPending(owner:string|null){const receipts:Receipt[]=[];for(const p of await readQueue())if(p.owner===owner||p.owner===null&&owner!==null){try{const receipt=await sendSubmission(owner,p.submission);receipts.push(receipt);
 // Lượt gửi bù (mất mạng rồi vào lại) trước đây không có hoc_hanh_finish.
 trackEngagement('hoc_hanh_finish',undefined,{...finishMeasure(receipt,p.submission),hocReceipt:'retry'});}catch{/* Keep exactly this ticket and log for a later retry. */}}return receipts;}
type PoolSizes={configVersion:string;sizes:{nacId:string;N:number;poolSize:number}[]};
type ConfigBundle={config:Config;poolSizes:PoolSizes};
export type HocHanhData=ConfigBundle&{progress:Progress};
// Cấu hình 346 màn giống nhau cho mọi người: nhớ trên máy theo phiên bản, lần sau chỉ hỏi tiến độ (Huy 17/11).
const CONFIG_KEY='hoc-hanh:config:v1';
let configMemo:ConfigBundle|null=null;
const validBundle=(b:any):b is ConfigBundle=>!!b?.config?.version&&Array.isArray(b.config.levels)&&b.poolSizes?.configVersion===b.config.version&&Array.isArray(b.poolSizes.sizes);
async function storedConfig(){
 if(configMemo)return configMemo;
 try{const b=JSON.parse(await AsyncStorage.getItem(CONFIG_KEY)??'null');if(validBundle(b))return configMemo=b;}catch{/* bộ nhớ máy hỏng/khoá: tải đủ từ server */}
 return null;
}
async function rememberConfig(b:ConfigBundle){configMemo=b;try{await AsyncStorage.setItem(CONFIG_KEY,JSON.stringify(b));}catch{/* hết chỗ: vẫn dùng bản trong phiên */}}
type LoadReply={progress:Progress;config?:Config;poolSizes?:PoolSizes;configVersion?:string};
// Bản vừa tải (từ Home tải sẵn hoặc lần vào trước) để bản đồ hiện ngay; Screen vẫn hỏi lại server ngầm.
let warm:{owner:string|null;at:number;data:HocHanhData;disk?:boolean;epoch?:number}|null=null;
// Bản của tài khoản tạo trước lần đăng xuất gần nhất (forgetHocHanhAccounts) thì bỏ.
export function warmHocHanh(owner:string|null,maxAgeMs=5*60_000){return warm&&warm.owner===owner&&!(owner&&(warm.epoch??-1)!==hocHanhEpoch())&&(warm.disk||Date.now()-warm.at<maxAgeMs)?warm.data:null;}
export function forgetWarmHocHanh(){warm=null;}
let hydrating=0;
/** App: nạp cấu hình + tiến độ đã lưu trên máy (progressCache) vào bản tải sẵn, không gọi mạng. Không đè bản mới hơn từ server. */
export async function hydrateHocHanh(owner:string|null){
 if(!NATIVE||warm?.owner===owner&&warmHocHanh(owner))return;
 const gen=++hydrating,at=hocHanhEpoch();
 try{const [bundle,progress]=await Promise.all([storedConfig(),readProgress(owner)]);
  if(gen!==hydrating||at!==hocHanhEpoch()||!bundle||!progress||!(progress.unlocked>=1&&progress.unlocked<=bundle.config.levels.length)||warm?.owner===owner&&warmHocHanh(owner))return;
  warm={owner,at:Date.now(),data:{...bundle,progress},disk:true,epoch:at};
 }catch{/* bộ nhớ máy lỗi: tải từ server như cũ */}
}
// lazyScreen tự đăng ký hàm tải gói màn Học Hành; client không import màn (để Home/test không kéo cả màn chơi).
let screenLoader:(()=>Promise<unknown>)|null=null;
export function setHocHanhScreenLoader(load:()=>Promise<unknown>){screenLoader=load;}
/** Tải sẵn từ Home: mã màn Học Hành + cấu hình + tiến độ. Bỏ qua nếu vừa tải trong 1 phút. */
export function prefetchHocHanh(owner:string|null){
 if(warm&&!warm.disk&&warm.owner===owner&&Date.now()-warm.at<60_000)return;
 void screenLoader?.().catch(()=>{});
 void loadHocHanh(owner).catch(()=>{});
}
export async function loadHocHanh(owner?:string|null):Promise<HocHanhData>{
 const data=await fetchHocHanh();
 if(owner!==undefined){warm={owner,at:Date.now(),data,epoch:hocHanhEpoch()};rememberProgress(owner,data.progress);}
 return data;
}
async function fetchHocHanh():Promise<HocHanhData>{
 const cached=await storedConfig();
 const res=await api<LoadReply>('hoc-hanh?config=1'+(cached?'&have='+encodeURIComponent(cached.config.version):''));
 if(res.config&&res.poolSizes){const b={config:res.config,poolSizes:res.poolSizes};if(validBundle(b))await rememberConfig(b);return {progress:res.progress,...b};}
 if(cached&&res.configVersion===cached.config.version)return {progress:res.progress,...cached};
 const full=await api<LoadReply>('hoc-hanh?config=1');
 if(!full.config||!full.poolSizes)throw Error('Cấu hình đã đổi. Hãy tải lại.');
 const b={config:full.config,poolSizes:full.poolSizes};if(validBundle(b))await rememberConfig(b);return {progress:full.progress,...b};
}
/** Xin đề một màn. Chờ tối đa 6 s rồi tự hỏi lại một lần khi kết nối treo/đứt (QA 40 #3: kết nối cũ của iOS có thể treo cả 15 s, trông như kẹt "Đang lấy đề…"). Lỗi server (403/429…) báo ngay, không hỏi lại. */
export async function requestTicket(levelNo:number,context:unknown):Promise<Ticket>{
 const ask=()=>api<Ticket>('hoc-hanh',{action:'ticket',levelNo,context},{timeoutMs:6000});
 try{return await ask();}
 catch(e){const code=(e as {code?:string}).code;if(code!=='API_TIMEOUT'&&code!=='API_TRANSPORT')throw e;return ask();}
}
