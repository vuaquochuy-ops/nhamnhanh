"""Stratified next-day return + retry behaviour + share of finished plays. Aggregates only."""
import json, sys, collections as C, datetime as dt, math, sqlite3
S=sys.argv[1]
P=json.load(open(S+"profile.json")); V=P['V']; CUT=P['cutoff']
day=lambda t:(t+7*3600000)//86400000
TODAY=day(CUT); L0=day(int(dt.datetime(2026,11,17,tzinfo=dt.timezone(dt.timedelta(hours=7))).timestamp()*1000))
E=[e for e in map(json.loads,open(S+"rh_events.jsonl")) if e['v'] in V]
pct=lambda a,b:round(100*a/b,1) if b else None
def wil(a,n):
    if not n: return None
    z=1.96;p=a/n;d=1+z*z/n;c=p+z*z/(2*n);m=z*math.sqrt(p*(1-p)/n+z*z/(4*n*n));return [round(100*(c-m)/d,1),round(100*(c+m)/d,1)]
plat=lambda v:'app' if V[v]['n'] else 'web'
days={v:set(z['d']) for v,z in V.items()}
fi={v:day(z['f']) for v,z in V.items() if z['f'] is not None}
rk=C.defaultdict(set); hh=C.defaultdict(set)
for e in E:
    if e['t']=='ranked_queue_join': rk[e['v']].add(day(e['o']))
    if e['t']=='hoc_hanh_start': hh[e['v']].add(day(e['o']))
out={}
for feat,F in (('ranked',rk),('hoc_hanh',hh)):
    o={}
    for p in ('app','web','all'):
        for grp in ('new','old'):
            for use in (True,False):
                n=a=0
                for v,ds in days.items():
                    if p!='all' and plat(v)!=p: continue
                    for d in ds:
                        if not(L0<=d<TODAY): continue
                        isnew=(fi.get(v)==d)
                        if (grp=='new')!=isnew: continue
                        if (d in F.get(v,()))!=use: continue
                        n+=1; a+= (d+1) in ds
                o[f"{p}_{grp}_{'used' if use else 'not'}"]=dict(n=a,den=n,pct=pct(a,n),ci=wil(a,n))
    out[feat]=o
# retry behaviour in hoc hanh
seq=C.defaultdict(list)
for e in E:
    if e['t']=='hoc_hanh_finish' and e.get('levelNo') is not None: seq[(e['v'],e['levelNo'])].append(e)
rt=dict(first_fail_then_pass=0,first_fail=0,n_levels_failed_first=0,attempts_to_pass=C.Counter(),devs_stop_after_fail=0,)
lvstop=C.Counter(); lvfail1=C.Counter()
for (v,l),x in seq.items():
    x.sort(key=lambda e:e['o'])
    if x[0].get('result')!='pass':
        rt['first_fail']+=1; lvfail1[l]+=1
        if any(e.get('result')=='pass' for e in x): rt['first_fail_then_pass']+=1
        else: lvstop[l]+=1
    for i,e in enumerate(x):
        if e.get('result')=='pass': rt['attempts_to_pass'][min(i+1,6)]+=1; break
rt['attempts_to_pass']=dict(rt['attempts_to_pass'])
rt['abandon_after_first_fail_pct']=pct(sum(lvstop.values()),rt['first_fail'])
rt['abandon_top_levels']=[(l,n,lvfail1[l]) for l,n in lvstop.most_common(8)]
# is Level 4 the point where devices stop? last level touched distribution
last={}
for (v,l),x in seq.items(): last[v]=max(last.get(v,0),l)
passed_max={}
for (v,l),x in seq.items():
    if any(e.get('result')=='pass' for e in x): passed_max[v]=max(passed_max.get(v,0),l)
stop=C.Counter(last[v] for v in last if last[v]<=12)
out['hoc_stop_at_level_le12']=dict(sorted(stop.items()))
out['hoc_retry']=rt
# share of finished plays in window (all modes), QA excluded
c=sqlite3.connect("file:work/analytics/latest.sqlite?mode=ro",uri=True)
lo=L0*86400000-7*3600000
cm=C.Counter()
for v,m in c.execute("select visitor,mode from events where type='finish' and created>=? and created<=?",(lo,CUT)):
    if v in V: cm[m]+=1
out['finish_by_mode_window']=dict(cm); out['hoc_finish_events']=sum(1 for e in E if e['t']=='hoc_hanh_finish')
out['ranked_finish_events']=sum(1 for e in E if e['t']=='ranked_match_end' and e.get('rankedReason')=='finish')
# human-vs-human matches (events table versus?) quick
json.dump(out,open(sys.argv[2],'w'),ensure_ascii=False,indent=1)
print(json.dumps(out,ensure_ascii=False))
