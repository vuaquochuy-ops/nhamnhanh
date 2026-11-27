#!/usr/bin/env python3
"""Refresh the read-only analytics snapshot and bundle anonymous sprint distributions."""
import argparse
import json
import math
from pathlib import Path
import sqlite3
import subprocess
import sys
from datetime import datetime
from zoneinfo import ZoneInfo

ROOT = Path(__file__).resolve().parent.parent
VERSION = 'sprint-mastery-v3'


def build(database):
    with sqlite3.connect(database.resolve().as_uri() + '?mode=ro', uri=True) as db:
        manifest = json.loads(db.execute('SELECT json FROM analytics_manifest').fetchone()[0])
        if manifest.get('version') != 'analytics-v1':
            raise ValueError('Unsupported analytics manifest')
        for table in ('sprint_mastery_attempts', 'research_flags'):
            columns = {row[1] for row in db.execute(f'PRAGMA table_info({table})')}
            required = {'owner', 'tier', 'version', 'duration', 'status'} if table == 'sprint_mastery_attempts' else {'identity', 'is_test'}
            if not required <= columns or table in manifest.get('missing', []):
                raise ValueError(f'Missing required snapshot columns: {table}')
        fields = []
        for tier in range(1, 6):
            bests = [row[0] for row in db.execute("""
                SELECT MIN(duration) AS best FROM sprint_mastery_attempts a
                WHERE version=? AND tier=? AND status='finished' AND duration>0
                AND NOT EXISTS (SELECT 1 FROM research_flags f WHERE f.is_test=1 AND 'u:'||f.identity=a.owner)
                GROUP BY owner ORDER BY best
            """, (VERSION, tier))]
            field = dict(version=VERSION, tier=tier, total=len(bests), at=manifest['snapshotAt'])
            if len(bests) >= 20:
                field['q'] = [bests[min(len(bests)-1, math.floor(i*(len(bests)-1)/200 + .5))] for i in range(201)]
            else:
                field['exact'] = [math.floor(value/1000 + .5)*1000 for value in bests]
            fields.append(field)
        flags = db.execute('SELECT COUNT(*) FROM research_flags WHERE is_test=1').fetchone()[0]
    return fields, manifest, flags


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--config', type=Path, help='Private read-only connection config; never copied to output.')
    parser.add_argument('--database', type=Path, default=ROOT / 'work/analytics/latest.sqlite')
    parser.add_argument('--from-snapshot', action='store_true', help='Use an explicitly freshly pulled local snapshot (no network).')
    parser.add_argument('--output', type=Path, default=ROOT / 'src/engine/sprintFieldSnapshot.json')
    args = parser.parse_args()
    if not args.from_snapshot:
        command = [sys.executable, str(ROOT / 'scripts/pull-analytics.py'), '--output', str(args.database)]
        if args.config:
            command += ['--config', str(args.config)]
        subprocess.run(command, check=True)
    fields, manifest, flags = build(args.database)
    payload = json.dumps(fields, ensure_ascii=False, separators=(',', ':'), allow_nan=False) + '\n'
    if len(payload.encode()) >= 20_000 or 'u:' in payload or 'g:' in payload:
        raise ValueError('Snapshot exceeds privacy/size contract')
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(payload)
    stamp = lambda ms: datetime.fromtimestamp(ms/1000, ZoneInfo('Asia/Ho_Chi_Minh')).isoformat()
    print(json.dumps(dict(snapshotAtVN=stamp(manifest['snapshotAt']), lastReceivedAtVN=stamp(manifest['lastReceivedAt']),
                         units='one personal best per owner and tier; owners are not unique people',
                         totals={f['tier']: f['total'] for f in fields}, testFlags=flags, bytes=len(payload.encode()),
                         limitation='Test accounts excluded; guest test owners cannot be joined to visitor flags.'), ensure_ascii=False))


if __name__ == '__main__':
    main()
