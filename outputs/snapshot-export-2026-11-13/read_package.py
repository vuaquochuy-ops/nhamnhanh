#!/usr/bin/env python3
"""Verify a Nhẩm Nhanh NDJSON package; optionally materialize an analytics SQLite.

python3 read_package.py /path/to/unzipped/package --verify
python3 read_package.py /path/to/unzipped/package --sqlite analytics.sqlite
"""
import argparse,gzip,hashlib,json,sqlite3
from pathlib import Path

def main():
    p=argparse.ArgumentParser(); p.add_argument('folder',type=Path); p.add_argument('--verify',action='store_true'); p.add_argument('--sqlite',type=Path)
    a=p.parse_args(); m=json.loads((a.folder/'manifest.json').read_text()); assert m['complete']
    db=None
    if a.sqlite:
        if a.sqlite.exists(): raise SystemExit('Output already exists; choose a new SQLite path.')
        db=sqlite3.connect(a.sqlite)
    total=0
    for table,t in m['tables'].items():
        assert table.replace('_','').isalnum()
        cols=[c['name'] for c in t['columns']]
        if db:
            schema=','.join('"'+c['name']+'" '+('INTEGER' if c['type']=='INTEGER' else 'REAL' if c['type']=='REAL' else 'TEXT') for c in t['columns'])
            db.execute('CREATE TABLE "'+table+'"('+schema+')')
        count=0
        for chunk in t['chunks']:
            path=a.folder/chunk['file']; h=hashlib.sha256()
            with path.open('rb') as f:
                for block in iter(lambda:f.read(8*1024**2),b''): h.update(block)
            assert h.hexdigest()==chunk['sha256'],f'Checksum mismatch: {path.name}'
            n=0
            with gzip.open(path,'rt',encoding='utf-8') as f:
                if db:
                    sql='INSERT INTO "'+table+'" VALUES('+','.join('?' for _ in cols)+')'
                    batch=[]
                    for line in f:
                        row=json.loads(line); assert list(row)==cols
                        batch.append(tuple(row[c] for c in cols)); n+=1
                        if len(batch)==1000: db.executemany(sql,batch); batch=[]
                    if batch: db.executemany(sql,batch)
                else:
                    for line in f: n+=1
            assert n==chunk['rows']; count+=n
        assert count==t['expectedRows']; total+=count
        if db: db.commit()
        print(table,count,flush=True)
    assert total==m['totalRows']
    if db:
        db.execute('CREATE TABLE analytics_manifest(json TEXT NOT NULL)')
        db.execute('INSERT INTO analytics_manifest VALUES(?)',(json.dumps(m),)); db.commit()
        assert db.execute('PRAGMA quick_check').fetchone()[0]=='ok'; db.close()
    print('Verified',len(m['tables']),'tables,',total,'rows.')
if __name__=='__main__': main()
