"""Read-only: new players (first first_input ever, VN days 06-12/11) by arrival source. Aggregates only; visitor != person."""
import sqlite3,json,re,datetime as dt,collections
from pathlib import Path
R=Path(__file__).resolve().parents[2]
c=sqlite3.connect((R/'work/analytics/latest.sqlite').as_uri()+'?mode=ro',uri=True)
m=json.loads(c.execute('select json from analytics_manifest').fetchone()[0]);cut=m['snapshotAt']
VN=dt.timezone(dt.timedelta(hours=7));D=lambda t:dt.datetime.fromtimestamp(t/1000,VN).date()
W0,W1=dt.date(2026,11,6),dt.date(2026,11,12)
qa={r[0] for r in c.execute('select identity from research_flags where is_test=1')}
qa.update(re.findall(r'\b[0-9a-f]{32}\b',(R/'work/analytics/qa-test-identities.txt').read_text()))
first={};fmode={};native={};days=collections.defaultdict(set);bad=set();src=collections.defaultdict(list)
for v,u,t,o,mode,s,b in c.execute("select visitor,user_id,type,occurred,mode,source,json_extract(data,'$.browser') from research_events where received<=? and occurred<=?",(cut,cut)):
    if not v:continue
    if u in qa or v in qa:bad.add(v)
    if t=='first_input':
        days[v].add(D(o))
        if v not in first or o<first[v]:first[v]=o;fmode[v]=mode;native[v]=(b=='native')
    if s and s!='{}':
        try:j=json.loads(s)
        except:continue
        k=j.get('medium') or ('link:'+j['link'][:6] if 'link' in j else None)
        if k:src[v].append((o,k))
rows=[v for v,o in first.items() if v not in bad and W0<=D(o)<=W1]
def cls(v):
    # earliest tagged source from 1 day before first input to end of first day
    f=first[v];ks=[k for o,k in src.get(v,[]) if f-86400000<=o<=f+86400000]
    if any('invite' in k for k in ks):return 'friend:'+[k for k in ks if 'invite' in k][0]
    if any(k.startswith('link:thread') for k in ks):return 'threads-link'
    if any(k.startswith('link:') for k in ks):return 'other-link'
    return 'none'
out=dict(snapshot_vn=dt.datetime.fromtimestamp(cut/1000,VN).isoformat(),window=[str(W0),str(W1)],new_players=len(rows),by_segment={})
for seg,f in(('all',lambda v:True),('web',lambda v:not native[v]),('native',lambda v:native[v])):
    vs=[v for v in rows if f(v)];cn=collections.Counter(cls(v) for v in vs)
    d1=collections.defaultdict(lambda:[0,0])
    for v in vs:
        k=cls(v)
        if (dt.date(2026,11,13)-D(first[v])).days>=2:
            d1[k][0]+=1;d1[k][1]+=D(first[v])+dt.timedelta(days=1) in days[v]
    out['by_segment'][seg]=dict(n=len(vs),source=dict(cn),first_mode=dict(collections.Counter(fmode[v] for v in vs)),
        d1={k:dict(n=a,ret=b,pct=round(100*b/a,1) if a else None) for k,(a,b) in d1.items()})
print(json.dumps(out,ensure_ascii=False,indent=1))
