"""Synthetic snapshot contract: filters, quantiles, rounding and no identifiers."""
import json
from pathlib import Path
import runpy
import sqlite3
import tempfile

build = runpy.run_path(str(Path(__file__).with_name('sprint-field-snapshot.py')))['build']
with tempfile.TemporaryDirectory(prefix='sprint-snapshot-test-') as folder:
    path = Path(folder) / 'snapshot.sqlite'
    with sqlite3.connect(path) as db:
        db.executescript('''CREATE TABLE analytics_manifest(json TEXT);
        CREATE TABLE research_flags(identity TEXT PRIMARY KEY,is_test INTEGER);
        CREATE TABLE sprint_mastery_attempts(owner TEXT,tier INTEGER,version TEXT,duration INTEGER,status TEXT);''')
        db.execute('INSERT INTO analytics_manifest VALUES(?)', (json.dumps(dict(version='analytics-v1', snapshotAt=123456, lastReceivedAt=123450, missing=[])),))
        def add(owner, tier, ms, version='sprint-mastery-v3', status='finished'):
            db.execute('INSERT INTO sprint_mastery_attempts VALUES(?,?,?,?,?)', (owner,tier,version,ms,status))
        for i in range(21):
            add(f'u:{i}',1,10000+i*1000)
            add(f'u:{i}',1,99999)
        db.execute("INSERT INTO research_flags VALUES('0',1)")
        add('g:test-guest-unlinked',2,10499)
        add('u:one',2,10500)
        add('u:invalid',2,0)
        add('u:unfinished',2,1,status='playing')
        add('u:old-version',2,1,version='sprint-mastery-v2')
        add('u:0',2,1)
    before = path.read_bytes()
    fields, manifest, flags = build(path)
    assert path.read_bytes() == before, 'query must be read-only'
    assert fields[0]['total'] == 20 and len(fields[0]['q']) == 201
    assert fields[0]['q'][0] == 11000 and fields[0]['q'][-1] == 30000
    assert fields[1]['total'] == 2 and fields[1]['exact'] == [10000,11000]
    assert fields[4]['total'] == 0 and fields[4]['exact'] == []
    assert all(f['at'] == manifest['snapshotAt'] for f in fields)
    assert flags == 1
    payload = json.dumps(fields)
    assert len(payload.encode()) < 20000 and 'u:' not in payload and 'g:' not in payload
print('PASS snapshot: read-only, PB per owner, account flags, guest limitation, version/status, 201 quantiles, 1s rounding, empty tiers, no IDs')
