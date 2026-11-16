"""Trang ảnh ví dụ cách viết câu (spec §5.4): vùng câu hỏi điện thoại 375pt vẽ đúng cỡ chữ mà quy tắc 06/11 sẽ chọn.
Chạy: python3 -I make_fit_examples.py <questionGlyphWidths.json> → fit-examples.html"""
import runpy, sys, os, html
glyph = sys.argv[1]
sys.argv = ['x', glyph]
fit = runpy.run_path(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'check_question_fit.py'))['fit']
ROWS = [  # (nhóm, tên, trước, (nhãn, sau) | None, ghi chú)
 ('Viết gọn + nhãn', 'Khoảng thời gian (B_TG.3)', 'Từ 10:40 đến 12:15 là ? phút', ('Bao nhiêu phút?', '10:40 → 12:15'), ''),
 ('Viết gọn + nhãn', 'Khoảng thời gian (B_TG.1)', 'Từ 8:05 đến 8:55 là ? phút', ('Bao nhiêu phút?', '8:05 → 8:55'), ''),
 ('Viết gọn + nhãn', 'Trung bình cộng 4 số (C_TBC.4)', 'Trung bình của 47, 48, 49, 50', ('Trung bình cộng', '47, 48, 49, 50'), ''),
 ('Viết gọn + nhãn', 'Trung bình cộng 2 số (C_TBC.1)', 'Trung bình của 98 và 96', ('Trung bình cộng', '98 và 96'), ''),
 ('Viết gọn + nhãn', 'Đổi giờ ra phút (B_DV.2)', '5 giờ 55 phút = ? phút', ('Đổi ra phút', '5 giờ 55 phút'), ''),
 ('Viết gọn + nhãn', 'Đổi km–m (B_DV.1)', '9 km 999 m = ? m', ('Đổi ra mét', '9 km 999 m'), ''),
 ('Viết gọn + nhãn', 'Đổi phút ra giờ (B_DV.3)', '600 phút = ? giờ', ('Đổi ra giờ', '600 phút'), ''),
 ('Viết gọn + nhãn', 'Đổi số thập phân (B_DV.4)', '9,75 km = ? m', ('Đổi ra mét', '9,75 km'), ''),
 ('Viết gọn', 'Số dư chia 9, số 4 chữ số (C_DU.3)', '9999 chia 9 dư mấy?', (None, 'Dư của 9999 ÷ 9'), 'Cùng cách viết với dạng số dư đang có trong game.'),
 ('Viết gọn', 'Số dư chia 3 (C_DU.2)', '999 chia 3 dư mấy?', (None, 'Dư của 999 ÷ 3'), ''),
 ('Giữ nguyên, co nhẹ', 'Tìm số gốc (P7, đang có trong game)', '75% của ? là 300', None, 'Co nhỏ hơn bậc cuối ~1% ở số lớn nhất, giống game hiện tại.'),
 ('Giữ nguyên, co nhẹ', 'Ngoặc, nhân, cộng (X5a, đang có trong game)', '(49 − 19) × 5 + 99', None, 'Co ~6% ở số lớn nhất. Có thể giới hạn số cộng cuối ≤ 50.'),
 ('Giữ nguyên, co nhẹ', 'Nhân 25 cộng căn (T1.1, đang có trong game)', '96 × 25 + √2500', None, 'Co ~0,3%.'),
 ('Đổi ký hiệu', 'Chia bảng (D1)', '35 : 5', (None, '35 ÷ 5'), 'Dùng ÷ như Nước Rút/Cháy Não.'),
 ('Nội dung', 'Chia cho 10, 100, 1000 ở Lớp 3 (A_10.2)', '999000 ÷ 1000', (None, '9990 ÷ 10'), 'Vừa cỡ chữ, nhưng số 6 chữ số to so với Lớp 3. Đề xuất: số bị chia tối đa 4 chữ số.'),
]
def board(label, q, w=375, maximum=72):
    f = fit(q, w, maximum, 'ios')[0]
    floor = 40 if maximum == 72 else 36
    ok = f >= floor
    lab = f'<div class="lab">{html.escape(label)}</div>' if label else ''
    return f'''<div class="ph"><div class="bar"><span>←</span><span>↻ Chơi lại</span><b>Câu 7/20</b></div>
<div class="q">{lab}<div class="txt" style="font-size:{f}px">{html.escape(q)}</div><div class="eq">= <i></i><i></i></div></div>
<div class="meta {'ok' if ok else ('warn' if f >= floor * .9 else 'bad')}">{f:g}pt · {'vừa' if ok else (f'co nhẹ {round(100 * (1 - f / floor))}% dưới bậc nhỏ nhất' if f >= floor * .9 else f'quá nhỏ, dưới bậc nhỏ nhất {floor}pt')}</div></div>'''
def board_lines(label, lines, w=375):
    fs = [fit(q, w, 72, 'ios')[0] for q in lines]; f = min(fs)
    lab = f'<div class="lab">{html.escape(label)}</div>' if label else ''
    body = ''.join(f'<div class="txt" style="font-size:{f}px">{html.escape(q)}</div>' for q in lines)
    return f'''<div class="ph"><div class="bar"><span>←</span><span>↻ Chơi lại</span><b>Câu 7/20</b></div>
<div class="q">{lab}{body}<div class="eq">= <i></i><i></i></div></div>
<div class="meta {'ok' if f >= 40 else 'warn'}">{f:g}pt · {'vừa' if f >= 40 else 'co nhẹ'}</div></div>'''
TG = [  # (tên phương án, nhãn, các dòng câu, ghi chú)
 ('A · Chữ "đến" thay mũi tên', 'Bao nhiêu phút?', ['10:40 đến 12:15'], 'Đọc như câu nói thường. Vừa đúng bậc 40pt, một dòng như mọi câu khác.'),
 ('B · Nhãn nói đủ câu', 'Từ 10:40 đến 12:15 là bao nhiêu phút?', ['10:40 → 12:15'], 'Nhãn nhỏ đọc trọn câu hỏi, dòng lớn giữ hai mốc giờ.'),
 ('C · Hai dòng, chữ to', 'Bao nhiêu phút?', ['Từ 10:40', 'đến 12:15'], 'Chữ to nhất, dễ đọc nhất; cần cho vùng câu hỏi xuống 2 dòng riêng cho dạng này.'),
]
tg = ''.join(f'''<figure><figcaption>{html.escape(n)}</figcaption>{board_lines(l, q)}<p class="note">{html.escape(t)}</p></figure>''' for n, l, q, t in TG)
cards = [f'''<section class="row"><div class="hd"><span class="tag">Chọn cách viết</span><h2>Khoảng thời gian: ba cách viết dễ hiểu hơn mũi tên</h2><p>Câu dài nhất của dạng: từ 10:40 đến 12:15. Ví dụ dễ: 8:05 đến 8:55.</p></div><div class="pair">{tg}</div></section>''']
for grp, name, before, after, note in ROWS:
    b = board(None, before)
    a = board(after[0], after[1]) if after else ''
    cards.append(f'''<section class="row"><div class="hd"><span class="tag">{grp}</span><h2>{html.escape(name)}</h2>{f'<p>{html.escape(note)}</p>' if note else ''}</div>
<div class="pair"><figure><figcaption>{'Trước' if after else 'Giữ nguyên'}</figcaption>{b}</figure>{f'<figure><figcaption>Sau</figcaption>{a}</figure>' if after else ''}</div></section>''')
page = f'''<title>Câu hỏi Học Hành vừa cỡ chữ</title>
<meta name="claude:viewport-fit-sides" content="cover">
<style>
/* Lưới thẻ: mỗi dòng một trường hợp, hai khung điện thoại 375pt (trước/sau). Giấy ô ly, mực, bút đỏ như game; một giao diện sáng. */
:root{{--paper:#EEF2F7;--grid:#DCE4EE;--ink:#1C2A4A;--soft:#5B6B8C;--red:#D6362F;--ok:#1E8C6E;--hl:#FFE45C;--white:#fff;color-scheme:light;
 --font:-apple-system,BlinkMacSystemFont,"SF Pro Display","Helvetica Neue",Arial,sans-serif}}
*{{box-sizing:border-box}}
body{{margin:0;background:#E3E9F1;color:var(--ink);font-family:var(--font);padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px));padding-block:24px 48px}}
main{{max-width:860px;margin:0 auto;display:grid;gap:22px}}
h1{{font-size:28px;font-weight:900;margin:0;letter-spacing:-.02em}}
.intro{{color:var(--soft);font-size:15px;line-height:1.55;margin:6px 0 0;max-width:68ch}}
.row{{background:var(--white);border:2px solid var(--ink);border-radius:18px;box-shadow:0 4px 0 var(--ink);padding:16px;display:grid;gap:12px}}
.hd h2{{margin:4px 0 0;font-size:18px;font-weight:900}}
.hd p{{margin:4px 0 0;color:var(--soft);font-size:14px}}
.tag{{display:inline-block;font-size:11.5px;font-weight:900;letter-spacing:.04em;text-transform:uppercase;background:var(--hl);border-radius:6px;padding:2px 8px}}
.pair{{display:flex;flex-wrap:wrap;gap:16px}}
figure{{margin:0;display:grid;gap:6px;min-width:0}}
figcaption{{font-size:12px;font-weight:900;color:var(--soft);text-transform:uppercase;letter-spacing:.06em}}
.ph{{width:375px;max-width:100%;border:2px solid var(--ink);border-radius:22px;overflow:hidden;background-color:var(--paper);
 background-image:linear-gradient(var(--grid) 1px,transparent 1px),linear-gradient(90deg,var(--grid) 1px,transparent 1px);background-size:24px 24px}}
.bar{{display:flex;gap:14px;align-items:center;padding:12px 16px;font-weight:800;color:var(--soft);font-size:14px}}
.bar b{{margin-left:auto;color:var(--ink);font-size:16px}}
.q{{padding:18px 24px 22px;display:grid;gap:10px;min-height:170px;align-content:center}}
.lab{{font-size:15px;font-weight:800;color:var(--soft)}}
.txt{{font-weight:800;letter-spacing:-.01em;line-height:1.05;white-space:nowrap;font-variant-numeric:tabular-nums;overflow:hidden}}
.eq{{display:flex;align-items:center;gap:10px;font-size:34px;font-weight:900;color:var(--soft)}}
.eq i{{display:inline-block;width:38px;border-bottom:3px solid var(--ink);height:34px}}
.meta{{padding:6px 16px 10px;font-size:12.5px;font-weight:800;font-variant-numeric:tabular-nums}}
.note{{margin:0;max-width:375px;font-size:13px;color:var(--soft);line-height:1.45}}
.meta.ok{{color:var(--ok)}}.meta.bad{{color:var(--red)}}.meta.warn{{color:#A86A00}}
</style>
<main>
<header><h1>Câu hỏi vừa cỡ chữ</h1>
<p class="intro">Mỗi khung là vùng câu hỏi trên iPhone 375pt. Cỡ chữ vẽ đúng số mà quy tắc ngày 06/11 sẽ chọn (6 bậc 72→40pt, đo bằng bảng độ rộng ký tự thật). Câu là trường hợp dài nhất của dạng đó. Chữ thật trong app dùng font hệ thống đậm nên có thể lệch vài điểm ảnh so với trình duyệt.</p></header>
{''.join(cards)}
</main>'''
open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fit-examples.html'), 'w', encoding='utf-8').write(page)
print('ok', len(ROWS))
