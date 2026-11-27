import sqlite3,json,sys,collections,datetime as dt
db=sqlite3.connect(f'file:{sys.argv[1]}?mode=ro',uri=True)
TZ=dt.timezone(dt.timedelta(hours=7)); SNAP=dt.date(2026,11,2)
day=lambda ms: dt.datetime.fromtimestamp(ms/1000,TZ).date()
pct=lambda a,b: f'{a}/{b}={100*a/b:.1f}%' if b else '-'
V=collections.defaultdict(lambda:{'first':None,'src':None,'d0':None,'days':set(),'d0modes':collections.Counter(),'retmodes':collections.Counter(),'create':0,'join':0,'share':0,'fin':0})
for vis,t,mode,occ,src,data in db.execute("select visitor,type,mode,occurred,source,data from research_events where visitor!='' and type in ('visit','start','first_input','finish','room_create','room_join','share','group_flow') order by occurred"):
    v=V[vis]
    if v['first'] is None:
        v['first']=occ
        try: s=json.loads(src or '{}')
        except: s={}
        v['src']='invite' if s.get('source')=='friend' else (s.get('link') or '(none)')
    if t=='first_input':
        d=day(occ)
        if v['d0'] is None: v['d0']=d
        v['days'].add(d)
    if t=='finish':
        v['fin']+=1
        if v['d0'] and day(occ)==v['d0']: v['d0modes'][mode]+=1
        elif v['d0']: v['retmodes'][mode]+=1
    if t=='room_create': v['create']+=1
    if t=='room_join': v['join']+=1
    if t=='share': v['share']+=1
el=[v for v in V.values() if v['d0'] and v['d0']+dt.timedelta(days=1)<SNAP]
D1=lambda v: v['d0']+dt.timedelta(days=1) in v['days']
print('eligible',len(el),'D1',pct(sum(map(D1,el)),len(el)))
inv=[v for v in el if v['src']=='invite']
print('NEW VISITORS VIA INVITE:',pct(len(inv),len(el)),' their D1',pct(sum(map(D1,inv)),len(inv)))
def grp(name,f):
    a=[v for v in el if f(v)]; b=[v for v in el if not f(v)]
    print(f'  {name:32} n={len(a):5} D1 {pct(sum(map(D1,a)),len(a)):18} | rest D1 {pct(sum(map(D1,b)),len(b))}')
print('DAY-0 MODE (finished >=1 on day0) vs D1 [correlation]')
for m in ['sprint','blitz','zen','versus','group']:
    grp('day0 finished '+m, lambda v,m=m: v['d0modes'][m]>0)
grp('day0 ONLY sprint', lambda v: set(v['d0modes'])=={'sprint'})
grp('created room (ever)', lambda v: v['create']>0)
grp('joined room (ever)', lambda v: v['join']>0)
print('ROOMS: visitors creating',sum(1 for v in V.values() if v['create']),' joining',sum(1 for v in V.values() if v['join']),' share users',sum(1 for v in V.values() if v['share']),' share events',sum(v['share'] for v in V.values()),' finishes',sum(v['fin'] for v in V.values()))
print('RETURN-DAY FINISHES BY MODE (D1+ days, all visitors):')
tot=collections.Counter()
for v in V.values(): tot.update(v['retmodes'])
s=sum(tot.values()); print('  ',{k:f'{100*c/s:.0f}%' for k,c in tot.most_common()}, 'n',s)
t0=collections.Counter()
for v in V.values(): t0.update(v['d0modes'])
s=sum(t0.values()); print('DAY0 FINISHES BY MODE:',{k:f'{100*c/s:.0f}%' for k,c in t0.most_common()},'n',s)
# group sessions
G=collections.defaultdict(lambda:{'part':0,'rounds':0,'vis':set()})
for data,vis in db.execute("select data,visitor from research_events where type='group_flow'"):
    d=json.loads(data); g=G[d.get('groupSession')]
    g['part']=max(g['part'],d.get('groupParticipants') or 0); g['rounds']=max(g['rounds'],d.get('groupRoundNo') or 0); g['vis'].add(vis)
gs=[g for k,g in G.items() if k]
import statistics as st
print('GROUP sessions',len(gs),' participants median',st.median([g['part'] for g in gs]),' >=3 people',sum(g['part']>=3 for g in gs),' rounds median',st.median([g['rounds'] for g in gs]),' rounds>=3',sum(g['rounds']>=3 for g in gs))
# versus matches
pairs=collections.Counter(tuple(sorted((a,b))) for a,b in db.execute('select a,b from versus_matches'))
print('VERSUS matches',sum(pairs.values()),' distinct pairs',len(pairs),' pairs with 1 match',sum(c==1 for c in pairs.values()),' top pair',pairs.most_common(1)[0][1])
own=collections.Counter()
for (a,b),c in pairs.items(): own[a]+=c; own[b]+=c
print('  distinct players',len(own),' players with >=10 matches',sum(c>=10 for c in own.values()), ' share of matches from top 20 players', f"{100*sum(c for _,c in own.most_common(20))/(2*sum(pairs.values())):.0f}%")
