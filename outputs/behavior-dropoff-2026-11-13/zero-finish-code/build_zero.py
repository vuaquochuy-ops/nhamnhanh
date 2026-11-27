import zipfile, gzip, json, sqlite3, io, sys, random, datetime as dt
VN = dt.timezone(dt.timedelta(hours=7)); day = lambda ms: dt.datetime.fromtimestamp(ms/1000, VN).date()
S = sys.argv[1]; zp = sys.argv[2]
src = sqlite3.connect(S+'/slim/slim.sqlite')
bad = {r[0] for r in src.execute('select identity from research_flags where is_test=1')} | {l.strip() for l in open(S+'/slim/qa-test-identities.txt') if l.strip() and not l.startswith('#')}
START = int(dt.datetime(2026,10,14,tzinfo=VN).timestamp()*1000)
ev = {}
for v,u,t,occ,b in src.execute("select visitor,user_id,type,occurred,json_extract(data,'$.browser') from research_events order by visitor,occurred"):
    if v in bad or (u and u in bad): continue
    e = ev.setdefault(v, dict(fi=None, fin=[], web=True, st=0))
    if t=='first_input' and e['fi'] is None: e['fi']=occ
    if b=='native': e['web']=False
    if t=='finish': e['fin'].append(occ)
zero, ctrl = set(), []
for v,e in ev.items():
    if e['fi'] is None or e['fi']<START or not e['web']: continue
    d0 = day(e['fi']); n = sum(1 for f in e['fin'] if day(f)==d0)
    (zero.add(v) if n==0 else ctrl.append(v))
random.seed(1); ctrl = set(random.sample(ctrl, 3000))
print('zero', len(zero), 'ctrl', len(ctrl))
z = zipfile.ZipFile(zp); root='nham-nhanh-analytics-2026-11-13/'
man = json.loads(z.read(root+'manifest.json'))
db = sqlite3.connect(S+'/zero.sqlite')
db.execute('create table ev(grp TEXT,visitor TEXT,user_id TEXT,session TEXT,play TEXT,type TEXT,mode TEXT,occurred INTEGER,received INTEGER,version TEXT,source TEXT,device TEXT,data TEXT)')
n=0
for ch in man['tables']['research_events']['chunks']:
    for line in gzip.open(io.BytesIO(z.read(root+ch['file'])),'rt'):
        r = json.loads(line); v = r['visitor']
        g = 'zero' if v in zero else 'ctrl' if v in ctrl else None
        if g:
            db.execute('insert into ev values(?,?,?,?,?,?,?,?,?,?,?,?,?)',[g]+[r[c] for c in ('visitor','user_id','session','play','type','mode','occurred','received','version','source','device','data')]); n+=1
db.execute('create index i on ev(visitor,occurred)'); db.commit(); print('rows',n)
