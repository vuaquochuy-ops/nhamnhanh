"""Read-only numbers for the Voodoo deck refresh, same snapshot as app_depth.py. Aggregates only; visitor != person.
Run from hub: python3 -I outputs/new-players-2026-11-24/deck_numbers.py
Segments: app = any event browser=native; web = rest. QA exclusion as funnel.py. D0 = first_input day (VN); Dk only if D0+k < snapshot day.
Depth: plays of cohort-free all history to the day before snapshot; session gap >=30 min; minutes = max activeMs per play.
"""
import collections as C, datetime as dt, json, re, sqlite3, statistics
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
c=sqlite3.connect((ROOT/'work/analytics/latest.sqlite').as_uri()+'?mode=ro',uri=True)
m=json.loads(c.execute('select json from analytics_manifest').fetchone()[0]);cut=m['snapshotAt']
VN=dt.timezone(dt.timedelta(hours=7));day=lambda t:(t+7*3600000)//86400000;today=day(cut)
dd=lambda y,mo,d:day(int(dt.datetime(y,mo,d,tzinfo=VN).timestamp()*1000))
bad={r[0] for r in c.execute('select identity from research_flags where is_test=1')}
bad|=set(re.findall(r'\b[0-9a-f]{32}\b',(ROOT/'work/analytics/qa-test-identities.txt').read_text()))
bv=set(bad);native=set();first={};days=C.defaultdict(set);plays={}
q="""select visitor,user_id,type,occurred,play,json_extract(data,'$.activeMs'),
case when type in ('visit','start','first_input','finish','hoc_hanh_start','hoc_hanh_finish') then json_extract(data,'$.browser') end
from research_events where received<=? and occurred<=?"""
for v,u,t,o,p,a,b in c.execute(q,(cut,cut)):
    if not v:continue
    if u in bad:bv.add(v)
    if b=='native':native.add(v)
    if t=='first_input':first[v]=min(first.get(v,o),o);days[v].add(day(o))
    if p and t in('start','first_input','finish','heartbeat','quit'):
        x=plays.setdefault((v,p),dict(v=v,t=o,end=o,inp=False,fin=False,act=0))
        x['t']=min(x['t'],o);x['end']=max(x['end'],o);x['inp']|=t=='first_input';x['fin']|=t=='finish'
        if isinstance(a,(int,float)) and 0<=a<=86400000:x['act']=max(x['act'],a)
r=lambda n,d:dict(n=n,den=d,pct=round(100*n/d,2) if d else None)
def dist(a):
    a=sorted(a);return dict(n=len(a),mean=round(statistics.mean(a),2),median=round(statistics.median(a),2)) if a else dict(n=0)
cohorts={'c710':(dd(2026,11,7),dd(2026,11,10)),'c1415':(dd(2026,11,14),dd(2026,11,15)),'all':(0,10**9)}
out=dict(snapshot_vn=dt.datetime.fromtimestamp(cut/1000,VN).isoformat(),last_received_vn=dt.datetime.fromtimestamp(m['lastReceivedAt']/1000,VN).isoformat())
for seg in('app','web'):
    ok=(lambda v:v in native and v not in bv) if seg=='app' else (lambda v:v not in native and v not in bv)
    F={v:t for v,t in first.items() if ok(v)}
    o={'players':len(F),'retention':{},'days_in_first7':{}}
    for name,(lo,hi) in cohorts.items():
        o['retention'][name]={}
        for k in(1,2,3,5,7):
            vs=[v for v in F if lo<=day(F[v])<=hi and day(F[v])+k<today]
            o['retention'][name][f'D{k}']=r(sum(day(F[v])+k in days[v] for v in vs),len(vs))
    vs=[v for v in F if cohorts['c710'][0]<=day(F[v])<=cohorts['c710'][1] and day(F[v])+6<today]
    o['days_in_first7']=dist([sum(day(F[v])+i in days[v] for i in range(7)) for v in vs])
    vp=C.defaultdict(list)
    for x in plays.values():
        if x['inp'] and ok(x['v']) and day(x['t'])<today:vp[x['v']].append(x)
    sess=[];spd=C.defaultdict(int);mpd=C.defaultdict(float);pps=[]
    for v,xs in vp.items():
        xs.sort(key=lambda x:x['t']);act=cnt=0;end=None
        for x in xs:
            mpd[v,day(x['t'])]+=x['act']/60000
            if end is None or x['t']-end>=1800000:
                if cnt:sess.append(act/60000);pps.append(cnt)
                act=cnt=0;spd[v,day(x['t'])]+=1
            act+=x['act'];cnt+=1;end=max(end or 0,x['end'])
        if cnt:sess.append(act/60000);pps.append(cnt)
    o['depth']=dict(visitors=len(vp),plays=sum(len(x) for x in vp.values()),sessions=len(sess),
        sessions_per_visitor_day=dist(list(spd.values())),minutes_per_visitor_day=dist(list(mpd.values())),
        session_minutes=dist(sess),plays_per_session=dist(pps))
    out[seg]=o
fj=json.load(open(Path(__file__).with_name('funnel.json')))
for seg in('app','web'):
    out[seg]['funnel']=fj[seg]['funnel'];out[seg]['day0']=fj[seg]['day0'];out[seg]['seen']=fj[seg]['seen']
    out[seg]['daily_new']={x['day']:x['new_players'] for x in fj[seg]['cohorts']}
Path(__file__).with_name('deck_numbers.json').write_text(json.dumps(out,ensure_ascii=False,indent=1)+'\n')
for seg in('app','web'):
    o=out[seg];print(seg,o['players'],json.dumps(o['retention']['c710']),json.dumps(o['retention']['c1415']),json.dumps(o['retention']['all']),o['days_in_first7'],json.dumps(o['depth']),json.dumps(o['funnel']),json.dumps(o['day0']),sep='\n',end='\n\n')
