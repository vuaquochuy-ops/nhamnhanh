"""Ranked (Đấu hạng) + Học Hành evaluation. Inputs are scratch files built by extract.py/profile.py
from the latest existing read-only snapshot. Aggregates only. Unit = device/visitor."""
import json, sys, collections as C, datetime as dt, statistics as st
S=sys.argv[1]
P=json.load(open(S+"profile.json")); V=P['V']; CUT=P['cutoff']
day=lambda t:(t+7*3600000)//86400000
dd=lambda d:str(dt.date(1970,1,1)+dt.timedelta(days=d))
TODAY=day(CUT); L0=day(int(dt.datetime(2026,11,17,tzinfo=dt.timezone(dt.timedelta(hours=7))).timestamp()*1000))
E=[e for e in map(json.loads,open(S+"rh_events.jsonl")) if e['v'] in V]
pct=lambda a,b:round(100*a/b,1) if b else None
R={}
# ---- context
active=C.defaultdict(set)
for v,z in V.items():
    for d in z['d']:
        if d>=L0: active[d].add(v)
allact=set().union(*active.values())
R['window']=dict(from_=dd(L0),to=dd(TODAY),active_devices=len(allact),
  daily_active={dd(d):len(s) for d,s in sorted(active.items())})
def plat(v): return 'app' if V[v]['n'] else 'web'
by=lambda t:[e for e in E if e['t']==t]
dev=lambda es:{e['v'] for e in es}
# ================= RANKED
rk={}
ft={t:dev(by(t)) for t in ['ranked_view','ranked_search_tap','ranked_queue_join','ranked_match_found','ranked_match_end','ranked_result_view']}
rk['funnel_devices']={t:len(s) for t,s in ft.items()}
rk['funnel_events']={t:len(by(t)) for t in ft}
rk['penetration_pct_of_active']=dict(view=pct(len(ft['ranked_view']&allact),len(allact)),queue=pct(len(ft['ranked_queue_join']&allact),len(allact)),finished=pct(len(ft['ranked_match_end']&allact),len(allact)))
ends=by('ranked_match_end')
rk['matches']=dict(total_end_events=len(ends),bot=sum(e.get('bot')==1 for e in ends),human=sum(e.get('bot')==0 for e in ends),
  reasons=dict(C.Counter(e.get('rankedReason') for e in ends)))
fin=[e for e in ends if e.get('rankedReason')=='finish']
cnt=C.Counter(e['v'] for e in fin)
bk=lambda n:'1' if n==1 else '2' if n==2 else '3-4' if n<=4 else '5-9' if n<=9 else '10-19' if n<=19 else '20+'
rk['matches_per_device_finished']=dict(C.Counter(bk(n) for n in cnt.values()))
rk['devices_finished']=len(cnt)
rk['median_matches']=st.median(cnt.values()); rk['mean_matches']=round(sum(cnt.values())/len(cnt),2)
top=sorted(cnt.values(),reverse=True); 
rk['share_matches_top10pct_devices']=pct(sum(top[:max(1,len(top)//10)]),sum(top))
rk['devices_ge3_matches_pct']=pct(sum(n>=3 for n in cnt.values()),len(cnt))
rk['devices_ge10_matches']=sum(n>=10 for n in cnt.values())
rv=by('ranked_result_view'); rk['results']={f"bot{k[0]}_{k[1]}":n for k,n in C.Counter((e.get('bot'),e.get('rankedResult')) for e in rv).items()}
bot_rv=[e for e in rv if e.get('bot')==1]; rk['bot_winrate_pct']=pct(sum(e.get('rankedResult')=='win' for e in bot_rv),len(bot_rv))
hum_rv=[e for e in rv if e.get('bot')==0]; rk['human_matches_resultviews']=len(hum_rv)
rk['promoted_events']=sum(1 for e in rv if e.get('rankedPromoted')); rk['placed_now_events']=sum(1 for e in rv if e.get('rankedPlacedNow'))
ra=by('ranked_result_action'); rk['result_actions_per_resultview']={k:pct(n,len(rv)) for k,n in C.Counter(e.get('rankedAction') for e in ra).items()}
rk['queue_cancel']=dict(joins=len(by('ranked_queue_join')),cancels=len(by('ranked_queue_cancel')),via=dict(C.Counter(e.get('rankedCancelVia') for e in by('ranked_queue_cancel'))))
rk['forfeit_leave']=sum(1 for e in by('ranked_forfeit') if e.get('rankedAction')=='leave')
rk['aborted']=len(by('ranked_match_aborted'))
w=[e['rankedWaitMs'] for e in by('ranked_queue_cancel') if e.get('rankedWaitMs')]
rk['cancel_wait_median_s']=round(st.median(w)/1000,1) if w else None
ms=[e['ms'] for e in ends if e.get('ms') and e.get('rankedReason')=='finish']
rk['match_duration_median_s']=round(st.median(ms)/1000,1) if ms else None
# pool / gap
rk['pool']=dict(C.Counter(e.get('rankedPool') for e in by('ranked_match_found')).most_common(10))
# per day
pd=C.defaultdict(lambda:[set(),0,0])
for e in by('ranked_queue_join'): pd[day(e['o'])][0].add(e['v'])
for e in fin: pd[day(e['o'])][1]+=1; 
for e in fin:
    if e.get('bot')==0: pd[day(e['o'])][2]+=1
rk['per_day']={dd(d):dict(queue_devices=len(x[0]),finished_matches=x[1],human_matches=x[2],active=len(active.get(d,())),queue_pct_active=pct(len(x[0]&active.get(d,set())),len(active.get(d,())))) for d,x in sorted(pd.items())}
# retention to ranked
first={}; ranked_days=C.defaultdict(set)
for e in by('ranked_queue_join'):
    d=day(e['o']); ranked_days[e['v']].add(d); first[e['v']]=min(first.get(e['v'],d),d)
def rret(k):
    el=[v for v,d in first.items() if d+k<TODAY]
    return dict(n=sum(first[v]+k in ranked_days[v] for v in el),den=len(el),pct=pct(sum(first[v]+k in ranked_days[v] for v in el),len(el)))
rk['return_to_ranked']={'D1':rret(1),'D3':rret(3),'D7':rret(7)}
def aret(k,vs,fd):
    el=[v for v in vs if fd[v]+k<TODAY]
    h=sum(fd[v]+k in set(V[v]['d']) for v in el); return dict(n=h,den=len(el),pct=pct(h,len(el)))
rk['return_any_play_after_first_ranked']={f'D{k}':aret(k,list(first),first) for k in (1,3,7)}
rk['platform_devices_queue']=dict(C.Counter(plat(v) for v in ft['ranked_queue_join']))
rk['auth_events_queue']=dict(C.Counter(e.get('auth') for e in by('ranked_queue_join')))
# ---- ranked vs not: new-cohort D1/D7
fi={v:day(z['f']) for v,z in V.items() if z['f'] is not None}
def cohort_cmp(first_play_flag_dev,label,lo,hi):
    out={}
    for k in (1,7):
        for name,flag in (('yes',True),('no',False)):
            el=[v for v,d in fi.items() if lo<=d<=hi and d+k<TODAY and ((v in first_play_flag_dev and first_play_flag_dev[v]==d)==flag)]
            h=sum(fi[v]+k in set(V[v]['d']) for v in el); out[f'{name}_D{k}']=dict(n=h,den=len(el),pct=pct(h,len(el)))
    return out
rk_d0={v:d for v,d in first.items()}
rk['cohort_D0_ranked_vs_not_17_22']=cohort_cmp(rk_d0,'ranked',L0,TODAY-1)
R['ranked']=rk
# ================= HOC HANH
hh={}
hs=by('hoc_hanh_start'); hf=by('hoc_hanh_finish')
hd={t:dev(by(t)) for t in ['hoc_hanh_open','hoc_hanh_view','hoc_hanh_card','hoc_hanh_start','hoc_hanh_finish','hoc_hanh_result','hoc_hanh_award','hoc_hanh_howto']}
hh['funnel_devices']={t:len(s) for t,s in hd.items()}; hh['funnel_events']={t:len(by(t)) for t in hd}
hh['penetration_pct_of_active']=pct(len(hd['hoc_hanh_start']&allact),len(allact))
hh['starts']=len(hs); hh['finishes']=len(hf)
hh['finish_vs_start_pct']=pct(len(hf),len(hs))
res=C.Counter(e.get('result') for e in hf); hh['results']=dict(res)
hh['pass_rate_attempts_pct']=pct(res.get('pass',0),len(hf))
hh['timeout_stats']=dict(mean_timeout_per_finish=round(sum(e.get('timeout',0) for e in hf)/max(1,len(hf)),2))
hh['kind']=dict(C.Counter(e.get('kind') for e in hf))
pk={}
for k in set(e.get('kind') for e in hf):
    es=[e for e in hf if e.get('kind')==k]; pk[k]=dict(finishes=len(es),pass_pct=pct(sum(e.get('result')=='pass' for e in es),len(es)))
hh['pass_by_kind']=pk
# devices
dv=C.defaultdict(list)
for e in hf: dv[e['v']].append(e)
hh['devices_finished']=len(dv)
fpl=C.Counter(len(x) for x in dv.values())
hh['finishes_per_device']={ 'median':st.median(len(x) for x in dv.values()),'mean':round(len(hf)/len(dv),1),
  'dist':dict(C.Counter('1' if len(x)==1 else '2-3' if len(x)<=3 else '4-9' if len(x)<=9 else '10-24' if len(x)<=24 else '25+' for x in dv.values()))}
maxpass={}
for v,x in dv.items():
    ps=[e['levelNo'] for e in x if e.get('result')=='pass' and e.get('levelNo') is not None]
    maxpass[v]=max(ps) if ps else 0
b=lambda n:'0 (chưa qua màn nào)' if n==0 else '1-5' if n<=5 else '6-10' if n<=10 else '11-20' if n<=20 else '21-40' if n<=40 else '41+'
hh['max_level_passed_dist']=dict(C.Counter(b(n) for n in maxpass.values()))
hh['max_level_passed_median']=st.median(maxpass.values())
hh['devices_passed_ge1']=sum(n>0 for n in maxpass.values())
hh['devices_passed_ge10']=sum(n>=10 for n in maxpass.values())
# per level
lv=C.defaultdict(lambda:[0,0,set(),set()])
for e in hf:
    n=e.get('levelNo')
    if n is None: continue
    x=lv[n]; x[0]+=1; x[1]+=e.get('result')=='pass'; x[2].add(e['v'])
    if e.get('result')=='pass': x[3].add(e['v'])
tab=[(n,x[0],x[1],len(x[2]),len(x[3]),pct(x[1],x[0]),pct(len(x[3]),len(x[2]))) for n,x in sorted(lv.items())]
hh['levels_first_20']=[dict(level=a,finishes=b_,passes=c,devices=d,passed_devices=e,pass_pct=f,device_pass_pct=g) for a,b_,c,d,e,f,g in tab[:12]]
hh['levels_reached_max']=max(lv) if lv else None
hh['stuck']=[dict(level=a,devices=d,device_pass_pct=g,finishes_per_device=round(b_/d,1)) for a,b_,c,d,e,f,g in tab if d>=40 and g is not None][:0]
worst=sorted([t for t in tab if t[3]>=60],key=lambda t:t[6])[:8]
hh['lowest_device_pass_levels_ge60_devices']=[dict(level=a,devices=d,device_pass_pct=g,finishes_per_device=round(b_/d,1),nac=None) for a,b_,c,d,e,f,g in worst]
# first-attempt pass
fa=[e for e in hf if e.get('attemptNo')==1]; hh['first_attempt_pass_pct']=pct(sum(e.get('result')=='pass' for e in fa),len(fa))
# save/ howto
sv=C.Counter(e.get('hocAction') for e in by('hoc_hanh_save')); hh['save']=dict(sv)
hw=C.Counter(e.get('hocAction') for e in by('hoc_hanh_howto')); hh['howto']=dict(hw)
hh['award']=dict(C.Counter(e.get('hocAction') for e in by('hoc_hanh_award')))
hh['result_actions']=dict(C.Counter(e.get('hocAction') for e in by('hoc_hanh_result')))
hh['origins']=dict(C.Counter(e.get('hocOrigin') for e in by('hoc_hanh_open')))
hh['platform_devices_start']=dict(C.Counter(plat(v) for v in hd['hoc_hanh_start']))
# per day
pdh=C.defaultdict(lambda:[set(),0,0])
for e in hs: pdh[day(e['o'])][0].add(e['v'])
for e in hf:
    pdh[day(e['o'])][1]+=1; pdh[day(e['o'])][2]+=e.get('result')=='pass'
hh['per_day']={dd(d):dict(devices=len(x[0]),active=len(active.get(d,())),pct_active=pct(len(x[0]&active.get(d,set())),len(active.get(d,()))),finishes=x[1],pass_pct=pct(x[2],x[1])) for d,x in sorted(pdh.items())}
# retention
hfirst={}; hdays=C.defaultdict(set)
for e in hs:
    d=day(e['o']); hdays[e['v']].add(d); hfirst[e['v']]=min(hfirst.get(e['v'],d),d)
def hret(k):
    el=[v for v,d in hfirst.items() if d+k<TODAY]; h=sum(hfirst[v]+k in hdays[v] for v in el); return dict(n=h,den=len(el),pct=pct(h,len(el)))
hh['return_to_hochanh']={'D1':hret(1),'D3':hret(3),'D7':hret(7)}
hh['return_any_play_after_first_hh']={f'D{k}':aret(k,list(hfirst),hfirst) for k in (1,3,7)}
hh['cohort_D0_hh_vs_not_17_22']=cohort_cmp(hfirst,'hh',L0,TODAY-1)
# Hoc Hanh among devices that tried and stayed: days with hoc
hh['devices_hh_days']=dict(C.Counter('1' if len(s)==1 else '2' if len(s)==2 else '3-4' if len(s)<=4 else '5+' for s in hdays.values()))
# overlap
R['overlap']=dict(ranked_and_hh=len(ft['ranked_queue_join']&hd['hoc_hanh_start']),ranked_only=len(ft['ranked_queue_join']-hd['hoc_hanh_start']),hh_only=len(hd['hoc_hanh_start']-ft['ranked_queue_join']))
R['hoc_hanh']=hh
json.dump(R,open(sys.argv[2],'w'),ensure_ascii=False,indent=1)
print(json.dumps(R,ensure_ascii=False,indent=1))
