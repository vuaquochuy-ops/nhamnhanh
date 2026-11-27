// Bounded, local connection diagnostics. No account IDs, cookies, request bodies or URLs.
export type ConnectionDiagnostic={id:string;at:number;elapsedMs:number;phase:'headers'|'body'|'complete';outcome:string;status?:number;serverTiming?:string};
const KEY='connection:diagnostics:v1';
let rows:ConnectionDiagnostic[]=[];
try{const raw=typeof window!=='undefined'?window.localStorage?.getItem(KEY):null;if(raw&&raw.length<8192){const saved=JSON.parse(raw);if(Array.isArray(saved))rows=saved.filter(valid).slice(-12);}}catch{}
function valid(v:unknown):v is ConnectionDiagnostic {
 const r=v as ConnectionDiagnostic;return !!r&&/^c[a-z0-9-]{8,64}$/.test(r.id)&&Number.isFinite(r.at)&&Date.now()-r.at<86400000&&r.at<=Date.now()+60000&&Number.isFinite(r.elapsedMs)&&r.elapsedMs>=0&&r.elapsedMs<3600000&&['headers','body','complete'].includes(r.phase)&&/^(ok|API_TIMEOUT|API_TRANSPORT|API_RESPONSE|HTTP_[0-9]{3})$/.test(r.outcome);
}
export const connectionRequestId=()=>`c${Date.now().toString(36)}-${Math.random().toString(36).slice(2,12)}`;
export function previousConnectionFailure():string|undefined {
 const r=rows.at(-1);return r&&valid(r)&&r.outcome!=='ok'?JSON.stringify({id:r.id,at:r.at,elapsedMs:r.elapsedMs,phase:r.phase,outcome:r.outcome}):undefined;
}
export function recordConnection(r:ConnectionDiagnostic){
 if(!valid(r))return;
 const row:ConnectionDiagnostic={id:r.id,at:r.at,elapsedMs:Math.round(r.elapsedMs),phase:r.phase,outcome:r.outcome,
  ...(Number.isInteger(r.status)?{status:r.status}:{}),...(r.serverTiming&&/^[a-z0-9_=;., -]{1,256}$/i.test(r.serverTiming)?{serverTiming:r.serverTiming}:{})};
 rows=[...rows.filter(valid).slice(-11),row];
 try{if(typeof window!=='undefined')window.localStorage?.setItem(KEY,JSON.stringify(rows));}catch{}
}
export function lastConnectionDiagnostic():ConnectionDiagnostic|undefined{return rows.at(-1);}
