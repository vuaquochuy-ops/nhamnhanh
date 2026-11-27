"""Read-only (13/11/2026): are 1v1 'full' join failures a real third person, or the same person counted twice?
For each visitor's first 'full' failure: look 15 min back for the same person already in a room
(same visitor other tab, same logged-in account on another visitor, or in-app -> Safari handoff of the same person),
and look forward for a later successful join and how long it took. Aggregates only.
Usage: python3 -I analyze_versus_full.py > aggregate_versus_full.json"""
import sqlite3, json, re, collections, statistics, datetime as dt
from pathlib import Path
R = Path(__file__).resolve().parents[2]
c = sqlite3.connect((R/'work/analytics/latest.sqlite').as_uri()+'?mode=ro', uri=True)
m = json.loads(c.execute('select json from analytics_manifest').fetchone()[0]); cut = m['snapshotAt']
VN = dt.timezone(dt.timedelta(hours=7))
qa = {r[0] for r in c.execute('select identity from research_flags where is_test=1')}
qa.update(re.findall(r'\b[0-9a-f]{32}\b', (R/'work/analytics/qa-test-identities.txt').read_text()))
alias = collections.defaultdict(set)
for s, d, red in c.execute('select source_visitor,destination_visitor,redeemed from escape_redemptions where redeemed is not null and redeemed>0'):
    alias[d].add((s, red))
ev = collections.defaultdict(list); user_of = {}; by_user = collections.defaultdict(set); bad = set(qa)
for v, u, o, data in c.execute("select visitor,user_id,occurred,data from research_events where type='versus_invite' and received<=? and occurred<=?", (cut, cut)):
    if not v: continue
    if u in qa: bad.add(v)
    j = json.loads(data)
    ev[v].append(dict(o=o, a=j.get('action'), err=j.get('inviteError'), page=j.get('pageId'), ctx=j.get('browserContext') or '', inApp=j.get('inApp'), via=j.get('joinVia'), auth=j.get('auth')))
    if u: user_of[v] = u; by_user[u].add(v)
for v in ev: ev[v].sort(key=lambda e: e['o'])
W = 15*60000
def ok_before(vis, t, page=None):
    return any(e['a'] == 'invite_join_ok' and t-W <= e['o'] < t and (page is None or e['page'] != page) for e in ev.get(vis, []))
cats = collections.Counter(); after = []; ctx = collections.Counter(); retries = []; auth = collections.Counter()
for v, es in ev.items():
    if v in bad: continue
    fulls = [e for e in es if e['a'] == 'invite_join_failed' and e['err'] == 'full']
    if not fulls: continue
    f = fulls[0]; t = f['o']
    ctx[(f['ctx'] or ('inapp' if f['inApp'] else 'browser'))] += 1; auth[f['auth']] += 1
    retries.append(len(fulls))
    if ok_before(v, t, page=f['page']): cat = 'same_browser_other_tab_already_in_room'
    elif ok_before(v, t): cat = 'same_browser_same_page_already_joined'
    elif any(ok_before(s, t) for s, red in alias.get(v, set()) if red <= t + 60000): cat = 'same_person_moved_inapp_to_safari'
    elif user_of.get(v) and any(ok_before(o, t) for o in by_user[user_of[v]] if o != v): cat = 'same_account_other_device_or_browser'
    else: cat = 'no_sign_of_same_person'
    cats[cat] += 1
    nxt = next((e for e in es if e['a'] == 'invite_join_ok' and e['o'] > t), None)
    after.append((cat, (nxt['o']-t)/1000 if nxt else None))
def bucket(s):
    if s is None: return 'never_joined'
    return '<20s' if s < 20 else '20-60s' if s < 60 else '60-120s' if s < 120 else '2-10min' if s < 600 else '>10min'
out = dict(snapshot_vn=dt.datetime.fromtimestamp(cut/1000, VN).isoformat(), tracking_since='2026-11-03',
           visitors_with_full=sum(cats.values()), category=dict(cats.most_common()),
           later_join_ok_delay=dict(collections.Counter(bucket(s) for _, s in after).most_common()),
           later_join_ok_delay_no_sign=dict(collections.Counter(bucket(s) for cat, s in after if cat == 'no_sign_of_same_person').most_common()),
           failing_context=dict(ctx.most_common()), failing_auth=dict(auth.most_common()),
           full_errors_per_visitor=dict(collections.Counter(min(r, 5) for r in retries)))
print(json.dumps(out, ensure_ascii=False, indent=1))
