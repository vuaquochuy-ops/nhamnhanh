import sqlite3,collections,datetime as dt,sys
db=sqlite3.connect(f'file:{sys.argv[1]}?mode=ro',uri=True)
TZ=dt.timezone(dt.timedelta(hours=7)); SNAP=dt.date(2026,11,2)
day=lambda ms: dt.datetime.fromtimestamp(ms/1000,TZ).date()
days=collections.defaultdict(set)
for v,o in db.execute("select visitor,occurred from research_events where type='first_input'"): days[v].add(day(o))
def seg(v):
    d=days.get(v)
    if not d: return None
    d0=min(d)
    if d0+dt.timedelta(days=1)>=SNAP: return None
    n=len(d)
    return 'chơi ≥3 ngày' if n>=3 else ('quay lại 2 ngày' if n==2 else 'chỉ 1 ngày')
def table(rows,label):
    C=collections.defaultdict(collections.Counter)
    for v,val in rows:
        s=seg(v)
        if s and val: C[s][val]+=1
    print('==',label)
    for s in ['chỉ 1 ngày','quay lại 2 ngày','chơi ≥3 ngày']:
        t=sum(C[s].values()); print(f'  {s:16} n={t:4}  '+'  '.join(f'{k} {100*c/t:.0f}%' for k,c in C[s].most_common(7)))
table(db.execute("select visitor,motive from research_surveys where submitted is not null"),'Khảo sát tự động: động cơ')
table(db.execute("select visitor,age from research_surveys where submitted is not null"),'Khảo sát tự động: tuổi')
table(db.execute("select visitor,motive from research_survey_manual where submitted is not null"),'Khảo sát thủ công: động cơ')
for col in ['fun','difficulty','input','replay']:
    C=collections.defaultdict(list)
    for v,x in db.execute(f"select visitor,{col} from research_survey_manual where submitted is not null and {col} is not null"):
        s=seg(v)
        if s: C[s].append(float(x))
    print(f'  {col:10}',' | '.join(f'{s} {sum(C[s])/len(C[s]):.2f} (n={len(C[s])})' for s in ['chỉ 1 ngày','quay lại 2 ngày','chơi ≥3 ngày'] if C[s]))
R=collections.Counter(); N=0
for r, in db.execute("select reason from research_return_surveys where submitted is not null"):
    N+=1; R[r]+=1
print('== Lý do quay lại (khảo sát khi quay lại) n=',N, dict(R.most_common()))
print('   ghi chú tự do khi quay lại:',db.execute("select count(*) from research_return_surveys where note is not null and note!=''").fetchone()[0])
print('== Tỷ lệ trả lời khảo sát tự động:',db.execute("select count(*),sum(submitted is not null) from research_surveys").fetchone())
