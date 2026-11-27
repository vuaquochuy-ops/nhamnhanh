import { COMBO_STEPS, FEEL_VERSION } from '../src/engine/feel';
const median = (values: number[]) => { const a = values.slice().sort((x,y)=>x-y); return a.length ? (a[Math.floor((a.length-1)/2)]+a[Math.floor(a.length/2)])/2 : null; };
/** Cùng cohort/bộ loại kiểm thử với báo cáo chính; không suy ra bỏ game từ một ván bị rời. */
export function feelReport(people: any[], until: number) {
  const modes = ['zen','blitz','sprint','versus','group'];
  const all: any[] = [];
  for (const p of people) for (const play of p.plays) {
    const es=p.events.filter((e:any)=>e.play===play.id).sort((a:any,b:any)=>a.occurred-b.occurred);
    const latest=es.at(-1), end=es.find((e:any)=>e.type==='finish'||e.type==='quit');
    const next=p.plays.filter((r:any)=>r.start> (end?.occurred ?? until)).sort((a:any,b:any)=>a.start-b.start)[0];
    const retry=end?.type==='quit' && next && next.start-end.occurred<=30000 && next.mode===play.mode;
    all.push({visitor:p.visitor,mode:play.mode,rules:es.find((e:any)=>e.type==='start')?.data.rules ?? 'Chưa ghi',start:play.start,end,
      retry:!!retry,quitObserved:!!end && end.type==='quit' && until-end.occurred>=30000,
      reaches:new Set(es.filter((e:any)=>e.type==='combo_reach').map((e:any)=>e.data.combo)),data:end?.data ?? latest?.data ?? {}});
  }
  const rows=modes.map(mode=>{
    const runs=all.filter(r=>r.mode===mode), measured=runs.filter(r=>r.data.feel===FEEL_VERSION), terminal=measured.filter(r=>r.end);
    const byVisitor=new Map<string,number>();for(const r of runs)byVisitor.set(r.visitor,(byVisitor.get(r.visitor)??0)+1);
    return {mode,starts:runs.length,players:byVisitor.size,medianPlays:median([...byVisitor.values()]),
      finished:runs.filter(r=>r.end?.type==='finish').length,quits:runs.filter(r=>r.end?.type==='quit').length,
      retried:runs.filter(r=>r.retry).length,quitObserved:runs.filter(r=>r.quitObserved).length,
      noQuickRetry:runs.filter(r=>r.quitObserved&&!r.retry).length,
      measured:measured.length,terminal:terminal.length,
      milestones:COMBO_STEPS.map(step=>({step,runs:measured.filter(r=>r.reaches.has(step)).length})),
      maxComboMedian:median(terminal.map(r=>Number(r.data.maxCombo)||0)),
      breaks:terminal.reduce((n,r)=>n+(Number(r.data.breaks)||0),0),
      errors:terminal.reduce((n,r)=>n+(Number(r.data.errors)||0),0),
      answeredAfterError:terminal.reduce((n,r)=>n+(Number(r.data.answeredAfterError)||0),0),
      versions:[...new Set(runs.map(r=>r.rules))].map(rules=>({rules,runs:runs.filter(r=>r.rules===rules).length})),
    };
  });
  return {version:FEEL_VERSION,rows};
}
