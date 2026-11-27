import AsyncStorage from '@react-native-async-storage/async-storage';

export const ANALYTICS_CONSENT_KEY = 'privacy:usage-analytics:v1';
export type AnalyticsChoice = 'unknown' | 'allowed' | 'denied';
const listeners = new Set<() => void>();
const requests=new Set<AbortController>();
let state: { ready: boolean; choice: AnalyticsChoice; saving:boolean; error:boolean } = { ready: false, choice: 'unknown',saving:false,error:false };
let revision = 0, writing = Promise.resolve();
export const analyticsConsentState = () => state;
// Unknown means no saved preference, not affirmative consent. Default-on is a product policy.
export const analyticsAllowed = () => state.ready && !state.error && state.choice !== 'denied';
export const analyticsRevision = () => revision;
export function subscribeAnalyticsConsent(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}
function publish(choice: AnalyticsChoice,saving=false,error=false) {
  state = { ready: true, choice,saving,error };
  if(!analyticsAllowed())for(const request of requests)request.abort();
  listeners.forEach(listener => listener());
}
/** Automatic research requests share the choice and abort when it is withdrawn. */
export async function withAnalyticsConsent<T>(send:(signal:AbortSignal)=>Promise<T>):Promise<T>{
  const cancelled=()=>Object.assign(new Error('Analytics not allowed'),{name:'AbortError'});
  if(!analyticsAllowed())throw cancelled();
  const token=revision,controller=new AbortController();requests.add(controller);
  try{
    const reply=await send(controller.signal);
    if(!analyticsAllowed()||revision!==token||controller.signal.aborted)throw cancelled();
    return reply;
  }finally{requests.delete(controller);}
}
const initialRevision = revision;
export const analyticsConsentReady = AsyncStorage.getItem(ANALYTICS_CONSENT_KEY).then(value => {
  if (revision === initialRevision) publish(value === 'allowed' || value === 'denied' ? value : 'unknown');
}).catch(() => { if (revision === initialRevision) publish('unknown',false,true); });

/** This device's preference survives sign-in/out. Saved opt-outs always override the default. */
export function chooseAnalytics(allowed: boolean): Promise<void> {
  const choice = allowed ? 'allowed' : 'denied';
  if(state.ready&&state.choice===choice&&!state.error)return writing;
  const token = ++revision;
  // Withdrawal takes effect before waiting for disk or an in-flight network request.
  publish(choice,true);
  const save = writing.then(() => AsyncStorage.setItem(ANALYTICS_CONSENT_KEY, choice));
  writing = save.catch(() => {});
  return save.then(()=>{if(revision===token)publish(choice);}).catch(error => {
    if (revision === token) { revision++; publish(allowed?'unknown':'denied',false,true); }
    throw error;
  });
}
