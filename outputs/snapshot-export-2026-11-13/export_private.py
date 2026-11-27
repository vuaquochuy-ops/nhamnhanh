#!/usr/bin/env python3
"""Read an immutable local backup; export only the production analytics allowlist.

No network, no credentials, no writes to source. Resume at verified table/chunk
boundaries. Output belongs under ignored work/, never Git.
"""
import argparse, gzip, hashlib, json, os, re, shutil, sqlite3, time
from pathlib import Path
from datetime import datetime, timezone, timedelta

os.umask(0o077)
VN=timezone(timedelta(hours=7))
DROP={'note','message','headline','rationale','post_url','name','displayname',
      'display_name','username','email','phone','password','passwordhash','salt',
      'cookie','authorization','token','seed','ip','useragent','user_agent',
      'referrer','url','href','contact','feedback','comment','freetext','free_text'}
PII=re.compile(r'[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}|https?://\S+|(?<!\w)(?:\+?84|0)[\d .()-]{8,14}\d(?!\w)')
def scrub(v):
    if isinstance(v,dict):
        return {k:None if k.lower() in DROP or k.lower().endswith('name') or any(x in k.lower() for x in ('password','secret','cookie','email','phone','token','seed')) else scrub(x) for k,x in v.items()}
    if isinstance(v,list): return [scrub(x) for x in v]
    if isinstance(v,str): return PII.sub('[REDACTED]',v)
    return v
def clean(k,v):
    if k.lower() in DROP: return None
    if not isinstance(v,str): return v
    if v.startswith(('{','[')):
        try: return json.dumps(scrub(json.loads(v)),ensure_ascii=False,separators=(',',':'))
        except (ValueError,TypeError): return None
    return PII.sub('[REDACTED]',v)
def sha(p):
    h=hashlib.sha256()
    with p.open('rb') as f:
        for b in iter(lambda:f.read(8*1024**2),b''): h.update(b)
    return h.hexdigest()
def save(p,v):
    q=p.with_suffix('.partial'); q.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n'); q.replace(p)
def main():
    ap=argparse.ArgumentParser(); ap.add_argument('source',type=Path); ap.add_argument('output',type=Path)
    ap.add_argument('--allowlist',type=Path,required=True); ap.add_argument('--backup-name',required=True)
    a=ap.parse_args(); source=a.source.resolve(); out=a.output.resolve(); out.mkdir(parents=True,exist_ok=True)
    # Explicit selection from the reviewed production exporter, never SELECT *.
    code=a.allowlist.read_text().split('const quote=')[0]
    tables={k:cols.split() for k,cols in re.findall(r"^\s*([a-z_]+):'([^']+)'\.split\(' '\)",code,re.M)}
    assert len(tables)==35, f'Unexpected allowlist length {len(tables)}'
    tables['guest_results']='id owner mode started rules ranked result claimed_user'.split()
    db=sqlite3.connect(source.as_uri()+'?mode=ro',uri=True)
    available={r[0] for r in db.execute("SELECT name FROM sqlite_master WHERE type='table'")}
    input_manifest=json.loads(db.execute('SELECT json FROM analytics_manifest').fetchone()[0]) if 'analytics_manifest' in available else None
    checkpoint=out/'checkpoint.json'; manifest=out/'manifest.json'
    fingerprint={'name':source.name,'bytes':source.stat().st_size,'mtimeNs':source.stat().st_mtime_ns}
    if checkpoint.exists():
        m=json.loads(checkpoint.read_text()); assert m['sourceFingerprint']==fingerprint
    else:
        assert db.execute('PRAGMA quick_check').fetchone()[0]=='ok'
        last=db.execute('SELECT MAX(received) FROM research_events').fetchone()[0]
        m={'version':'nham-claude-ndjson-v1','complete':False,'sourceFingerprint':fingerprint,
           'sourceFile':a.backup_name,'sourceMethod':'direct production analytics allowlist via Railway Console' if input_manifest else 'full backup',
           'snapshotAtVN':datetime.fromtimestamp(input_manifest['snapshotAt']/1000,VN).isoformat() if input_manifest else None,
           'lastReceivedAtVN':datetime.fromtimestamp(last/1000,VN).isoformat(),
           'exportedAtVN':datetime.now(VN).isoformat(),'tables':{},'missing':[],
           'privacy':'Production analytics column allowlist; free-text/name/contact/auth fields removed. Stable IDs retained for joins: pseudonymous, NOT anonymous. Not a production restore.',
           'sourceIntegrity':'quick_check ok','chunkRows':50000}
        save(checkpoint,m)
    for table,cols in tables.items():
        physical='guest_tickets' if table=='guest_results' and 'guest_results' not in available else table
        schema=db.execute(f'PRAGMA table_info("{physical}")').fetchall()
        if not schema:
            if table not in m['missing']: m['missing'].append(table)
            continue
        assert set(cols)<=set(r[1] for r in schema),f'Schema drift: {table}'
        where=' WHERE result IS NOT NULL' if physical=='guest_tickets' else ''
        expected=db.execute(f'SELECT COUNT(*) FROM "{physical}"'+where).fetchone()[0]
        tm=m['tables'].setdefault(table,{'expectedRows':expected,'columns':[{'name':c,'type':next(r[2] for r in schema if r[1]==c)} for c in cols], 'chunks':[],'complete':False})
        assert tm['expectedRows']==expected
        if tm['complete']:
            for chunk in tm['chunks']: assert sha(out/chunk['file'])==chunk['sha256']
            continue
        offset=sum(c['rows'] for c in tm['chunks'])
        for chunk in tm['chunks']: assert sha(out/chunk['file'])==chunk['sha256']
        names=','.join('"'+c+'"' for c in cols)
        cursor=db.execute(f'SELECT {names} FROM "{physical}"'+where+' ORDER BY rowid LIMIT -1 OFFSET ?', (offset,))
        while True:
            rows=cursor.fetchmany(50000)
            if not rows: break
            if shutil.disk_usage(out).free<256*1024**2: raise RuntimeError('Less than 256 MiB free; checkpoint retained')
            name=f'{table}-{len(tm["chunks"]):04d}.ndjson.gz'; dest=out/name; temp=out/(name+'.partial')
            with gzip.open(temp,'wt',encoding='utf-8',compresslevel=1) as f:
                for row in rows:
                    f.write(json.dumps({c:clean(c,v) for c,v in zip(cols,row)},ensure_ascii=False,separators=(',',':'))+'\n')
            temp.replace(dest); offset+=len(rows)
            tm['chunks'].append({'file':name,'rows':len(rows),'bytes':dest.stat().st_size,'sha256':sha(dest)})
            save(checkpoint,m)
            print(json.dumps({'table':table,'rows':offset,'expected':expected}),flush=True)
        assert offset==expected
        tm['complete']=True; save(checkpoint,m)
    m['complete']=True; m['totalRows']=sum(t['expectedRows'] for t in m['tables'].values())
    m['completedAtVN']=datetime.now(VN).isoformat(); save(manifest,m); save(checkpoint,m)
    print(json.dumps({'complete':True,'tables':len(m['tables']),'rows':m['totalRows'],'lastReceivedAtVN':m['lastReceivedAtVN']}),flush=True)
if __name__=='__main__': main()
