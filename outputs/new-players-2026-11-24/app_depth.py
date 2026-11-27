"""Read-only app (native) D1/D3/D7 + sessions/playtime, all history up to snapshot. Aggregates only; visitor != person.
Run from hub: python3 -I outputs/new-players-2026-11-24/app_depth.py
Native = any event of the visitor declaring browser=native (same as funnel.py). QA/flag exclusion as funnel.py.
D0 = first_input day (VN). Dk counted only when day D0+k is complete (< snapshot day).
Play active time = max data.activeMs per play (0..24h). Session = plays by one visitor, gap >=30 min between play end and next start.
"""
import collections as C, datetime as dt, json, re, sqlite3, statistics
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
c=sqlite3.connect((ROOT/'work/analytics/latest.sqlite').as_uri()+'?mode=ro',uri=True)
m=json.loads(c.execute('select json from analytics_manifest').fetchone()[0]);cut=m['snapshotAt']
VN=dt.timezone(dt.timedelta(hours=7));day=lambda t:(t+7*3600000)//86400000;today=day(cut)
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
    if t=='first_input':
        first[v]=min(first.get(v,o),o);days[v].add(day(o))
    if p and t in('start','first_input','finish','heartbeat','quit'):
        x=plays.setdefault((v,p),dict(v=v,t=o,end=o,inp=False,fin=False,act=0))
        x['t']=min(x['t'],o);x['end']=max(x['end'],o);x['inp']|=t=='first_input';x['fin']|=t=='finish'
        if isinstance(a,(int,float)) and 0<=a<=86400000:x['act']=max(x['act'],a)
ok=lambda v:v in native and v not in bv
F={v:t for v,t in first.items() if ok(v)}
r=lambda n,d:dict(n=n,den=d,pct=round(100*n/d,2) if d else None)
def ret(k,lo=None):
    vs=[v for v in F if day(F[v])+k<today and (lo is None or day(F[v])>=lo)]
    return r(sum(day(F[v])+k in days[v] for v in vs),len(vs))
lo1107=day(int(dt.datetime(2026,11,7,tzinfo=VN).timestamp()*1000))
def dist(a):
    a=sorted(a);return dict(n=len(a),mean=round(statistics.mean(a),2),median=round(statistics.median(a),2),p90=round(a[int(.9*(len(a)-1))],2)) if a else dict(n=0)
def depth(lo=None):
    vp=C.defaultdict(list)
    for x in plays.values():
        if x['inp'] and ok(x['v']) and (lo is None or day(x['t'])>=lo) and day(x['t'])<today:vp[x['v']].append(x)
    sess=[];spd=C.defaultdict(int);mpd=C.defaultdict(float);pps=[]
    for v,xs in vp.items():
        xs.sort(key=lambda x:x['t']);act=cnt=0;end=None;d0=None
        for x in xs:
            mpd[v,day(x['t'])]+=x['act']/60000
            if end is None or x['t']-end>=1800000:
                if cnt:sess.append(act/60000);pps.append(cnt)
                act=cnt=0;spd[v,day(x['t'])]+=1
            act+=x['act'];cnt+=1;end=max(end or 0,x['end'])
        if cnt:sess.append(act/60000);pps.append(cnt)
    return dict(visitors=len(vp),plays=sum(len(x) for x in vp.values()),sessions=len(sess),
        sessions_per_visitor_day=dist(list(spd.values())),minutes_per_visitor_day=dist(list(mpd.values())),
        session_minutes=dist(sess),plays_per_session=dist(pps),
        total_minutes_per_visitor=dist([sum(mpd[k] for k in mpd if k[0]==v) for v in vp]))
out=dict(snapshot_vn=dt.datetime.fromtimestamp(cut/1000,VN).isoformat(),last_received_vn=dt.datetime.fromtimestamp(m['lastReceivedAt']/1000,VN).isoformat(),
    app_players=len(F),excluded_native=sum(v in native and v in bv for v in set(first)|native),
    retention_all={f'D{k}':ret(k) for k in(1,3,7)},retention_since_1107={f'D{k}':ret(k,lo1107) for k in(1,3,7)},
    depth_all=depth(),depth_since_1107=depth(lo1107),
    note='depth excludes the partial snapshot day; mixes 07/11+ app with the handful of earlier native test-like devices in all')
Path(__file__).with_name('app_depth.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(out,ensure_ascii=False,indent=1))
