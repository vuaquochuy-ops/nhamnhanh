import sqlite3,sys,collections,datetime as dt,statistics as st
db=sqlite3.connect(f'file:{sys.argv[1]}?mode=ro',uri=True)
TZ=dt.timezone(dt.timedelta(hours=7)); SNAP=dt.date(2026,11,2)
day=lambda ms: dt.datetime.fromtimestamp(ms/1000,TZ).date()
# Active = any event except passive ones? use any event with heartbeat/visit etc (app open)
first={}; dev={}; days=collections.defaultdict(set)
sess=collections.defaultdict(lambda:[None,None,0,None,None])  # min,max,activeMs,visitor,device
for v,s,t,o,d,am in db.execute("select visitor,session,type,occurred,device,case when type='heartbeat' then json_extract(data,'$.activeMs') end from research_events where visitor!='' order by occurred"):
    if v not in first: first[v]=day(o); dev[v]=d
    days[v].add(day(o))
    x=sess[s]
    if x[0] is None: x[0]=o; x[3]=v; x[4]=dev[v]
    x[1]=o
    if am: x[2]+=min(am,60000)
def ret(N,flt=lambda v:True):
    e=[v for v in first if flt(v) and first[v]+dt.timedelta(days=N)<SNAP]
    r=sum(1 for v in e if first[v]+dt.timedelta(days=N) in days[v]); return f'{100*r/len(e):.1f}% ({r}/{len(e)})'
print('GA-style retention: anchor=first seen (any event), return=any event on day N (VN)')
for lab,f in [('all',lambda v:True),('mobile',lambda v:dev[v]=='mobile'),('desktop',lambda v:dev[v]=='desktop')]:
    print(' ',lab,'D1',ret(1,f),'D7',ret(7,f),'D14',ret(14,f))
# per visitor-day engagement (exclude today partial)
vd=collections.defaultdict(lambda:[0,0,0])  # sessions, active ms, span ms
for s,(a,b,am,v,d) in sess.items():
    if a is None or day(a)>=SNAP: continue
    k=(v,day(a),d); vd[k][0]+=1; vd[k][1]+=am; vd[k][2]+=min(b-a,3*3600*1000)
for lab,dd in [('mobile','mobile'),('desktop','desktop')]:
    rows=[x for k,x in vd.items() if k[2]==dd]
    sl=[x[1]/x[0] for x in rows]
    print(f'{lab}: visitor-days {len(rows)} | playtime/day active mean {st.mean(x[1] for x in rows)/60000:.1f}m median {st.median(x[1] for x in rows)/60000:.1f}m | span mean {st.mean(x[2] for x in rows)/60000:.1f}m | sessions/day mean {st.mean(x[0] for x in rows):.2f} median {st.median(x[0] for x in rows)} | session len active mean {st.mean(sl)/60000:.1f}m')
    # all sessions
    ss=[(am,b-a) for s,(a,b,am,v,d) in sess.items() if d==dd and a]
    print(f'   sessions {len(ss)} active mean {st.mean(x[0] for x in ss)/60000:.2f}m median {st.median(x[0] for x in ss)/60000:.2f}m; span median {st.median(x[1] for x in ss)/60000:.2f}m')
# DAU/MAU October (any event)
dau=collections.Counter()
for v,ds in days.items():
    for d in ds: dau[d]+=1
oct_=[dt.date(2026,10,i) for i in range(1,32)]
mau=sum(1 for v,ds in days.items() if any(d.month==10 for d in ds))
print('Oct MAU',mau,'avg DAU',round(st.mean(dau[d] for d in oct_),1),'DAU/MAU',f'{100*st.mean(dau[d] for d in oct_)/mau:.1f}%')
# last 30 days rolling
l30=[SNAP-dt.timedelta(days=i) for i in range(1,31)]
m30=sum(1 for v,ds in days.items() if any(d in l30 for d in ds))
print('30d to 1/11: MAU',m30,'avg DAU',round(st.mean(dau[d] for d in l30),1),'last7 avg DAU',round(st.mean(dau[d] for d in l30[:7]),1),'DAU 1/11',dau[l30[0]])
# monthly new users
print('new visitors Oct',sum(1 for v in first if first[v].month==10))
