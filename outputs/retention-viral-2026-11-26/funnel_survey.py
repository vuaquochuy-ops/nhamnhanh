"""Read-only: admin 'Phễu người mới' + 'Khảo sát A' replicated from snapshot, plus survey answers since 20/11.
Run from hub: python3 -I outputs/retention-viral-2026-11-26/funnel_survey.py
Mirrors server/research.ts summarize() at production 0152d0f:
 p.first = first research_event of visitor; loaded = has 'visit'; interacted = 'interaction'; entered = 'first_input';
 started = plays with 'start'; finished = play with finish; replayed = a start after first finish;
 returned = start on >=2 VN days; mature = first start day + 7d <= until; threeDays = >=3 start days within first 7.
Exclusion 'admin' = research_flags is_test (visitor or account) like the page; 'strict' also drops private QA list.
Free-text notes go only to work/analytics (private), never to this folder.
"""
import collections as C, datetime as dt, json, re, sqlite3
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
db=sqlite3.connect((ROOT/'work/analytics/latest.sqlite').as_uri()+'?mode=ro',uri=True)
m=json.loads(db.execute('select json from analytics_manifest').fetchone()[0]);cut=m['snapshotAt']
VN=dt.timezone(dt.timedelta(hours=7));DAY=86400000;H=3600000
day=lambda t:(t+7*H)//DAY
SINCE=int(dt.datetime(2026,11,20,tzinfo=VN).timestamp()*1000)
flags={r[0] for r in db.execute('select identity from research_flags where is_test=1')}
qa=flags|set(re.findall(r'\b[0-9a-f]{32}\b',(ROOT/'work/analytics/qa-test-identities.txt').read_text()))
exA=set(flags);exS=set(qa)
P={}
q="""select visitor,user_id,type,occurred,play,
case when type in ('visit','start','first_input','finish') then json_extract(data,'$.browser') end
from research_events where occurred<=? order by occurred,event"""
for v,u,t,o,p,b in db.execute(q,(cut,)):
    if not v:continue
    if u in flags or v in flags:exA.add(v)
    if u in qa or v in qa:exS.add(v)
    z=P.get(v)
    if z is None:z=P[v]=dict(first=o,users=set(),types=set(),plays={},days=set(),native=False)
    if u:z['users'].add(u)
    z['types'].add(t)
    if b=='native':z['native']=True
    if p:
        x=z['plays'].setdefault(p,[None,None])
        if t=='start':x[0]=o;z['days'].add(day(o))
        elif t=='finish':x[1]=o
print('scan done',flush=True)
prof=db.execute('select visitor,user_id,age,motive,submitted from research_surveys where submitted is not null and submitted<=?',(cut,)).fetchall()
pv=set(r[0] for r in prof);pu=set(r[1] for r in prof if r[1])
def summ(zs):
    out=C.Counter()
    for z in zs:
        plays=[x for x in z['plays'].values() if x[0] is not None]
        out['visitors']+=1;out['loaded']+='visit' in z['types'];out['interacted']+='interaction' in z['types']
        out['entered']+='first_input' in z['types'];out['started']+=bool(plays)
        out['finished']+=any(x[1] is not None for x in plays)
        fins=[x[1] for x in plays if x[1] is not None]
        out['replayed']+=bool(fins) and any(x[0]>min(fins) for x in plays)
        out['returned']+=len(z['days'])>=2
        if plays:
            fd=day(min(x[0] for x in plays))
            mature=cut>=((fd*DAY)-7*H)+7*DAY
            out['mature']+=mature
            out['threeDays']+=mature and len([d for d in z['days'] if 0<=d-fd<7])>=3
        out['surveySeen']+='survey_seen' in z['types'];out['surveySkipped']+='survey_skip' in z['types']
        out['surveyAnswered']+=(z['v'] in pv) or bool(z['users']&pu)
    return dict(out)
for v,z in P.items():z['v']=v
res=dict(snapshotAtVN=dt.datetime.fromtimestamp(cut/1000,VN).isoformat(),lastReceivedAtVN=dt.datetime.fromtimestamp(m['lastReceivedAt']/1000,VN).isoformat(),funnel={})
for ex_name,ex in(('admin',exA),('strict',exS)):
    for win,lo in(('all_history',0),('from_20_11',SINCE)):
        zs=[z for v,z in P.items() if v not in ex and lo<=z['first']<=cut]
        res['funnel'][f'{ex_name}.{win}']=dict(all=summ(zs),app=summ([z for z in zs if z['native']]),web=summ([z for z in zs if not z['native']]))
# Survey answers submitted since 20/11 (strict exclusion), aggregates only.
ok=lambda v,u:v not in exS and (u is None or u not in qa)
A=[r for r in prof if r[4]>=SINCE and ok(r[0],r[1])]
res['surveyA_since_20_11']=dict(answers=len(A),age=dict(C.Counter(r[2] or 'unanswered' for r in A)),motive=dict(C.Counter(r[3] or 'unanswered' for r in A)),
    by_day=dict(sorted(C.Counter(dt.datetime.fromtimestamp(r[4]/1000,VN).date().isoformat() for r in A).items())))
R=[r for r in db.execute('select visitor,user_id,mode,reason,note,seen,skipped,submitted,opened from research_return_surveys where opened>=? and opened<=?',(SINCE,cut)) if ok(r[0],r[1])]
res['return_survey_since_20_11']=dict(opened=len(R),seen=sum(r[5] is not None for r in R),skipped=sum(r[6] is not None for r in R),
    submitted=sum(r[7] is not None for r in R),reasons=dict(C.Counter(r[3] for r in R if r[7] is not None)),
    by_mode=dict(C.Counter(r[2] for r in R if r[7] is not None)),with_note=sum(bool((r[4] or '').strip()) for r in R if r[7] is not None))
M=[r for r in db.execute('select visitor,user_id,mode,age,motive,fun,difficulty,input,replay,note,submitted from research_survey_manual where submitted>=? and submitted<=?',(SINCE,cut)) if ok(r[0],r[1])]
avg=lambda i:round(sum(r[i] for r in M if r[i] is not None)/max(1,sum(r[i] is not None for r in M)),2)
res['manual_survey_since_20_11']=dict(submitted=len(M),mode=dict(C.Counter(r[2] for r in M)),age=dict(C.Counter(r[3] or 'unanswered' for r in M)),
    motive=dict(C.Counter(r[4] or 'unanswered' for r in M)),fun_avg=avg(5),difficulty_avg=avg(6),input_avg=avg(7),replay_avg=avg(8),
    dist={k:dict(C.Counter(r[i] for r in M)) for k,i in(('fun',5),('difficulty',6),('input',7),('replay',8))},with_note=sum(bool((r[9] or '').strip()) for r in M))
F=[r for r in db.execute('select visitor,user_id,mode,message,created from research_feedback where created>=?',(SINCE,)) if ok(r[0],r[1])]
res['feedback_since_20_11']=len(F)
Path(__file__).with_name('funnel_survey.json').write_text(json.dumps(res,ensure_ascii=False,indent=1)+'\n')
# Private free text (no IDs) for Huy to read locally.
priv=ROOT/'work/analytics/survey-notes-20261120-20261126.md'
lines=['# Ghi chú tự do khảo sát từ 20/11 (riêng tư, không đưa vào Git)\n']
for r in sorted(R,key=lambda r:r[7] or 0):
    if r[7] is not None and (r[4] or '').strip():lines.append(f"- quay lại · {dt.datetime.fromtimestamp(r[7]/1000,VN):%d/%m %H:%M} · {r[2]} · {r[3]}: {r[4].strip()}")
for r in sorted(M,key=lambda r:r[10]):
    if (r[9] or '').strip():lines.append(f"- sau ván · {dt.datetime.fromtimestamp(r[10]/1000,VN):%d/%m %H:%M} · {r[2]} · vui {r[5]} khó {r[6]}: {r[9].strip()}")
for r in F:lines.append(f"- góp ý · {dt.datetime.fromtimestamp(r[4]/1000,VN):%d/%m %H:%M} · {r[2]}: {(r[3] or '').strip()}")
priv.write_text('\n'.join(lines)+'\n');priv.chmod(0o600)
print(json.dumps(res,ensure_ascii=False,indent=1))
