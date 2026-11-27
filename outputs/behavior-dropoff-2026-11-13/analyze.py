"""Hành vi chơi / bỏ / tiếp tục. Chỉ đọc SQLite, in aggregate (không in ID).
Dùng: python3 -I analyze.py /đường/dẫn/sqlite <snapshotAt_ms> > results.json (sqlite có research_events + research_flags; có thể là bản lọc từ ZIP)
Neo người mới = ngày VN có first_input đầu tiên; D1/D7 chỉ cohort đã hết ngày; loại research_flags + qa-test-identities nếu có."""
import sqlite3, json, sys, collections, datetime as dt
from pathlib import Path
VN = dt.timezone(dt.timedelta(hours=7))
day = lambda ms: dt.datetime.fromtimestamp(ms/1000, VN).date()
hour = lambda ms: dt.datetime.fromtimestamp(ms/1000, VN).hour
db = sqlite3.connect(Path(sys.argv[1]).resolve().as_uri()+'?mode=ro', uri=True)
snap = int(sys.argv[2]); today = day(snap)  # snapshotAt (ms) từ manifest
flags = {r[0] for r in db.execute('select identity from research_flags where is_test=1')}
qa = set()
try: qa = {l.strip() for l in open(Path(sys.argv[1]).resolve().parent/'qa-test-identities.txt') if l.strip() and not l.startswith('#')}
except Exception: pass
bad = flags|qa
pct = lambda a,n: None if not n else round(100*a/n,1)
START = int(dt.datetime(2026,10,14,tzinfo=VN).timestamp()*1000)
q = """select visitor,user_id,type,mode,occurred,json_extract(data,'$.browser'),json_extract(data,'$.ms'),json_extract(data,'$.activeMs'),
json_extract(data,'$.correct'),json_extract(data,'$.wrong'),json_extract(data,'$.firstErrorAt'),json_extract(data,'$.lastOutcome'),
json_extract(data,'$.action'),json_extract(data,'$.origin'),json_extract(data,'$.screen'),play
from research_events where type in ('first_input','start','finish','quit','result_action','result_view') and visitor is not null order by visitor,occurred"""
V = collections.defaultdict(list)
for r in db.execute(q):
    if r[0] in bad or (r[1] and r[1] in bad): continue
    V[r[0]].append(r)
out = dict(snapshotVN=str(dt.datetime.fromtimestamp(snap/1000, VN)), badExcluded=len(bad))
def seg(vis):
    b = None
    for r in vis:
        if r[5]: b = r[5]; break
    return 'native' if b=='native' else 'web'
people = {}
for v, ev in V.items():
    fi = [e for e in ev if e[2]=='first_input']
    if not fi: continue
    d0 = day(fi[0][4])
    if fi[0][4] < START: continue  # cohort từ 14/10, giữ lịch sử trước bằng việc loại người có first_input trước START
    people[v] = dict(ev=ev, d0=d0, seg=seg(ev), first=fi[0])
# loại người có first_input trước START (không phải mới) - đã loại ở trên vì fi[0] sớm nhất
out['visitors'] = {s: sum(1 for p in people.values() if p['seg']==s) for s in ('web','native')}
def days_of(p): return {day(e[4]) for e in p['ev'] if e[2]=='first_input'}
def ret(ps,k):
    el=[p for p in ps if (today-p['d0']).days>=k+1]
    return dict(n=len(el), pct=pct(sum(1 for p in el if p['d0']+dt.timedelta(days=k) in days_of(p)),len(el)))
for s in ('web','native'):
    ps=[p for p in people.values() if p['seg']==s]
    R = dict(D1=ret(ps,1), D7=ret(ps,7), D1_recent_0711_0709=None)
    # phễu ván 1 (ván = start); ngày đầu
    def d1ev(p): return [e for e in p['ev'] if day(e[4])==p['d0']]
    fun = collections.Counter(); gamesN=collections.Counter()
    quitStage=collections.Counter(); quitMs=collections.defaultdict(list)
    for p in ps:
        ev=d1ev(p); st=[e for e in ev if e[2]=='start']
        fin=[e for e in ev if e[2]=='finish']
        fun['first_input']+=1
        if st: fun['start']+=1
        if fin: fun['finish>=1']+=1
        if len(fin)>=2: fun['finish>=2']+=1
        if len(fin)>=3: fun['finish>=3']+=1
        if len(fin)>=5: fun['finish>=5']+=1
        if len(fin)>=10: fun['finish>=10']+=1
        gamesN[min(len(fin),10)]+=1
    R['day1_funnel']=dict(fun); R['day1_finish_count_dist']=dict(sorted(gamesN.items()))
    # D1 theo số ván hoàn thành ngày đầu
    byg=collections.defaultdict(list)
    for p in ps: byg[min(sum(1 for e in p['ev'] if e[2]=='finish' and day(e[4])==p['d0']),6)].append(p)
    R['D1_by_day1_finishes']={str(k):dict(n=len(x),D1=ret(x,1)) for k,x in sorted(byg.items())}
    # ván 1: quit vs finish, mode, thời điểm thoát
    g1=collections.Counter(); g1mode=collections.defaultdict(collections.Counter); qtime=collections.defaultdict(list)
    for p in ps:
        ev=p['ev']; st=[e for e in ev if e[2]=='start']
        if not st: continue
        s0=st[0]; mode=s0[3]
        nxt=[e for e in ev if e[4]>=s0[4] and e[2] in('finish','quit')]
        if not nxt: res='none(bỏ giữa chừng, chưa log quit)'
        else: res=nxt[0][2]
        g1[res]+=1; g1mode[mode][res]+=1
        if res=='quit' and nxt[0][6] is not None: qtime[mode].append(nxt[0][6]/1000)
    R['game1_outcome']=dict(g1); R['game1_outcome_by_mode']={m:dict(c) for m,c in g1mode.items()}
    def qs(xs):
        xs=sorted(xs); n=len(xs)
        if not n: return None
        return dict(n=n,p25=round(xs[n//4],1),median=round(xs[n//2],1),p75=round(xs[3*n//4],1),lt5s=pct(sum(1 for x in xs if x<5),n),lt15s=pct(sum(1 for x in xs if x<15),n))
    R['game1_quit_time_sec']={m:qs(x) for m,x in qtime.items()}
    # D1/D7 theo chế độ ván đầu & kết quả ván đầu
    bymode=collections.defaultdict(list)
    for p in ps:
        st=[e for e in p['ev'] if e[2]=='start']
        if st: bymode[st[0][3]].append(p)
    R['D1_by_first_mode']={m:dict(n=len(x),D1=ret(x,1),D7=ret(x,7)) for m,x in bymode.items() if len(x)>=50}
    oc=collections.defaultdict(list)
    for p in ps:
        ev=p['ev']; st=[e for e in ev if e[2]=='start']
        if not st: continue
        n=[e for e in ev if e[4]>=st[0][4] and e[2] in('finish','quit')]
        if n:
            if n[0][2]=='quit':
                t=(n[0][6] or 0)/1000; k='quit<10s' if t<10 else 'quit>=10s'
            else:
                w=n[0][9] or 0; k='finish,0 sai' if w==0 else ('finish,1-2 sai' if w<=2 else 'finish,3+ sai')
            oc[k].append(p)
    R['D1_by_game1_result']={k:dict(n=len(x),D1=ret(x,1),D7=ret(x,7),playedG2_day1=pct(sum(1 for p in x if sum(1 for e in p['ev'] if e[2]=='start' and day(e[4])==p['d0'])>=2),len(x))) for k,x in oc.items()}
    # chơi tiếp sau mỗi ván (30 phút), toàn cohort ngày đầu: P(start tiếp | ván n kết thúc)
    cont=collections.defaultdict(lambda:[0,0])
    for p in ps:
        ev=[e for e in p['ev'] if day(e[4])==p['d0']]
        ends=[e for e in ev if e[2] in('finish','quit')]; starts=[e for e in ev if e[2]=='start']
        for i,e in enumerate(ends[:8]):
            nx=[s for s in starts if s[4]>e[4] and s[4]-e[4]<30*60*1000]
            cont[i+1][0]+=1; cont[i+1][1]+=1 if nx else 0
    R['continue_after_game_n_30m']={str(k):dict(n=a,pct=pct(b,a)) for k,(a,b) in sorted(cont.items())}
    # hành động ở màn kết quả ván 1 và tiếp theo
    act=collections.Counter(); actNext=collections.defaultdict(lambda:[0,0])
    for p in ps:
        ev=p['ev']
        fin=[e for e in ev if e[2]=='finish']
        if not fin: continue
        f0=fin[0]; aft=[e for e in ev if e[4]>=f0[4]]
        ra=[e for e in aft if e[2]=='result_action']
        a=ra[0][12] if ra else '(không thao tác)'
        act[a]+=1
        later=[e for e in ev if e[2]=='start' and e[4]>f0[4] and e[4]-f0[4]<30*60*1000]
        actNext[a][0]+=1; actNext[a][1]+=1 if later else 0
    R['game1_result_first_action']={a:dict(n=n,playedNext30m=pct(actNext[a][1],n)) for a,n in act.most_common(12)}
    # giờ vào lần đầu
    hr=collections.defaultdict(list)
    for p in ps: hr[hour(p['first'][4])//4*4].append(p)
    R['D1_by_first_hour_VN_4h']={f'{h:02d}-{h+4:02d}':dict(n=len(x),D1=ret(x,1)) for h,x in sorted(hr.items())}
    # người quay lại (ngày khác): làm gì
    rt=[p for p in ps if len(days_of(p))>=2]
    R['returners']=dict(n=len(rt),pct_of_cohort=pct(len(rt),len(ps)),days_played_dist=dict(collections.Counter(min(len(days_of(p)),8) for p in ps)))
    # churn: ngày hoạt động cuối so với ngày đầu, cho cohort đã ≥14 ngày
    old=[p for p in ps if (today-p['d0']).days>=14]
    life=collections.Counter()
    for p in old:
        L=(max(days_of(p))-p['d0']).days
        life['0 (chỉ 1 ngày)' if L==0 else '1-2' if L<=2 else '3-6' if L<=6 else '7-13' if L<=13 else '14+']+=1
    R['lifetime_days_cohort_ge14d']=dict(n=len(old),dist={k:pct(v,len(old)) for k,v in life.items()})
    out[s]=R
print(json.dumps(out,ensure_ascii=False,indent=1,default=str))
