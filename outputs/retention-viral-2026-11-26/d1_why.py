"""Read-only: why app D1 differs by cohort (14/11 vs 15/11 vs 18-24/11). Aggregates only.
Run from hub: python3 -I outputs/retention-viral-2026-11-26/d1_why.py
Definition (Huy 26/11): active = game first_input or hoc_hanh_start. App new device = first active day D0 in window, visitor ever browser=native, QA excluded (as analyze.py).
"""
import collections as C, datetime as dt, json, re, sqlite3
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
db=sqlite3.connect((ROOT/'work/analytics/latest.sqlite').as_uri()+'?mode=ro',uri=True)
m=json.loads(db.execute('select json from analytics_manifest').fetchone()[0]);cut=m['snapshotAt']
VN=dt.timezone(dt.timedelta(hours=7));DAY=86400000;H=3600000
day=lambda t:(t+7*H)//DAY;today=day(cut)
date=lambda d:(dt.date(1970,1,1)+dt.timedelta(days=d)).isoformat()
dd=lambda y,mo,d:day(int(dt.datetime(y,mo,d,tzinfo=VN).timestamp()*1000))
LO=dd(2026,11,7);T0=(LO*DAY)-7*H
bad={r[0] for r in db.execute('select identity from research_flags where is_test=1')}
bad|=set(re.findall(r'\b[0-9a-f]{32}\b',(ROOT/'work/analytics/qa-test-identities.txt').read_text()))
bv=set(bad);native=set();webseen=set();first={};fdays=C.defaultdict(set);hdays=C.defaultdict(set);anyday=C.defaultdict(set)
firstseen={};acct=C.defaultdict(set);acct_web_first={}
plays={};fi_info={};htimes=C.defaultdict(list)
q="""select visitor,user_id,type,mode,occurred,play,
case when type in ('first_input','finish','heartbeat','quit') then json_extract(data,'$.activeMs') end,
json_extract(data,'$.browser'),
case when type='first_input' then json_extract(data,'$.app')||'|'||coalesce(json_extract(data,'$.auth'),'')||'|'||coalesce(json_extract(data,'$.layout'),'')||'|'||coalesce(json_extract(data,'$.origin'),'') end
from research_events where received<=? and occurred<=?"""
for v,u,t,mode,o,p,a,b,info in db.execute(q,(cut,cut)):
    if not v:continue
    if u in bad:bv.add(v)
    if b=='native':native.add(v)
    elif b:webseen.add(v)
    if u:
        acct[v].add(u)
        if b and b!='native':acct_web_first[u]=min(acct_web_first.get(u,o),o)
    firstseen[v]=min(firstseen.get(v,o),o)
    d=day(o);anyday[v].add(d)
    if t=='first_input':
        if o<first.get(v,cut+1):first[v]=o;fi_info[v]=(mode,info)
        fdays[v].add(d)
    elif t=='hoc_hanh_start':hdays[v].add(d);htimes[v].append(o)
    if o>=T0 and p and t in('first_input','finish','heartbeat','quit'):
        x=plays.setdefault((v,p),dict(t=o,act=0,inp=False,fin=False,mode=mode))
        x['t']=min(x['t'],o);x['inp']|=t=='first_input';x['fin']|=t=='finish'
        if isinstance(a,(int,float)) and 0<=a<=DAY:x['act']=max(x['act'],a)
print('scan done',flush=True)
pv=C.defaultdict(list)
for (v,p),x in plays.items():
    if x['inp']:pv[v].append(x)
rows=[]
for v in set(first)|set(htimes):
    if v in bv or v not in native:continue
    t=min([first.get(v,cut+1)]+htimes[v]);d0=day(t)
    ret=[x['t'] for x in pv[v]]+htimes[v]
    if not(LO<=d0<=today-2):continue
    x0=[x for x in pv[v] if day(x['t'])==d0]
    mode,info=fi_info.get(v,('hoc_hanh',None));app,auth,layout,origin=(info or '|||').split('|')[:4]
    hour=((t+7*H)%DAY)//H
    rows.append(dict(d0=d0,hour=hour,wd=(dt.date(1970,1,1)+dt.timedelta(days=d0)).weekday(),
        plays0=len(x0),fin0=sum(x['fin'] for x in x0),min0=sum(x['act'] for x in x0)/60000,
        modes0=len({x['mode'] for x in x0}),firstmode=mode,app=app,auth=auth,layout=layout,
        hoc0=d0 in hdays[v],
        webprior=any(acct_web_first.get(u,cut+1)<t for u in acct[v]) or v in webseen,
        open_to_input_h=(t-firstseen[v])/H,
        D1=d0+1 in fdays[v] or d0+1 in hdays[v],D1_game_only=d0+1 in fdays[v],D1_incl_hoc=d0+1 in fdays[v] or d0+1 in hdays[v],D1_any_open=d0+1 in anyday[v],
        R24_48=any(t+24*H<=x<t+48*H for x in ret),
        R7d=(any(t+7*24*H<=x<t+8*24*H for x in ret)) if t+8*24*H<=cut else None,
        Rany1_7=(any(t+24*H<=x<t+8*24*H for x in ret)) if t+8*24*H<=cut else None,
        D3=(d0+3 in fdays[v] or d0+3 in hdays[v]) if d0+3<today else None))
G={'14/11':(dd(2026,11,14),)*2,'15/11':(dd(2026,11,15),)*2,'16-17/11':(dd(2026,11,16),dd(2026,11,17)),'18-24/11':(dd(2026,11,18),dd(2026,11,24)),'07-13/11':(dd(2026,11,7),dd(2026,11,13))}
grp=lambda r:next((g for g,(a,b) in G.items() if a<=r['d0']<=b),None)
pct=lambda xs:round(100*sum(xs)/len(xs),1) if xs else None
def med(a):
    a=sorted(a);return round(a[len(a)//2],1) if a else None
out=dict(snapshotAtVN=dt.datetime.fromtimestamp(cut/1000,VN).isoformat(),groups={})
def bucket(name,f):
    res={}
    for g in G:
        rs=[r for r in rows if grp(r)==g];cnt=C.defaultdict(list)
        for r in rs:cnt[f(r)].append(r['D1'])
        res[g]={str(k):dict(n=len(v),share=round(100*len(v)/len(rs),1),D1=pct(v)) for k,v in sorted(cnt.items(),key=lambda kv:str(kv[0]))}
    out.setdefault('by',{})[name]=res
for g in G:
    rs=[r for r in rows if grp(r)==g]
    out['groups'][g]=dict(n=len(rs),D1=pct([r['D1'] for r in rs]),D1_game_only=pct([r['D1_game_only'] for r in rs]),D1_incl_hoc=pct([r['D1_incl_hoc'] for r in rs]),
        D1_any_open=pct([r['D1_any_open'] for r in rs]),R24_48=pct([r['R24_48'] for r in rs]),
        D3=pct([r['D3'] for r in rs if r['D3'] is not None]),
        R7d_24h=pct([r['R7d'] for r in rs if r['R7d'] is not None]),
        return_any_24h_to_8d=pct([r['Rany1_7'] for r in rs if r['Rany1_7'] is not None]),
        plays0_median=med([r['plays0'] for r in rs]),min0_median=med([r['min0'] for r in rs]),
        fin0_ge1=pct([r['fin0']>=1 for r in rs]),plays0_ge5=pct([r['plays0']>=5 for r in rs]),
        hoc0=pct([r['hoc0'] for r in rs]),webprior=pct([r['webprior'] for r in rs]),
        account=pct([r['auth']=='account' for r in rs]),late_hour_21plus=pct([r['hour']>=21 for r in rs]))
pb=lambda r:'0' if r['plays0']==0 else '1' if r['plays0']==1 else '2-4' if r['plays0']<5 else '5-9' if r['plays0']<10 else '10+'
hb=lambda r:'00-05' if r['hour']<6 else '06-11' if r['hour']<12 else '12-17' if r['hour']<18 else '18-20' if r['hour']<21 else '21-23'
bucket('plays_day0',pb);bucket('hour_first_input',hb);bucket('first_mode',lambda r:r['firstmode'])
bucket('hoc_day0',lambda r:r['hoc0']);bucket('web_prior',lambda r:r['webprior']);bucket('auth',lambda r:r['auth'])
bucket('app_bundle',lambda r:r['app']);bucket('layout',lambda r:r['layout'])
# Standardize: D1 expected if each group had 14/11's mix of plays_day0 x hour bucket
ref=[r for r in rows if grp(r)=='14/11'];refmix=C.Counter((pb(r),hb(r)) for r in ref)
std={}
for g in G:
    rs=[r for r in rows if grp(r)==g];cell=C.defaultdict(list)
    for r in rs:cell[pb(r),hb(r)].append(r['D1'])
    num=den=0
    for k,w in refmix.items():
        if cell[k]:num+=w*sum(cell[k])/len(cell[k]);den+=w
    std[g]=round(100*num/den,1) if den else None
out['D1_standardized_to_14_11_mix_plays_x_hour']=std
# Day-level: D1 vs weekday of return day
out['per_day']=[dict(d0=date(d),wd_D1=(dt.date(1970,1,1)+dt.timedelta(days=d+1)).strftime('%a'),n=len(rs),D1=pct([r['D1'] for r in rs]),
    D1_incl_hoc=pct([r['D1_incl_hoc'] for r in rs]),plays0_med=med([r['plays0'] for r in rs]),plays0_ge5=pct([r['plays0']>=5 for r in rs]),
    late21=pct([r['hour']>=21 for r in rs]),webprior=pct([r['webprior'] for r in rs]))
    for d in range(LO,today-1) for rs in [[r for r in rows if r['d0']==d]] if rs]
Path(__file__).with_name('d1_why.json').write_text(json.dumps(out,ensure_ascii=False,indent=1)+'\n')
print(json.dumps(out,ensure_ascii=False,indent=1))
