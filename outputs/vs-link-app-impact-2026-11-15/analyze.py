"""Người có app iOS bị link mời 1v1 `/vs/` mở ra web (chỉ đọc, chỉ in aggregate).

Chạy: python3 -I analyze.py <đường dẫn latest.sqlite> <qa-test-identities.txt>
"""
import json, re, sqlite3, sys
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path

VN = timezone(timedelta(hours=7))
RELEASE = int(datetime(2026, 11, 14, 1, 52, 1, tzinfo=VN).timestamp() * 1000)  # push 80ff731
BASE_FROM = int(datetime(2026, 11, 7, tzinfo=VN).timestamp() * 1000)

db, qa_path = sys.argv[1], sys.argv[2]
c = sqlite3.connect(Path(db).resolve().as_uri() + '?mode=ro', uri=True)
day = lambda ms: datetime.fromtimestamp(ms / 1000, VN).strftime('%d/%m')

manifest = json.loads(c.execute("select json from analytics_manifest").fetchone()[0])
last_received = manifest['lastReceivedAt']

# Test/QA: research_flags + danh sách QA local, lan theo user_id.
test = {r[0] for r in c.execute("select identity from research_flags where is_test=1")}
test |= set(re.findall(r'[0-9a-f]{32}', Path(qa_path).read_text()))
test_users = {u for (v, u) in c.execute(
    "select distinct visitor, user_id from research_events where user_id is not null") if v in test or u in test}
is_test = lambda v, u: v in test or u in test or (u in test_users)

# Lần đầu mỗi user_id xuất hiện trên native.
native_first = dict(c.execute("""select user_id, min(occurred) from research_events
  where user_id is not null and json_extract(data,'$.browser')='native' group by user_id"""))

rows = c.execute("""select visitor, user_id, occurred, json_extract(data,'$.action'),
  json_extract(data,'$.browser'), json_extract(data,'$.installPlatform'), json_extract(data,'$.browserContext')
  from research_events where type='versus_invite' and occurred >= ? order by occurred""", (BASE_FROM,)).fetchall()

out = {'snapshotVN': datetime.fromtimestamp(manifest['snapshotAt'] / 1000, VN).isoformat(),
       'lastReceivedVN': datetime.fromtimestamp(last_received / 1000, VN).isoformat(),
       'releaseVN': '2026-11-14T01:52:01+07:00', 'unit': 'lượt sự kiện / visitor / tài khoản'}

# Visitor web (sau release) -> user_id đã thấy (một visitor có thể đăng nhập sau khi mở link).
vis_users = defaultdict(set)
for v, u in c.execute("select distinct visitor, user_id from research_events where user_id is not null and occurred >= ?", (RELEASE,)):
    vis_users[v].add(u)

ios_open = defaultdict(lambda: {'events': 0, 'visitors': set()})
had_app = {'events': 0, 'visitors': set(), 'accounts': set(), 'joined_ok_visitors': set(), 'by_context': defaultdict(int)}
had_app_vis = set()
web_created = defaultdict(int)
native_daily = defaultdict(lambda: defaultdict(int))
excluded = 0
for v, u, t, action, browser, plat, ctx in rows:
    if is_test(v, u) or any(x in test_users for x in vis_users.get(v, ())):
        excluded += 1; continue
    if browser == 'native':
        native_daily[day(t)][action] += 1; continue
    if t < RELEASE: continue
    if action in ('invite_share', 'invite_copy_link'):
        web_created[action] += 1
    if plat != 'ios': continue
    if action == 'invite_open':
        k = ctx or 'none'
        ios_open[k]['events'] += 1; ios_open[k]['visitors'].add(v)
        users = ({u} if u else set()) | vis_users.get(v, set())
        app_users = [x for x in users if x in native_first and native_first[x] < t]
        if app_users:
            had_app['events'] += 1; had_app['visitors'].add(v); had_app['accounts'].update(app_users)
            had_app['by_context'][k] += 1; had_app_vis.add(v)
    if action == 'invite_join_ok' and v in had_app_vis:
        had_app['joined_ok_visitors'].add(v)

out['excludedTestEvents'] = excluded
out['iosWebInviteOpen_sinceRelease'] = {k: {'events': x['events'], 'visitors': len(x['visitors'])} for k, x in ios_open.items()}
out['iosWebInviteOpen_total'] = {'events': sum(x['events'] for x in ios_open.values()),
                                 'visitors': len(set().union(*[x['visitors'] for x in ios_open.values()]) if ios_open else set())}
out['hadAppBefore_lowerBound'] = {'events': had_app['events'], 'visitors': len(had_app['visitors']),
                                  'accounts': len(had_app['accounts']), 'joinedOkOnWeb_visitors': len(had_app['joined_ok_visitors']),
                                  'eventsByBrowserContext': dict(had_app['by_context'])}
out['webInviteCreated_sinceRelease'] = dict(web_created)
out['nativeInviteActionsByDay'] = {d: dict(a) for d, a in sorted(native_daily.items(), key=lambda x: (x[0][3:], x[0][:2]))}
print(json.dumps(out, ensure_ascii=False, indent=1))
