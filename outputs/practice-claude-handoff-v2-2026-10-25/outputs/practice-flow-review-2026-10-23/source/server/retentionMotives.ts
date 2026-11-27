import {vietnamDay} from '../src/engine/research';
/** Chốt câu trả lời A ở ngày chơi đầu; không dùng khảo sát gửi sau khi đã quay lại để dự đoán quá khứ. */
export function retentionMotives(people:any[],until:number,profiles:any[]=[]){
 const surveyIndex=new Map<string,any[]>();
 for(const r of profiles){for(const id of [r.visitor,r.user_id].filter(Boolean)){const rows=surveyIndex.get(id)??[];rows.push(r);surveyIndex.set(id,rows);}}
 const groups=new Map<string,any>(),coverage={devices:0,noPlayEvidence:0,noEarlySurvey:0};
 for(const p of people){
  const es=p.events.filter((e:any)=>e.occurred<=until);
  const played=es.filter((e:any)=>e.type==='first_input'||e.type==='finish'&&e.data.correct>0);
  if(!played.length){coverage.noPlayEvidence++;continue;}coverage.devices++;
  const first=played[0].occurred,midnight=Date.parse(vietnamDay(first)+'T00:00:00+07:00'),days=new Set(played.map((e:any)=>vietnamDay(e.occurred)));
  const candidates=[...new Set([p.visitor,...p.users].flatMap((id:string)=>surveyIndex.get(id)??[]))].filter((r:any)=>r.submitted!=null&&r.submitted<midnight+86400000&&r.submitted<=until).sort((a:any,b:any)=>b.submitted-a.submitted);
  const early=candidates.length?{...candidates[0],motive:candidates.find((r:any)=>r.motive)?.motive??null,replay:candidates.find((r:any)=>r.replay!=null)?.replay??null,input:candidates.find((r:any)=>r.input!=null)?.input??null}:null;
  if(!early)coverage.noEarlySurvey++;
  for(const [dimension,key] of [['motive',early?.motive??'unanswered'],['replay',early?.replay==null?'unanswered':String(early.replay)],['input',early?.input==null?'unanswered':String(early.input)]]){
   const id=dimension+'|'+key;
   const g=groups.get(id)??{dimension,key,n:0,d1Eligible:0,d1Returned:0,d7Eligible:0,d7Returned:0,threeDayEligible:0,threeDayReturned:0};g.n++;
   for(const n of [1,7])if(until>=midnight+(n+1)*86400000){g['d'+n+'Eligible']++;if(days.has(vietnamDay(midnight+n*86400000)))g['d'+n+'Returned']++;}
   if(until>=midnight+7*86400000){g.threeDayEligible++;if([...days].filter((day:any)=>day>=vietnamDay(midnight)&&day<vietnamDay(midnight+7*86400000)).length>=3)g.threeDayReturned++;}
   groups.set(id,g);
  }
 }
 return {unit:'device',coverage,groups:[...groups.values()]};
}
