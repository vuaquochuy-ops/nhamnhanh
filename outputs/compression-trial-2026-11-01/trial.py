"""Lossless offline compression experiment on a complete backup.

No network calls, production paths, retention changes, or dropped rows.
Run with private source/output paths. Only aggregates/hashes go to evidence.
"""
import argparse
import gc
import gzip
import hashlib
import json
import os
import struct
import time
import zlib
from pathlib import Path
import apsw
from gzip_sqlite import open_gzip

MAGIC = b'NNZ1\x00'
TARGETS = {'research_events': {'data'}, 'training_requests': {'body', 'response'}}


def quote(s): return '"'+s.replace('"','""')+'"'


def pack(v):
    if not isinstance(v, str): return v
    raw = v.encode('utf-8')
    compressed = MAGIC + zlib.compress(raw, 6)
    return compressed if len(compressed) < len(raw) else v


def unpack(v):
    if isinstance(v, bytes) and v.startswith(MAGIC):
        return zlib.decompress(v[len(MAGIC):]).decode('utf-8')
    return v


def feed(h, row):
    # Type and length framing preserves NULL, integer/float, bytes, and Unicode.
    for value in row:
        if value is None: tag, b = b'N', b''
        elif isinstance(value, int): tag, b = b'I', str(value).encode()
        elif isinstance(value, float): tag, b = b'F', struct.pack('>d', value)
        elif isinstance(value, str): tag, b = b'T', value.encode('utf-8')
        else: tag, b = b'B', bytes(value)
        h.update(tag + struct.pack('>Q',len(b)) + b)
    h.update(b'R')


def fingerprint(db, table, columns, decode=False):
    h=hashlib.sha256(); n=0
    positions={i+1 for i,c in enumerate(columns) if c in TARGETS.get(table,set())}
    for row in db.execute('SELECT rowid,* FROM '+quote(table)+' ORDER BY rowid'):
        if decode: row=tuple(unpack(v) if i in positions else v for i,v in enumerate(row))
        feed(h,row); n+=1
    return {'rows':n,'sha256':h.hexdigest()}


def main():
    p=argparse.ArgumentParser();p.add_argument('source');p.add_argument('destination');p.add_argument('evidence');p.add_argument('--memory',action='store_true');p.add_argument('--no-archive',action='store_true');p.add_argument('--runtime-fixtures');p.add_argument('--runtime-db');args=p.parse_args()
    os.umask(0o077)
    output=Path(args.destination); assert not output.exists(), 'destination must be new'
    start=time.monotonic(); source=Path(args.source)
    raw_hash=hashlib.sha256(); compressed_hash=hashlib.sha256();raw_bytes=0
    with source.open('rb') as f:
        while b:=f.read(1024*1024):compressed_hash.update(b)
    with gzip.open(source,'rb') as f:
        while b:=f.read(1024*1024):raw_hash.update(b);raw_bytes+=len(b)
    print(json.dumps({'stage':'source_gzip_crc_pass','rawBytes':raw_bytes}),flush=True)
    vfs,db=open_gzip(source,capacity=1024)
    integrity=list(db.execute('PRAGMA integrity_check'))
    assert integrity==[('ok',)], 'source integrity failed'
    fk=list(db.execute('PRAGMA foreign_key_check')); assert not fk,'source foreign keys failed'
    vfs.handle.capacity=32
    while len(vfs.handle.cache)>32:vfs.handle.cache.popitem(last=False)
    gc.collect()
    print(json.dumps({'stage':'source_full_integrity_and_foreign_keys_pass'}),flush=True)
    schema=list(db.execute('SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE sql IS NOT NULL ORDER BY rowid'))
    tables=[r for r in schema if r[0]=='table' and r[1]!='sqlite_sequence']
    assert all('WITHOUT ROWID' not in r[3].upper() for r in tables)
    report={'source':{'gzipBytes':source.stat().st_size,'gzipSHA256':compressed_hash.hexdigest(),'databaseBytes':raw_bytes,'databaseSHA256':raw_hash.hexdigest(),'integrity':'ok','foreignKeyViolations':len(fk)},'codec':'NNZ1 + zlib level 6, only if smaller, UTF-8 lossless','targets':{k:sorted(v) for k,v in TARGETS.items()},'tables':{},'payloads':{},'controlTables':{}}
    candidate=apsw.Connection(':memory:' if args.memory else str(output))
    database_size=lambda: candidate.pragma('page_count')*candidate.pragma('page_size')
    candidate.execute('PRAGMA page_size=4096; PRAGMA journal_mode=OFF; PRAGMA synchronous=OFF; PRAGMA foreign_keys=OFF; PRAGMA cache_size=-16384; PRAGMA temp_store=MEMORY')
    # Disposable output only. Original archive and production are never writable.
    for typ,name,table,sql in tables:candidate.execute(sql)
    for typ,name,table,sql in tables:
        t=time.monotonic();columns=[r[1] for r in db.execute('PRAGMA table_info('+quote(name)+')')]
        positions={i for i,c in enumerate(columns) if c in TARGETS.get(name,set())}
        original_hash=hashlib.sha256();n=0;batch=[];stats={c:{'rawBytes':0,'storedBytes':0,'compressedCells':0,'unchangedCells':0} for c in TARGETS.get(name,set())}
        sql_insert='INSERT INTO '+quote(name)+'(rowid,'+','.join(map(quote,columns))+') VALUES('+','.join('?' for _ in range(len(columns)+1))+')'
        candidate.execute('BEGIN')
        for row in db.execute('SELECT rowid,* FROM '+quote(name)+' ORDER BY rowid'):
            feed(original_hash,row);new=list(row)
            for i in positions:
                value=row[i+1];new[i+1]=pack(value);s=stats[columns[i]]
                assert unpack(new[i+1])==value, 'round-trip mismatch'
                if value is not None:
                    s['rawBytes']+=len(value.encode('utf-8')) if isinstance(value,str) else len(value)
                    s['storedBytes']+=len(new[i+1].encode('utf-8')) if isinstance(new[i+1],str) else len(new[i+1])
                s['compressedCells' if new[i+1]!=value else 'unchangedCells']+=1
            batch.append(tuple(new));n+=1
            if len(batch)>=1000:candidate.executemany(sql_insert,batch);batch.clear()
        if batch:candidate.executemany(sql_insert,batch)
        candidate.execute('COMMIT')
        report['tables'][name]={'rows':n,'originalSHA256':original_hash.hexdigest()}
        if stats:report['payloads'][name]=stats
        print(json.dumps({'stage':'copied','table':name,'rows':n,'seconds':round(time.monotonic()-t,2)}),flush=True)
    # Preserve sqlite_sequence, even values exceeding the highest extant rowid.
    sequence=list(db.execute('SELECT rowid,* FROM sqlite_sequence ORDER BY rowid'))
    candidate.execute('DELETE FROM sqlite_sequence')
    candidate.executemany('INSERT INTO sqlite_sequence(rowid,name,seq) VALUES(?,?,?)',sequence)
    for typ,name,table,sql in schema:
        if typ!='table':candidate.execute(sql)
    candidate.execute('PRAGMA user_version='+str(db.pragma('user_version')))
    candidate.execute('PRAGMA application_id='+str(db.pragma('application_id')))
    print(json.dumps({'stage':'indexes_complete','candidateBytes':database_size()}),flush=True)
    assert list(candidate.execute('PRAGMA integrity_check'))==[('ok',)]
    assert not list(candidate.execute('PRAGMA foreign_key_check'))
    for typ,name,table,sql in tables:
        columns=[r[1] for r in db.execute('PRAGMA table_info('+quote(name)+')')]
        actual=fingerprint(candidate,name,columns,True);expected=report['tables'][name]
        assert actual['rows']==expected['rows'] and actual['sha256']==expected['originalSHA256'], 'table mismatch: '+name
        expected.update({'decodedSHA256':actual['sha256'],'allFieldsMatch':True})
    assert sequence==list(candidate.execute('SELECT rowid,* FROM sqlite_sequence ORDER BY rowid'))
    report['schemaMatches']=sorted((r[0],r[1],r[2],r[3]) for r in schema)==sorted(candidate.execute('SELECT type,name,tbl_name,sql FROM sqlite_schema WHERE sql IS NOT NULL'))
    assert report['schemaMatches']
    report['candidate']={'databaseBytes':database_size(),'pageSize':candidate.pragma('page_size'),'pageCount':candidate.pragma('page_count'),'freelistCount':candidate.pragma('freelist_count'),'integrity':'ok','foreignKeyViolations':0,'allTablesAllFieldsMatch':True,'sqliteSequenceMatches':True}
    report['candidate']['objectsMB']={r[0]:round(r[1]/1e6,3) for r in candidate.execute('SELECT coalesce(s.tbl_name,x.name),sum(x.pgsize) FROM dbstat x LEFT JOIN sqlite_schema s ON s.name=x.name GROUP BY coalesce(s.tbl_name,x.name)')}
    # Independent no-compression controls, same DDL/order/indexes/SQLite version.
    # One table at a time in RAM avoids creating another 3.3GB file on this Mac.
    for name in TARGETS:
        t=time.monotonic();control=apsw.Connection(':memory:');control.execute('PRAGMA page_size=4096; PRAGMA foreign_keys=OFF; PRAGMA temp_store=MEMORY')
        table=next(r for r in tables if r[1]==name);control.execute(table[3])
        cols=[r[1] for r in db.execute('PRAGMA table_info('+quote(name)+')')]
        sql_insert='INSERT INTO '+quote(name)+'(rowid,'+','.join(map(quote,cols))+') VALUES('+','.join('?' for _ in range(len(cols)+1))+')'
        control.execute('BEGIN');control.executemany(sql_insert,db.execute('SELECT rowid,* FROM '+quote(name)+' ORDER BY rowid'));control.execute('COMMIT')
        for typ,index,table,sql in schema:
            if typ=='index' and table==name:control.execute(sql)
        original=fingerprint(control,name,cols)
        assert original['sha256']==report['tables'][name]['originalSHA256']
        size=control.execute('SELECT sum(pgsize) FROM dbstat WHERE name IN (SELECT name FROM sqlite_schema WHERE tbl_name=?)',(name,)).get
        compressed=candidate.execute('SELECT sum(pgsize) FROM dbstat WHERE name IN (SELECT name FROM sqlite_schema WHERE tbl_name=?)',(name,)).get
        report['controlTables'][name]={'uncompressedBytes':size,'compressedBytes':compressed,'savedBytes':size-compressed,'savedPercent':round((1-compressed/size)*100,2),'allFieldsMatch':True,'seconds':round(time.monotonic()-t,2)}
        control.close();gc.collect()
        print(json.dumps({'stage':'control_complete','table':name,**report['controlTables'][name]}),flush=True)
    if args.runtime_db:
        assert args.runtime_fixtures
        small=apsw.Connection(args.runtime_db);small.execute('PRAGMA journal_mode=OFF; PRAGMA synchronous=OFF')
        keep={'training_owners','training_requests','sprint_mastery_state','sprint_mastery_attempts','sprint_mastery_completions'}
        for typ,name,table,sql in tables:
            if name not in keep:continue
            small.execute(sql)
            if name=='training_requests':
                fixtures=(json.loads(l) for l in open(args.runtime_fixtures))
                rows=[candidate.execute('SELECT * FROM training_requests WHERE owner=? AND id=?',(f['owner'],f['id'])).get for f in fixtures if f['kind']=='request']
            else:rows=candidate.execute('SELECT * FROM '+quote(name))
            count=len(list(candidate.execute('PRAGMA table_info('+quote(name)+')')))
            small.execute('BEGIN');small.executemany('INSERT INTO '+quote(name)+' VALUES('+','.join('?' for _ in range(count))+')',rows);small.execute('COMMIT')
        # Metadata rows exercise SQL length/json_extract through the decoder.
        name='research_events';small.execute(next(r[3] for r in tables if r[1]==name))
        rows=candidate.execute('SELECT * FROM research_events ORDER BY rowid LIMIT 1000')
        count=len(list(candidate.execute('PRAGMA table_info(research_events)')))
        small.execute('BEGIN');small.executemany('INSERT INTO research_events VALUES('+','.join('?' for _ in range(count))+')',rows);small.execute('COMMIT');small.close()
        report['runtimeFixtureDatabaseCreated']=True
    # Persist completed checks before any optional archival step. Archiving is
    # not needed to establish lossless SQLite row/schema/size parity.
    Path(args.evidence+'.checks.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    if args.memory and not args.no_archive:
        serialized=candidate.serialize('main');h=hashlib.sha256(serialized).hexdigest()
        assert len(serialized)==report['candidate']['databaseBytes']
        with output.open('xb') as raw:
            with gzip.GzipFile(fileobj=raw,mode='wb',compresslevel=1,mtime=0) as gz:
                view=memoryview(serialized)
                for offset in range(0,len(view),1048576):gz.write(view[offset:offset+1048576])
        del view,serialized;gc.collect()
        h2=hashlib.sha256()
        with gzip.open(output,'rb') as gz:
            while b:=gz.read(1048576):h2.update(b)
        assert h==h2.hexdigest()
        report['candidate']['archiveBytes']=output.stat().st_size
        report['candidate']['archiveRoundTripSHA256']=h
        report['candidate']['archiveRoundTripMatch']=True
    if args.memory and args.no_archive:
        report['candidate']['storage']='fully checked SQLite in memory; no full archive retained due local disk capacity'
    report['seconds']=round(time.monotonic()-start,2)
    candidate.close();db.close()
    # Re-read compressed source to prove it was never edited.
    h=hashlib.sha256()
    with source.open('rb') as f:
        while b:=f.read(1048576):h.update(b)
    assert h.hexdigest()==report['source']['gzipSHA256']
    report['sourceArchiveUnchanged']=True
    Path(args.evidence).write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
    print(json.dumps({'stage':'complete','evidence':args.evidence,'candidateBytes':report['candidate']['databaseBytes'],'seconds':report['seconds']}),flush=True)


if __name__=='__main__':main()
