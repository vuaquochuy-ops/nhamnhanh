"""So sánh bản xếp màn hiện tại và bản thử mastery theo từng chặng (16/11/2026).
Chạy: python3 -I make_compare_xlsx.py → hoc-hanh-so-sanh-2-ban.xlsx"""
import json, os, statistics as st, runpy, tempfile, io, contextlib, collections
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
here = os.path.dirname(os.path.abspath(__file__)); pm = os.path.join(here, '..', 'practice-map-2026-11-15')
os.environ['DIFFJSON'] = os.path.join(pm, 'difficulty.json'); os.environ['OUTPATH'] = os.path.join(tempfile.mkdtemp(), 'x.xlsx')
cwd = os.getcwd(); os.chdir(pm)
with contextlib.redirect_stdout(io.StringIO()): g = runpy.run_path('build_nac.py')
os.chdir(cwd)
pre, score = g['pre'], {n['id']: n['score'] for n in g['nac']}
A = json.load(open(os.path.join(pm, 'hoc-hanh-config.json'), encoding='utf-8'))
B = json.load(open(os.path.join(pm, 'hoc-hanh-config-mastery-thu.json'), encoding='utf-8'))
na = {n['id']: n for n in A['nac']}; nb = {n['id']: n for n in B['nac']}
lab = {l['grade']: l['gradeLabel'] for l in A['levels']}
def by_grade(nac):
    d = collections.defaultdict(list)
    for n in sorted(nac.values(), key=lambda n: n['order']): d[n['grade']].append(n)
    return d
ga, gb = by_grade(na), by_grade(nb)
rev = collections.defaultdict(list)
for l in B['levels']:
    for r in l.get('onNen', []): rev[l['grade']].append(r)
def far(nac, n):  # nền gần nhất cách mấy chặng
    ps = pre[n['id']]
    return n['grade'] - max(nac[p]['grade'] for p in ps) if ps else 0
F = 'Arial'; font = Font(name=F, size=10); bold = Font(name=F, size=10, bold=True); hfont = Font(name=F, size=10, bold=True, color='FFFFFF')
hfill = PatternFill('solid', fgColor='1C2A4A'); up = PatternFill('solid', fgColor='E2F4E9'); down = PatternFill('solid', fgColor='FDE7E5'); revf = PatternFill('solid', fgColor='FFF6C2')
thin = Side(style='thin', color='C6D3E3'); border = Border(left=thin, right=thin, top=thin, bottom=thin)
wrap = Alignment(wrap_text=True, vertical='top'); center = Alignment(horizontal='center', vertical='top', wrap_text=True)
wb = Workbook(); ws = wb.active; ws.title = 'Từng chặng'
H = ['Chặng', 'Bản hiện tại: các nấc', 'Độ khó TB (hiện tại)', 'Bản thử: các nấc', 'Độ khó TB (thử)', 'Bản thử: ôn nền trong cuối kỳ', 'Nấc nền xa ≥3 chặng (hiện tại → thử)']
ws.append(H)
for c in range(1, len(H) + 1):
    x = ws.cell(1, c); x.font = hfont; x.fill = hfill; x.alignment = center; x.border = border
fmt = lambda ns, other: '\n'.join(f"{n['name']} ({n['id']})" + ('' if other[n['id']]['grade'] == n['grade'] else (f"  ← từ {lab[other[n['id']]['grade']]}" if other is na else f"  → sang {lab[other[n['id']]['grade']]}")) for n in ns)
for gi in sorted(ga):
    ma = st.mean(score[n['id']] for n in ga[gi]); mb = st.mean(score[n['id']] for n in gb[gi])
    fa = sum(far(na, n) >= 3 for n in ga[gi]); fb = sum(far(nb, n) >= 3 for n in gb[gi])
    ws.append([lab[gi], fmt(ga[gi], nb), round(ma, 2), fmt(gb[gi], na), round(mb, 2),
               '\n'.join(f"{nb[r]['name']} ({r}, học ở {lab[nb[r]['grade']]})" for r in rev[gi]) or '—', f'{fa} → {fb}'])
    r = ws.max_row
    for c in range(1, len(H) + 1):
        x = ws.cell(r, c); x.font = font; x.border = border; x.alignment = wrap if c in (2, 4, 6) else center
    ws.cell(r, 1).font = bold
    if rev[gi]: ws.cell(r, 6).fill = revf
    prev = ws.cell(r - 1, 5).value if r > 2 else None
    if isinstance(prev, (int, float)) and mb < prev: ws.cell(r, 5).fill = down
for i, w in enumerate([16, 46, 11, 52, 11, 44, 14], 1): ws.column_dimensions[ws.cell(1, i).column_letter].width = w
ws.freeze_panes = 'B2'
out = os.path.join(here, 'hoc-hanh-so-sanh-2-ban.xlsx'); wb.save(out); print(out)
for gi in (1, 2, 3, 7, 10, 14):
    print(lab[gi], '| HT:', ', '.join(n['name'] for n in ga[gi]), '| THỬ:', ', '.join(n['name'] for n in gb[gi]), '| ôn:', ', '.join(nb[r]['name'] for r in rev[gi]))
