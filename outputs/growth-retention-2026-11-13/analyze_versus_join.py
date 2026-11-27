"""Read-only (13/11/2026): 1v1 invite-link join failures (versus_invite invite_join_failed, tracked since 03/11) — what happens to the people who hit them.
Unit: visitor (not person). Aggregates only. Usage: python3 -I analyze_versus_join.py > aggregate_versus_join.json"""
import sqlite3, json, re, datetime as dt, collections
from pathlib import Path
R = Path(__file__).resolve().parents[2]
c = sqlite3.connect((R/'work/analytics/latest.sqlite').as_uri()+'?mode=ro', uri=True)
m = json.loads(c.execute('select json from analytics_manifest').fetchone()[0]); cut = m['snapshotAt']
VN = dt.timezone(dt.timedelta(hours=7)); D = lambda t: dt.datetime.fromtimestamp(t/1000, VN).date()
TODAY = D(cut); pct = lambda a, b: round(100*a/b, 1) if b else None
qa = {r[0] for r in c.execute('select identity from research_flags where is_test=1')}
qa.update(re.findall(r'\b[0-9a-f]{32}\b', (R/'work/analytics/qa-test-identities.txt').read_text()))
bad = set(qa); inv = collections.defaultdict(list); first_seen = {}; first_input = {}; days = collections.defaultdict(set); fin = collections.defaultdict(list)
for v, u, t, o, mode, data in c.execute("select visitor,user_id,type,occurred,mode,data from research_events where received<=? and occurred<=? and type in ('versus_invite','first_input','finish','game_visit')", (cut, cut)):
    if not v: continue
    if u in qa: bad.add(v)
    if v not in first_seen or o < first_seen[v]: first_seen[v] = o
    if t == 'first_input':
        days[v].add(D(o))
        if v not in first_input or o < first_input[v]: first_input[v] = o
    elif t == 'finish': fin[v].append((o, mode))
    elif t == 'versus_invite':
        j = json.loads(data); inv[v].append((o, j.get('action'), j.get('inviteError'), j.get('joinVia')))
rows = []
for v, es in inv.items():
    if v in bad: continue
    es.sort()
    opens = [e for e in es if e[1] in ('invite_open', 'invite_join_auto', 'invite_join_manual', 'invite_landing_view')]
    if not opens: continue
    t0 = opens[0][0]
    if D(t0) > TODAY - dt.timedelta(days=2): continue   # need D1 window
    new = first_seen[v] >= t0 - 3600000            # visitor first seen within 1h before opening the invite
    failed = [e for e in es if e[1] == 'invite_join_failed']
    ok = [e for e in es if e[1] == 'invite_join_ok']
    first_err = failed[0][2] if failed else None
    ok_after_fail = bool(failed and any(e[0] > failed[0][0] for e in ok))
    played_vs = any(md == 'versus' and o >= t0 for o, md in fin[v])
    played_any = any(o >= t0 and D(o) == D(t0) for o, md in fin[v])
    d1 = D(t0)+dt.timedelta(days=1) in days[v]
    rows.append(dict(new=new, failed=bool(failed), err=first_err, ok_after=ok_after_fail, ok=bool(ok), played_vs=played_vs, played_any=played_any, d1=d1, day=str(D(t0))))
def summ(rs):
    return dict(n=len(rs), joined_ok=pct(sum(r['ok'] for r in rs), len(rs)), played_1v1=pct(sum(r['played_vs'] for r in rs), len(rs)),
                finished_any_game_that_day=pct(sum(r['played_any'] for r in rs), len(rs)), D1=pct(sum(r['d1'] for r in rs), len(rs)))
out = dict(snapshot_vn=dt.datetime.fromtimestamp(cut/1000, VN).isoformat(), tracking_since='2026-11-03', unit='visitor opening a 1v1 invite link')
for label, f in (('all', lambda r: True), ('new_visitors', lambda r: r['new'])):
    rs = [r for r in rows if f(r)]
    out[label] = dict(no_failure=summ([r for r in rs if not r['failed']]), with_failure=summ([r for r in rs if r['failed']]),
        failure_rate=pct(sum(r['failed'] for r in rs), len(rs)),
        by_first_error={e: dict(summ([r for r in rs if r['err'] == e]), recovered_join_after=pct(sum(r['ok_after'] for r in rs if r['err'] == e), sum(r['err'] == e for r in rs))) for e in ('not_found', 'full', 'same_owner', 'expired')})
out['by_day_failure_rate'] = {d: dict(n=sum(r['day'] == d for r in rows), failed=sum(r['failed'] for r in rows if r['day'] == d)) for d in sorted({r['day'] for r in rows})}
print(json.dumps(out, ensure_ascii=False, indent=1))
