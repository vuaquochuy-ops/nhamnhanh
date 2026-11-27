import zipfile, gzip, json, sqlite3, hashlib, sys, io
zp, out = sys.argv[1], sys.argv[2]
z = zipfile.ZipFile(zp); root = 'nham-nhanh-analytics-2026-11-13/'
man = json.loads(z.read(root+'manifest.json'))
print('snapshotAtVN', man['snapshotAtVN'], 'lastReceivedAtVN', man['lastReceivedAtVN'], 'complete', man['complete'])
db = sqlite3.connect(out)
db.execute('create table research_events(event TEXT,visitor TEXT,user_id TEXT,session TEXT,play TEXT,type TEXT,mode TEXT,occurred INTEGER,received INTEGER,version TEXT,source TEXT,device TEXT,data TEXT)')
db.execute('create table research_flags(identity TEXT,is_test INTEGER,note TEXT,updated INTEGER)')
KEEP = {'first_input','start','finish','quit','result_action','result_view'}
for tname in ('research_events','research_flags'):
    t = man['tables'][tname]; n = 0; tot = 0
    for ch in t['chunks']:
        raw = z.read(root+ch['file'])
        assert hashlib.sha256(raw).hexdigest() == ch['sha256'], ch['file']
        for line in gzip.open(io.BytesIO(raw), 'rt'):
            r = json.loads(line); tot += 1
            if tname == 'research_flags':
                db.execute('insert into research_flags values(?,?,?,?)', (r['identity'], r['is_test'], r.get('note'), r.get('updated'))); n += 1
            elif r['type'] in KEEP:
                db.execute('insert into research_events values(?,?,?,?,?,?,?,?,?,?,?,?,?)', [r[c] for c in ('event','visitor','user_id','session','play','type','mode','occurred','received','version','source','device','data')]); n += 1
    print(tname, 'expected', t['expectedRows'], 'read', tot, 'kept', n)
db.execute('create index e on research_events(visitor,occurred)'); db.commit()
