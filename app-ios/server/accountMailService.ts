/** No recipients, message bodies, tokens or provider messages are persisted/logged here. */
export interface MailState {blockedUntil:number;lastSuccess:number;lastFailure:number;lastError:string;providerStatus:number;accepted:number;failed:number;retries:number;dailyUsed:number|null;monthlyUsed:number|null}
export const emptyMailState=():MailState=>({blockedUntil:0,lastSuccess:0,lastFailure:0,lastError:'',providerStatus:0,accepted:0,failed:0,retries:0,dailyUsed:null,monthlyUsed:null});
const names=new Set(['validation_error','missing_api_key','restricted_api_key','suspended_api_key','invalid_permission','email_above_quota','daily_quota_exceeded','monthly_quota_exceeded','rate_limit_exceeded','application_error','service_unavailable','concurrent_idempotent_requests']);
export const safeMailState=(input:unknown):MailState=>{const out=emptyMailState();if(!input||typeof input!=='object')return out;for(const key of Object.keys(out) as (keyof MailState)[]){const value=(input as any)[key];if(key==='lastError'){if(typeof value==='string'&&/^[a-z_]{0,48}$/.test(value))out.lastError=value;}else if(typeof value==='number'&&Number.isSafeInteger(value)&&value>=0)(out as any)[key]=value;}return out;};
export type MailJob={from:string;to:string;subject:string;text:string;key:string;endpoint:string;apiKey:string;current?:()=>boolean};
type Runtime={fetch:typeof fetch;now:()=>number;sleep:(ms:number)=>Promise<void>;save:(state:MailState)=>void;warn:(event:object)=>void};
const unavailable=()=>Object.assign(new Error('Chưa gửi được email. Hãy thử lại sau một phút.'),{status:503,code:'mail_unavailable'});
export class AccountMailService {
 state=emptyMailState();pending=0;private tail=Promise.resolve();private lastAttempt=0;
 constructor(private runtime:Runtime){}
 blocked(){return this.pending>=16||this.state.blockedUntil>this.runtime.now();}
 private save(){this.runtime.save({...this.state});}
 private failure(category:string,status=0,retryAfter=0){const now=this.runtime.now();this.state.lastFailure=now;this.state.lastError=category;this.state.providerStatus=status;this.state.failed++;this.state.blockedUntil=Math.max(this.state.blockedUntil,now+Math.max(60000,Math.min(retryAfter,86400000)));this.save();this.runtime.warn({event:'account_mail_failure',category,providerStatus:status,retryAt:this.state.blockedUntil});}
 send(job:MailJob):Promise<boolean>{
  if(this.pending>=16)return Promise.reject(unavailable());
  this.pending++;
  const task=this.tail.then(()=>this.deliver(job));this.tail=task.then(()=>{},()=>{});
  return task.finally(()=>{this.pending--;});
 }
 private async deliver(job:MailJob){
  const {now,sleep}=this.runtime,deadline=now()+90000;
  // Already accepted jobs wait for the same global recovery state, bounded by a short deadline.
  if(this.state.blockedUntil>now())throw unavailable();
  for(let attempt=0;attempt<3;attempt++){
   if(job.current&&!job.current())return false;
   if(now()>deadline)throw unavailable();
   await sleep(Math.max(0,500-(now()-this.lastAttempt)));this.lastAttempt=now();
   let response:Response|undefined,category='transport',status=0,retryAfter=0,retry=true;
   try{
    response=await this.runtime.fetch(job.endpoint,{method:'POST',signal:AbortSignal.timeout(8000),headers:{Authorization:`Bearer ${job.apiKey}`,'Content-Type':'application/json','Idempotency-Key':job.key},body:JSON.stringify({from:job.from,to:[job.to],subject:job.subject,text:job.text})});
    status=response.status;
    if(response.ok){
     this.state.accepted++;this.state.lastSuccess=now();this.state.blockedUntil=0;this.state.lastError='';this.state.providerStatus=status;
     for(const [field,header]of [['dailyUsed','x-resend-daily-quota'],['monthlyUsed','x-resend-monthly-quota']] as const){const value=response.headers.get(header);if(value!==null&&/^\d+$/.test(value))this.state[field]=Number(value);}
     this.save();return true;
    }
    let name:unknown;try{name=(await response.json())?.name;}catch{}
    category=typeof name==='string'&&names.has(name)?name:status>=500?'provider':'provider_rejected';
    const after=response.headers.get('retry-after');retryAfter=after&&/^\d+(\.\d+)?$/.test(after)?Number(after)*1000:0;
    retry=status>=500||status===429&&category==='rate_limit_exceeded'||status===409&&category==='concurrent_idempotent_requests';
   }catch(e){category=e instanceof Error&&['TimeoutError','AbortError'].includes(e.name)?'timeout':'transport';}
   this.failure(category,status,retryAfter);
   if(!retry||attempt===2)throw unavailable();
   const delay=Math.max(500*3**attempt,retryAfter);if(delay>30000||now()+delay>deadline)throw unavailable();
   this.state.retries++;this.save();await sleep(delay);
  }
  throw unavailable();
 }
}
