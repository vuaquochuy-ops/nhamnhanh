export type GatewayReply={ok:true;data:unknown}|{ok:false;error:{message:string;status?:number;code?:string}};
export type PracticeCall=(path:string,body?:unknown,options?:{signal?:AbortSignal;timeoutMs?:number})=>Promise<unknown>;
const cancelled=()=>Object.assign(new Error('Request cancelled'),{name:'AbortError'});
/** Only the native authenticated API may access training. No cookies or account credentials cross into DOM. */
export class NativePracticeGateway {
  private requests=new Map<string,AbortController>();
  private closed=false;
  constructor(private owner:string|null,private currentOwner:()=>string|null,private call:PracticeCall){}
  async request(id:string,path:string,body:unknown,timeoutMs:number):Promise<GatewayReply>{
    if(this.closed||this.owner!==this.currentOwner())throw cancelled();
    if(!/^[a-z0-9-]{1,100}$/i.test(id)||this.requests.has(id)||
      !['training','training?hub=1&view=library-v2'].includes(path))throw Error('Invalid practice request');
    if(path==='training'){
      if(!body||typeof body!=='object'||Array.isArray(body)||
        (body as {policyVersion?:string}).policyVersion!=='practice-library-v2'||JSON.stringify(body).length>65536)
        throw Error('Invalid practice command');
    }else if(body!==null&&body!==undefined)throw Error('Invalid practice read');
    const controller=new AbortController();this.requests.set(id,controller);
    try{
      const data=await this.call(path,body??undefined,{signal:controller.signal,timeoutMs:Math.min(8000,Math.max(1000,Number(timeoutMs)||8000))});
      if(this.closed||controller.signal.aborted||this.owner!==this.currentOwner())throw cancelled();
      return {ok:true,data};
    }catch(error){
      if(this.closed||controller.signal.aborted||this.owner!==this.currentOwner())throw cancelled();
      const e=error as {message?:string;status?:number;code?:string};
      return {ok:false,error:{message:e.message??'Chưa tải được bài luyện.',...(Number.isInteger(e.status)?{status:e.status}:{}),...(['API_TIMEOUT','API_TRANSPORT','API_RESPONSE'].includes(e.code??'')?{code:e.code}:{})}};
    }finally{this.requests.delete(id);}
  }
  cancel(id:string){this.requests.get(id)?.abort();}
  dispose(){this.closed=true;for(const c of this.requests.values())c.abort();this.requests.clear();}
}
