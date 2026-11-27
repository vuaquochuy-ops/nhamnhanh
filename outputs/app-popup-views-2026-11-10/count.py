"""Aggregate app download popup views from a fresh read-only analytics snapshot.

Usage: python3 count.py SNAPSHOT PRIVATE_QA_FILE
No player identifiers are printed or saved in the output.
"""
import collections
import datetime as dt
import json
import re
import sqlite3
import sys
from pathlib import Path
from zoneinfo import ZoneInfo

VN = ZoneInfo('Asia/Ho_Chi_Minh')
def ms(value):
    return int(dt.datetime.fromisoformat(value).replace(tzinfo=VN).timestamp() * 1000)

db = sqlite3.connect(Path(sys.argv[1]).resolve().as_uri() + '?mode=ro', uri=True)
db.row_factory = sqlite3.Row
manifest = json.loads(db.execute('SELECT json FROM analytics_manifest').fetchone()[0])
schema = {name: [r['name'] for r in db.execute(f'PRAGMA table_info({name})')]
          for name in ('research_events', 'research_flags')}
excluded = {r[0] for r in db.execute('SELECT identity FROM research_flags WHERE is_test=1')}
excluded.update(re.findall(r'\b[0-9a-f]{32}\b', Path(sys.argv[2]).read_text()))
start = ms('2026-11-08T19:30:37')
new_start = ms('2026-11-10T01:18:36')
rows = []
for r in db.execute("""SELECT visitor,user_id,session,occurred,received,source,data
    FROM research_events WHERE received>=? AND type='homescreen_flow'
    AND occurred>=? AND occurred<=? AND json_extract(data,'$.action') IN
    ('app_prompt_shown','app_sheet_shown','app_store_open','app_prompt_later')""", (start, start, manifest['snapshotAt'])):
    source = json.loads(r['source'] or '{}')
    if source.get('host') in ('nhamnhanh.com', 'nham-nhanh.vercel.app'):
        rows.append(dict(r) | {'payload': json.loads(r['data'] or '{}')})
visitors = {r['visitor'] for r in rows}
bad_visitors = set(excluded)
for visitor in visitors:
    # All account history of each candidate visitor, including before the window.
    ids = {r[0] for r in db.execute('SELECT DISTINCT user_id FROM research_events WHERE visitor=?', (visitor,)) if r[0]}
    if ids & excluded:
        bad_visitors.add(visitor)
clean = [r for r in rows if r['visitor'] not in bad_visitors and r['user_id'] not in excluded]

def kind(r):
    d = r['payload']
    if d['action'] == 'app_sheet_shown':
        return 'manual_sheet'
    if d['action'] != 'app_prompt_shown':
        return d['action']
    if d.get('source') == 'inapp':
        return 'auto_inapp'
    if d.get('source') == 'result' and d.get('browserContext') == 'safari':
        return 'auto_safari'
    if d.get('source') == 'result' and d.get('browserContext') == 'inapp-ios':
        return 'manual_result'
    return 'unknown_prompt'

def stats(items):
    return {'views': len(items), 'visitors': len({r['visitor'] for r in items})}

def aggregate(items):
    groups = collections.defaultdict(list)
    details = collections.defaultdict(list)
    for r in items:
        groups[kind(r)].append(r)
        d = r['payload']
        details[(d.get('action'),d.get('source'),d.get('browserContext'),d.get('inApp'))].append(r)
    popup = [r for r in items if r['payload']['action'] in ('app_prompt_shown','app_sheet_shown')]
    auto = [r for r in items if kind(r) in ('auto_inapp','auto_safari')]
    return {'all_popup': stats(popup), 'automatic_popup': stats(auto),
            'groups': {k:stats(v) for k,v in groups.items()},
            'details': [{'dimensions':k, **stats(v)} for k,v in details.items()]}

result = {'manifest':manifest, 'schema':schema,
          'excluded_id_count': len(excluded), 'excluded_candidate_rows':len(rows)-len(clean),
          'since_original_rollout':aggregate(clean),
          'since_new_policy':aggregate([r for r in clean if r['occurred'] >= new_start])}
print(json.dumps(result,ensure_ascii=False,indent=2))
