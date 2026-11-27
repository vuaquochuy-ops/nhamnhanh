"""Retention + friend-play (MOAT) check. Read-only on the EXISTING latest snapshot (no pull).
Run from hub: python3 -I outputs/retention-moat-2026-11-26/measure.py
Aggregates only -> measure.json. Unit = visitor (device id), not person.
QA/flag exclusion identical to outputs/new-players-2026-11-24/funnel.py.
Native = visitor ever sent browser=native on visit/start/first_input/finish.
D0 = VN day of first-ever first_input (any mode). Active day = day with >=1 first_input.
Dk counted only if D0+k < snapshot day (complete day).
Friend play = first_input in mode 'group' (g2/g3) or mode 'versus' with rules vs5/vs6/vs7
  and origin != 'ranked' (room-based, played with a real person who joined by code/link).
Ranked (Dau hang) = rules vs6-pool (91% vs bot, see ranked-hoc-eval-2026-11-25) -> reported separately.
Recruit (K proxy): visitor Y whose first-ever first_input is in friend match M, and another
  participant X of M had played before Y. Each such Y credited 1/len(prior participants) to each X.
"""
import collections as C, datetime as dt, json, math, re, sqlite3, statistics
from pathlib import Path
ROOT = Path(__file__).resolve().parents[2]
c = sqlite3.connect((ROOT/'work/analytics/latest.sqlite').as_uri()+'?mode=ro', uri=True)
m = json.loads(c.execute('select json from analytics_manifest').fetchone()[0]); cut = m['snapshotAt']
VN = dt.timezone(dt.timedelta(hours=7)); day = lambda t: (t+7*3600000)//86400000; today = day(cut)
D = lambda s: day(int(dt.datetime.fromisoformat(s).replace(tzinfo=VN).timestamp()*1000))
date = lambda d: str(dt.date(1970,1,1)+dt.timedelta(days=d))
bad = {r[0] for r in c.execute('select identity from research_flags where is_test=1')}
bad |= set(re.findall(r'\b[0-9a-f]{32}\b', (ROOT/'work/analytics/qa-test-identities.txt').read_text()))
bv = set(bad)
for (v,) in c.execute('select distinct visitor from research_events where user_id in (%s)' % ','.join('?'*len(bad)), list(bad)):
    bv.add(v)
native = set(); web = set(); first = {}; days = C.defaultdict(set)
plays = {}  # (v,play) -> dict
q = """select visitor,type,occurred,play,mode,json_extract(data,'$.browser'),
 case when type='first_input' then json_extract(data,'$.rules') end,
 case when type='first_input' then json_extract(data,'$.origin') end,
 case when type='first_input' then coalesce(json_extract(data,'$.groupSession'),json_extract(data,'$.match'),json_extract(data,'$.versusMatch')) end
 from research_events where type in ('visit','start','first_input','finish','quit') and received<=? and occurred<=?"""
for v,t,o,p,mo,b,ru,og,mk in c.execute(q,(cut,cut)):
    if not v: continue
    if b=='native': native.add(v)
    elif b is not None: web.add(v)
    if t=='first_input':
        if v not in first or o<first[v]: first[v]=o
        days[v].add(day(o))
        kind = None
        if mo=='group': kind='friend'
        elif mo=='versus' or ru in ('vs5','vs6','vs7','vs6-pool','g2','g3'):
            if ru=='vs6-pool' or og=='ranked': kind='ranked'
            elif ru in ('vs5','vs6','vs7'): kind='friend'
        elif ru in ('g2','g3'): kind='friend'
        x = plays.setdefault((v,p or o), dict(v=v,t=o,end=o,kind=None,mk=None))
        x['t']=min(x['t'],o); x['end']=max(x['end'],o); x['kind']=kind or x['kind']; x['mk']=mk if kind=='friend' else x['mk']
    elif p and t in ('finish','quit') and (v,p) in plays:
        plays[v,p]['end']=max(plays[v,p]['end'],o)
print('scan done', flush=True)
ok = lambda v: v not in bv and v in first
NAT = {v for v in first if ok(v) and v in native}
WEB = {v for v in first if ok(v) and v not in native}
# per-visitor friend/ranked days & first-week exposure
fdays = C.defaultdict(set); rdays = C.defaultdict(set); d0plays = C.Counter(); w1plays = C.Counter()
match_part = C.defaultdict(dict)  # mk -> {v: first time in match}
for x in plays.values():
    v = x['v']
    if not ok(v): continue
    d = day(x['t']); d0 = day(first[v])
    if d==d0: d0plays[v]+=1
    if d0<=d<=d0+6: w1plays[v]+=1
    if x['kind']=='friend':
        fdays[v].add(d)
        if x['mk']: match_part[x['mk']][v]=min(match_part[x['mk']].get(v,x['t']),x['t'])
    elif x['kind']=='ranked': rdays[v].add(d)
# recruits
recruits = C.Counter(); recruited = set(); recruited_by_nat = 0
for mk,parts in match_part.items():
    for y,ty in parts.items():
        if first[y] < ty - 1: continue  # y had played before this match -> not new via it
        prior = [x for x in parts if x!=y and first[x] < first[y] - 60000]
        if not prior: continue
        recruited.add(y)
        for x in prior: recruits[x] += 1/len(prior)
r = lambda n,d: dict(n=round(n,2),den=d,pct=round(100*n/d,2) if d else None)
def ret(vs,k): el=[v for v in vs if day(first[v])+k<today]; return r(sum(day(first[v])+k in days[v] for v in el),len(el))
def ret_range(vs,k,w=1):
    # active on any day in [D0+k, D0+k+w-1]; eligible if window complete
    el=[v for v in vs if day(first[v])+k+w-1<today]
    return r(sum(any(day(first[v])+k+i in days[v] for i in range(w)) for v in el),len(el))
def Lk(vs,k):
    el=[v for v in vs if day(first[v])+k-1<today]
    a=[sum(1 for d in days[v] if day(first[v])<=d<day(first[v])+k) for v in el]
    return dict(den=len(el),mean=round(statistics.mean(a),3) if a else None)
def curve(vs,K=30):
    out=[]
    for k in range(1,K+1):
        x=ret(vs,k)
        if x['den']>=50: out.append((k,x['pct']/100,x['den']))
    return out
def fit_L(cv,horizon):
    # power law r(k)=a*k^-b fitted on weighted log points k>=1; L = 1 + sum_{k=1..H-1} r(k)
    pts=[(math.log(k),math.log(p),n) for k,p,n in cv if p>0]
    W=sum(n for *_,n in pts); mx=sum(x*n for x,_,n in pts)/W; my=sum(y*n for _,y,n in pts)/W
    b=-sum(n*(x-mx)*(y-my) for x,y,n in pts)/sum(n*(x-mx)**2 for x,_,n in pts); a=math.exp(my+b*mx)
    obs={k:p for k,p,_ in cv}
    L=1+sum(obs.get(k, a*k**-b) for k in range(1,horizon))
    return dict(a=round(a,4),b=round(b,4),L=round(L,2),pred_D30=round(100*a*30**-b,2),pred_D7=round(100*a*7**-b,2))
def sess_per_active_day(vs):
    by=C.defaultdict(list)
    for x in plays.values():
        if x['v'] in vs and day(x['t'])<today: by[x['v']].append(x)
    s=C.Counter()
    for v,xs in by.items():
        xs.sort(key=lambda x:x['t']); end=None
        for x in xs:
            if end is None or x['t']-end>=1800000: s[v,day(x['t'])]+=1
            end=max(end or 0,x['end'])
    a=list(s.values())
    return dict(visitor_days=len(a),mean=round(statistics.mean(a),3),median=statistics.median(a),share_ge2=round(100*sum(z>=2 for z in a)/len(a),1))
def block(vs,label):
    cv=curve(vs)
    return dict(label=label,players=len(vs),D1=ret(vs,1),D3=ret(vs,3),D7=ret(vs,7),D14=ret(vs,14),D30=ret(vs,30),
        L7=Lk(vs,7),L14=Lk(vs,14),curve=[dict(k=k,pct=round(100*p,2),den=n) for k,p,n in cv],
        fit_L90=fit_L(cv,90) if len(cv)>=5 else None,fit_L180=fit_L(cv,180) if len(cv)>=5 else None)
app_since = {v for v in NAT if day(first[v])>=D('2026-11-07')}
out = dict(snapshot_vn=dt.datetime.fromtimestamp(cut/1000,VN).isoformat(),
    last_received_vn=dt.datetime.fromtimestamp(m['lastReceivedAt']/1000,VN).isoformat(), missing=m['missing'],
    excluded_visitors=len([v for v in first if v in bv]), unit='visitor (device id)')
out['app_all']=block(NAT,'app all'); out['app_since_1107']=block(app_since,'app cohorts >= 07/11')
out['app_late']=block({v for v in NAT if day(first[v])>=D('2026-11-16')},'app cohorts >= 16/11 (after launch spike)')
out['web_all']=block(WEB,'web all')
out['sessions_per_active_day_app_since_1107']=sess_per_active_day(app_since)
out['sessions_per_active_day_app_last14']=sess_per_active_day({v for v in NAT})  # all app, all days
# --- MOAT: exposure groups
def groups(vs, window, kind_days):
    g=dict(friend=[],none=[])
    for v in vs:
        d0=day(first[v]); hit=any(d0<=d<=d0+window for d in kind_days[v])
        g['friend' if hit else 'none'].append(v)
    return g
def strata(v):
    n=d0plays[v]; return '1-3' if n<=3 else '4-10' if n<=10 else '11+'
def compare(vs, window, kind_days, name):
    g=groups(vs,window,kind_days); res=dict(name=name,window_days=f'D0..D{window}')
    for k,gv in g.items():
        res[k]=dict(n=len(gv),D7=ret(gv,7),D14=ret(gv,14),D30=ret(gv,30),D8_14_any=ret_range(gv,8,7),
            L7=Lk(gv,7),L14=Lk(gv,14),d0_plays_median=statistics.median([d0plays[v] for v in gv]) if gv else None,
            recruits_per_player=round(sum(recruits[v] for v in gv)/len(gv),4) if gv else None,
            share_recruited_ge1=round(100*sum(recruits[v]>0 for v in gv)/len(gv),2) if gv else None)
    # stratified by D0 plays (engagement control) for D7 and D14
    st={}
    for s in ('1-3','4-10','11+'):
        st[s]={k:dict(D7=ret([v for v in gv if strata(v)==s],7),D14=ret([v for v in gv if strata(v)==s],14)) for k,gv in g.items()}
    res['by_d0_plays']=st
    return res
out['moat']=dict(
    app_friend_D0=compare(NAT,0,fdays,'app: friend play on D0 -> later retention'),
    app_friend_D0_6=compare(NAT,6,fdays,'app: friend play in first 7 days (D0..D6); D7 overlaps exposure window'),
    app_ranked_D0=compare(NAT,0,rdays,'app: ranked (mostly vs bot) on D0'),
    web_friend_D0=compare(WEB,0,fdays,'web: friend play on D0'),
    web_friend_D0_6=compare(WEB,6,fdays,'web: friend play D0..D6'),
)
# acquisition share via friend match
def acq(vs,lo=None):
    el=[v for v in vs if lo is None or day(first[v])>=lo]
    return r(sum(v in recruited for v in el),len(el))
out['acquired_via_friend_match']=dict(app_all=acq(NAT),app_since_1107=acq(NAT,D('2026-11-07')),
    web_all=acq(WEB),web_since_1107=acq(WEB,D('2026-11-07')))
# K: recruits by players, per cohort (children counted on any platform)
def K(vs,lo=None):
    el=[v for v in vs if lo is None or day(first[v])>=lo]
    return dict(players=len(el),recruits=round(sum(recruits[v] for v in el),1),K=round(sum(recruits[v] for v in el)/len(el),4) if el else None,
        recruiters=sum(recruits[v]>0 for v in el))
out['K']=dict(app_all=K(NAT),app_since_1107=K(NAT,D('2026-11-07')),web_all=K(WEB),web_since_1107=K(WEB,D('2026-11-07')))
# children of recruits: do recruited players themselves recruit? (generation 2)
out['K_of_recruited']=dict(n=len(recruited & (NAT|WEB)),recruits=round(sum(recruits[v] for v in recruited),1),
    share_recruit_again=round(100*sum(recruits[v]>0 for v in recruited)/max(1,len(recruited)),2))
out['recruited_retention']=dict(app=dict(D1=ret([v for v in NAT if v in recruited],1),D7=ret([v for v in NAT if v in recruited],7)),
    web=dict(D1=ret([v for v in WEB if v in recruited],1),D7=ret([v for v in WEB if v in recruited],7),D30=ret([v for v in WEB if v in recruited],30)),
    web_not_recruited=dict(D1=ret([v for v in WEB if v not in recruited],1),D7=ret([v for v in WEB if v not in recruited],7),D30=ret([v for v in WEB if v not in recruited],30)))
# share of app active-days with friend play (how big is the social surface)
ad=sum(len(days[v]) for v in app_since); fd=sum(len(fdays[v]&days[v]) for v in app_since)
out['app_friend_play_share_of_active_days_since_1107']=r(fd,ad)
out['app_ever_friend_since_1107']=r(sum(bool(fdays[v]) for v in app_since),len(app_since))
out['app_ever_ranked_since_1107']=r(sum(bool(rdays[v]) for v in app_since),len(app_since))
Path(__file__).with_name('measure.json').write_text(json.dumps(out,ensure_ascii=False,indent=1)+'\n')
print(json.dumps({k:v for k,v in out.items() if k not in('app_all','web_all')},ensure_ascii=False,indent=1)[:12000])
