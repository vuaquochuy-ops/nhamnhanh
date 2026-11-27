import sqlite3,json,sys,collections,datetime as dt,statistics as st
db=sqlite3.connect(f'file:{sys.argv[1]}?mode=ro',uri=True)
TZ=dt.timezone(dt.timedelta(hours=7)); SNAP=dt.date(2026,11,2)
dtv=lambda ms: dt.datetime.fromtimestamp(ms/1000,TZ)
def new(): return dict(first=None,src=None,dev=None,days=set(),d0=None,fin=collections.Counter(),fin0=collections.Counter(),finday=collections.Counter(),
  firstmode=None,restart=0,ra=collections.Counter(),uid=0,layout=collections.Counter(),laych=0,prac=0,pracdays=set(),share=0,rc=0,rj=0,tier=1,
  hours=collections.Counter(),s7=[],b8=[],err=[],combo=[],retsrc=collections.Counter(),retmode=collections.Counter(),sessions=set(),wk=collections.Counter(),tower=0,starts0=0)
V=collections.defaultdict(new)
q="select visitor,user_id,session,type,mode,occurred,source,device,data from research_events where visitor!='' order by occurred"
for vis,uid,ses,t,mode,o,src,dev,data in db.execute(q):
    v=V[vis]; d=dtv(o); day=d.date()
    if v['first'] is None:
        v['first']=day; v['dev']=dev
        try: s=json.loads(src) if src else {}
        except: s={}
        v['src']=s.get('link') or s.get('source') or '(none)'
    if uid: v['uid']=1
    if t=='first_input':
        if v['d0'] is None: v['d0']=day
        if day not in v['days'] and v['days']:
            try: s=json.loads(src) if src else {}
            except: s={}
            v['retsrc'][s.get('link') and 'link' or s.get('medium') or s.get('source') or 'direct']+=1; v['retmode'][mode]+=1
        v['days'].add(day); v['hours'][d.hour]+=1; v['wk'][d.weekday()]+=1
        try: v['layout'][json.loads(data).get('layout')]+=1
        except: pass
    elif t=='start':
        if v['firstmode'] is None: v['firstmode']=mode
    elif t=='finish':
        v['fin'][mode]+=1; v['finday'][day]+=1
        if v['d0']==day: v['fin0'][mode]+=1
        x=json.loads(data); r=x.get('rules')
        if r=='s7' and x.get('ms'): v['s7'].append(x['ms'])
        if r=='b8' and x.get('score') is not None: v['b8'].append(x['score'])
        if x.get('errors') is not None and x.get('acceptedInputs'): v['err'].append(x['errors']); v['combo'].append(x.get('maxCombo') or 0)
    elif t=='quit' and '"restart"' in data: v['restart']+=1
    elif t=='result_action': v['ra'][json.loads(data).get('action')]+=1
    elif t=='layout_change': v['laych']+=1
    elif t in ('practice_flow','library_flow'): v['prac']+=1; v['pracdays'].add(day)
    elif t=='share': v['share']+=1
    elif t=='room_create': v['rc']+=1
    elif t=='room_join': v['rj']+=1
    elif t=='mastery_promote':
        v['tier']=max(v['tier'],int(json.loads(data).get('sprintTier') or 1))
    elif t=='tower_save': v['tower']+=1
P=[(k,v) for k,v in V.items() if v['days']]
def seg(v):
    n=len(v['days'])
    return 'A core 5+ ngày' if n>=5 else 'B 3-4 ngày' if n>=3 else 'C 2 ngày' if n==2 else 'D 1 ngày'
G=collections.defaultdict(list)
for k,v in P: G[seg(v)].append(v)
def pct(f,vs): return f'{100*sum(1 for v in vs if f(v))/len(vs):.0f}%'
def med(xs): xs=[x for x in xs if x is not None]; return st.median(xs) if xs else None
tot=sum(sum(v['fin'].values()) for k,v in P)
print('segment n | share fins | med fins | med days | mobile | account | src top')
for g in sorted(G):
    vs=G[g]; f=sum(sum(v['fin'].values()) for v in vs)
    sc=collections.Counter(v['src'] for v in vs); n=len(vs)
    print(f"{g}: n={n} fins {100*f/tot:.0f}% med fins {med([sum(v['fin'].values()) for v in vs])} med days {med([len(v['days']) for v in vs])} mobile {pct(lambda v:v['dev']=='mobile',vs)} acct {pct(lambda v:v['uid'],vs)}")
    print('   src', ', '.join(f'{s} {100*c/n:.0f}%' for s,c in sc.most_common(6)))
    fm=collections.Counter(v['firstmode'] for v in vs); print('   first mode', ', '.join(f'{s} {100*c/n:.0f}%' for s,c in fm.most_common(5)))
    print('   firstseen wk', ', '.join(f'{s} {100*c/n:.0f}%' for s,c in sorted(collections.Counter(str(v['d0']-dt.timedelta(days=v['d0'].weekday())) for v in vs).items())))
    # day0
    print(f"   DAY0: med fins {med([sum(v['fin0'].values()) for v in vs])} | fin0>=5 {pct(lambda v:sum(v['fin0'].values())>=5,vs)} | fin0 modes>=2 {pct(lambda v:len([m for m in v['fin0'] if v['fin0'][m]])>=2,vs)}")
    # overall modes
    mt=collections.Counter(); 
    for v in vs: mt.update(v['fin'])
    s=sum(mt.values()); print('   finish mix', ', '.join(f'{m} {100*c/s:.0f}%' for m,c in mt.most_common()))
    print(f"   tried modes>=3 {pct(lambda v:len(v['fin'])>=3,vs)} | blitz any {pct(lambda v:v['fin']['blitz']>0,vs)} | tower any {pct(lambda v:v['fin']['zen']>0,vs)} | versus any {pct(lambda v:v['fin']['versus']>0,vs)} | group any {pct(lambda v:v['fin']['group']>0,vs)} | room create {pct(lambda v:v['rc']>0,vs)} join {pct(lambda v:v['rj']>0,vs)}")
    print(f"   practice any {pct(lambda v:v['prac']>0,vs)} | share {pct(lambda v:v['share']>0,vs)} | tier>=2 {pct(lambda v:v['tier']>=2,vs)} tier>=4 {pct(lambda v:v['tier']>=4,vs)} | layout phone-major {pct(lambda v:v['layout']['phone']>v['layout']['calculator'],vs)} laych {pct(lambda v:v['laych']>0,vs)}")
    ra=collections.Counter(); 
    for v in vs: ra.update(v['ra'])
    s=sum(ra.values()) or 1; print('   result actions', ', '.join(f'{a} {100*c/s:.0f}%' for a,c in ra.most_common(6)))
    rs=[v['restart']/max(1,sum(v['fin'].values())) for v in vs]; print(f"   restarts per finish med {med(rs):.2f}")
    # skill: first s7 time, best s7, improvement
    f7=[v['s7'][0]/1000 for v in vs if v['s7']]; b7=[min(v['s7'])/1000 for v in vs if v['s7']]
    imp=[(v['s7'][0]-min(v['s7']))/1000 for v in vs if len(v['s7'])>=3]
    print(f"   s7 first med {med(f7)} best med {med(b7)} improve med {med(imp)} (n {len(f7)})")
    fb=[v['b8'][0] for v in vs if v['b8']]; print(f"   b8 first score med {med(fb)} best med {med([max(v['b8']) for v in vs if v['b8']])}")
    print(f"   errors/finish med {med([st.mean(v['err']) for v in vs if v['err']])} maxCombo med {med([st.mean(v['combo']) for v in vs if v['combo']])}")
    h=collections.Counter()
    for v in vs: h.update(v['hours'])
    s=sum(h.values()); print('   hours', ' '.join(f'{a}-{a+2}h:{100*sum(h[x] for x in range(a,a+3))/s:.0f}%' for a in range(0,24,3)))
    w=collections.Counter()
    for v in vs: w.update(v['wk'])
    s=sum(w.values()); print('   weekday', ' '.join(f'{"T2 T3 T4 T5 T6 T7 CN".split()[a]}:{100*w[a]/s:.0f}%' for a in range(7)))
    if g!='D 1 ngày':
        rs=collections.Counter(); rm=collections.Counter()
        for v in vs: rs.update(v['retsrc']); rm.update(v['retmode'])
        s=sum(rs.values()); print('   return-day entry', ', '.join(f'{a} {100*c/s:.0f}%' for a,c in rs.most_common(5)), '| return mode', ', '.join(f'{a} {100*c/sum(rm.values()):.0f}%' for a,c in rm.most_common(5)))
        gaps=[]
        for v in vs:
            ds=sorted(v['days']); gaps+= [(b-a).days for a,b in zip(ds,ds[1:])]
        print(f"   gap days between play days: med {med(gaps)} share gap1 {100*sum(1 for x in gaps if x==1)/len(gaps):.0f}%")
        sp=[ (max(v['days'])-min(v['days'])).days for v in vs]; print(f"   lifespan days med {med(sp)}; still active last 3 days {pct(lambda v:max(v['days'])>=SNAP-dt.timedelta(days=3),vs)}")
# bot-ish check: s7 best < 20s
sus=[v for k,v in P if v['s7'] and min(v['s7'])<20000]
print('suspicious s7<20s visitors',len(sus), [seg(v) for v in sus])
