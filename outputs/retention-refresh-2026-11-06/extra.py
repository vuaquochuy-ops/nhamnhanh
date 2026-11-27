"""Bổ sung cho chẩn đoán giữ chân: phễu ngày đầu từng bước, chỉ số sớm theo cohort ngày, D1 theo chế độ ván đầu,
lỗi chuyển Safari/Chrome trước/sau bản sửa 6876e0b (06/11 16:45 VN). Chỉ đọc snapshot, in số tổng hợp, không in ID.
Dùng: python3 -I extra.py /đường/dẫn/tuyệt/đối/latest.sqlite [/đường/dẫn/qa-test-identities.txt] > extra.json
Định nghĩa khớp retention-diagnosis-2026-11-06/diagnose.py: neo = ngày VN first_input đầu; D1/D7 = có first_input đúng ngày đó;
chỉ cohort hết cửa sổ (D1 cách ≥2 ngày). 'D1 tạm' của cohort hôm qua = đã quay lại tính tới lúc snapshot (ngày chưa hết, chỉ là cận dưới)."""
import sqlite3, json, sys, collections, re
import datetime as dt
from pathlib import Path
VN = dt.timezone(dt.timedelta(hours=7)); D = dt.timedelta
day = lambda ms: dt.datetime.fromtimestamp(ms / 1000, VN).date()
ts = lambda *a: int(dt.datetime(*a, tzinfo=VN).timestamp() * 1000)
db = sqlite3.connect(Path(sys.argv[1]).resolve().as_uri() + '?mode=ro', uri=True)
M = json.loads(db.execute('select json from analytics_manifest').fetchone()[0]); snap = M['snapshotAt']; today = day(snap)
flags = {r[0] for r in db.execute('select identity from research_flags where is_test=1')}
if len(sys.argv) > 2 and Path(sys.argv[2]).exists():
    for line in Path(sys.argv[2]).read_text().splitlines():
        if 'visitors:' in line: flags |= set(re.findall(r'[0-9a-f]{16,}', line.split('visitors:')[1]))
pct = lambda a, n: None if not n else round(100 * a / n, 1)

first, days = {}, collections.defaultdict(set)
for v, u, occ, data in db.execute("select visitor,user_id,occurred,data from research_events where type='first_input' order by occurred"):
    if not v or v in flags or (u and u in flags): continue
    days[v].add(day(occ))
    if v not in first:
        j = json.loads(data) if data else {}
        first[v] = dict(occ=occ, d=day(occ), ia=j.get('inApp'), mode=None)
fin = collections.defaultdict(list); starts = collections.defaultdict(list)
for v, occ, mode, t in db.execute("select visitor,occurred,mode,type from research_events where type in ('finish','start') order by occurred"):
    if v in first: (fin if t == 'finish' else starts)[v].append((occ, mode))
for v, s in starts.items():
    f = first[v]
    m = [mo for o, mo in s if o <= f['occ'] + 1000]
    first[v]['mode'] = (m[-1] if m else s[0][1]) or 'khong_ro'

def eligible(v, k): return (today - first[v]['d']).days >= k + 1
def ret(vs, k):
    el = [v for v in vs if eligible(v, k)]
    return dict(n=len(el), pct=pct(sum(1 for v in el if first[v]['d'] + D(k) in days[v]), len(el)))
def d0(v):
    f = [(o, m) for o, m in fin[v] if day(o) == first[v]['d']]
    return len(f), len({m for o, m in f})
out = dict(snapshotVN=str(dt.datetime.fromtimestamp(snap / 1000, VN)), lastReceivedVN=str(dt.datetime.fromtimestamp(M.get('lastReceivedAt', snap) / 1000, VN)),
           excludedIdentities=len(flags), visitors=len(first))

# 1. Phễu ngày đầu (cohort đủ D1)
el = [v for v in first if eligible(v, 1)]
steps = [('tra_loi_cau_dau', lambda v: True), ('xong_1_van', lambda v: d0(v)[0] >= 1), ('xong_2_van', lambda v: d0(v)[0] >= 2),
         ('xong_4_van', lambda v: d0(v)[0] >= 4), ('xong_2_che_do', lambda v: d0(v)[1] >= 2),
         ('quay_lai_D1', lambda v: first[v]['d'] + D(1) in days[v])]
out['funnel_day0'] = {k: dict(n=(c := sum(1 for v in el if f(v))), pct=pct(c, len(el))) for k, f in steps}
# người mở game nhưng không trả lời câu nào (trước neo): visitor có start nhưng không bao giờ có first_input, từ 14/10
nostart = db.execute("""select count(distinct visitor) from research_events where type='start' and occurred>=? and visitor not in
                        (select visitor from research_events where type='first_input')""", (ts(2026, 10, 14),)).fetchone()[0]
out['start_but_never_answered_since_14_10'] = nostart

# 2. Chỉ số sớm theo cohort ngày (≥80 visitor)
rows = {}
for d in sorted({first[v]['d'] for v in first}):
    if d < dt.date(2026, 10, 14): continue
    vs = [v for v in first if first[v]['d'] == d]
    if len(vs) < 80: continue
    dd = [d0(v) for v in vs]
    r = dict(n=len(vs), xong_ge1=pct(sum(1 for a, b in dd if a >= 1), len(vs)), xong_ge2=pct(sum(1 for a, b in dd if a >= 2), len(vs)),
             xong_ge4=pct(sum(1 for a, b in dd if a >= 4), len(vs)), che_do_ge2=pct(sum(1 for a, b in dd if b >= 2), len(vs)),
             in_app=pct(sum(1 for v in vs if first[v]['ia']), len(vs)), D1=ret(vs, 1)['pct'], D7=ret(vs, 7)['pct'])
    if (today - d).days == 1:
        r['D1_tam_tinh_toi_snapshot'] = pct(sum(1 for v in vs if d + D(1) in days[v]), len(vs))
    rows[str(d)] = r
out['cohort_leading'] = rows

# 3. D1 theo chế độ ván đầu, tách trình duyệt thường / trong app
g = collections.defaultdict(list)
for v in el: g[(first[v]['mode'], 'in_app' if first[v]['ia'] else 'thuong')].append(v)
out['D1_by_first_mode'] = {f'{m}|{k}': ret(x, 1) for (m, k), x in sorted(g.items(), key=lambda kv: -len(kv[1])) if len(x) >= 50}
out['R7_by_first_mode_normal'] = {}
for m in ('sprint', 'blitz', 'zen', 'versus', 'group'):
    x = [v for v in first if first[v]['mode'] == m and not first[v]['ia'] and eligible(v, 7)]
    if len(x) >= 50: out['R7_by_first_mode_normal'][m] = dict(n=len(x), pct=pct(sum(1 for v in x if any(first[v]['d'] + D(k) in days[v] for k in range(1, 8))), len(x)))

# 4. Chuyển Safari/Chrome trước/sau bản sửa
FIX = ts(2026, 11, 6, 16, 45); ROLL = ts(2026, 11, 3, 23, 3)
win = dict(truoc_sua=(ROLL, FIX), sau_sua=(FIX, snap + 1))
ev = collections.defaultdict(lambda: collections.defaultdict(set)); reasons = collections.Counter(); hrs = {}
for v, occ, data in db.execute("select visitor,occurred,data from research_events where type='escape_flow' and occurred>=?", (ROLL,)):
    if v in flags: continue
    try: j = json.loads(data)
    except Exception: continue
    a = j.get('action'); w = 'truoc_sua' if occ < FIX else 'sau_sua'
    if a: ev[w][a].add(v)
    if a == 'handoff_failed' and w == 'sau_sua': reasons[str(j.get('escapeFailure'))] += 1
for w, (a, b) in win.items():
    e = ev[w]; tried = e['handoff_created'] | e['handoff_failed']
    out.setdefault('handoff', {})[w] = dict(gio=round((b - a) / 3600000, 1), visitor_thu_tao=len(tried), visitor_loi=len(e['handoff_failed']),
        ty_le_visitor_loi=pct(len(e['handoff_failed']), len(tried)), visitor_khong_bao_gio_tao_duoc=len(e['handoff_failed'] - e['handoff_created']),
        visitor_tao_duoc=len(e['handoff_created']), visitor_dich_dung_link=len(e['handoff_redeemed']))
out['handoff']['ly_do_loi_sau_sua'] = dict(reasons)
print(json.dumps(out, ensure_ascii=False, indent=1))
