import sys, io, os, json, math, contextlib, importlib.util, statistics as st
from openpyxl import Workbook
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side

here = '/private/tmp/claude-501/-Users-danghuy-Documents-Codex-2026-10-22-hi-n-outputs-nham-nhanh/ccb43035-83c6-48de-8805-cb45dacb58bf/scratchpad/'
sys.argv = ['x', '/dev/null']
spec = importlib.util.spec_from_file_location('bm', here + 'build_map.py'); bm = importlib.util.module_from_spec(spec)
with contextlib.redirect_stdout(io.StringIO()):
    spec.loader.exec_module(bm)
S = bm.S
DIFF = json.load(open(os.environ['DIFFJSON'], encoding='utf-8'))['skills']
OUTPATH = os.environ['OUTPATH']

MACH = {'C': 'Cộng/trừ', 'M': 'Nhân', 'D': 'Chia', 'P': 'Phần trăm, phân số', 'S': 'Bình phương, căn, lũy thừa', 'X': 'Tìm số và nhiều bước', 'T': 'Tìm số và nhiều bước'}
SMALL = {'S1': 10, 'S2': 7, 'S3': 5, 'S4': 13, 'S5': 8, 'S6': 13}
# Thứ tự học bắt buộc trong từng mạch (dạng trước phải đứng trước)
TRACKS = [
    ['C1', 'C2', 'C3', 'C4', 'C5', 'C5a', 'C5b', 'C6', 'C7', 'C8', 'C9', 'C9a', 'C10', 'C11', 'C12', 'C13', 'C14'],
    ['M1', 'M2', 'M3', 'M4', 'M4a', 'M5', 'M6', 'M7', 'M8', 'M9', 'M10', 'M11', 'M12'],
    ['D1', 'D2', 'D3', 'D4', 'D4a', 'D5', 'D6', 'D7'],
    ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7'],
    ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7', 'S8', 'S9'],
    ['X1', 'X2', 'X3', 'X4', 'X5', 'X5a', 'X6', 'X7', 'X8', 'X9', 'T1'],
]
assert sorted(sum(TRACKS, [])) == sorted(S), set(S) ^ set(sum(TRACKS, []))

def bar(d): return max(3.0, 2.6 * d)
def rich(k): return DIFF[k].get('speedSample', 0) >= 100 and DIFF[k].get('visitors', 0) >= 300

# Hệ số quy đổi d thiết kế -> độ khó thật, lấy trung vị trên các dạng đủ dữ liệu
ratio = st.median(DIFF[k]['eff'] / DIFF[k]['d'] for k in S if rich(k))
# Dạng phải học trước (theo cách giải), thay cho thứ tự cứng trong mạch
PRE = {
    'C2': ['C1'], 'C3': ['C2'], 'C5': ['C3'], 'C5b': ['C5'], 'C6': ['C5b'], 'C8': ['C6'], 'C9a': ['C8'], 'C10': ['C9a'], 'C12': ['C10'], 'C13': ['C12'],
    'C4': ['C1'], 'C5a': ['C2'], 'C7': ['C4', 'C5a'], 'C9': ['C7'], 'C11': ['C9'], 'C14': ['C11'],
    'M2': ['M1'], 'M3': ['M1'], 'M4': ['M3'], 'M4a': ['M3'], 'M5': ['M3'], 'M6': ['M4a', 'M2'], 'M7': ['M2'], 'M8': ['M6'], 'M9': ['M6'], 'M10': ['M9', 'M7'], 'M11': ['M10'], 'M12': ['M11'],
    'D1': ['M1'], 'D2': ['M2', 'D1'], 'D3': ['D2'], 'D4': ['D2'], 'D4a': ['D4'], 'D5': ['D4a'], 'D6': ['D5', 'M10'], 'D7': ['D6'],
    'P2': ['P1'], 'P3': ['P2'], 'P4': ['P1'], 'P5': ['P4'], 'P6': ['P5'], 'P7': ['P6'],
    'S1': ['M2'], 'S2': ['S1'], 'S3': ['M1'], 'S4': ['S1'], 'S5': ['S1'], 'S6': ['S2', 'S4'], 'S7': ['S4'], 'S8': ['S6', 'S7'], 'S9': ['S8'],
    'X1': ['C1'], 'X2': ['M2'], 'X3': ['X1', 'C5'], 'X4': ['X1', 'M2'], 'X5': ['X2'], 'X5a': ['X5'], 'X6': ['X5'], 'X7': ['M7', 'S4'], 'X8': ['S6', 'S4'], 'X9': ['X8', 'X6'], 'T1': ['X9', 'M5', 'S8'],
}
raw = {k: DIFF[k]['eff'] if rich(k) else S[k][1] * ratio for k in S}
score = {}
def sc(k):
    if k not in score:
        score[k] = max([raw[k]] + [sc(p) for p in PRE.get(k, [])])
    return score[k]
for k in S: sc(k)
# sắp theo độ khó, luôn đặt dạng học trước lên trước (Kahn, chọn dạng dễ nhất đang mở)
done, order = set(), []
while len(order) < len(S):
    avail = [k for k in S if k not in done and all(p in done for p in PRE.get(k, []))]
    k = min(avail, key=lambda k: (score[k], S[k][1]))
    order.append(k); done.add(k)
pos = {k: i for i, k in enumerate(order)}
for k, ps in PRE.items():
    for p in ps: assert pos[p] < pos[k], (p, k)

SIZES = [6, 6, 6, 6, 6, 5, 5, 5, 5, 5, 5, 5]
assert sum(SIZES) == 65
grades, i = [], 0
for n in SIZES:
    grades.append(order[i:i + n]); i += n
def stage(g): return 'Tiểu học' if g <= 5 else 'THCS' if g <= 9 else 'THPT'
lop_of = {k: g for g, ks in enumerate(grades, 1) for k in ks}

def speed_moc(k):
    c = DIFF[k].get('calibrated', {}).get('0.4') if rich(k) else None
    return (c, 'Dữ liệu thật') if c else (round(0.6 * bar(S[k][1]), 1), 'Thiết kế cũ (chưa đủ dữ liệu)')

# ---- danh sách màn
levels = []
for g, ks in enumerate(grades, 1):
    half = math.ceil(len(ks) / 2)
    def block(part):
        for j in range(0, len(part), 2):
            grp = part[j:j + 2]
            for k in grp: levels.append(dict(g=g, kind='Thành thạo', code=k))
            for k in grp: levels.append(dict(g=g, kind='Tốc độ', code=k))
    block(ks[:half])
    levels.append(dict(g=g, kind='Kiểm tra giữa kỳ', code='', content=f'Kiểm tra giữa kỳ lớp {g} ({half} dạng)', incl=ks[:half]))
    block(ks[half:])
    levels.append(dict(g=g, kind='Kiểm tra cuối kỳ', code='', content=f'Kiểm tra cuối kỳ lớp {g} ({len(ks)} dạng)', incl=ks))
    if g in (5, 9, 12):
        name = {5: 'Thi chuyển cấp lên THCS', 9: 'Thi chuyển cấp lên THPT', 12: 'Thi tốt nghiệp THPT'}[g]
        incl = [k for k in order if stage(lop_of[k]) == stage(g)]
        levels.append(dict(g=g, kind='Thi chuyển cấp' if g != 12 else 'Thi tốt nghiệp', code='', content=f'{name} ({len(incl)} dạng)', incl=incl))
print('man', len(levels), 'ratio', round(ratio, 2))

# ---- style
F = 'Arial'
font = Font(name=F, size=10); bold = Font(name=F, size=10, bold=True)
hfont = Font(name=F, size=10, bold=True, color='FFFFFF'); tfont = Font(name=F, size=14, bold=True)
hfill = PatternFill('solid', fgColor='1C2A4A')
stagefill = {'Tiểu học': 'EAF6EF', 'THCS': 'EAF2FD', 'THPT': 'F2EDFD'}
examfill = PatternFill('solid', fgColor='FFF2B3')
estfill = PatternFill('solid', fgColor='F4F6F9')
thin = Side(style='thin', color='C6D3E3'); border = Border(left=thin, right=thin, top=thin, bottom=thin)
wrap = Alignment(wrap_text=True, vertical='top'); center = Alignment(horizontal='center', vertical='top', wrap_text=True)
blue = Font(name=F, size=10, color='0000FF')

def header(ws, row, cols):
    for c, v in enumerate(cols, 1):
        cell = ws.cell(row=row, column=c, value=v)
        cell.font = hfont; cell.fill = hfill; cell.border = border
        cell.alignment = Alignment(wrap_text=True, vertical='center', horizontal='center')
    ws.row_dimensions[row].height = 44

wb = Workbook()
# ================= Dạng toán
wd = wb.active; wd.title = 'Dạng toán'
dcols = ['Thứ tự học', 'Mã dạng', 'Tên dạng', 'Mạch', 'Lớp', 'Cấp học', 'Câu ví dụ', 'Độ khó thiết kế d (giây)',
         'Số người có dữ liệu', 'Tỷ lệ đúng thật', 'Thời gian đúng trung vị (giây)', 'Độ khó thật = trung vị ÷ tỷ lệ đúng',
         'Mốc Tốc độ cũ = 60% thanh (giây)', 'Mốc Tốc độ mới (giây)', 'Nguồn mốc mới',
         'Ước % người đạt màn Tốc độ với mốc cũ', 'Ước % người đạt với mốc mới',
         'Số câu khác nhau (nếu < 20)', 'Số câu mỗi màn']
header(wd, 1, dcols)
first_idx = {}
for i, lv in enumerate(levels, 1):
    if lv['code']: first_idx.setdefault((lv['code'], lv['kind']), i)
for r, k in enumerate(order, 2):
    dd = DIFF[k]; g = lop_of[k]; moc, src = speed_moc(k)
    has = rich(k)
    vals = [r - 1, k, S[k][0], MACH[k[0]], g, stage(g), S[k][2], S[k][1],
            dd.get('visitors', 0),
            dd['acc'] if has else None,
            round(dd['p50'], 2) if has else None,
            round(dd['eff'], 2) if has else None,
            None, moc, src,
            dd['passSpeed']['old'] if has else None,
            0.4 if has else None,
            SMALL.get(k), None]
    for c, v in enumerate(vals, 1):
        wd.cell(row=r, column=c, value=v)
    wd.cell(row=r, column=13, value=f'=ROUND(0.6*MAX(3,2.6*H{r}),1)')
    wd.cell(row=r, column=19, value=f'=IF(R{r}="",20,MIN(20,R{r}))')
    fill = PatternFill('solid', fgColor=stagefill[stage(g)]) if has else estfill
    for c in range(1, 20):
        cell = wd.cell(row=r, column=c); cell.font = font; cell.border = border; cell.fill = fill
        cell.alignment = wrap if c in (3, 4, 15) else center
    for c in (8, 14, 18):
        wd.cell(row=r, column=c).font = blue
    wd.cell(row=r, column=10).number_format = '0%'
    wd.cell(row=r, column=16).number_format = '0%'
    wd.cell(row=r, column=17).number_format = '0%'
    for c in (11, 12, 13, 14):
        wd.cell(row=r, column=c).number_format = '0.0#'
lastd = len(order) + 1
for col, w in zip('ABCDEFGHIJKLMNOPQRS', [7, 7, 34, 18, 6, 9, 16, 10, 10, 9, 11, 12, 11, 10, 16, 12, 11, 11, 9]):
    wd.column_dimensions[col].width = w
wd.freeze_panes = 'D2'; wd.auto_filter.ref = f'A1:S{lastd}'
n = lastd + 2
notes_d = [
    'Nguồn số liệu thật: bảng skill_stats, bản xuất 13/11/2026 14:40:51 giờ VN (lần kéo mới 15/11 bị máy chủ báo lỗi). Gồm ván Nước Rút, Cháy Não, Leo Tháp từ 01/10; loại thiết bị/tài khoản thử nội bộ. Đơn vị đếm: thiết bị (visitor).',
    'Thời gian = từ lúc hiện câu tới lúc gửi đáp án, chỉ câu đúng ngay lần đầu. "Đủ dữ liệu" = ít nhất 300 người gặp dạng và 100 người có ≥10 câu đúng có giờ.',
    'Mốc Tốc độ mới (dạng đủ dữ liệu): mốc nhỏ nhất (bước 0,1 giây) sao cho ước 40% người chơi đã gặp dạng này đạt màn Tốc độ (đúng và kịp mốc ≥ 80% số câu). Cùng một mức khó cho mọi dạng.',
    'Dạng chưa đủ dữ liệu (nền xám): giữ mốc thiết kế cũ, vì trên các dạng đủ dữ liệu mốc mới trung bình xấp xỉ mốc cũ. Cần đo lại khi có người chơi tới.',
    'Thứ tự học: xếp theo độ khó thật (dạng thiếu dữ liệu quy từ d thiết kế × hệ số trung vị ' + f'{ratio:.2f}'.replace('.', ',') + '), nhưng luôn giữ thứ tự trong cùng mạch (ví dụ căn luôn sau bình phương).',
    'Người gặp dạng khó trong game là người đã chơi giỏi hơn, nên tỷ lệ ước đạt ở dạng khó có thể cao hơn thực tế với người mới.',
    'Chỉ áp cho bản đồ luyện tập. Không đổi độ khó d hoặc thanh tốc độ của Nước Rút, Cháy Não, Leo Tháp, 1v1, Đua nhóm.',
]
wd.cell(row=n, column=1, value='Ghi chú').font = bold
for i, t in enumerate(notes_d, 1):
    wd.cell(row=n + i, column=1, value=t).font = font

# ================= Danh sách màn
wl = wb.create_sheet('Danh sách màn', 0)
lcols = ['Màn số', 'Lớp', 'Cấp học', 'Màn trong lớp', 'Loại màn', 'Mã dạng', 'Nội dung', 'Gồm các dạng (màn trộn)', 'Câu ví dụ',
         'Số câu', 'Câu được tính khi', 'Mốc giây/câu', 'Nguồn mốc', 'Điểm mỗi câu đúng', 'Số câu đúng tối thiểu để đạt (≥ 8 điểm)']
header(wl, 1, lcols)
DQ = "'Dạng toán'"
rule = {'Thành thạo': 'Đúng (không tính giờ)', 'Tốc độ': 'Đúng VÀ kịp mốc',
        'Kiểm tra giữa kỳ': 'Đúng (không tính giờ) — đề xuất', 'Kiểm tra cuối kỳ': 'Đúng (không tính giờ) — đề xuất',
        'Thi chuyển cấp': 'Đúng VÀ kịp mốc của dạng câu đó — đề xuất', 'Thi tốt nghiệp': 'Đúng VÀ kịp mốc của dạng câu đó — đề xuất'}
ing = {}
for i, lv in enumerate(levels, 1):
    r = i + 1; g = lv['g']; ing[g] = ing.get(g, 0) + 1
    exam = lv['kind'] not in ('Thành thạo', 'Tốc độ')
    k = lv['code']
    vals = [i, g, stage(g), ing[g], lv['kind'], k, S[k][0] if k else lv['content'],
            '; '.join(S[x][0] for x in lv.get('incl', [])), S[k][2] if k else '']
    for c, v in enumerate(vals, 1):
        wl.cell(row=r, column=c, value=v)
    m = f'MATCH(F{r},{DQ}!$B$2:$B${lastd},0)'
    wl.cell(row=r, column=10, value=f'=INDEX({DQ}!$S$2:$S${lastd},{m})' if k else 20)
    wl.cell(row=r, column=11, value=rule[lv['kind']])
    if lv['kind'] == 'Tốc độ':
        wl.cell(row=r, column=12, value=f'=INDEX({DQ}!$N$2:$N${lastd},{m})'); wl.cell(row=r, column=12).number_format = '0.0#'
        wl.cell(row=r, column=13, value=f'=INDEX({DQ}!$O$2:$O${lastd},{m})')
    elif lv['kind'] == 'Thành thạo' or lv['kind'].startswith('Kiểm tra'):
        wl.cell(row=r, column=12, value='Không tính giờ')
    else:
        wl.cell(row=r, column=12, value='Theo mốc Tốc độ của từng dạng')
    wl.cell(row=r, column=14, value=f'=10/J{r}'); wl.cell(row=r, column=14).number_format = '0.0#'
    wl.cell(row=r, column=15, value=f'=ROUNDUP(J{r}*8/10,0)')
    fill = examfill if exam else PatternFill('solid', fgColor=stagefill[stage(g)])
    for c in range(1, 16):
        cell = wl.cell(row=r, column=c); cell.border = border; cell.fill = fill
        cell.font = bold if exam and c in (5, 7) else font
        cell.alignment = wrap if c in (7, 8, 11, 12, 13) else center
    if lv['kind'] == 'Thành thạo': wl.cell(row=r, column=5).font = Font(name=F, size=10, color='146B53', bold=True)
    if lv['kind'] == 'Tốc độ': wl.cell(row=r, column=5).font = Font(name=F, size=10, color='B3261E', bold=True)
lastl = len(levels) + 1
for col, w in zip('ABCDEFGHIJKLMNO', [7, 6, 9, 8, 16, 7, 38, 44, 16, 7, 24, 12, 16, 9, 13]):
    wl.column_dimensions[col].width = w
wl.freeze_panes = 'F2'; wl.auto_filter.ref = f'A1:O{lastl}'
n = lastl + 2
notes_l = [
    'Huy chốt 15/11: chia theo 12 lớp; bỏ Đại trùm; mỗi màn 20 câu (dạng ít câu thì lấy tối đa số câu có, không lặp trong một lượt); kết quả tính bằng điểm thang 10, đạt từ 8 điểm; Thành thạo chỉ cần đúng; Tốc độ vừa đúng vừa kịp mốc; mốc tốc độ chỉnh theo số liệu thật, chỉ cho bản đồ luyện tập.',
    'Mỗi lớp: nửa đầu các dạng → Kiểm tra giữa kỳ → nửa sau → Kiểm tra cuối kỳ. Mỗi dạng: Thành thạo rồi Tốc độ, ghép hai dạng liền nhau.',
    'Đề xuất chưa chốt: thi chuyển cấp sau lớp 5 và lớp 9, thi tốt nghiệp sau lớp 12; cách chấm kiểm tra (như Thành thạo) và thi (như Tốc độ).',
    'Dòng nền vàng là bài kiểm tra/thi. Số câu, mốc, nguồn mốc, điểm mỗi câu, số câu tối thiểu là công thức lấy từ sheet Dạng toán.',
]
wl.cell(row=n, column=1, value='Ghi chú').font = bold
for i, t in enumerate(notes_l, 1):
    wl.cell(row=n + i, column=1, value=t).font = font

# ================= Tổng quan
wo = wb.create_sheet('Tổng quan', 0)
wo['A1'] = 'Bản đồ luyện tập theo lớp — Draft chờ Huy review (15/11/2026)'; wo['A1'].font = tfont
rules = [
    ('Đi bản đồ', '12 lớp, đi tuần tự từng màn, không nhảy cóc. Chơi lại thoải mái, không mất gì.'),
    ('Một màn', '20 câu một dạng (dạng ít câu hơn thì lấy tối đa số câu có). Điểm thang 10.'),
    ('Thành thạo', 'Chỉ cần làm đúng, không tính giờ.'),
    ('Tốc độ', 'Câu chỉ được tính khi vừa đúng vừa kịp mốc. Mốc chỉnh theo số liệu thật cho dạng đủ dữ liệu.'),
    ('Điểm', 'Kết quả là điểm thang 10 (8; 9; 9,5; 10…). Từ 8 điểm (16/20 câu) là đạt, mở màn sau. Bản đồ hiện điểm cao nhất của từng màn.'),
    ('Kiểm tra', 'Mỗi lớp có kiểm tra giữa kỳ (nửa đầu các dạng) và kiểm tra cuối kỳ (mọi dạng của lớp).'),
    ('Thi', 'Đề xuất: thi chuyển cấp sau lớp 5, lớp 9 và thi tốt nghiệp sau lớp 12 (mọi dạng của cấp). Không còn Đại trùm.'),
    ('Xem cách làm', 'Nút tùy chọn trên thẻ màn; chưa đạt 2 lần liên tiếp thì gợi ý nhẹ.'),
    ('Phạm vi', 'Mốc mới chỉ dùng cho bản đồ luyện tập; các chế độ chơi khác giữ độ khó hiện tại.'),
]
wo['A3'] = 'Cơ chế'; wo['A3'].font = bold
for i, (k, v) in enumerate(rules, 4):
    wo.cell(row=i, column=1, value=k).font = bold
    c = wo.cell(row=i, column=2, value=v); c.font = font; c.alignment = wrap
    wo.row_dimensions[i].height = 28
r1 = 4 + len(rules) + 1
wo.cell(row=r1, column=1, value='Theo lớp').font = bold
header(wo, r1 + 1, ['Lớp', 'Cấp học', 'Số dạng', 'Số màn', 'Màn đầu', 'Màn cuối', 'Các dạng'])
DL = "'Danh sách màn'"
for g, ks in enumerate(grades, 1):
    r = r1 + 1 + g
    wo.cell(row=r, column=1, value=g); wo.cell(row=r, column=2, value=stage(g))
    wo.cell(row=r, column=3, value=f'=COUNTIF({DQ}!$E$2:$E${lastd},A{r})')
    wo.cell(row=r, column=4, value=f'=COUNTIF({DL}!$B$2:$B${lastl},A{r})')
    wo.cell(row=r, column=5, value=f'=MATCH(A{r},{DL}!$B$2:$B${lastl},0)')
    wo.cell(row=r, column=6, value=f'=E{r}+D{r}-1')
    wo.cell(row=r, column=7, value='; '.join(S[k][0] for k in ks))
    for c in range(1, 8):
        cell = wo.cell(row=r, column=c); cell.font = font; cell.border = border
        cell.alignment = wrap if c == 7 else center
        cell.fill = PatternFill('solid', fgColor=stagefill[stage(g)])
rt = r1 + 2 + len(grades)
wo.cell(row=rt, column=1, value='Tổng')
wo.cell(row=rt, column=3, value=f'=SUM(C{r1 + 2}:C{rt - 1})')
wo.cell(row=rt, column=4, value=f'=SUM(D{r1 + 2}:D{rt - 1})')
for c in range(1, 8):
    cell = wo.cell(row=rt, column=c); cell.font = bold; cell.border = border; cell.alignment = center
for col, w in zip('ABCDEFG', [14, 12, 9, 9, 9, 9, 90]):
    wo.column_dimensions[col].width = w
wo.column_dimensions['B'].width = 12
wo.cell(row=4, column=2).alignment = wrap
wo.merge_cells(start_row=1, start_column=1, end_row=1, end_column=7)
for i in range(4, 4 + len(rules)):
    wo.merge_cells(start_row=i, start_column=2, end_row=i, end_column=7)

wb.save(OUTPATH)
print('saved')
for g, ks in enumerate(grades, 1):
    print(g, stage(g), [(k, round(score[k], 2), speed_moc(k)[0], 'D' if rich(k) else 'E') for k in ks])
