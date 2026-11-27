import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {ADMIN_HTML} from './researchAdmin';
class Element{
 children:any[]=[];textContent='';type='';disabled=false;open=false;value='fixture';listeners:Record<string,()=>void>={};onclick?:()=>void;onsubmit:any;
 append(...xs:any[]){this.children.push(...xs);}setAttribute(){}addEventListener(k:string,f:()=>void){this.listeners[k]=f;}
 querySelectorAll(){return this.children;}
}
const el=()=>new Element();
const tableSource=ADMIN_HTML.slice(ADMIN_HTML.indexOf('const table='),ADMIN_HTML.indexOf('const section='));
const table=runInNewContext(tableSource+';table',{el,t:(_h:any[],rows:any[])=>({querySelectorAll:()=>[{cells:[]},...rows.map(data=>({cells:data.map((textContent:any)=>({textContent}))}))],rows})});
const indices:number[]=[],rows=Array.from({length:320},(_,i)=>[i]);
const wrap=table(['n'],rows,(_:unknown,i:number)=>indices.push(i));
const [nav,body]=wrap.children,[previous,label,next]=nav.children;
assert.equal(body.children.at(-1).rows.length,150);assert.equal(previous.disabled,true);assert.equal(label.textContent,' 1–150 / 320 dòng ');
next.onclick();assert.equal(label.textContent,' 151–300 / 320 dòng ');next.onclick();assert.equal(body.children.at(-1).rows.length,20);assert.equal(next.disabled,true);
assert.deepEqual(indices,Array.from({length:320},(_,i)=>i),'Every row and decorator must retain its original index across pages.');
previous.onclick();assert.equal(body.children.at(-1).rows[0][0],150);assert.equal(next.disabled,false);
console.log('PASS pagination bounds DOM rows to 150, preserves all rows and visitor/source action indices on every page.');

let oldLoads=0;const form=new Element();form.onsubmit=async()=>{oldLoads++;};const panel=new Element(),refresh=new Element(),message=new Element();
const legacySource=ADMIN_HTML.slice(ADMIN_HTML.indexOf('const legacySubmit='),ADMIN_HTML.indexOf('let periodSince='));
runInNewContext(legacySource,{document:{getElementById:(id:string)=>id==='f'?form:id==='legacy-report'?panel:refresh},m:message});
form.onsubmit({preventDefault(){}});assert.equal(oldLoads,0,'Xem must not queue legacy stats.');panel.open=true;await panel.listeners.toggle();await Promise.resolve();assert.equal(oldLoads,1);await refresh.onclick!();assert.equal(oldLoads,2);
console.log('PASS legacy stats loads only after explicitly opening/reloading its section.');

let renders=0;const paths:string[]=[];let responses:any[]=[];
const status=new Element(),research=new Element();let clears=0;
Object.defineProperty(research,'textContent',{set(){clears++;},get(){return '';}});
const loadSource=ADMIN_HTML.slice(ADMIN_HTML.indexOf('let periodSince='),ADMIN_HTML.indexOf('function renderResearchData'));
const ready=(revision='a',n=1)=>({status:'ready',revision,value:{n},snapshotAt:n,completedAt:n,through:Date.now(),refreshing:false});
const client=runInNewContext(loadSource+';({loadResearch,researchQuery,pauseSourceRefresh:()=>{sourceEditing=true;},resume:()=>sourceEditing=false})',{el,document:{getElementById:()=>({value:'fixture'}),visibilityState:'visible'},researchStatus:status,research,engagementFilters:{},Date,clearTimeout(){},queueMicrotask,setTimeout(f:()=>void,ms:number){if(ms===8000)queueMicrotask(f);return 1;},renderResearchData(){renders++;},call:async(path:string)=>{paths.push(path);assert(responses.length,'Unexpected extra poll');return responses.shift();}});
responses=[{status:'pending',revision:'a'},ready()];await client.loadResearch();assert.equal(renders,1);assert(paths.every(p=>p.includes('async=1')&&p.includes('until=live')));
responses=[ready()];await client.loadResearch();assert.equal(renders,1,'Unchanged cache hit must not rebuild the DOM.');
responses=[{...ready(),error:'fixture refresh failed'}];await client.loadResearch();assert.equal(renders,1);assert(status.textContent.includes('fixture refresh failed'));
responses=[{status:'pending',revision:'b'},ready('b',2)];await client.loadResearch();assert.equal(clears,1);assert.equal(renders,2);
responses=[ready('b',3)];await client.loadResearch(true);assert(paths.at(-1)!.includes('&refresh=1'));assert(paths.at(-1)!.includes('&known='));
console.log('PASS client polls pending jobs, displays snapshot cutoff, retains same snapshot DOM, shows refresh failure and clears invalidated data before replacement.');
const beforePause=paths.length;client.pauseSourceRefresh();responses=[ready('b',3)];await client.loadResearch(false,true);assert.equal(paths.length,beforePause+1,'Check report revision while a filter draft is open.');
client.resume();let finishPoll!:(result:unknown)=>void;responses=[new Promise(resolve=>finishPoll=resolve)];const pendingRefresh=client.loadResearch(false,true);client.pauseSourceRefresh();const beforeRender=renders;finishPoll(ready('b',4));await pendingRefresh;assert.equal(renders,beforeRender,'An automatic response that arrives after typing must not replace edits.');
responses=[ready('new-revision',5)];await client.loadResearch();assert.equal(renders,beforeRender+1,'Explicit Xem still refreshes after editing.');
console.log('PASS source edits pause automatic refresh, including an already in-flight response; explicit refresh remains available.');

const saveSource=ADMIN_HTML.match(/save.onclick=async\(\)=>\{if\(save.disabled\)return;[^\n]+/)?.[0];assert(saveSource);
const save={disabled:false,onclick:null as any},input={value:'2026-10-28T16:30',readOnly:false},item={code:'fixture-link',distributed_at:null as number|null},state={textContent:'',className:''};
const requests:any[]=[];let paused=0,reloads=0,rejectSave=false,ack!:()=>void;
const dateVN=(ms:number|null)=>ms===null?'':new Date(ms+7*3600000).toISOString().slice(0,16);
runInNewContext(saveSource,{save,input,item,state,dateVN,readDateVN:(x:typeof input)=>x.value?Date.parse(x.value+':00+07:00'):null,pauseSourceRefresh:()=>paused++,loadResearch:()=>reloads++,call:async(path:string,body:unknown)=>{requests.push({path,body});if(rejectSave)throw Error('fixture network error');await new Promise<void>(resolve=>ack=resolve);return {ok:true};}});
const firstSave=save.onclick();assert.equal(save.disabled,true);assert.equal(input.readOnly,true);assert.equal(state.textContent,'Đang lưu…');await save.onclick();assert.equal(requests.length,1);ack();await firstSave;
assert.equal(item.distributed_at,Date.parse('2026-10-28T16:30:00+07:00'));assert.equal(input.value,'2026-10-28T16:30');assert(state.textContent.includes('Đã lưu mốc'));assert.equal(save.disabled,false);assert.equal(input.readOnly,false);assert.equal(reloads,0);
input.value='';const clearSave=save.onclick();ack();await clearSave;assert.equal(item.distributed_at,null);assert.equal(input.value,'');assert(state.textContent.includes('(để trống)'));
rejectSave=true;input.value='2026-10-28T17:15';await save.onclick();assert.equal(item.distributed_at,null,'Failed save must not change the last confirmed timestamp.');assert.equal(input.value,'2026-10-28T17:15');assert.equal(state.className,'error');assert.equal(save.disabled,false);assert.equal(input.readOnly,false);assert.equal(reloads,0);
assert(requests.every(x=>x.path==='link-distribution'));console.log('PASS inline distribute save/clear, double-click guard, VN timestamp, error/retry controls and no report reload.');
