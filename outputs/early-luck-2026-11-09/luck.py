"""Thí nghiệm tự nhiên: câu hỏi đầu ván được rút ngẫu nhiên → người 'xui' (trúng dạng câu khó) có quay lại ít hơn người 'may' không?
Chỉ đọc snapshot, in tổng hợp, không ID.
Dùng: python3 -I luck.py /đường/dẫn/latest.sqlite > luck.json

Căn cứ code (origin/main 9cef9f3): createRun → stream.nextAt(LADDER_MIN); pickPacedSkill rút dạng câu theo trọng số bằng rng từ seed ngẫu nhiên,
trong nhóm dạng câu phụ thuộc (mức thang, dạng câu trước). Con số trong câu cũng rút ngẫu nhiên. => Ở cùng (chế độ, vị trí, mức, dạng trước),
dạng câu nhận được là may rủi, không phụ thuộc trình độ.
Mẫu: ván đầu tiên của visitor (từ 14/10), trình duyệt thường, Nước Rút/Cháy Não, dựng đủ câu (dùng lại cohorts.py của first-game-moment-2026-11-06).
Độ khó dạng câu h = tỷ lệ sai của dạng đó (bỏ chính người đó, leave-one-out) trên cùng chế độ, ở 5 câu đầu của ván đầu mọi người.
May rủi tại câu k = h(dạng nhận được) − h trung bình của tầng (chế độ, k, mức, dạng trước). Tổng câu 1..K = chỉ số xui (dương = xui)."""
import sys, io, json, runpy, contextlib, collections, math, statistics
import datetime as dt
here = __file__.rsplit('/', 1)[0]
src = here + '/../first-game-moment-2026-11-06/cohorts.py'
sys.argv = ['cohorts.py'] + sys.argv[1:2]
with contextlib.redirect_stdout(io.StringIO()): g = runpy.run_path(src, run_name='lib')
rows, V, VN, snapshot = g['rows'], g['V'], g['VN'], g['M']['snapshotAt']
pct = lambda a, n: None if not n else round(100 * a / n, 1)
out = dict(snapshotVN=str(dt.datetime.fromtimestamp(snapshot / 1000, VN)), first_plays_reconstructed=len(rows), coverage={'|'.join(k): c for k, c in g['cov'].items()})
K = 10
# ---- độ khó dạng câu = tỷ lệ sai chung của dạng đó (cùng chế độ) ở 10 câu đầu ván đầu.
# Không bỏ-chính-mình: bản leave-one-out làm điểm may rủi lệch theo kết quả của chính người chơi, khi xếp hạng sẽ tách nhóm theo đúng/sai (lỗi đã gặp 09/11).
E = collections.defaultdict(lambda: [0, 0])  # (mode, skill) -> [sai, tổng]
for r in rows:
    for q in r['seq'][:K]: e = E[(r['mode'], q.get('skill'))]; e[0] += q['outcome'] != 'correct'; e[1] += 1
def h(r, q):
    s, n = E[(r['mode'], q.get('skill'))]
    return s / n if n >= 30 else None
# ---- tầng: những gì quyết định NHÓM dạng câu có thể rút (mức thang, dạng trước, câu trước đúng/sai). Trong tầng, dạng nhận được là may rủi.
def stratum(r, k):
    prev = r['seq'][k - 1] if k > 0 else {}
    return (r['mode'], k, r['seq'][k].get('level'), prev.get('skill'), prev.get('outcome'))
S = collections.defaultdict(list)
for r in rows:
    for k in range(min(K, len(r['seq']))):
        x = h(r, r['seq'][k])
        if x is not None: S[stratum(r, k)].append(x)
SM = {k: (sum(v) / len(v), len(v)) for k, v in S.items()}
def luck(r, upto):
    if len(r['seq']) < upto: return None
    tot = 0
    for k in range(upto):
        m, n = SM.get(stratum(r, k), (None, 0)); x = h(r, r['seq'][k])
        if x is None or n < 20: return None
        tot += x - m
    return tot
for r in rows:
    r['L1'] = luck(r, 1); r['L3'] = luck(r, 3); r['L5'] = luck(r, 5); r['L10'] = luck(r, 10)
    r['reach10'] = len(r['seq']) >= 10
    s = r['seq']; r['q1_wrong'] = s[0]['outcome'] != 'correct'
    r['err5'] = sum(q['outcome'] != 'correct' for q in s[:5]); r['q1_ms'] = s[0]['ms']
    occ0 = V[r['v']][0][0]; r['evening'] = (occ0 // 3600000 + 7) % 24 >= 18
    r['ge3'] = r['multi']; r['kind_fin'] = r['kind'] == 'finish'
out['q1_level_values'] = dict(collections.Counter(f"{r['mode']}|{r['seq'][0].get('level')}" for r in rows).most_common(6))
out['q1_skill_pool'] = {}
for m in ('sprint', 'blitz'):
    c = collections.defaultdict(list)
    for r in rows:
        if r['mode'] == m: c[r['seq'][0].get('skill')].append(r)
    out['q1_skill_pool'][m] = {sk: dict(n=len(x), sai_cau1=pct(sum(r['q1_wrong'] for r in x), len(x)),
                                        D1=pct(sum(r['d1'] for r in x if r['e1']), sum(r['e1'] for r in x)))
                               for sk, x in sorted(c.items(), key=lambda kv: -len(kv[1])) if len(x) >= 30}

def quart(key, rs):
    """Chia 4 nhóm bằng nhau theo hạng (hòa nhau thì tách theo băm ID, không thiên lệch). Câu 1 chỉ có vài giá trị → chia theo dấu (2 nhóm)."""
    import hashlib
    xs = sorted((r for r in rs if r[key] is not None), key=lambda r: (r[key], hashlib.md5(r['v'].encode()).hexdigest()))
    if len(xs) < 40: return None
    if key == 'L1': return {id(r): (0 if r[key] < 0 else 3) for r in xs}
    return {id(r): i * 4 // len(xs) for i, r in enumerate(xs)}
def table(key, rs):
    qf = quart(key, rs)
    if not qf: return None
    G = collections.defaultdict(list)
    for r in rs:
        if id(r) in qf: G[qf[id(r)]].append(r)
    names = ['1_may_nhat', '2', '3', '4_xui_nhat']; res = {}
    for i in range(4):
        x = G[i]
        if not x: continue
        e1 = [r for r in x if r['e1']]; e7 = [r for r in x if r['e7']]
        res[names[i]] = dict(n=len(x),
            # kiểm tra cân bằng: phải gần như bằng nhau giữa các nhóm nếu may rủi thật sự ngẫu nhiên
            can_bang_mobile=pct(sum(r['mobile'] for r in x), len(x)), can_bang_ngay_bung=pct(sum(r['spike'] for r in x), len(x)),
            can_bang_buoi_toi=pct(sum(r['evening'] for r in x), len(x)),
            # bước 1: xui có thật sự làm khởi đầu tệ hơn không
            sai_cau1=pct(sum(r['q1_wrong'] for r in x), len(x)), so_cau_sai_trong_5_trung_binh=round(statistics.mean(r['err5'] for r in x), 2),
            giay_cau1_trung_vi=round(statistics.median(r['q1_ms'] for r in x) / 1000, 1),
            xong_van_dau=pct(sum(r['kind'] == 'finish' for r in x), len(x)),
            # bước 2: kết cục
            den_cau_10=pct(sum(r['reach10'] for r in x), len(x)), choi_lai_30_phut=pct(sum(r['replay'] for r in x), len(x)), ge3_van_ngay_dau=pct(sum(r['ge3'] for r in x), len(x)),
            D1=pct(sum(r['d1'] for r in e1), len(e1)), n_D1=len(e1), R7=pct(sum(r['r7'] for r in e7), len(e7)), n_R7=len(e7))
    return res
def diff_ci(rs, key, outcome, elig):
    """Chênh lệch (xui nhất − may nhất) và khoảng tin cậy 95%."""
    qf = quart(key, rs); a = [r for r in rs if qf.get(id(r)) == 3 and r[elig]]; b = [r for r in rs if qf.get(id(r)) == 0 and r[elig]]
    pa = sum(r[outcome] for r in a) / len(a); pb = sum(r[outcome] for r in b) / len(b)
    se = math.sqrt(pa * (1 - pa) / len(a) + pb * (1 - pb) / len(b))
    return dict(chenh_diem=round(100 * (pa - pb), 1), ci95=[round(100 * (pa - pb - 1.96 * se), 1), round(100 * (pa - pb + 1.96 * se), 1)])
for m in ('sprint', 'blitz', 'all'):
    rs = [r for r in rows if m == 'all' or r['mode'] == m]
    out[f'cau1_{m}'] = table('L1', rs)
    for lk in ('L3', 'L5', 'L10'): out[f'cau1_{lk[1:]}_{m}'] = table(lk, rs)
    if m == 'all':
        out['all_chenh_xui_vs_may'] = {f'{lk}_{o}': diff_ci(rs, lk, o, e) for lk in ('L1', 'L3', 'L5', 'L10') for o, e in (('d1', 'e1'), ('r7', 'e7'), ('replay', 'e1'), ('ge3', 'e1'), ('kind_fin', 'e1'))}
        out['all_chenh_sai_cau1'] = diff_ci(rs, 'L1', 'q1_wrong', 'e1')
# Ước lượng 'một câu sai ở đầu ván làm mất bao nhiêu D1' (Wald): chênh D1 / chênh số câu sai, theo L3
for r in rows: r['err10'] = sum(q['outcome'] != 'correct' for q in r['seq'][:10])
rs = [r for r in rows if r['L5'] is not None and r['e1']]; qf = quart('L5', rs)
hi = [r for r in rs if qf[id(r)] == 3]; lo = [r for r in rs if qf[id(r)] == 0]
de = statistics.mean(r['err10'] for r in hi) - statistics.mean(r['err10'] for r in lo)
dd = (sum(r['d1'] for r in hi) / len(hi) - sum(r['d1'] for r in lo) / len(lo))
out['wald_D1_per_extra_early_error_pts'] = dict(theo='L5', chenh_so_cau_sai_10_cau_dau=round(de, 2), chenh_D1_diem=round(100 * dd, 2), D1_moi_cau_sai_them=round(100 * dd / de, 2) if de else None)
# ---- Mặt thứ hai của độ khó: thời gian nghĩ. h_ms = trung vị ms của câu ĐÚNG theo dạng câu (cùng chế độ). May rủi = tổng chênh so với trung bình tầng, 5 câu đầu.
MS = collections.defaultdict(list)
for r in rows:
    for q in r['seq'][:K]:
        if q['outcome'] == 'correct' and q.get('ms'): MS[(r['mode'], q.get('skill'))].append(q['ms'])
HM = {k: statistics.median(v) for k, v in MS.items() if len(v) >= 30}
S2 = collections.defaultdict(list)
for r in rows:
    for k in range(min(K, len(r['seq']))):
        x = HM.get((r['mode'], r['seq'][k].get('skill')))
        if x is not None: S2[stratum(r, k)].append(x)
SM2 = {k: (sum(v) / len(v), len(v)) for k, v in S2.items()}
def luck_ms(r, upto):
    if len(r['seq']) < upto: return None
    tot = 0
    for k in range(upto):
        m, n = SM2.get(stratum(r, k), (None, 0)); x = HM.get((r['mode'], r['seq'][k].get('skill')))
        if x is None or n < 20: return None
        tot += x - m
    return tot
for r in rows:
    r['L5ms'] = luck_ms(r, 5); r['t5'] = sum(q['ms'] for q in r['seq'][:5]) / 1000 if len(r['seq']) >= 5 else None
res = {}
for m in ('sprint', 'blitz', 'all'):
    rs = [r for r in rows if (m == 'all' or r['mode'] == m) and r['L5ms'] is not None]
    t = table('L5ms', rs)
    qf = quart('L5ms', rs)
    for i, name in ((0, '1_may_nhat'), (3, '4_xui_nhat')):
        x = [r for r in rs if qf[id(r)] == i]
        t[name]['giay_5_cau_dau_trung_vi'] = round(statistics.median(r['t5'] for r in x), 1)
        t[name]['chenh_ms_ky_vong_trung_binh'] = round(statistics.mean(r['L5ms'] for r in x))
    res[m] = t
    if m == 'all': res['chenh_xui_vs_may'] = {o: diff_ci(rs, 'L5ms', o, e) for o, e in (('d1', 'e1'), ('r7', 'e7'), ('replay', 'e1'), ('ge3', 'e1'), ('kind_fin', 'e1'))}
out['thoi_gian_nghi_5_cau_dau'] = res
print(json.dumps(out, ensure_ascii=False, indent=1, default=str))
