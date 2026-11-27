import {invalidateEntrySession} from '../net/versusEntrySession';
import {displayFromProfile, persistDisplay, readDisplayNow, readDisplay, type AccountDisplay, ACCOUNT_DISPLAY_KEY} from './displayCache';
import {sessionFailure, validProfile} from './sessionStatus';
import {clearRankedHubs} from './rankedHub';
import {forgetHocHanhAccounts} from '../hocHanh/progressCache';
import {sendQueuedRun} from './sendRun';
import {followAccountRename} from '../settings';
import {clearDeviceProgress, mergeAccountDeviceBests, seedAccountDeviceBests} from './clearDeviceProgress';
import {rememberLogin, forgetRememberedLogin} from './rememberedLogin';
import {forgetPracticeTransfer} from '../practice/telemetry';


import {clearHistorySession, forgetHistory} from '../practice/historyCache';
import {clearPractice} from '../practice/storage';

import {bindAccountLanguage, confirmAccountLanguage, forgetAccountLanguage, languageState, useLanguage} from '../i18n/store';
import {type LanguageChoice} from '../i18n/core';
import {createContext, useContext, useEffect, useRef, useState, type ReactNode} from 'react';
import {AppState, Platform} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {trackEngagement, forgetTrackingAccount, trackTowerSave} from './track';
import {api, ApiError, type Profile, type StartTicket} from './api';
import {type RunResult} from '../engine/modes';
import {RunQueue, type QueuedRun, type RunReceipt, type SaveOutcome} from './runQueue';
export type { SaveOutcome } from './runQueue';

const Context = createContext<Profile & {
  sessionState: 'checking' | 'ready' | 'unavailable';
  sessionError: string;
  displayProfile: AccountDisplay | null;
  applyProfile: (p: Profile) => void;
  loading: boolean; error: string; syncMessage: string; queuedRuns: QueuedRun[];
  authenticate: (register: boolean, username: string, password: string, name: string, contact?: { email: string; phone?: string; recoveryPhone?: string; feedbackConsent?: boolean }) => Promise<void>;
  logout: () => Promise<void>;
  deleteAccount: (password:string) => Promise<void>;
  clearSession: () => void;
  refresh: (retryRejected?: boolean) => Promise<void>;
  saveLanguage: (choice:LanguageChoice) => Promise<void>;
  renameAccount: (name:string) => Promise<void>;
  receiptFor: (id: string) => RunReceipt | undefined;
  save: (ticket: StartTicket | null, result: RunResult) => Promise<SaveOutcome>;
}>({} as never);
export const useAccount = () => useContext(Context);
export function AccountProvider({ children }: { children: ReactNode }) {
  const locale=useLanguage();
  const [profile, setProfile] = useState<Profile>({ user: null, records: [] });
  const profileRef = useRef(profile);
  const [displayProfile,setDisplayProfile]=useState<AccountDisplay|null>(readDisplayNow);
  const displayRevision=useRef(0);
  const authEpoch = useRef(0);
  const restored=useRef(false);
  const sessionConfirmed=useRef(false);
  const profileRequest=useRef<{epoch:number;promise:Promise<{profile:Profile;languageRevision:number}>}|null>(null);
  const migration=useRef<Promise<void>>(Promise.resolve());
  const authStatus=(e:unknown)=>e instanceof ApiError?e.status===401?'credentials':e.status===429?'rate_limited':e.status>=500?'server':'invalid':(e as {code?:string}|null)?.code==='API_RESPONSE'?'server':'network';
  const [sessionError,setSessionError]=useState('');
  const [sessionState, setSessionState] = useState<'checking' | 'ready' | 'unavailable'>('checking');
  const [loading, setLoading] = useState(true), [error, setError] = useState('');
  const [syncMessage, setSyncMessage] = useState(''), [queuedRuns, setQueuedRuns] = useState<QueuedRun[]>([]);
  const receiptsRef = useRef(new Map<string, RunReceipt>());
  const remember = (receipts: Map<string, RunReceipt>) => { for (const [id, receipt] of receipts) receiptsRef.current.set(id, receipt); };
  const queue = useRef(new RunQueue(AsyncStorage, (path, body) => api<RunReceipt>(path, body),trackTowerSave)).current;
  const update = (p: Profile, languageRevision?:number) => {
    const owner=p.user?.id??null,changed=owner!==(profileRef.current.user?.id??null);

    profileRef.current = p; setProfile(p);
    if(changed)clearHistorySession();
    profileRef.current = p; setProfile(p);
    if(p.user?.username)void rememberLogin(p.user.username);
    ++displayRevision.current;const snapshot=displayFromProfile(p);setDisplayProfile(snapshot);void persistDisplay(snapshot);
    bindAccountLanguage(owner,changed||languageRevision!==undefined?p.language:undefined,languageRevision??languageState().revision);
  };
  const languageSaving = useRef(false);
  const languageWrites = useRef<Promise<void>>(Promise.resolve());
  const saveLanguage = async (choice:LanguageChoice) => {
    const owner=profileRef.current.user?.id;if(!owner)return;
    const request=languageWrites.current.catch(()=>{}).then(async()=>{
      if(profileRef.current.user?.id!==owner)return;
      const result=await api<{language:LanguageChoice}>('account-language',{language:choice,account:owner});
      if(profileRef.current.user?.id===owner)confirmAccountLanguage(owner,result.language);
    });
    languageWrites.current=request;return request;
  };
  useEffect(()=>{
    if(!locale.pending||!profile.user||locale.owner!==profile.user.id)return;
    let stopped=false,timer:ReturnType<typeof setTimeout>|undefined;
    const retry=async()=>{try{await saveLanguage(locale.choice);}catch{if(!stopped)timer=setTimeout(()=>void retry(),20000);}};
    timer=setTimeout(()=>void retry(),1000);
    return()=>{stopped=true;clearTimeout(timer);};
  },[locale.pending,locale.owner,locale.choice,profile.user?.id]);
  const reportQueue = async () => {
    const all = await queue.list(), user = profileRef.current.user?.id ?? null;
    const own = all.filter(r => r.userId === null || r.userId === user);
    setQueuedRuns(own);
    const pending = own.filter(r => r.status === 'pending').length, rejected = own.filter(r => r.status === 'rejected').length;
    setError([pending ? `${pending} ván đang chờ đồng bộ.` : '', rejected ? `${rejected} ván chưa được xếp hạng; nhật ký vẫn giữ trên máy.` : ''].filter(Boolean).join(' '));
  };
  const sync = async (retryRejected = false) => {
    const epoch = authEpoch.current;
    // Các tín hiệu focus/online, mở Tài khoản và lưu ván dùng chung lượt kiểm tra đang chạy.
    if(!profileRequest.current||profileRequest.current.epoch!==epoch){
      const languageRevision=languageState().revision;
      const request={epoch,promise:api<Profile>('me',undefined,{timeoutMs:8000}).then(profile=>{if(!validProfile(profile))throw Object.assign(new Error('Invalid profile'),{code:'API_RESPONSE'});return {profile,languageRevision};})};
      profileRequest.current=request;
      const clear=()=>{if(profileRequest.current===request)profileRequest.current=null;};
      void request.promise.then(clear,clear);
    }
    let result:{profile:Profile;languageRevision:number};
    try { result=await profileRequest.current.promise; }
    catch(e){
      if(epoch===authEpoch.current){setSessionError(sessionFailure(e));if(!sessionConfirmed.current)setSessionState('unavailable');setLoading(false);}
      throw e;
    }
    const {profile:p,languageRevision}=result;
    if (epoch !== authEpoch.current) return new Map<string, RunReceipt>();
    if(!restored.current){restored.current=true;trackEngagement('auth_flow',undefined,{action:'restore',status:p.user?'success':'guest'});}
    let localCleanupFailed=false;
    if(profileRef.current.user&&!p.user){
      trackEngagement('auth_flow',undefined,{action:'session',status:'expired'});
      const previousOwner=profileRef.current.user.id;
      await migration.current;
      if(epoch!==authEpoch.current)return new Map<string,RunReceipt>();
      await queue.bindGuestRowsToOwner(previousOwner);
      if(epoch!==authEpoch.current)return new Map<string,RunReceipt>();
      const cleanup=await Promise.allSettled([clearDeviceProgress(),AsyncStorage.removeItem('profile:name')]);
      localCleanupFailed=cleanup.some(item=>item.status==='rejected');
      if(epoch!==authEpoch.current)return new Map<string,RunReceipt>();
    }
    else if(p.user&&p.user.id!==profileRef.current.user?.id){
      try{await seedAccountDeviceBests(p.records);}catch{localCleanupFailed=true;}
      if(epoch!==authEpoch.current)return new Map<string,RunReceipt>();
    }
    else if(!p.user&&!sessionConfirmed.current&&p.guestRuns===0){
      // An older build could leave account PBs on a device already signed out.
      // Keep genuine offline guest runs; otherwise a zero-run server guest is new.
      try{
        const localRows=await queue.list();
        if(!localRows.some(row=>row.userId===null)){
          const cleanup=await Promise.allSettled([clearDeviceProgress(),AsyncStorage.removeItem('profile:name')]);
          localCleanupFailed=cleanup.some(item=>item.status==='rejected');
        }
      }catch{localCleanupFailed=true;}
      if(epoch!==authEpoch.current)return new Map<string,RunReceipt>();
    }
    if(sessionConfirmed.current&&(p.user?.id??null)!==(profileRef.current.user?.id??null))invalidateEntrySession();
    update(p,languageRevision); setSessionError('');sessionConfirmed.current=true; setSessionState('ready'); setLoading(false);
    const localLanguage=languageState();
    if(p.user&&localLanguage.owner===p.user.id&&localLanguage.pending&&!languageSaving.current){
      languageSaving.current=true;
      void saveLanguage(localLanguage.choice).catch(()=>{}).finally(()=>{languageSaving.current=false;});
    }
    // A temporary review lock must preserve pending local runs without retrying gameplay writes.
    if(p.fairPlay?.locked){await reportQueue();return new Map<string,RunReceipt>();}
    // Xác nhận phiên ngay; nhật ký cũ có thể được quét/gửi tiếp ở nền.
    await migration.current;
    if(epoch!==authEpoch.current)return new Map<string,RunReceipt>();
    const receipts = await queue.flush(p.user?.id ?? null, retryRejected);
    if(epoch!==authEpoch.current)return receipts;
    remember(receipts);
    // Không tải lại toàn bộ hồ sơ khi không có ván nào vừa được server nhận.
    if(receipts.size){
      const freshLanguageRevision=languageState().revision;
      const fresh=await api<Profile>('me',undefined,{timeoutMs:8000});
      if(epoch!==authEpoch.current)return receipts;
      if(!validProfile(fresh))throw Object.assign(new Error('Invalid profile'),{code:'API_RESPONSE'});
      if(fresh.user)await mergeAccountDeviceBests(fresh.records).catch(()=>{});
      update(fresh,freshLanguageRevision);
    }
    await reportQueue();
    if(localCleanupFailed)setError('Thiết bị chưa cập nhật hết thành tích cục bộ; hãy thử mở lại ứng dụng.');
    return receipts;
  };
  const refresh = async (retryRejected = true) => { await sync(retryRejected); };
  useEffect(() => {
    let stopped = false, retry: ReturnType<typeof setTimeout> | undefined, failures = 0, running = false, reconnectAgain=false;
    const reconnect = async () => {
      if (stopped || running) return;
      const epoch=authEpoch.current;
      running = true; clearTimeout(retry);
      try { await refresh(false); failures = 0; }
      catch(e) {
        if (!stopped&&epoch===authEpoch.current) {
          if(failures===0)trackEngagement('auth_flow',undefined,{action:'restore',status:authStatus(e)});
          // Lỗi mạng không chứng minh phiên đã hết hạn; giữ tài khoản đang có và thử lại.
          if (!sessionConfirmed.current) setSessionState('unavailable');
          setError('Chưa cập nhật xong tài khoản và thành tích. Game sẽ tự thử lại.');
          setLoading(false);
          retry = setTimeout(() => { void reconnect(); }, Math.min(30000, 2000 * 2 ** Math.min(failures++, 4)));
        }
      } finally { running = false;if(reconnectAgain&&!stopped){reconnectAgain=false;void reconnect();} }
    };
    const revision=displayRevision.current;
    if(Platform.OS!=='web')void readDisplay().then(snapshot=>{if(!stopped&&displayRevision.current===revision)setDisplayProfile(snapshot);});
    // A sign-out/account change in another tab must hide the old identity immediately.
    const storageChanged=(event:StorageEvent)=>{
      if(event.key!==ACCOUNT_DISPLAY_KEY&&event.key!==null)return;
      const snapshot=readDisplayNow();
      if((snapshot?.user.id??null)===(profileRef.current.user?.id??null)&&sessionConfirmed.current)return;
      invalidateEntrySession();++authEpoch.current;++displayRevision.current;sessionConfirmed.current=false;
      profileRef.current={user:null,records:[]};setProfile(profileRef.current);setDisplayProfile(snapshot);
      setQueuedRuns([]);receiptsRef.current.clear();clearHistorySession();setSyncMessage('');setError('');setSessionError('');
      setSessionState('checking');setLoading(true);bindAccountLanguage(null);
      if(running)reconnectAgain=true;else void reconnect();
    };
    migration.current=queue.migrate().catch(()=>{});
    void reconnect();
    const listener = AppState.addEventListener('change', state => { if (state === 'active') void reconnect(); });
    const visible = () => { if (!document.hidden) void reconnect(); };
    const online = () => { void reconnect(); };
    if (Platform.OS === 'web') { window.addEventListener('online', online); window.addEventListener('storage',storageChanged); document.addEventListener('visibilitychange', visible); }
    return () => { stopped = true; ++authEpoch.current; clearTimeout(retry); listener.remove();
      if (Platform.OS === 'web') { window.removeEventListener('online', online); window.removeEventListener('storage',storageChanged); document.removeEventListener('visibilitychange', visible); }
    };
  }, []);
  const hasPending = !profile.fairPlay?.locked && queuedRuns.some(r => r.status === 'pending' && (r.ticket || profile.user));
  useEffect(() => {
    if (!hasPending) return;
    const timer = setInterval(() => { void refresh(false).catch(() => {}); }, 20000);
    return () => clearInterval(timer);
  }, [hasPending]);
  const authenticate = async (register: boolean, username: string, password: string, name: string, contact?: { email: string; phone?: string; recoveryPhone?: string; feedbackConsent?: boolean }) => {
    const epoch = ++authEpoch.current;
    const action=register?'register':'login';trackEngagement('auth_flow',undefined,{action,status:'attempt',...(register?{hasPhone:contact?.recoveryPhone?.trim()?1:0}:{})});
    let p:Profile;
    try{p=await api<Profile>(action,{username,password,name,...(register?{...contact,...(languageState().source==='manual'?{language:languageState().choice}:{})}:{})});}
    catch(e){trackEngagement('auth_flow',undefined,{action,status:authStatus(e)});throw e;}
    trackEngagement('auth_flow',undefined,{action,status:'success'});
    if (epoch !== authEpoch.current) return;
    if(p.user?.id!==profileRef.current.user?.id)invalidateEntrySession();
    let localCleanupFailed=false;
    if(p.user&&p.user.id!==profileRef.current.user?.id)try{await seedAccountDeviceBests(p.records);}catch{localCleanupFailed=true;}
    if(epoch!==authEpoch.current)return;
    update(p); setSessionError('');sessionConfirmed.current=true; setSessionState('ready'); setLoading(false); setError('');
    setSyncMessage(p.claimed ? `Đã chuyển ${p.claimed} ván khách vào tài khoản của bạn.` : 'Đã đăng nhập. Thành tích khách đang được đồng bộ.');
    // Đăng nhập thành công vẫn giữ hiệu lực nếu mạng đứt trong lúc đồng bộ sau đó.
    try {
      await migration.current;if(epoch!==authEpoch.current)return;
      const receipts=await queue.flush(p.user?.id??null);
      if(epoch!==authEpoch.current)return;
      remember(receipts);
      if(receipts.size){const revision=languageState().revision,fresh=await api<Profile>('me',undefined,{timeoutMs:8000});if(epoch!==authEpoch.current)return;if(fresh.user)await mergeAccountDeviceBests(fresh.records).catch(()=>{});if(epoch!==authEpoch.current)return;update(fresh,revision);}
      await reportQueue();
    }
    catch { if(epoch===authEpoch.current)setError('Đã đăng nhập. Có thành tích đang chờ đồng bộ.'); }
    if(localCleanupFailed&&epoch===authEpoch.current)setError('Đã đăng nhập. Thiết bị chưa cập nhật hết thành tích cục bộ; hãy thử mở lại ứng dụng.');
  };
  // Server đã thu hồi phiên (ví dụ đổi mật khẩu): dọn hồ sơ đang hiện, giữ nhật ký ván trên máy.
  const clearSession = () => { clearRankedHubs();forgetHocHanhAccounts();++authEpoch.current; invalidateEntrySession();sessionConfirmed.current=true;setSessionError('');setSessionState('ready');setLoading(false); receiptsRef.current.clear(); update({ user: null, records: [] }); setSyncMessage(''); setQueuedRuns([]); setError(''); };
  const logout = async () => {
    ++authEpoch.current;
    const owner=profileRef.current.user?.id;
    if(owner){await migration.current;await queue.bindGuestRowsToOwner(owner);}
    await api('logout', {});
    // Finish the local reset before exposing the fresh guest Home screen.
    const reset=await Promise.allSettled([clearDeviceProgress(),AsyncStorage.removeItem('profile:name')]);
    clearSession();await reportQueue();
    if(reset.some(item=>item.status==='rejected'))setError('Đã đăng xuất. Thiết bị chưa dọn hết thành tích cục bộ; hãy xóa dữ liệu ứng dụng trên thiết bị dùng chung.');
  };
  // Đổi tên hiển thị (web 24/11, app 1.0.3). Lỗi server (ApiError có code same/blocked/length/cooldown) để màn gọi xử lý.
  const renameAccount = async (name:string) => {
    const owner=profileRef.current.user?.id,oldName=profileRef.current.user?.name??'';if(!owner)throw Error('Bạn cần đăng nhập.');
    try{
      const result=await api<{user:NonNullable<Profile['user']>;nameChangeAvailableAt:number|null}>('account/name',{name,account:owner});
      if(profileRef.current.user?.id!==owner)return;
      update({...profileRef.current,user:result.user,nameChangeAvailableAt:result.nameChangeAvailableAt});
      void followAccountRename(oldName,result.user.name);
    }catch(e){
      if(e instanceof ApiError&&e.code==='cooldown'&&typeof e.body?.availableAt==='number'&&profileRef.current.user?.id===owner)
        update({...profileRef.current,nameChangeAvailableAt:e.body.availableAt});
      throw e;
    }
  };
  const deleteAccount = async (password:string) => {
    const owner=profileRef.current.user?.id;if(!owner)throw Error('Bạn cần đăng nhập.');
    ++authEpoch.current;
    await migration.current;
    await queue.bindGuestRowsToOwner(owner);
    await api('delete-account',{password,confirmation:'XOA TAI KHOAN'});
    const oldUsername=profileRef.current.user?.username;
    if(oldUsername)void forgetRememberedLogin(oldUsername);
    // Server đã xóa xong: lỗi bộ nhớ thiết bị không được báo thành xóa thất bại.
    const cleanup=await Promise.allSettled([forgetPracticeTransfer(owner),forgetHistory(owner),queue.forgetOwner(owner),clearDeviceProgress(),forgetTrackingAccount(owner),forgetAccountLanguage(owner),(async()=>{
      const keys=await AsyncStorage.getAllKeys();
      await clearPractice(owner);
      for(const key of keys)if(key==='profile:name'||key.startsWith('sprint-mastery:cache:')&&key.endsWith(':'+owner)||key.startsWith('mastery-best:')&&key.includes(':'+owner+':'))await AsyncStorage.removeItem(key);
    })()]);
    clearSession();
    if(cleanup.some(x=>x.status==='rejected'))setError('Tài khoản đã xóa trên server. Thiết bị chưa dọn hết bộ nhớ cục bộ; hãy xóa dữ liệu ứng dụng trên thiết bị dùng chung.');
  };
  const save = async (ticket: StartTicket | null, result: RunResult): Promise<SaveOutcome> => {
    const id = ticket?.id ?? `offline-${result.seed}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,10)}`;
    const row: QueuedRun = { id, ticket: ticket?.id ?? null, userId: ticket ? ticket.userId : profileRef.current.user?.id ?? null,
      result, ranked: ticket?.ranked ?? false, status: 'pending', created: Date.now() };
    try { await queue.put(row); }
    catch {
      // Bộ nhớ đầy không được ngăn thử lưu lên server ngay lúc vẫn có mạng.
      if (ticket) try {
        const receipt = await sendQueuedRun(api,row,trackTowerSave);
        receiptsRef.current.set(id, receipt);
        return { id, ...receipt, rating: receipt.rating ?? null, message: receipt.status === 'guest' ? 'Đã giữ ván khách. Đăng ký để chuyển thành tích vào tài khoản.' : 'Đã lưu thành tích vào tài khoản.' };
      } catch { /* Thông báo đúng khả năng lưu trên thiết bị. */ }
      trackTowerSave(row,{state:'local',stage:'queue'});
      return { id, status: 'local', ranked: false, rating: null, message: 'Thiết bị chưa giữ được nhật ký để đồng bộ. Kỷ lục trên máy vẫn hiển thị.' };
    }
    let receipt: RunReceipt | undefined;
    try { receipt = (await sync()).get(id); } catch { await reportQueue(); }
    receipt ??= receiptsRef.current.get(id);
    const remaining = (await queue.list()).find(r => r.id === id);
    if (remaining?.status === 'rejected') return { id, status: 'rejected', ranked: row.ranked, rating: null, message: `Chưa được xếp hạng: ${remaining.reason}. Nhật ký vẫn giữ trên máy.` };
    if (receipt?.status === 'account') return { mastery:receipt.mastery, id, status: 'account', ranked: receipt.ranked, rating: receipt.ranked ? receipt.rating ?? profileRef.current.rating ?? null : null,
      message: receipt.ranked ? 'Đã lưu vào tài khoản và bảng kỷ lục. NQ xếp hạng khi đủ 60 câu.' : result.masteryVersion ? Platform.OS==='web'?'Đã lưu tiến trình và kỷ lục Nước Rút theo bậc.':'Đã lưu tiến trình Nước Rút. Bậc 2–5 chưa lên bảng xếp hạng.' : 'Đã lưu vào tài khoản ở mục thách đấu / chơi không có mạng.' };
    if (receipt?.status === 'guest' || remaining?.status === 'guest') return { mastery:receipt?.mastery, id, status: 'guest', ranked: row.ranked, rating: null, message: 'Đã giữ ván khách. Đăng ký hoặc đăng nhập để chuyển các ván đã chơi vào tài khoản.' };
    return { id, status: 'pending', ranked: row.ranked, rating: null, message: 'Đang chờ đồng bộ. Nhật ký đã giữ trên máy và sẽ tự gửi lại khi liên lạc được với máy chủ.' };
  };
  return <Context.Provider value={{ ...profile, sessionState, sessionError, displayProfile, saveLanguage, renameAccount, applyProfile: p => { if (!p.user || p.user.id !== profileRef.current.user?.id) return; ++authEpoch.current; sessionConfirmed.current=true;setSessionError('');update(p); setSessionState('ready');setLoading(false); }, loading, error, syncMessage, queuedRuns, authenticate, logout, deleteAccount, clearSession, refresh, save, receiptFor: id => receiptsRef.current.get(id) }}>{children}</Context.Provider>;
}
