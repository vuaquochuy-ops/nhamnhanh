"""Kiểm trùng lặp tracking sau khi bật chuyển nhà (09/11/2026). Chỉ đọc snapshot, chỉ in số tổng hợp.

So 3 cửa sổ cùng độ dài: trước khi bật (cùng giờ hôm trước) và sau khi bật. Loại máy thử (qa-test-identities, research_flags).
"""
import re, sqlite3
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
db = sqlite3.connect((ROOT / 'work/analytics/latest.sqlite').as_uri() + '?mode=ro', uri=True)
qa = set(re.findall(r'\b[0-9a-f]{32}\b', (ROOT / 'work/analytics/qa-test-identities.txt').read_text()))
try: qa |= {r[0] for r in db.execute('SELECT identity FROM research_flags WHERE is_test=1')}
except sqlite3.Error: pass
FLIP = 1794159243000
snap = db.execute('SELECT max(received) FROM research_events').fetchone()[0]
span = snap - FLIP
windows = [('Trước bật (cùng khung giờ hôm trước)', FLIP - 86400000, FLIP - 86400000 + span), ('Sau bật chuyển nhà', FLIP, snap)]
db.execute('CREATE TEMP TABLE qa(v TEXT PRIMARY KEY)'); db.executemany('INSERT OR IGNORE INTO qa VALUES(?)', [(v,) for v in qa])
print('snapshot max received', snap, '| cửa sổ', round(span / 3600000, 1), 'giờ')
for name, lo, hi in windows:
    base = "FROM research_events e WHERE e.occurred>=? AND e.occurred<? AND e.visitor NOT IN (SELECT v FROM qa)"
    n = db.execute(f'SELECT count(*), count(DISTINCT visitor) {base}', (lo, hi)).fetchone()
    print(f'\n== {name}: {n[0]} sự kiện, {n[1]} thiết bị')
    # 1. Trùng mã sự kiện (khóa chính) — phải luôn 0.
    print('  trùng mã sự kiện:', db.execute(f'SELECT count(*)-count(DISTINCT event) {base}', (lo, hi)).fetchone()[0])
    # 2. Trùng nội dung: cùng thiết bị, loại, ván, đúng mili giây nhưng khác mã (gửi lại với mã mới).
    q = f"SELECT count(*) FROM (SELECT visitor,type,coalesce(play,''),occurred,count(*) c {base} GROUP BY 1,2,3,4 HAVING c>1)"
    print('  cùng thiết bị+loại+ván+thời điểm nhưng khác mã:', db.execute(q, (lo, hi)).fetchone()[0])
    # 3. Một ván có >1 start / >1 finish / >1 first_input.
    for t in ('start', 'first_input', 'finish'):
        q = f"SELECT count(*), coalesce(sum(c>1),0) FROM (SELECT play, count(*) c {base} AND e.type=? AND e.play IS NOT NULL GROUP BY play)"
        tot, dup = db.execute(q, (lo, hi, t)).fetchone()
        print(f'  ván có >1 {t}: {dup}/{tot}')
    # 4. Cùng ván ghi ở cả hai domain (sự kiện ván bị nhân đôi qua chuyển nhà).
    q = f"SELECT count(*) FROM (SELECT play {base} AND e.play IS NOT NULL GROUP BY play HAVING count(DISTINCT json_extract(source,'$.host'))>1)"
    print('  ván có sự kiện ở cả 2 domain:', db.execute(q, (lo, hi)).fetchone()[0])
    # 5. Một trang (pageId) có >1 visit.
    q = f"SELECT count(*), coalesce(sum(c>1),0) FROM (SELECT json_extract(data,'$.pageId') p, count(*) c {base} AND e.type='visit' AND json_extract(data,'$.pageId') IS NOT NULL GROUP BY p)"
    tot, dup = db.execute(q, (lo, hi)).fetchone(); print(f'  trang có >1 visit: {dup}/{tot}')
    # 6. Ván lưu server trùng (runs cùng ticket).
    try:
        tot, dup = db.execute("SELECT count(*), count(*)-count(DISTINCT ticket) FROM runs WHERE created>=? AND created<?", (lo, hi)).fetchone()
        print(f'  ván lưu server: {tot}, trùng vé: {dup}')
    except sqlite3.Error as e:
        print('  runs:', e)
# 7. Chuyển nhà: >1 sự kiện redeemed cho cùng một vé (theo thiết bị trong 60 giây); 'fresh' ở máy đã có lịch sử.
rows = db.execute("SELECT visitor, occurred FROM research_events WHERE type='domain_move' AND json_extract(data,'$.moveAction')='redeemed' AND occurred>=? ORDER BY visitor, occurred", (FLIP,)).fetchall()
dupred = sum(1 for (a, t1), (b, t2) in zip(rows, rows[1:]) if a == b and a not in qa and t2 - t1 < 60000)
fresh_old = db.execute("SELECT count(DISTINCT e.visitor) FROM research_events e WHERE e.type='domain_move' AND json_extract(e.data,'$.moveKind')='fresh' AND e.occurred>=? AND e.visitor NOT IN (SELECT v FROM qa) AND EXISTS (SELECT 1 FROM research_events p WHERE p.visitor=e.visitor AND p.occurred<e.occurred-60000)", (FLIP,)).fetchone()[0]
fresh = db.execute("SELECT count(DISTINCT visitor) FROM research_events WHERE type='domain_move' AND json_extract(data,'$.moveKind')='fresh' AND occurred>=? AND visitor NOT IN (SELECT v FROM qa)", (FLIP,)).fetchone()[0]
print(f'\n== Chuyển nhà: redeemed lặp <60s cùng thiết bị: {dupred}; "người mới tới" mà đã có lịch sử trước đó: {fresh_old}/{fresh}')
