"""Per-skill observations among first-game Grades 1 to 9 recipients; aggregate only."""
import collections, hashlib, json, math, pathlib, re, statistics

OUT=pathlib.Path(__file__).resolve().parent;ROOT=OUT.parent.parent
base=ROOT/'outputs/first-game-titles-2026-10-31/analyze.py'
# Reuse the reviewed cohort/rank reconstruction, stopping before its output writes.
# The prefix opens the source DB mode=ro and writes only TEMP tables in RAM.
source=base.read_text();marker="(OUT/'aggregate.json').write_text"
assert source.count(marker)==1
context={'__file__':str(base),'__name__':'grades1to9_cohort'}
exec(compile(source.split(marker)[0],str(base),'exec'),context)
# One explicitly documented production smoke-QA play has a private exclusion marker.
# Match the exact play after first-play selection; never substitute the next play.
qa_path=pathlib.Path('/private/tmp/nham-sprint-production-20261031/qa-exclusion.json')
qa=json.loads(qa_path.read_text()) if qa_path.exists() else None
qa_key=(qa['visitor'],qa['play']) if qa else None
first_pool=[r for r in context['main'] if (r['visitor'],r['play'])!=qa_key]
qa_excluded=[r for r in context['main'] if (r['visitor'],r['play'])==qa_key]
filtered_titles=context['aggregate'](first_pool)
cohort=[r for r in first_pool if r['status']=='classified' and 0 <= r['title_index'] <= 8]
skills_source=ROOT/'work/admin-report-memory-20261030/src/engine/skills.ts'
skills=dict(re.findall(r"id: '([^']+)'[^\n]*?name: '([^']+)'",skills_source.read_text()))
def median(values):
    good=[x/1000 for x in values if isinstance(x,(int,float)) and math.isfinite(x) and x>0]
    return dict(n=len(good),seconds=round(statistics.median(good),3) if good else None)
def aggregate(rs):
    by_skill=collections.defaultdict(list)
    for r in rs:
        per=collections.defaultdict(list)
        for n,q in sorted(r['q'].items()):per[q.get('skill','unknown')].append(q)
        for skill,qs in per.items():by_skill[skill].append(qs)
    assert set(by_skill)<=set(skills), 'Unknown or missing skill in retained Grades 1 to 9 cohort'
    rows=[]
    for skill,name in skills.items():
        observations=by_skill[skill];n=len(observations)
        first=collections.Counter(qs[0]['outcome'] for qs in observations)
        attempts=collections.Counter(q['outcome'] for qs in observations for q in qs)
        ever=collections.Counter()
        for qs in observations:
            outcomes={q['outcome'] for q in qs}
            ever.update(outcomes)
            ever['no_correct']+='correct' not in outcomes
            ever['all_correct']+=outcomes=={'correct'}
        first={o:first[o] for o in ['correct','wrong','skip','timeout']}
        ever={o:ever[o] for o in ['correct','wrong','skip','timeout','no_correct','all_correct']}
        pct=lambda a:round(100*a/n,3) if n else None
        rows.append(dict(skill=skill,name=name,devices=n,first=first,first_pct={k:pct(v) for k,v in first.items()},
                         ever=ever,ever_pct={k:pct(v) for k,v in ever.items()},attempts=dict(attempts),
                         median_first_correct=median([qs[0].get('ms') for qs in observations if qs[0]['outcome']=='correct']),
                         median_first_wrong=median([qs[0].get('ms') for qs in observations if qs[0]['outcome']=='wrong'])))
        assert sum(first.values())==n and ever['correct']+ever['no_correct']==n
    return dict(devices=len(rs),by_mode=dict(collections.Counter(r['mode'] for r in rs)),rows=rows,
                outcomes=dict(collections.Counter(q['outcome'] for r in rs for q in r['q'].values())),
                median_result_seconds=round(statistics.median(r['duration']/1000 for r in rs),3) if rs else None,
                all_observed_outcomes_correct=sum(all(q['outcome']=='correct' for q in r['q'].values()) for r in rs))
res=dict(snapshotAtVN=context['res']['snapshotAtVN'],lastReceivedAtVN=context['res']['lastReceivedAtVN'],
         source_commit=context['res']['source_commit'],cohort_source=str(base.relative_to(ROOT)),
         cohort_source_sha256=hashlib.sha256(source.encode()).hexdigest(),
         all_first_titles_scope=context['res']['scope'],all_first_titles_status=filtered_titles['status'],
         all_first_titles_classified=filtered_titles['classified'],
         verified_qa=dict(marker_available=bool(qa),first_plays_excluded=len(qa_excluded),
                          grades1to9_plays_excluded=sum(r['status']=='classified' and 0<=r['title_index']<=8 for r in qa_excluded)),
         title_distribution=filtered_titles['distribution'][:9],
         grades1to9=aggregate(cohort),grades1to9_sprint=aggregate([r for r in cohort if r['mode']=='sprint']),
         grades1to9_blitz=aggregate([r for r in cohort if r['mode']=='blitz']),checks=list(context['res']['checks']))
assert len(cohort)==sum(t['devices'] for t in filtered_titles['distribution'][:9])
assert len(cohort)==res['grades1to9_sprint']['devices']+res['grades1to9_blitz']['devices']
# Independent SQL aggregation on the retained normalized outcomes for every skill.
c=context['c'];c.execute('create temp table grades1to9(visitor text,n integer,skill text,outcome text,primary key(visitor,n)) without rowid')
c.executemany('insert into grades1to9 values(?,?,?,?)',[(r['visitor'],n,q.get('skill'),q['outcome']) for r in cohort for n,q in r['q'].items()])
for skill,n,correct,wrong,skip,timeout in c.execute("""with ordered as (select *,row_number() over(partition by visitor,skill order by n) rn from grades1to9)
select skill,count(*),sum(outcome='correct'),sum(outcome='wrong'),sum(outcome='skip'),sum(outcome='timeout') from ordered where rn=1 group by skill"""):
    row=next(s for s in res['grades1to9']['rows'] if s['skill']==skill)
    assert (n,correct,wrong,skip,timeout)==(row['devices'],*[row['first'][k] for k in ['correct','wrong','skip','timeout']])
for skill,n,correct in c.execute("select skill,count(distinct visitor),count(distinct case when outcome='correct' then visitor end) from grades1to9 group by skill"):
    row=next(s for s in res['grades1to9']['rows'] if s['skill']==skill)
    assert (n,correct)==(row['devices'],row['ever']['correct'])
res['checks'].append('SQL first outcome and ever-correct every grades1to9 skill PASS')
# Execute actual rank.ts in check-rank.cjs against these cases only; keep details private.
casefile=pathlib.Path('/private/tmp/nham-grades1to9-rank-cases-20261031.json')
cases=[]
for r in cohort:
    f=r['finish'];cases.append(dict(input=dict(mode=r['mode'],correct=f['correct'],wrong=f['wrong'],durationMs=r['duration'],
        log=[dict(correct=q['outcome']=='correct',skill=q.get('skill'),d=q.get('d'),level=q.get('level')) for n,q in sorted(r['q'].items())]),expected_index=r['title_index'],expected_rating=r['rating']))
casefile.write_text(json.dumps(cases));casefile.chmod(0o600)
(OUT/'aggregate.json').write_text(json.dumps(res,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({k:v for k,v in res.items() if not k.startswith('grades1to9')},ensure_ascii=False))
for group in ['grades1to9','grades1to9_sprint','grades1to9_blitz']:
    a=res[group];print(group,a['devices'],a['by_mode'],'all_correct',a['all_observed_outcomes_correct'])
    for s in sorted([s for s in a['rows'] if s['devices']],key=lambda s:-s['devices']):
        print(s['skill'],s['devices'],s['first'],s['first_pct'],'no_correct',s['ever_pct']['no_correct'],'median_correct_s',s['median_first_correct'])
