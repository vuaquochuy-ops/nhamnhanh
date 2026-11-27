"""Read-only: DAU, new players, D1/D7/D30, play depth, new players pulled in by 1v1/group.
Run from hub: python3 -I outputs/retention-viral-2026-11-26/analyze.py
Unit = visitor/device (not person). Aggregates only; no identifiers written.
Definitions follow outputs/new-players-2026-11-24 (funnel.py, deck_numbers.py) and funnel-dau-2026-11-20/dau.py:
- app = any event browser=native; web = rest. QA = research_flags.is_test + private QA list; exclude whole visitor.
- active day = first_input (any game mode) or hoc_hanh_start on VN day (Huy 26/11). DAU, new player (first-ever active day)
  and Dk (active on exactly D0+k; only cohorts with D0+k < snapshot day) all use it.
- Depth: session gap >=30 min; minutes = max activeMs per play (plays with first_input).
- 1v1 human match = versusMatch id seen in first_input of >=2 visitors (ranked vs Máy has 1). Group = groupSession with >=2 visitors.
- Old player = first_input on an earlier VN day than the new player's D0.
"""
import collections as C, datetime as dt, json, re, sqlite3, statistics
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
db=sqlite3.connect((ROOT/'work/analytics/latest.sqlite').as_uri()+'?mode=ro',uri=True)
m=json.loads(db.execute('select json from analytics_manifest').fetchone()[0]);assert m['missing']==[]
cut=m['snapshotAt'];VN=dt.timezone(dt.timedelta(hours=7));DAY=86400000
day=lambda t:(t+7*3600000)//DAY;today=day(cut)
date=lambda d:(dt.date(1970,1,1)+dt.timedelta(days=d)).isoformat()
dd=lambda y,mo,d:day(int(dt.datetime(y,mo,d,tzinfo=VN).timestamp()*1000))
bad={r[0] for r in db.execute('select identity from research_flags where is_test=1')}
bad|=set(re.findall(r'\b[0-9a-f]{32}\b',(ROOT/'work/analytics/qa-test-identities.txt').read_text()))
bv=set(bad);native=set();first={};hfirst={};days=C.defaultdict(set);hoc=C.defaultdict(set);seen={};seen_src={}
fi=[]  # (visitor, occurred, mode, match, groupSession, medium)
plays={};DEPTH_LO=today-8
shares=C.defaultdict(set)  # day -> visitors who shared/copied invite
q="""select visitor,user_id,type,mode,occurred,play,source,
case when type in ('first_input','start','finish','heartbeat','quit') then json_extract(data,'$.activeMs') end,
case when type in ('visit','start','first_input','finish','hoc_hanh_start','hoc_hanh_finish') then json_extract(data,'$.browser') end,
case when type='first_input' then coalesce(json_extract(data,'$.versusMatch'),json_extract(data,'$.groupSession')) end,
case when type='versus_invite' then json_extract(data,'$.action') end,
case when type='group_flow' then json_extract(data,'$.groupAction') end
from research_events where received<=? and occurred<=?"""
for v,u,t,mode,o,p,src,a,b,mid,va,ga in db.execute(q,(cut,cut)):
    if not v:continue
    if u in bad:bv.add(v)
    if b=='native':native.add(v)
    if v not in seen or o<seen[v]:seen[v]=o;seen_src[v]=src
    d=day(o)
    if t=='first_input':
        first[v]=min(first.get(v,o),o);days[v].add(d)
        med=None
        if src and 'medium' in src:
            try:med=json.loads(src).get('medium')
            except Exception:pass
        fi.append((v,o,mode,mid,med))
    elif t=='hoc_hanh_start':hoc[v].add(d);hfirst[v]=min(hfirst.get(v,o),o)
    elif t=='versus_invite' and va in('invite_share','invite_copy_link','invite_copy_code','invite_shared'):shares['versus',d].add(v)
    elif t=='group_flow' and ga in('invite_copy','invite_share','invite_shared'):shares['group',d].add(v)
    if p and d>=DEPTH_LO and t in('start','first_input','finish','heartbeat','quit'):
        x=plays.setdefault((v,p),dict(v=v,t=o,end=o,inp=False,act=0))
        x['t']=min(x['t'],o);x['end']=max(x['end'],o);x['inp']|=t=='first_input'
        if isinstance(a,(int,float)) and 0<=a<=DAY:x['act']=max(x['act'],a)
print('scan done',flush=True)
ok=lambda v:v not in bv
plat=lambda v:'app' if v in native else 'web'
r=lambda n,d:dict(n=n,den=d,pct=round(100*n/d,2) if d else None)
def dist(a):
    a=sorted(a)
    return dict(n=len(a),mean=round(statistics.mean(a),2),median=round(statistics.median(a),2),p90=round(a[int(.9*(len(a)-1))],2)) if a else dict(n=0)
# Definition (Huy 26/11): active = game first_input OR hoc_hanh_start. New player = first active day; Dk = active on D0+k.
GF={v:t for v,t in first.items() if ok(v)}  # first game input
F={v:min(first.get(v,cut+1),hfirst.get(v,cut+1)) for v in set(first)|set(hfirst) if ok(v)}
for v,ds in hoc.items():days[v]|=ds
out=dict(snapshotAtVN=dt.datetime.fromtimestamp(cut/1000,VN).isoformat(),lastReceivedAtVN=dt.datetime.fromtimestamp(m['lastReceivedAt']/1000,VN).isoformat(),
    qaIdentities=len(bad),excludedVisitors=sum(v in bv for v in seen))
# 1. Daily DAU / new players / WAU / MAU
act=C.defaultdict(set)
for v in set(days)|set(hoc):
    if ok(v):
        for d in days[v]|hoc[v]:act[d].add(v)
daily=[]
for d in range(today-14,today+1):
    row=dict(day=date(d),partial=d==today)
    for s in('app','web'):
        row[s+'_dau']=sum(plat(v)==s for v in act[d])
        row[s+'_new']=sum(plat(v)==s and day(t)==d for v,t in F.items())
    row['dau']=row['app_dau']+row['web_dau'];row['new']=row['app_new']+row['web_new']
    wau=set().union(*(act[x] for x in range(d-6,d+1)));mau=set().union(*(act[x] for x in range(d-29,d+1)))
    row['wau']=len(wau);row['mau']=len(mau)
    row['returning']=row['dau']-row['new']
    daily.append(row)
out['daily']=daily
# 2. Retention
def ret(seg,k,lo,hi):
    vs=[v for v,t in F.items() if plat(v)==seg and lo<=day(t)<=hi and day(t)+k<today]
    return r(sum(day(F[v])+k in days[v] for v in vs),len(vs))
R={}
for seg in('app','web'):
    R[seg]=dict(
        D1_recent_cohorts_19_24=ret(seg,1,dd(2026,11,19),dd(2026,11,24)),
        D1_cohorts_14_15=ret(seg,1,dd(2026,11,14),dd(2026,11,15)),
        D3_recent_cohorts_17_22=ret(seg,3,dd(2026,11,17),dd(2026,11,22)),
        D7_cohorts_14_15=ret(seg,7,dd(2026,11,14),dd(2026,11,15)),
        D7_cohorts_16_18=ret(seg,7,dd(2026,11,16),dd(2026,11,18)),
        D14_cohorts_07_11=ret(seg,14,dd(2026,11,7),dd(2026,11,11)),
        D30_all_eligible=ret(seg,30,0,10**9),
        D30_cohorts_14_10_26_10=ret(seg,30,dd(2026,10,14),dd(2026,10,26)),
        cohorts=[dict(day=date(d),new=sum(plat(v)==seg and day(t)==d for v,t in F.items()),
            D1=ret(seg,1,d,d),D7=ret(seg,7,d,d)) for d in range(dd(2026,11,12),today)])
out['retention']=R
# 3. Depth over last 7 complete days
D={}
for seg in('app','web'):
    vp=C.defaultdict(list)
    for x in plays.values():
        if x['inp'] and ok(x['v']) and plat(x['v'])==seg and today-7<=day(x['t'])<today:vp[x['v']].append(x)
    sess=[];spd=C.Counter();mpd=C.Counter();pps=[];ppd=C.Counter()
    for v,xs in vp.items():
        xs.sort(key=lambda x:x['t']);a=cnt=0;end=None
        for x in xs:
            mpd[v,day(x['t'])]+=x['act']/60000;ppd[v,day(x['t'])]+=1
            if end is None or x['t']-end>=1800000:
                if cnt:sess.append(a/60000);pps.append(cnt)
                a=cnt=0;spd[v,day(x['t'])]+=1
            a+=x['act'];cnt+=1;end=max(end or 0,x['end'])
        if cnt:sess.append(a/60000);pps.append(cnt)
    D[seg]=dict(window=f'{date(today-7)}..{date(today-1)}',devices=len(vp),device_days=len(mpd),
        sessions_per_device_day=dist(list(spd.values())),minutes_per_device_day=dist(list(mpd.values())),
        session_minutes=dist(sess),plays_per_session=dist(pps),plays_per_device_day=dist(list(ppd.values())),
        active_days_of_7=dist([len({d for d in days[v]|hoc[v] if today-7<=d<today}) for v in vp]))
out['depth']=D
# 4. New players pulled in through 1v1 / group
fi=[x for x in fi if ok(x[0])]
part=C.defaultdict(set)
for v,o,mode,mid,med in fi:
    if mid and mode in('versus','group'):part[mode,mid].add(v)
firstplay={}
for v,o,mode,mid,med in fi:
    if o==GF.get(v) and day(o)==day(F[v]):firstplay[v]=(mode,mid,med)
W={'last7':(today-7,today-1),'since_12_11':(dd(2026,11,12),today-1)}
V={}
for wn,(lo,hi) in W.items():
    o=dict(window=f'{date(lo)}..{date(hi)}')
    for seg in('all','app','web'):
        new=[v for v,t in F.items() if lo<=day(t)<=hi and (seg=='all' or plat(v)==seg)]
        cat=C.Counter();pulled=[];medium=C.Counter()
        for v in new:
            mode,mid,med=firstplay.get(v,(None,None,None))
            sm=None
            try:sm=json.loads(seen_src.get(v) or '{}').get('medium')
            except Exception:pass
            medium[sm if sm in('versus_invite','group_invite') else 'other']+=1
            if mode in('versus','group'):
                others=part.get((mode,mid),set())-{v}
                if not mid or not others:cat[mode+'_no_human_partner']+=1
                elif any(day(F.get(x,cut+DAY))<day(F[v]) for x in others):cat[mode+'_with_old_player']+=1;pulled.append(v)
                else:cat[mode+'_only_new_players']+=1
            else:cat['solo_or_hoc_first']+=1
        o[seg]=dict(new_players=len(new),first_play=dict(cat),first_seen_invite_medium=dict(medium),
            pulled_by_old_player=r(len(pulled),len(new)),
            pulled_versus=cat['versus_with_old_player'],pulled_group=cat['group_with_old_player'],
            pulled_D1=r(sum(day(F[v])+1 in days[v] for v in pulled if day(F[v])+1<today),sum(day(F[v])+1<today for v in pulled)),
            pulled_D7=r(sum(day(F[v])+7 in days[v] for v in pulled if day(F[v])+7<today),sum(day(F[v])+7<today for v in pulled)))
    # pull rate per old player who played human 1v1/group in window
    for mode in('versus','group'):
        olds=set();brought=set();sessions=0;sess_new=0
        # day of a match/session = earliest first_input among its participants
        mday={}
        for v,o_,md,mid,med in fi:
            if md==mode and mid:mday[mid]=min(mday.get(mid,o_),o_)
        for (md,mid),vs in part.items():
            if md!=mode or len(vs)<2 or not(lo<=day(mday[mid])<=hi):continue
            sessions+=1;d=day(mday[mid])
            new_here={x for x in vs if day(F[x])==d and firstplay.get(x,(None,None))[1]==mid}
            old_here={x for x in vs if day(F[x])<d}
            olds|=old_here
            if new_here and old_here:sess_new+=1;brought|=new_here
        o[mode+'_human']=dict(sessions_ge2_players=sessions,sessions_with_new_and_old=r(sess_new,sessions),
            old_devices_played=len(olds),new_devices_pulled=len(brought),
            new_per_100_old=round(100*len(brought)/len(olds),1) if olds else None,
            sharer_devices=len(set().union(*(shares[mode,d] for d in range(lo,hi+1)))))
    V[wn]=o
out['viral']=V
P=Path(__file__).with_name('results.json');P.write_text(json.dumps(out,ensure_ascii=False,indent=1)+'\n')
print(json.dumps({k:v for k,v in out.items() if k!='retention'},ensure_ascii=False,indent=1))
print(json.dumps({s:{k:v for k,v in R[s].items() if k!='cohorts'} for s in R},ensure_ascii=False,indent=1))
