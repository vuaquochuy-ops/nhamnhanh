"""Kiểm tra giả thuyết "cay cú / muốn làm chủ": phản ứng sau khi mất chuỗi lớn và cách ván kết thúc. Tái dùng bộ dữ liệu của cohorts.py.
Dùng: python3 -I cay_cu.py /đường/dẫn/tuyệt/đối/latest.sqlite > cay_cu.json"""
import sys, io, json, runpy, contextlib, collections, statistics
path = sys.argv[1]; here = __file__.rsplit('/', 1)[0]
sys.argv = ['cohorts.py', path]
with contextlib.redirect_stdout(io.StringIO()): g = runpy.run_path(here + '/cohorts.py', run_name='lib')
rows, V, rates, table, pct, wilson = g['rows'], g['V'], g['rates'], g['table'], g['pct'], g['wilson']
for r in rows:
    seq = r['seq']; o = [q['outcome'] == 'correct' for q in seq]; n = len(o); cur = 0; last_break = None; lost = 0
    for i, ok in enumerate(o):
        if ok: cur += 1
        else:
            if cur >= 8: last_break = i; lost = max(lost, cur)
            cur = 0
    r['lost_big'] = last_break is not None; r['lost_pos'] = (last_break / n) if last_break is not None else None; r['lost_size'] = lost
    r['end_wrong'] = not o[-1]; r['end_streak3'] = all(o[-3:]) if n >= 3 else False
    s = V[r['v']]; end = s[0][0] + sum(q['ms'] for q in seq) + 5000; nxt = next((x for x in s[1:] if x[0] > s[0][0] + 1000), None)
    r['gap_min'] = (nxt[0] - end) / 60000 if nxt else None; r['rematch2'] = bool(nxt and (nxt[0] - end) <= 2 * 60000)
out = {}
for mode in ('sprint', 'blitz'):
    base = [r for r in rows if r['mode'] == mode and r['n'] >= 10]; lost = [r for r in base if r['lost_big']]; R = {}
    R['n'] = len(base); R['mat_chuoi_ge8'] = len(lost)
    R['choi_lai_trong_2_phut_chung'] = pct(sum(1 for r in base if r['rematch2']), len(base))
    R['A_sau_khi_mat_chuoi_ge8_choi_lai_ngay'] = table(lost, lambda r: 'choi_lai_trong_2_phut' if r['rematch2'] else 'khong', ['choi_lai_trong_2_phut', 'khong'], min_n=30)
    R['A_ty_le_choi_lai_ngay_theo_nhom'] = {'mat_chuoi_ge8': pct(sum(1 for r in lost if r['rematch2']), len(lost)), 'khong_mat_chuoi_ge8': pct(sum(1 for r in base if not r['lost_big'] and r['rematch2']), len([r for r in base if not r['lost_big']]))}
    R['B_vi_tri_mat_chuoi_cuoi_cung'] = table(lost, lambda r: 'som(<50%)' if r['lost_pos'] < .5 else 'giua(50-75%)' if r['lost_pos'] < .75 else 'muon(>=75%)', ['som(<50%)', 'giua(50-75%)', 'muon(>=75%)'], min_n=30)
    R['C_cu_dau_mat_chuoi'] = table(lost, lambda r: '8-11' if r['lost_size'] < 12 else '12-15' if r['lost_size'] < 16 else '16+', ['8-11', '12-15', '16+'], min_n=30)
    R['D_van_ket_thuc_bang'] = table(base, lambda r: 'cau_cuoi_sai' if r['end_wrong'] else 'cau_cuoi_dung', ['cau_cuoi_sai', 'cau_cuoi_dung'], min_n=30)
    R['D_ty_le_choi_lai_ngay_theo_ket_thuc'] = {k: pct(sum(1 for r in base if r['end_wrong'] == (k == 'cau_cuoi_sai') and r['rematch2']), len([r for r in base if r['end_wrong'] == (k == 'cau_cuoi_sai')])) for k in ('cau_cuoi_sai', 'cau_cuoi_dung')}
    R['E_3_cau_cuoi_deu_dung'] = table(base, lambda r: '3_cau_cuoi_dung' if r['end_streak3'] else 'khac', ['3_cau_cuoi_dung', 'khac'], min_n=30)
    out[mode] = R
print(json.dumps(out, ensure_ascii=False, indent=1))
