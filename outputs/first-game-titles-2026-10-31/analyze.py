"""Reconstruct in-game titles on the first observed play, not first completion."""
import argparse, collections, datetime, json, math, pathlib, re, sqlite3

p=argparse.ArgumentParser();p.add_argument('--db',type=pathlib.Path,required=True);args=p.parse_args()
OUT=pathlib.Path(__file__).resolve().parent;ROOT=OUT.parent.parent
src=ROOT/'work/admin-report-memory-20261030/src/engine/rank.ts'
titles=[dict(name=name,min=float(minimum)) for name,minimum in re.findall(r"name: '([^']+)', min: ([0-9.]+)",src.read_text())]
assert len(titles)==15
c=sqlite3.connect(args.db.resolve().as_uri()+'?mode=ro',uri=True)
manifest=json.loads(c.execute('select json from analytics_manifest').fetchone()[0]);now=manifest['snapshotAt']
schema={t:[r[1] for r in c.execute('pragma table_info('+t+')')] for t in ['research_events','events','research_flags']}
assert not manifest['missing']
flags={r[0] for r in c.execute('select identity from research_flags where is_test=1')}
excluded={v for v,u in c.execute('select distinct visitor,user_id from research_events') if v in flags or u in flags}
legacy=dict(c.execute("select visitor,min(created) from events where type='start' group by visitor"))
legacy_sprint=dict(c.execute("select visitor,min(created) from events where type='start' and mode='sprint' group by visitor"))
first={};first_sprint={};runs={};modes=['sprint','blitz','zen','versus','group']
for v,play,mode,at,data in c.execute("select visitor,play,mode,occurred,data from research_events where type='start' and play is not null order by occurred,received,event"):
    if v in excluded or mode not in modes or at>now:continue
    if v not in first:first[v]=(v,play)
    if mode=='sprint' and v not in first_sprint:first_sprint[v]=(v,play)
    k=(v,play)
    if first[v]!=k and first_sprint.get(v)!=k:continue
    if k not in runs:
        d=json.loads(data)
        runs[k]=dict(visitor=v,play=play,mode=mode,start=at,start_data=d,q={},qmax=0,input=None,end=None,finish=None,view=None,duplicates=0,conflicts=0)
main0=[runs[k] for k in first.values()]
main=[r for r in main0 if legacy.get(r['visitor'],r['start'])>=r['start']]
sprint0=[runs[k] for k in first_sprint.values()]
sprint=[r for r in sprint0 if legacy_sprint.get(r['visitor'],r['start'])>=r['start']]
selected={(r['visitor'],r['play']) for r in main+sprint}
c.execute('pragma temp_store=memory');c.execute('create temp table selected(visitor text,play text,primary key(visitor,play)) without rowid')
c.executemany('insert into selected values(?,?)',sorted(selected))
for v,play,typ,at,data in c.execute('select e.visitor,e.play,e.type,e.occurred,e.data from research_events e join selected s using(visitor,play) order by e.occurred,e.received,e.event'):
    if at>now:continue
    r=runs[(v,play)];d=json.loads(data)
    if typ=='first_input' and r['input'] is None:r['input']=at
    if typ in ('finish','quit') and r['end'] is None:r['end']=typ
    if typ=='finish' and r['finish'] is None:r['finish']=d
    if typ=='result_view' and r['view'] is None:r['view']=d
    if isinstance(d.get('questionNo'),int):r['qmax']=max(r['qmax'],d['questionNo'])
    for q in d.get('questions',[]):
        n=q['n']
        if n in r['q']:
            r['duplicates']+=1;r['conflicts']+=r['q'][n]!=q
        else:r['q'][n]=q
js_cases=[]
for k in selected:
    r=runs[k];f=r['finish'];r['status']=None
    if r['mode'] not in ('sprint','blitz'):r['status']='other_mode';continue
    if r['end']!='finish':r['status']='quit' if r['end']=='quit' else 'no_terminal';continue
    if r['input'] is None:r['status']='finish_without_first_input';continue
    if r['mode']=='sprint' and (f.get('sprintTier') or r['start_data'].get('sprintTier') or 1)>1:r['status']='title_hidden_tier_above_1';continue
    correct=f.get('correct');wrong=f.get('wrong')
    if not isinstance(correct,(int,float)) or not isinstance(wrong,(int,float)):r['status']='missing_counters';continue
    if correct<4:r['status']='under_4_correct';continue
    if not r['q']:r['status']='no_question_details';continue
    if set(r['q'])!=set(range(1,r['qmax']+1)) or r['conflicts']:r['status']='incomplete_or_conflicting_log';continue
    qc=collections.Counter(q['outcome'] for q in r['q'].values())
    if qc['correct']!=correct or qc['wrong']+qc['timeout']!=wrong or ('skipped' in f and qc['skip']!=f['skipped']):r['status']='counter_mismatch';continue
    duration=f.get('resultValue');duration_source='finish.resultValue'
    if not isinstance(duration,(int,float)) and r['mode']=='sprint' and r['view']:
        duration=r['view'].get('resultValue');duration_source='result_view.resultValue'
    if not isinstance(duration,(int,float)) and r['mode']=='blitz' and f.get('rules') in ('b7','b8'):
        duration=60000;duration_source='fixed_60s_blitz_rules'
    if not isinstance(duration,(int,float)) or not math.isfinite(duration) or duration<=0:r['status']='missing_duration';continue
    weight=0;logs=[];invalid=False
    for n,q in sorted(r['q'].items()):
        log=dict(correct=q['outcome']=='correct',skill=q.get('skill'),d=q.get('d'),level=q.get('level'))
        logs.append(log)
        if q['outcome']!='correct':continue
        if q.get('skill') is not None and isinstance(q.get('d'),(float,int)):weight+=.75*q['d']
        elif isinstance(q.get('level'),(int,float)) and q['level']==int(q['level']):weight+=[1,1.45,2,2.7,3.4][min(max(int(q['level']),1),5)-1]
        else:invalid=True
    if invalid:r['status']='missing_weight';continue
    rating=(weight/(duration/60000))*(correct/(correct+wrong))**2
    idx=max(i for i,t in enumerate(titles) if rating>=t['min'])
    r.update(status='classified',title_index=idx,rating=rating,duration=duration,duration_source=duration_source,
             duration_view_mismatch=bool(r['mode']=='sprint' and r['view'] and isinstance(r['view'].get('resultValue'),(int,float)) and abs(r['view']['resultValue']-duration)>1))
    js_cases.append(dict(input=dict(mode=r['mode'],correct=correct,wrong=wrong,durationMs=duration,log=logs),expected_index=idx,expected_rating=rating))
def aggregate(rs):
    accepted=[r for r in rs if r['status']=='classified'];n=len(accepted)
    bymode={m:sum(r['mode']==m for r in accepted) for m in modes}
    distribution=[]
    for i,t in enumerate(titles):
        counts=collections.Counter(r['mode'] for r in accepted if r['title_index']==i)
        count=sum(counts.values())
        distribution.append(dict(title=t['name'],min_rating=t['min'],devices=count,pct=round(100*count/n,4) if n else None,
                                 by_mode={m:dict(devices=counts[m],pct=round(100*counts[m]/bymode[m],4) if bymode[m] else None) for m in ['sprint','blitz']}))
    statuses=collections.Counter(r['status'] for r in rs)
    status_by_mode={m:dict(collections.Counter(r['status'] for r in rs if r['mode']==m)) for m in modes}
    assert sum(d['devices'] for d in distribution)==n and sum(statuses.values())==len(rs)
    return dict(first_starts=len(rs),classified=n,status=dict(statuses),status_by_mode=status_by_mode,classified_by_mode=bymode,
                result_view_observed=sum(bool(r['view']) for r in accepted),
                duration_view_mismatch=sum(r['duration_view_mismatch'] for r in accepted),
                duration_sources=dict(collections.Counter(r['duration_source'] for r in accepted)),
                start_by_mode=dict(collections.Counter(r['mode'] for r in rs)),
                start_min=min(r['start'] for r in accepted),start_max=max(r['start'] for r in accepted),distribution=distribution)
stamp=lambda at:datetime.datetime.fromtimestamp(at/1000,datetime.timezone(datetime.timedelta(hours=7))).strftime('%d/%m/%Y %H:%M:%S VN')
res=dict(snapshotAtVN=stamp(now),lastReceivedAtVN=stamp(manifest['lastReceivedAt']),schema=schema,
         scope=dict(first_recorded_devices=len(main0),legacy_predecessor_excluded=len(main0)-len(main),
                    first_sprint_recorded=len(sprint0),legacy_sprint_predecessor_excluded=len(sprint0)-len(sprint),
                    test_flag_rows=manifest['counts']['research_flags'],test_identities=len(flags),excluded_devices=len(excluded),
                    selected_play_duplicates=sum(runs[k]['duplicates'] for k in selected),selected_play_conflicts=sum(runs[k]['conflicts'] for k in selected)),
         first_game=aggregate(main),first_sprint=aggregate(sprint),
         source_commit='c2e6ebf4273cfef3f49f4a42f46fa9f9abe37c9c',source='src/engine/rank.ts',
         checks=['all 15 title rows and cohort/status partitions sum PASS','question sequence and finish counters agree for classified plays PASS'])
# Independent SQL check of first start membership, retaining all prehistory.
c.execute('create temp table excluded(visitor text primary key) without rowid');c.executemany('insert into excluded values(?)',[(v,) for v in excluded])
sqlfirst=set(c.execute("""with ranked as (select visitor,play,row_number() over(partition by visitor order by occurred,received,event) rn
from research_events where type='start' and play is not null and occurred<=? and mode in ('sprint','blitz','zen','versus','group')
and visitor not in (select visitor from excluded)) select visitor,play from ranked where rn=1""",(now,)))
assert sqlfirst==set(first.values());res['checks'].append('independent SQL earliest start membership PASS')
(OUT/'aggregate.json').write_text(json.dumps(res,ensure_ascii=False,indent=2)+'\n')
private=pathlib.Path('/private/tmp/nham-first-game-titles-rank-cases-20261031.json')
private.write_text(json.dumps(js_cases));private.chmod(0o600)
print(json.dumps(res,ensure_ascii=False,indent=2))
