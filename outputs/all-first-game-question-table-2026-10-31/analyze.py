"""General first-game outcomes and timing; aggregate only."""
import collections,hashlib,json,pathlib,statistics
OUT=pathlib.Path(__file__).resolve().parent;ROOT=OUT.parent.parent
base=ROOT/'outputs/grades1to9-question-outcomes-2026-10-31/analyze.py'
source=base.read_text();marker='# Execute actual rank.ts in check-rank.cjs against these cases only; keep details private.'
assert source.count(marker)==1
duration_line="                median_result_seconds=round(statistics.median(r['duration']/1000 for r in rs),3) if rs else None,\n"
assert source.count(duration_line)==1
# General-first includes unfinished plays. Keep per-question timing, and omit
# the classified-only whole-run duration summary from the reusable aggregator.
runtime_source=source.replace(duration_line,'')
context={'__file__':str(base),'__name__':'content_error_cohorts'}
exec(compile(runtime_source.split(marker)[0],str(base),'exec'),context)
# Retain the requested Grades1–9 group, and supply a general-first-game baseline
# so a public-facing statement need not hide a selected title subgroup.
pool=context['first_pool']
detailed=[r for r in pool if r['start_data'].get('schema')=='engagement-v1' and r['input'] is not None and r['q']]
all_first=[r for r in detailed if not r['conflicts'] and set(r['q'])==set(range(1,r['qmax']+1))]
aggregate=context['aggregate'];all_aggregate=aggregate(all_first)
res=dict(snapshotAtVN=context['res']['snapshotAtVN'],lastReceivedAtVN=context['res']['lastReceivedAtVN'],
         source_commit=context['res']['source_commit'],cohort_source=str(base.relative_to(ROOT)),
         cohort_source_sha256=hashlib.sha256(source.encode()).hexdigest(),
         research_flags=context['res']['all_first_titles_scope'],verified_qa=context['res']['verified_qa'],
         all_first_quality=dict(first_starts=len(pool),with_input_and_details=len(detailed),
                                gap_or_conflict_excluded=len(detailed)-len(all_first),analysis_devices=len(all_first),
                                terminal=dict(collections.Counter(r['end'] or 'unobserved' for r in all_first))),
         all_first=all_aggregate,grades1to9=context['res']['grades1to9'],
         grades1to9_sprint=context['res']['grades1to9_sprint'],grades1to9_blitz=context['res']['grades1to9_blitz'],
         checks=list(context['res']['checks']))
# Opportunity counts make clear that 'ever wrong' has more trials than first outcome.
for label,rs in [('all_first',all_first),('grades1to9',context['cohort'])]:
    per=collections.defaultdict(list)
    for r in rs:
        counts=collections.Counter(q['skill'] for q in r['q'].values())
        for skill,n in counts.items():per[skill].append(n)
    for row in res[label]['rows']:
        n=row['devices']
        row['median_observed_outcomes_per_device']=statistics.median(per[row['skill']]) if n else None
        row['attempt_count']=sum(row['attempts'].values())
        assert sum(row['first'].values())==n
    assert sum(row['attempt_count'] for row in res[label]['rows'])==sum(res[label]['outcomes'].values())
c=context['c'];c.execute('create temp table content_first(visitor text,n integer,skill text,outcome text,primary key(visitor,n)) without rowid')
c.executemany('insert into content_first values(?,?,?,?)',[(r['visitor'],n,q['skill'],q['outcome']) for r in all_first for n,q in r['q'].items()])
for skill,n,first_correct,first_wrong in c.execute("""with ordered as (select *,row_number() over(partition by visitor,skill order by n) rn from content_first)
select skill,count(*),sum(outcome='correct'),sum(outcome='wrong') from ordered where rn=1 group by skill"""):
    row=next(s for s in res['all_first']['rows'] if s['skill']==skill)
    assert (n,first_correct,first_wrong)==(row['devices'],row['first']['correct'],row['first']['wrong'])
for skill,n,ever_wrong in c.execute("select skill,count(distinct visitor),count(distinct case when outcome='wrong' then visitor end) from content_first group by skill"):
    row=next(s for s in res['all_first']['rows'] if s['skill']==skill)
    assert (n,ever_wrong)==(row['devices'],row['ever']['wrong'])
res['checks'].append('SQL general-first first-correct/first-wrong/ever-wrong every skill PASS')
(OUT/'aggregate.json').write_text(json.dumps(res,ensure_ascii=False,indent=2)+'\n')
# Actual rank parity for the selected title group; private cases only.
cases=[]
for r in context['cohort']:
    f=r['finish'];cases.append(dict(input=dict(mode=r['mode'],correct=f['correct'],wrong=f['wrong'],durationMs=r['duration'],
      log=[dict(correct=q['outcome']=='correct',skill=q.get('skill'),d=q.get('d'),level=q.get('level')) for n,q in sorted(r['q'].items())]),
      expected_index=r['title_index'],expected_rating=r['rating']))
casefile=pathlib.Path('/private/tmp/nham-all-first-table-rank-cases-20261031.json')
casefile.write_text(json.dumps(cases));casefile.chmod(0o600)
print(json.dumps({k:v for k,v in res.items() if k not in ['all_first','grades1to9','grades1to9_sprint','grades1to9_blitz']},ensure_ascii=False))
for label in ['all_first','grades1to9']:
    a=res[label];print(label,a['devices'],a['by_mode'])
    for skill in ['C1','M1','C3','C4','M2','D1','D2','P1','S1','M4']:
        s=next(s for s in a['rows'] if s['skill']==skill)
        print(skill,s['devices'],'first_wrong',s['first']['wrong'],s['first_pct']['wrong'],'ever_wrong',s['ever']['wrong'],s['ever_pct']['wrong'],'median_outcomes',s['median_observed_outcomes_per_device'])
