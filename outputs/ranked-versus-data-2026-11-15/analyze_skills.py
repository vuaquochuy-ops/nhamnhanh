"""Từng dạng câu (mã skill) theo dải NQ: tỷ lệ đúng, bỏ qua, thời gian nghĩ.

Phục vụ chọn rổ dạng câu cho trận Đấu hạng (docs/product/ranked-versus-draft.md §2.1).
Đọc read-only work/analytics/latest.sqlite, chỉ in số tổng hợp (không ID, không đáp án).
Nguồn: tracking data.questions của Cháy Não / Nước Rút / 1v1 (mỗi câu tính một lần theo play + số thứ tự câu).
NQ: NQ hiện tại của tài khoản đã ổn định (≥60 câu). Loại research_flags is_test=1 và qa-test-identities.txt.
Kết quả: skills_by_nq.json cạnh file này.
"""
import json, math, sqlite3
from collections import defaultdict
from datetime import datetime, timedelta, timezone
from pathlib import Path

HERE = Path(__file__).resolve().parent
HUB = HERE.parents[1]
import os
DBP = Path(os.environ.get('NHAM_DB', HUB / 'work/analytics/latest.sqlite'))
db = sqlite3.connect(DBP.as_uri() + '?mode=ro', uri=True)
VN = timezone(timedelta(hours=7))
man = json.loads(db.execute('select json from analytics_manifest').fetchone()[0])

bad = {r[0] for r in db.execute('select identity from research_flags where is_test=1')}
try:
    bad |= {l.strip() for l in open(DBP.parent / 'qa-test-identities.txt') if l.strip() and not l.startswith('#')}
except FileNotFoundError:
    pass

def ms_to_vn(v):
    if isinstance(v, str):
        v = int(datetime.fromisoformat(v.replace('Z', '+00:00')).timestamp() * 1000)
    return datetime.fromtimestamp(v / 1000, VN).isoformat() if v else None

def pct(xs, p):
    if not xs: return None
    xs = sorted(xs); k = (len(xs) - 1) * p
    f = math.floor(k); c = min(f + 1, len(xs) - 1)
    return round(xs[f] + (xs[c] - xs[f]) * (k - f))

RHO_MEAN, RHO_SD = 1.1, 0.36
nq = {u: max(40, 100 + 15 * (rho - RHO_MEAN) / RHO_SD) for u, rho, n in db.execute('select user_id,rho,n from ratings') if n >= 60}

def band_of(v):  # dải NQ rộng để đủ mẫu
    if v < 80: return '<80'
    if v < 95: return '80-94'
    if v < 105: return '95-104'
    if v < 115: return '105-114'
    if v < 125: return '115-124'
    if v < 135: return '125-134'
    return '135+'

seen = set()
agg = defaultdict(lambda: {'n': 0, 'ok': 0, 'skip': 0, 'ms_ok': [], 'players': set(), 'd': None})
keys_seen = defaultdict(int)
for play, vis, uid, mode, data in db.execute("select play,visitor,user_id,mode,data from research_events where type in ('heartbeat','finish','quit') and mode in ('blitz','sprint','versus') and data like '%\"questions\"%'"):
    if vis in bad or (uid is not None and uid in bad): continue
    try: qs = json.loads(data).get('questions') or []
    except Exception: continue
    b_nq = band_of(nq[uid]) if uid in nq else None
    for x in qs:
        key = (play, x.get('n'))
        if key in seen: continue
        seen.add(key)
        for k in x: keys_seen[k] += 1
        sk = x.get('skill') or x.get('skillId') or x.get('s')
        if not sk: continue
        o = x.get('outcome'); ms = x.get('ms')
        for b in (['all'] + ([b_nq] if b_nq else [])):
            a = agg[(sk, b)]
            a['n'] += 1; a['players'].add(uid or vis)
            if a['d'] is None and x.get('d') is not None: a['d'] = float(x['d'])
            if o == 'correct':
                a['ok'] += 1
                if ms is not None: a['ms_ok'].append(int(ms))
            elif o == 'skip': a['skip'] += 1

res = {}
for (sk, b), a in agg.items():
    res.setdefault(sk, {'d': a['d']})[b] = {
        'n': a['n'], 'players': len(a['players']),
        'acc': round(a['ok'] / a['n'], 3), 'skip': round(a['skip'] / a['n'], 3),
        'p50_ms_correct': pct(a['ms_ok'], .5), 'p75_ms_correct': pct(a['ms_ok'], .75),
    }
out = {
    'snapshotAtVN': ms_to_vn(man.get('snapshotAt') or man.get('generatedAt')),
    'lastReceivedAtVN': ms_to_vn(man.get('lastReceivedAt')),
    'unit': 'câu (lần trả lời đầu của mỗi câu trong một play), người = tài khoản hoặc visitor',
    'excluded_identities': len(bad), 'question_keys': dict(keys_seen),
    'skills': dict(sorted(res.items(), key=lambda kv: (kv[1]['d'] or 0, kv[0]))),
}
(HERE / 'skills_by_nq.json').write_text(json.dumps(out, ensure_ascii=False, indent=1))
print(json.dumps({k: out[k] for k in ('snapshotAtVN', 'lastReceivedAtVN', 'question_keys')}, ensure_ascii=False))
