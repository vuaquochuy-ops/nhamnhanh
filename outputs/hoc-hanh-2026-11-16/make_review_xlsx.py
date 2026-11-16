"""Bảng duyệt Học Hành: toàn bộ 346 màn, câu hỏi trong màn, mốc giây mỗi câu, mục tiêu điểm (16/11/2026).
Nguồn: hoc-hanh-config.json (thứ tự, mốc) + phạm vi số trong docs/product/hoc-hanh-spec.md §5.2–5.3.
Chạy: python3 -I make_review_xlsx.py  → hoc-hanh-toan-bo-man.xlsx"""
import json, math, os, re
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

here = os.path.dirname(os.path.abspath(__file__))
root = os.path.abspath(os.path.join(here, '..', '..'))
C = json.load(open(os.path.join(root, 'outputs/practice-map-2026-11-15', os.environ.get('HH_CONFIG', 'hoc-hanh-config.json')), encoding='utf-8'))
spec = open(os.path.join(root, 'docs/product/hoc-hanh-spec.md'), encoding='utf-8').read()

# phạm vi số từ spec: "| C9.1 / C9.2 | ... |"
RANGE = {}
sec = spec[spec.index('### 5.2'):spec.index('## 6.')]
for line in sec.splitlines():
    m = re.match(r'^\| ([A-Z][A-Za-z0-9_.]*(?: / [A-Z][A-Za-z0-9_.]*)*) \| (.+) \|$', line)
    if not m or m.group(1) == 'Nấc': continue
    for k in m.group(1).split(' / '): RANGE[k] = m.group(2)

# dòng gộp hai nấc trong spec → tách riêng cho dễ đọc
SPLIT = {
 'C9.1': '3c − 2c, không mượn', 'C9.2': '3c − 2c, có mượn hàng đơn vị',
 'C10.1': '3c + 3c, tổng ≤ 999, không nhớ', 'C10.2': '3c + 3c, tổng ≤ 999, có ít nhất một lần nhớ',
 'C11.1': '3c − 3c, hiệu ≥ 100, không mượn', 'C11.2': '3c − 3c, hiệu ≥ 100, có mượn',
 'M1.1': '{2, 3} × 2–9', 'M1.2': '{4, 5} × 2–9', 'M2.1': '{6, 7} × 3–9', 'M2.2': '{8, 9} × 3–9',
 'M4.1': '2c × 11, tổng hai chữ số ≤ 9', 'M4.2': '2c × 11, tổng hai chữ số ≥ 10',
 'M6.1': '2c × 2–5, có nhớ', 'M6.2': '2c × 6–9, có nhớ', 'M9.1': '3c × 2–5', 'M9.2': '3c × 6–9',
 'M12.1': '3c × 12–25', 'M12.2': '3c × 26–49',
 'D2.1': '(k × q) : k, k ∈ {6, 7}, q ∈ 3–9', 'D2.2': '(k × q) : k, k ∈ {8, 9}, q ∈ 3–9',
 'D5.1': '3c : 3–5, chia hết, thương ≥ 100', 'D5.2': '3c : 6–9, chia hết, thương ≥ 100',
 'D6.1': '3c : 11–19, chia hết, thương ≥ 11', 'D6.2': '3c : 20–29, chia hết, thương ≥ 11',
 'P2.1': '25% của bội 4 (12–400)', 'P2.3': '75% của bội 4 (12–400)',
 'P4.1': '5% của bội 20 (20–800)', 'P4.2': '15% của bội 20 (20–800)',
 'P6.1': 'bội 10 (50–500) tăng 10, 20, 25, 50%, kết quả nguyên', 'P6.2': 'bội 10 (50–500) giảm 10, 20, 25, 50%, kết quả nguyên',
 'S1.1': 'n², n 3–8', 'S1.2': 'n², n 9–12', 'S4.1': 'n², n 13–19', 'S4.2': 'n², n 20–25', 'S5.1': 'n³, n 3–6', 'S5.2': 'n³, n 7–10',
 'S6.1': '√(n²), n 13–19', 'S6.2': '√(n²), n 20–25', 'S7.1': 'n², n 26–39', 'S7.2': 'n², n 40–50', 'S8.1': '√(n²), n 26–39', 'S8.2': '√(n²), n 40–50',
 'X2.1': 'a + b × c, a 2–60, b, c 2–9', 'X2.2': 'a − b × c (≥ 0), a 2–60, b, c 2–9',
 'X5.1': '(a + b) × c, kết quả ngoặc 6–30, c 2–5', 'X5.2': '(a − b) × c, kết quả ngoặc 6–30, c 2–5',
 'A_SQ5.1': 'n², n ∈ {15, 25, 35, 45}', 'A_SQ5.2': 'n², n ∈ {55, 65, 75, 85, 95}',
 'C_DU.1': '3c chia 9 dư mấy', 'C_DU.2': '3c chia 3 dư mấy',
}
RANGE.update(SPLIT)
RANGE = {k: v.replace('`', '') for k, v in RANGE.items()}
NAC = {n['id']: n for n in C['nac']}
missing = [k for k in NAC if k not in RANGE]
assert not missing, missing

KIND = {'thanh_thao': 'Thành thạo', 'toc_do': 'Tốc độ', 'kiem_tra_giua_ky': 'Kiểm tra giữa kỳ', 'kiem_tra_cuoi_ky': 'Kiểm tra cuối kỳ', 'thi': 'Bài thi'}
SRC = {'Dữ liệu thật': 'Số liệu thật', 'Ước từ thiết kế (chưa đủ dữ liệu)': 'Ước (+10%)', 'Dạng mới — ước từ độ khó dự kiến': 'Dạng mới, ước (+10%)'}
fs = lambda x: (f'{x:.1f}').replace('.', ',')

def n_of(nid):
    p = NAC[nid]['poolEstimate']
    return max(8, min(20, p)) if p else 20  # Huy 16/11: tối thiểu 8 câu, kho ít hơn thì lặp

F = 'Arial'
font = Font(name=F, size=10); bold = Font(name=F, size=10, bold=True); hfont = Font(name=F, size=10, bold=True, color='FFFFFF')
red = Font(name=F, size=10, bold=True, color='D6362F'); green = Font(name=F, size=10, bold=True, color='1E8C6E')
hfill = PatternFill('solid', fgColor='1C2A4A'); examfill = PatternFill('solid', fgColor='FDE7E5'); gradefill = PatternFill('solid', fgColor='EEF2F7')
thin = Side(style='thin', color='C6D3E3'); border = Border(left=thin, right=thin, top=thin, bottom=thin)
wrap = Alignment(wrap_text=True, vertical='top'); center = Alignment(horizontal='center', vertical='top', wrap_text=True)

wb = Workbook()
# ---- Sheet 1: luật
ws = wb.active; ws.title = 'Luật'
rows = [
    ('Học Hành — toàn bộ màn (Draft giao Codex, 16/11/2026)', ''),
    ('', ''),
    ('Một màn', '20 câu. Nấc có 8–19 câu khác nhau thì bằng số câu đó, không lặp. Nấc dưới 8 câu khác nhau thì màn 8 câu, có lặp câu (Huy 16/11): hỏi hết kho rồi mới lặp, không hai câu giống nhau liền nhau. Số câu thật do Codex đếm lại.'),
    ('Đồng hồ', 'Mỗi câu có đồng hồ riêng = "Mốc giây/câu". Thanh giờ như chế độ thường: Thần đồng ≤35% · Cấp 3 ≤60% · Cấp 2 ≤100% · chạm NGU thì câu trượt, tự sang câu mới.'),
    ('Câu được tính', 'Đúng VÀ trả lời trước khi chạm NGU. Sai, bỏ, chạm NGU = trượt.'),
    ('Điểm', 'Điểm = số câu được tính / số câu × 10, làm tròn xuống 0,5. Với 20 câu: 16 = 8 (ĐẠT) · 17 = 8,5 · 18 = 9 · 19 = 9,5 · 20 = 10. Màn ít câu: 9 câu → 8/9 = 8,5 · 9/9 = 10; 8 câu → 7/8 = 8,5 (đạt) · 8/8 = 10. Cột 9 điểm trùng 10 điểm ở các màn này.'),
    ('Đạt', 'Từ 8 điểm (≥ 80% số câu). Màn kế mở khi đạt. Trượt câu thứ 5 thì nút Chơi lại đổi "Đã trượt · Chơi lại", lượt vẫn chạy hết.'),
    ('Mốc theo loại màn', 'Tốc độ: ~60% người đã làm đúng tốt qua trong 1 lượt. Thành thạo: gấp đôi Tốc độ. Kiểm tra: ~50%. Thi: ~40%.'),
    ('Nguồn mốc', 'Số liệu thật: skill_stats 13/11/2026 14:40:51 VN. Ước (+10%): dạng cũ chưa đủ số liệu hoặc dạng mới, đã nới thêm 10% (Huy chốt 16/11).'),
    ('Màn trộn', 'Kiểm tra/thi: 20 câu chia cho các nấc như cột "Gồm"; mỗi câu dùng mốc của chính nấc đó.'),
    ('Chỉnh sau ra mắt', '2 tuần/lần, Huy duyệt, tối đa ±15%/lần; mốc nằm trên server.'),
]
for r in rows: ws.append(r)
ws['A1'].font = Font(name=F, size=14, bold=True)
for r in range(3, len(rows) + 1):
    ws.cell(r, 1).font = bold; ws.cell(r, 2).font = font; ws.cell(r, 2).alignment = wrap
ws.column_dimensions['A'].width = 20; ws.column_dimensions['B'].width = 110

# ---- Sheet 2: toàn bộ màn
ws = wb.create_sheet('Toàn bộ màn')
H = ['Màn', 'Chặng', 'Cấp học', 'Loại màn', 'Nội dung', 'Câu ví dụ', 'Câu hỏi trong màn (phạm vi số)', 'Số câu', 'Mốc giây/câu',
     'Đạt 8 điểm (≥ câu)', '9 điểm (≥ câu)', '10 điểm (câu)', 'Nguồn mốc']
ws.append(H)
for c in range(1, len(H) + 1):
    x = ws.cell(1, c); x.font = hfont; x.fill = hfill; x.alignment = center; x.border = border
for L in C['levels']:
    if L.get('nac'):
        nid = L['nac']; N = n_of(nid)
        content = f"{L['name']} ({nid})"; ex = L['example']; rng = RANGE[nid]; moc = fs(L['mocCau'])
        src = SRC[NAC[nid]['mocSource']]
    else:
        N = 20
        parts = [f"{'ÔN NỀN · ' if k in L.get('onNen', []) else ''}{NAC[k]['name']} ({k}) × {c} câu · {fs(L['mocCauTheoNac'][k])}s" for k, c in L['slots'].items()]
        content = L['name']; ex = '—'; rng = 'Trộn, xáo thứ tự:\n' + '\n'.join(parts)
        v = L['mocCauTheoNac'].values(); moc = fs(min(v)) if min(v) == max(v) else f'{fs(min(v))}–{fs(max(v))}'
        srcs = {SRC[NAC[k]['mocSource']] for k in L['slots']}; src = ' + '.join(sorted(srcs))
    need = lambda p: next(c for c in range(N + 1) if math.floor(c / N * 20) / 2 >= p)
    row = [L['no'], L['gradeLabel'], L['stage'], KIND[L['kind']], content, ex, rng, N, moc, f'{need(8)}/{N}', f'{need(9)}/{N}', f'{N}/{N}', src]
    ws.append(row)
    r = ws.max_row
    for c in range(1, len(H) + 1):
        x = ws.cell(r, c); x.font = font; x.alignment = wrap if c in (5, 6, 7, 13) else center; x.border = border
        if not L.get('nac'): x.fill = examfill
        elif L['grade'] % 2 == 0: x.fill = gradefill
    ws.cell(r, 10).font = red; ws.cell(r, 4).font = bold
    if N < 20: ws.cell(r, 8).font = green
    if L.get('nac') and (NAC[L['nac']]['poolEstimate'] or 99) < 8: ws.cell(r, 8).value = f"8 (kho {NAC[L['nac']]['poolEstimate']}, có lặp)"
W = [6, 16, 11, 15, 34, 22, 52, 7, 11, 11, 10, 10, 18]
for i, w in enumerate(W, 1): ws.column_dimensions[ws.cell(1, i).column_letter].width = w
ws.freeze_panes = 'B2'; ws.auto_filter.ref = ws.dimensions

# ---- Sheet 3: 145 nấc
ws = wb.create_sheet('145 nấc')
H2 = ['Thứ tự', 'Mã nấc', 'Tên nấc', 'Câu ví dụ', 'Phạm vi số', 'Lớp/chặng', 'Số câu (ước)', 'Thành thạo s/câu', 'Tốc độ s/câu', 'Kiểm tra s/câu', 'Thi s/câu', 'Nguồn mốc']
ws.append(H2)
for c in range(1, len(H2) + 1):
    x = ws.cell(1, c); x.font = hfont; x.fill = hfill; x.alignment = center; x.border = border
lbl = {L['grade']: L['gradeLabel'] for L in C['levels']}
for n in sorted(C['nac'], key=lambda n: n['order']):
    m = n['mocCau']
    ws.append([n['order'], n['id'], n['name'], n['example'], RANGE[n['id']], lbl[n['grade']], n_of(n['id']),
               fs(m['thanh_thao']), fs(m['toc_do']), fs(m['kiem_tra']), fs(m['thi']), SRC[n['mocSource']]])
    r = ws.max_row
    for c in range(1, len(H2) + 1):
        x = ws.cell(r, c); x.font = font; x.alignment = wrap if c in (3, 4, 5, 12) else center; x.border = border
for i, w in enumerate([7, 10, 32, 22, 48, 16, 9, 11, 10, 10, 9, 18], 1): ws.column_dimensions[ws.cell(1, i).column_letter].width = w
ws.freeze_panes = 'C2'; ws.auto_filter.ref = ws.dimensions

out = os.path.join(here, os.environ.get('HH_OUT', 'hoc-hanh-toan-bo-man.xlsx'))
wb.save(out)
print(out, len(C['levels']), 'màn', len(C['nac']), 'nấc')
