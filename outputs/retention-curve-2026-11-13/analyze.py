"""Đường rơi D0->D7 theo nhóm. Chỉ đọc SQLite, in aggregate (không ID).
Dùng: python3 -I analyze.py <latest.sqlite> <snapshotAt_ms> [ngày cohort YYYY-MM-DD, mặc định 2026-10-14] > results.json
Quy ước giống outputs/behavior-dropoff-2026-11-13: neo = ngày VN có first_input đầu tiên (>=14/10);
Dk = có first_input ở ngày d0+k (ngày VN); chỉ tính cohort đã qua trọn ngày d0+k; loại research_flags + qa-test-identities.
Đơn vị: visitor (!= người)."""
import sqlite3, json, sys, collections, datetime as dt
from pathlib import Path
VN = dt.timezone(dt.timedelta(hours=7))
day = lambda ms: dt.datetime.fromtimestamp(ms/1000, VN).date()
dbp = Path(sys.argv[1]).resolve(); snap = int(sys.argv[2]); today = day(snap)
db = sqlite3.connect(dbp.as_uri()+'?mode=ro', uri=True)
bad = {r[0] for r in db.execute('select identity from research_flags where is_test=1')}
try: bad |= {l.strip() for l in open(dbp.parent/'qa-test-identities.txt') if l.strip() and not l.startswith('#')}
except Exception: pass
cs = sys.argv[3] if len(sys.argv)>3 else '2026-10-14'  # ngày bắt đầu cohort (VN); trường browser chỉ có từ 15/10 -> phân nhóm theo browser nên dùng 2026-10-16
START = int(dt.datetime.fromisoformat(cs).replace(tzinfo=VN).timestamp()*1000)
q = """select visitor,user_id,type,mode,occurred,device,source,json_extract(data,'$.browser'),json_extract(data,'$.wrong')
from research_events where type in ('first_input','start','finish') and visitor is not null order by visitor,occurred"""
V = collections.defaultdict(list)
for r in db.execute(q):
    if r[0] in bad or (r[1] and r[1] in bad): continue
    V[r[0]].append(r)
def channel(src):
    try: s = json.loads(src) if src else {}
    except Exception: s = {}
    if s.get('link'): return 'link:'+str(s['link'])[:20]
    if s.get('source'): return 'src:'+str(s['source'])[:12]+'/'+str(s.get('medium',''))[:14]
    h = s.get('host')
    if h == 'app': return 'app'
    if h: return 'host:'+h
    return '(không nhãn)'
P = []
for v, ev in V.items():
    fi = [e for e in ev if e[2]=='first_input']
    if not fi or fi[0][4] < START: continue
    br = next((e[7] for e in fi if e[7]), None) or 'unknown'
    d0 = day(fi[0][4]); days = {day(e[4]) for e in fi}
    st = [e for e in ev if e[2]=='start']
    n0 = sum(1 for e in ev if e[2]=='finish' and day(e[4])==d0)
    P.append(dict(d0=d0, days=days, web=(br!='native'), br=br, dev=fi[0][5] or '?', ch=channel(fi[0][6]),
                  mode=st[0][3] if st else '(chưa start)', n0=n0))
pct = lambda a,n: None if not n else round(100*a/n,1)
def ret(ps,k):
    el=[p for p in ps if (today-p['d0']).days>=k+1]
    return dict(n=len(el), pct=pct(sum(1 for p in el if p['d0']+dt.timedelta(days=k) in p['days']),len(el)))
def row(ps):
    d = {f'D{k}': ret(ps,k) for k in (1,2,3,5,7)}
    # đã trải nghiệm đủ (>=2 ván xong ngày đầu) và D1 có điều kiện
    d['n_total']=len(ps)
    d['finish>=1_d0']=pct(sum(1 for p in ps if p['n0']>=1),len(ps))
    d['finish>=2_d0']=pct(sum(1 for p in ps if p['n0']>=2),len(ps))
    d['D1_if_finish>=2']=ret([p for p in ps if p['n0']>=2],1)
    d['D1_if_finish<2']=ret([p for p in ps if p['n0']<2],1)
    return d
def table(key, ps, minn=150):
    g = collections.defaultdict(list)
    for p in ps: g[key(p)].append(p)
    return {k: row(x) for k,x in sorted(g.items(), key=lambda kv:-len(kv[1])) if len(x)>=minn}
out = dict(snapshotVN=str(dt.datetime.fromtimestamp(snap/1000, VN)), badExcluded=len(bad))
for name, ps in (('web',[p for p in P if p['web']]),('native',[p for p in P if not p['web']])):
    R = dict(all=row(ps))
    R['by_browser']=table(lambda p:p['br'],ps)
    R['by_device']=table(lambda p:p['dev'],ps)
    R['by_first_mode']=table(lambda p:p['mode'],ps)
    R['by_channel']=table(lambda p:p['ch'],ps,300)
    R['by_day0_finishes']=table(lambda p:min(p['n0'],6),ps,50)
    R['by_channel_x_browser']=table(lambda p:p['ch']+' | '+(p['br'] if p['br'] in ('chrome','safari','other','unknown') else 'khác'),ps,200)
    R['by_cohort_week']=table(lambda p:str(p['d0']-dt.timedelta(days=p['d0'].weekday())),ps,100)
    out[name]=R
print(json.dumps(out,ensure_ascii=False,indent=1,default=str))
