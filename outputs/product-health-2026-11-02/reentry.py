import sqlite3,json,collections,datetime as dt,sys
db=sqlite3.connect(f'file:{sys.argv[1]}?mode=ro',uri=True)
TZ=dt.timezone(dt.timedelta(hours=7)); day=lambda ms: dt.datetime.fromtimestamp(ms/1000,TZ).date()
first={}; fa={}; fl={}; seen=collections.defaultdict(dict); active=set()
for v,t,o,src in db.execute("select visitor,type,occurred,source from research_events where type in ('visit','first_input') and visitor!='' order by occurred"):
    d=day(o)
    try: s=json.loads(src or '{}')
    except: s={}
    a=s.get('arrival'); l=s.get('link') or (s.get('source') and 'friend') or None
    if v not in first: first[v]=d; fa[v]=a; fl[v]=l
    if t=='visit' and d not in seen[v]: seen[v][d]=(a,l)
    if t=='first_input': active.add((v,d))
C=collections.Counter(); L=collections.Counter()
for v,d in active:
    if d<=first[v]: continue
    a,l=seen[v].get(d,(None,None))
    if a is None and l is None: k='không có lượt visit/link (mở lại trang không tải mới, hoặc thiếu dữ liệu)'
    elif a==fa[v]: k='cùng arrival lần đầu (mở lại tab/trang cũ)'
    elif l and l==fl[v]: k='click lại đúng link cũ (lưu bài/lưu link/lịch sử/thấy lại bài cũ)'
    elif l: k='click link khác (bài mới, bio, bạn gửi)'; L[l]+=1
    else: k='vào không qua link (gõ địa chỉ, bookmark, màn hình chính)'
    C[k]+=1
n=sum(C.values()); print('visitor-ngày quay lại:',n)
for k,c in C.most_common(): print(f'  {100*c/n:4.1f}%  {c:5}  {k}')
print('  link khác:',L.most_common(8))
