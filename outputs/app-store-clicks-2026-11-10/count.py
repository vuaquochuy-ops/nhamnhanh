"""Count App Store button clicks, with the same popup QA/production filters.

Usage: python3 count.py SNAPSHOT PRIVATE_QA_FILE
Output contains only aggregates and snapshot metadata.
"""
import collections
import contextlib
import io
import json
import runpy
from pathlib import Path

with contextlib.redirect_stdout(io.StringIO()):
    analysis = runpy.run_path(str(Path(__file__).resolve().parents[1] /
                                  'app-popup-views-2026-11-10/count.py'))

clicks = [r for r in analysis['clean'] if r['payload']['action'] == 'app_store_open']
def stats(rows):
    return {'clicks': len(rows), 'visitors': len({r['visitor'] for r in rows})}

def aggregate(rows):
    by_source = collections.defaultdict(list)
    for r in rows:
        by_source[r['payload'].get('source')].append(r)
    popup = [r for r in rows if r['payload'].get('source') in ('inapp','result','bar')]
    result_popup = [r for r in rows if r['payload'].get('source') in ('inapp','result')]
    return {'all':stats(rows), 'all_popup':stats(popup), 'result_popup':stats(result_popup),
            'sources':{k:stats(v) for k,v in by_source.items()}}

result = {'manifest':analysis['manifest'], 'schema':analysis['schema'],
          'excluded_id_count':len(analysis['excluded']),
          'since_original_rollout':aggregate(clicks),
          'since_new_policy':aggregate([r for r in clicks if r['occurred'] >= analysis['new_start']])}
print(json.dumps(result,ensure_ascii=False,indent=2))
