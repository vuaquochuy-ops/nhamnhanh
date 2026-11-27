"""Build update-only App Review materials. No network or app/ASC writes.

Adapted from ../pencil-stroke-safety-2026-11-06/app-review/build-update-guide.py.
Run with the bundled Python runtime; render with pdftoppm afterwards.
"""
from pathlib import Path
from xml.sax.saxutils import escape
import argparse, hashlib, io, json
from PIL import Image, ImageDraw
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor, white
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
SRC = ROOT / 'outputs/app-1.0.2-2026-11-16/screens'
parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument('--build', type=int, choices=[40, 42, 43], default=43)
BUILD = parser.parse_args().build
PAGES = 5 if BUILD >= 42 else 4
SUFFIX = f'-{BUILD}' if BUILD >= 42 else ''
COMMIT = {40: 'ffddb89a494843d3266a9309e76943c92f44bc8c',
          42: '144470202e534ad092667b02baf61b4403533568',
          43: 'd322d2aa8c932c3ae2b72a681dfeae46c5d59d5b'}[BUILD]
OUT = ROOT / f'output/pdf/Nham-Nhanh-1.0.2-{BUILD}-Update-Review.pdf'
OUT.parent.mkdir(parents=True, exist_ok=True)
for name, filename in [('Body', 'Arial.ttf'), ('Bold', 'Arial Bold.ttf')]:
    pdfmetrics.registerFont(TTFont(name, '/System/Library/Fonts/Supplemental/' + filename))
pdfmetrics.registerFontFamily('Body', normal='Body', bold='Bold', italic='Body', boldItalic='Bold')
W, H = A4
INK, SOFT, YELLOW, PALE, EDGE = map(HexColor, ['#1c2a4a', '#596a81', '#ffe465', '#eef2f7', '#d2ddeb'])
c = canvas.Canvas(str(OUT), pagesize=A4, pageCompression=1)
c.setTitle(f'Nhẩm Nhanh 1.0.2 ({BUILD}) - Update Review')
c.setAuthor('Nhẩm Nhanh')
c.setSubject('Changes since 1.0.1; review paths and earlier simulator QA captures')
page, blocks, provenance, diagrams = 0, [], [], []


def text(s, x, top, w, size=9.5, bold=False, color=INK):
    p = Paragraph(s, ParagraphStyle('p', fontName='Bold' if bold else 'Body', fontSize=size,
                                   leading=size * 1.32, textColor=color))
    _, height = p.wrap(w, H)
    assert 0 <= x and x + w <= W + .01
    assert top + height < H - 46 or top > H - 42, (page, s, top, height)
    p.drawOn(c, x, H - top - height)
    blocks.append({'page': page, 'text': s, 'rect_top_pt': [x, top, w, height]})
    return top + height


def bookmark(key, title, level=1):
    c.bookmarkPage(key)
    c.addOutlineEntry(title, key, level=level, closed=False)


def header(title, subtitle):
    global page
    page += 1
    c.setFillColor(white)
    c.rect(0, 0, W, H, fill=1, stroke=0)
    c.setFillColor(YELLOW)
    c.roundRect(36, H - 60, 205, 25, 6, fill=1, stroke=0)
    text(f'UPDATE REVIEW  /  1.0.2 ({BUILD})', 47, 42, 190, 8.5, True)
    text(title, 36, 80, W - 72, 23, True)
    text(subtitle, 36, 113, W - 72, 9.3, color=SOFT)
    c.setStrokeColor(EDGE)
    c.line(36, 42, W - 36, 42)
    text(f'Nhẩm Nhanh  |  Changes since 1.0.1  |  Earlier QA captures, not build {BUILD} captures',
         36, H - 32, W - 110, 7, color=SOFT)
    text(f'{page} / {PAGES}', W - 65, H - 32, 32, 7.5, color=SOFT)


def box(title, body, x, top, w, h, size=9.3):
    c.setFillColor(PALE)
    c.roundRect(x, H - top - h, w, h, 7, fill=1, stroke=0)
    end = text(title, x + 12, top + 11, w - 24, 10.5, True)
    end = text(body, x + 12, end + 6, w - 24, size)
    assert end <= top + h - 8, (title, end, top + h)


def shot(filename, x, top, w, h, crop=None, redact=()):
    p = SRC / filename
    im = Image.open(p).convert('RGB')
    # Privacy masks only. No UI reconstruction, retouching, or removal of staging labels.
    draw = ImageDraw.Draw(im)
    for rect in redact:
        draw.rectangle(rect, fill='#73839b')
    if crop:
        im = im.crop(crop)
    scale = min(w / im.width, h / im.height)
    sw, sh = im.width * scale, im.height * scale
    xx = x + (w - sw) / 2
    data = io.BytesIO()
    im.save(data, 'JPEG', quality=91)
    data.seek(0)
    c.drawImage(ImageReader(data), xx, H - top - sh, width=sw, height=sh)
    c.setStrokeColor(EDGE)
    c.rect(xx, H - top - sh, sw, sh, stroke=1, fill=0)
    provenance.append({'page': page, 'file': str(p.relative_to(ROOT)),
                       'sha256': hashlib.sha256(p.read_bytes()).hexdigest(),
                       'source_dimensions_px': list(Image.open(p).size),
                       'crop': crop, 'redactions_source_px': list(redact),
                       'source': f'Earlier iOS simulator QA, Expo Go connected to staging; shown UI unchanged in build {BUILD}; not a binary-{BUILD} capture',
                       'ui_compatibility': f'Checked changed files in ffddb89..{COMMIT[:7]}; shown screen retained' if BUILD >= 42 else 'Retained build-40 layout',
                       'source_record': 'outputs/app-1.0.2-2026-11-16/FEEDBACK-APP.md',
                       'placement_top_pt': [xx, top, sw, sh]})
    return top + sh


def caption(x, top, w, extra='English.'):
    source = f'QA capture, simulator; UI unchanged in build {BUILD}. ' if BUILD >= 42 else 'QA capture, simulator; retained UI code in build 40. '
    return text(source + extra,
                x, top, w, 7.2, color=SOFT)


def diagram(title, lines, x, top, w, h):
    box('SCHEMATIC - ' + title, '<br/>'.join(lines), x, top, w, h, 9.2)
    diagrams.append({'page': page, 'title': title, 'lines': lines,
                     'source': f'Navigation / expected behavior read from {COMMIT[:7]}; not a screenshot'})


# Text intended for the two App Store fields. Keep independent of reviewer-only details.
whats_new = {
    'vi': '\n'.join([
        '• Mới: Đấu hạng — đấu nhẩm theo trình độ, xếp lớp qua 3 trận, lên bậc nhận huy hiệu; có bảng Đấu hạng trong Ngôi đền.',
        '• Mới: Học Hành — lộ trình theo từng lớp, có ví dụ Xem cách làm ở màn học và phần thưởng khi hoàn thành lớp.',
        '• Thanh 4 tab mới: Chơi · Đấu hạng · Cùng bạn · Ngôi đền.',
        '• Xem lại các câu sau ván chơi đơn, lọc Sai / Chậm / Tất cả.',
        '• Luyện tập dùng bàn phím 123 hoặc 789 theo cài đặt.',
        '• 1v1: bỏ cuộc vẫn xem được kết quả và mời đấu lại; link mời dùng nhamnhanh.com.',
        '• Khung chân màn kết quả gọn hơn và sửa hiệu ứng hết giờ ở Leo Tháp.',
    ]),
    'en-US': '\n'.join([
        '• New: Ranked Duel — mental-math matches by skill level, 3 placement matches, tiers with badges, and a Ranked Duel board in the Temple.',
        '• New: Học Hành — a grade-by-grade learning path, See how examples in learning levels, and awards for completing grades.',
        '• New tab bar: Play · Ranked Duel · Friends · Temple.',
        '• Review answers after solo runs, with Wrong / Slow / All filters.',
        '• Practice follows your chosen 123 or 789 number pad layout.',
        '• 1v1: giving up still shows the result and lets you request a rematch; invite links use nhamnhanh.com.',
        '• Cleaner results footer and a corrected timeout effect in Tower Climb.',
    ])
}
notes = '''Nhẩm Nhanh 1.0.2 (40) - update review

The attached Nham-Nhanh-1.0.2-40-Update-Review.pdf covers changes since 1.0.1, with paths and labelled earlier QA captures (not captures from the build 40 binary).

Gameplay is available as a guest. Use the demo account in Sign-In Information for account features. Language: Home gear > Language > English.

1. Tab bar: Play, Ranked Duel, Friends, Temple.
2. Ranked Duel > Find match. If the queue is empty, a computer opponent is offered after about 10-15 seconds (up to 25 seconds in a busy queue). One device is enough. Finish 3 placement matches to reveal your tier. After a match, scroll to Your answers (Wrong / Slow / All); History opens Match history. Tiers is in the lobby; (i) opens Ranked rules. In another match, Give up > Leave match shows Saving the result... then the loss result.
3. Temple > Ranked Duel: leaderboard with tier badges. Viewing is open to guests; listing requires an account, 5 matches and activity within 14 days.
4. Home > Học Hành (grade-by-grade learning path) > open learning level > Details > See how. Try the worked example, return to the map, then Play level N. Levels have 8-20 questions; meet the displayed accuracy/time requirement to unlock the next. Finish all levels in Grade 1 for a Certificate of merit. Test levels have no See how.
5. Finish a Sprint, Brain Burn or Tower Climb run > Review answers > Wrong / Slow / All. The results footer is more compact; Tower Climb now shows its falling timeout effect.
6. Home gear > Number pad layout > 123 or 789; return Home > Practice and start a practice question. The keypad follows the setting.
7. 1v1 (2 devices): Friends > 1v1; create a room, then join on device 2 using its room code as a guest or different account. Start the match. Give up > Leave match shows results on both devices. Win it back / Play again requests a rematch; accept on the other device. Invite links use nhamnhanh.com and also work in a browser; use the room code for this app-to-app check.
8. Account notice and Appeal are available only to accounts with a fair-play case; the Account notice entry is hidden for accounts without a case.

The PDF labels schematics separately. Opponents and leaderboards are live; QA scores are illustrative.
'''
if BUILD >= 42:
    # Retain the approved baseline wording; only the Pencil bullet is a new feature.
    baseline = json.loads((HERE / 'whats-new-40.json').read_text())
    whats_new = {}
    for lang, addition, tail in [
        ('vi', '• Học Hành trên iPad: viết đáp án bằng Apple Pencil.', '• Khung chân màn kết quả gọn hơn, sửa hiệu ứng hết giờ ở Leo Tháp và các sửa lỗi khác.'),
        ('en-US', '• Học Hành on iPad: write your answers with Apple Pencil.', '• Cleaner results footer, a corrected timeout effect in Tower Climb, and other fixes.')]:
        lines = baseline[lang].splitlines()
        lines.insert(2, addition)
        lines[-1] = tail
        whats_new[lang] = '\n'.join(lines)
    notes = (HERE / 'Review-Notes-1.0.2-40.txt').read_text().replace('1.0.2 (40)', '1.0.2 (42)').replace('1.0.2-40-', '1.0.2-42-')
    notes = notes.replace('The attached Nham-Nhanh-1.0.2-42-Update-Review.pdf covers changes since 1.0.1, with paths and labelled earlier QA captures (not captures from the build 40 binary).',
                          'The attached Nham-Nhanh-1.0.2-42-Update-Review.pdf covers changes since 1.0.1. Captures are earlier QA; schematics are labelled.')
    notes = notes.replace('Gameplay is available as a guest. Use the demo account in Sign-In Information for account features. Language: Home gear > Language > English.',
                          'Play as a guest, or use the demo account in Sign-In Information. Language: Home gear > Language > English.')
    notes = notes.replace('If the queue is empty, a computer opponent is offered after about 10-15 seconds (up to 25 seconds in a busy queue). One device is enough. Finish 3 placement matches to reveal your tier. After a match, scroll to Your answers (Wrong / Slow / All); History opens Match history.',
                          'An empty queue offers a computer opponent after 10-15 seconds (up to 25 in a busy queue); one device is enough. Finish 3 placement matches to reveal your tier. Results: Your answers (Wrong / Slow / All); History opens Match history.')
    notes = notes.replace('Try the worked example, return to the map, then Play level N. Levels have 8-20 questions; meet the displayed accuracy/time requirement to unlock the next.',
                          'Try the example, return to the map > Play level N (8-20 questions). Meet the displayed accuracy/time requirement to unlock the next.')
    notes = notes.replace('1v1 (2 devices): Friends > 1v1; create a room, then join on device 2 using its room code as a guest or different account. Start the match. Give up > Leave match shows results on both devices. Win it back / Play again requests a rematch; accept on the other device. Invite links use nhamnhanh.com and also work in a browser; use the room code for this app-to-app check.',
                          '1v1 (2 devices): Friends > 1v1 > create room; device 2 joins by room code (guest or different account). Start > Give up > Leave match: both see results. Win it back / Play again requests a rematch; accept on device 2. Links use nhamnhanh.com and work in a browser; use a room code for app-to-app review.')
    for old in [8, 7, 6, 5]:
        notes = notes.replace(f'\n{old}. ', f'\n{old + 1}. ')
    pencil_note = '5. Apple Pencil in Học Hành (iPad): Home > Number pad · Input method > Write with Apple Pencil on iPad > Apple Pencil. First use downloads the handwriting model; Wi-Fi recommended. Open Học Hành > play a level: a writing area replaces the number pad. Write beside the question; lift the Pencil and pause to submit. Use number pad switches back during a level. Without an Apple Pencil, Học Hành uses the number pad as usual.\n'
    notes = notes.replace('\n6. Finish a Sprint', '\n' + pencil_note + '6. Finish a Sprint')
    notes = notes.replace('\nThe PDF labels schematics separately. Opponents and leaderboards are live; QA scores are illustrative.', '\nOpponents and leaderboards are live; QA scores are illustrative.')
if BUILD == 43:
    # Build 43 is a numbering-only revision of the completed build-42 materials.
    whats_new = json.loads((HERE / 'whats-new-42.json').read_text())
    assert json.loads((HERE / 'whats-new.json').read_text()) == whats_new
    notes = (HERE / 'Review-Notes-1.0.2-42.txt').read_text().replace('(42)', '(43)').replace('1.0.2-42-', '1.0.2-43-')
assert len(notes) <= 4000
assert all(len(s) <= 4000 for s in whats_new.values())
if BUILD != 43:
    (HERE / ('whats-new.json' if BUILD == 42 else 'whats-new-40.json')).write_text(json.dumps(whats_new, ensure_ascii=False, indent=2) + '\n')
(HERE / f'Review-Notes-1.0.2-{BUILD}.txt').write_text(notes)

CW = (W - 100) / 3
XS = [36, 50 + CW, 64 + CW * 2]

header('Ranked Duel', 'New in 1.0.2: match by rating, complete placement, then progress through tiers.')
bookmark('ranked', 'Ranked Duel', 0)
text('<b>Path:</b> Ranked Duel tab &gt; Find match. One device is enough: an empty queue offers a computer opponent after about 10-15 seconds; a busy queue can take up to 25 seconds.', 36, 153, W - 72)
for x, title, body in zip(XS,
    ['1. Find match', '2. Opponent found', '3. Finish the match'],
    ['Enter your name if needed. The lobby shows 0/3 placement matches.',
     'You see two badges and a countdown, then the live match begins.',
     'See WIN / LOSS / DRAW and your rating or placement progress.']):
    text(title, x, 211, CW, 11, True)
    text(body, x, 233, CW, 8.7)
for filename, x, masks in [
    ('dh-sanh.png', XS[0], []),
    ('dh-tim-thay.png', XS[1], [(770, 775, 1110, 908)]),
    ('dh-ket-qua.png', XS[2], [(25, 730, 1180, 965)])]:
    end = shot(filename, x, 283, CW, 336, redact=masks)
    caption(x, end + 7, CW, 'English. Opponent details masked.' if masks else 'English.')
bookmark('ranked-live', 'In-match and giving up')
diagram('LIVE MATCH', ['Countdown &gt; arithmetic questions &gt; enter answers.',
        'Two progress strips show the race to 20 correct answers. Combos send penalty questions.'], 36, 668, (W - 88) / 2, 112)
box('Give up > loss result', 'During a match: <b>Give up &gt; Leave match</b>. You should see a saving state, then LOSS. Finish 3 placement matches to reveal your tier and badge.', 52 + (W - 88) / 2, 668, (W - 88) / 2, 112)
c.showPage()

header('Review, tiers and the Temple', 'Ranked Duel continues: inspect completed matches, then open the new leaderboard.')
bookmark('ranked-details', 'Ranked review, history and tiers', 0)
text('<b>Path:</b> Match result &gt; scroll to <b>Your answers</b>; tap <b>History</b> for Match history. In the lobby, tap <b>Tiers</b> or the tier badge; tap <b>(i)</b> for Ranked rules.', 36, 153, W - 72)
text('4. Match history', XS[0], 213, CW, 11, True)
text('Open a row to revisit its result. The chart tracks rating changes.', XS[0], 236, CW, 8.7)
end = shot('dh-lich-su.png', XS[0], 282, CW, 325, redact=[(320, 940, 850, 1075)])
caption(XS[0], end + 7, CW, 'English; one opponent name masked.')
bookmark('temple', 'Temple - Ranked Duel')
text('5. Temple > Ranked Duel', XS[1], 213, CW, 10.5, True)
text('The board shows tier badges and ratings. An empty board is valid.', XS[1], 236, CW, 8.7)
end = shot('den-dau-hang.png', XS[1], 282, CW, 325, redact=[(500, 1885, 720, 2030)])
caption(XS[1], end + 7, CW, 'English; one board name masked.')
diagram('YOUR ANSWERS', ['Wrong / Slow / All', 'Review the question, your answer, the correct answer and elapsed time.'], XS[2], 282, CW, 147)
diagram('TIERS', ['Lobby &gt; Tiers', 'Browse tier groups, find your current tier and the points to the next tier.'], XS[2], 445, CW, 162)
box('Leaderboard eligibility', 'Guests can view the board. To be listed, use an account with at least 5 matches and activity within 14 days. Three placement matches reveal a tier; they do not by themselves qualify an account for the board.', 36, 670, W - 72, 75)
text('<b>New tab bar:</b> Play · Ranked Duel · Friends · Temple. It is visible in the lobby and Temple captures above.', 36, 758, W - 72, 9)
c.showPage()

header('Học Hành', 'New in 1.0.2: a grade-by-grade learning path with worked examples and unlockable levels.')
bookmark('hoc-hanh', 'Hoc Hanh - learning path', 0)
text('<b>Path:</b> Home &gt; Học Hành &gt; open learning level &gt; Details &gt; See how. Return to the map and tap <b>Play level N</b>. Guest progress can transfer when signing in.', 36, 153, W - 72)
for x, title, body in zip(XS, ['6. Home tile', '7. Level map', '8. See how'],
    ['The tile shows your grade and next level.', 'Select an open level. Details shows its requirements and See how.', 'Try the example using the game number pad. Test levels have no See how.']):
    text(title, x, 214, CW, 11, True)
    text(body, x, 237, CW, 8.7)
for filename, x in zip(['hh-en-home.png', 'hh-en-ban-do.png', 'hh-see-how-khong-staging.png'], XS):
    end = shot(filename, x, 292, CW, 331)
    caption(x, end + 7, CW)
bookmark('hoc-hanh-pass', 'Play, pass and grade awards')
diagram('PLAY > PASS > UNLOCK', ['Play level N &gt; answer the level&apos;s 8-20 questions &gt; result &gt; return to the map.',
        'Meet the displayed accuracy and time requirements to pass; the next level unlocks.',
        'Complete every level in Grade 1 to unlock its Certificate of merit. Later grades have certificates or other in-game awards.'], 36, 674, W - 72, 104)
c.showPage()

header('Other changes to review', 'Solo answer review, the Practice number pad, 1v1 exits and smaller results improvements.')
bookmark('other', 'Other update changes', 0)
bookmark('solo-review', 'Solo answer review')
text('9. Solo answer review', XS[0], 155, CW, 11, True)
text('<b>Path:</b> finish Sprint, Brain Burn or Tower Climb &gt; Review answers &gt; Wrong / Slow / All.<br/><b>See:</b> your answers and correct answers, with time per question.', XS[0], 180, CW, 8.6)
end = shot('xem-lai-nut.png', XS[0], 291, CW, 153, crop=(0, 820, 1206, 1900))
caption(XS[0], end + 5, CW, 'English; results crop.')
end = shot('xem-lai-trang.png', XS[0], 496, CW, 121, crop=(0, 145, 1206, 1120))
caption(XS[0], end + 5, CW, 'English; answer list crop.')
bookmark('versus-rematch', '1v1 give up and rematch')
text('10. 1v1: two devices', XS[1], 155, CW * 2 + 14, 11, True)
text('<b>Path:</b> Friends &gt; 1v1 &gt; create a room; device 2 joins with its room code (guest or different account). Start the match, then <b>Give up &gt; Leave match</b>.', XS[1], 180, CW * 2 + 14, 8.6)
text('<b>See:</b> both devices show the result. <b>Win it back / Play again</b> requests a rematch; the other device accepts. Invite links now use nhamnhanh.com and also work in a browser.', XS[1], 237, CW * 2 + 14, 8.6)
for filename, x in zip(['1v1-bo-cuoc-hoi.png', '1v1-bo-cuoc-ket-qua.png'], XS[1:]):
    if BUILD >= 42 and filename == '1v1-bo-cuoc-hoi.png':
        diagram('GIVE UP', ['<b>Device 1:</b> Give up', 'Confirmation: Leaving counts as a loss.', '<b>Leave match</b> confirms; <b>Keep playing</b> cancels.', '<b>Both devices:</b> match result.', 'The result is illustrated at right.'], x, 304, CW, 313)
    else:
        end = shot(filename, x, 304, CW, 313)
        caption(x, end + 5, CW, 'English; two QA devices.')
bookmark('keypad', 'Practice number pad layout')
diagram('PRACTICE KEYPAD', ['<b>Path:</b> Home gear &gt; Number pad layout &gt; 123 or 789; Home &gt; Practice &gt; start a question.',
        '<b>See:</b> top row 1 2 3 or 7 8 9, matching the setting. Repeat with the other layout.'], 36, 673, (W - 88) / 2, 109)
bookmark('results-notice', 'Results and conditional account notice')
box('11. Results and account notice', 'Finish a solo run: inspect the compact footer. In Tower Climb, let a question time out to see the falling timeout effect.<br/><b>Account notice / Appeal</b> appears only for an account with a fair-play case; the entry is hidden otherwise.', 52 + (W - 88) / 2, 673, (W - 88) / 2, 109, 8.5)
c.showPage()
if BUILD >= 42:
    header('Apple Pencil in Học Hành', 'New in this update: handwriting answers in Học Hành on iPad with Apple Pencil.')
    bookmark('hoc-hanh-pencil', 'Apple Pencil in Hoc Hanh (iPad)', 0)
    text('<b>Path:</b> iPad Home &gt; <b>Number pad · Input method</b> &gt; Account &gt; <b>Write with Apple Pencil on iPad</b> &gt; <b>Apple Pencil</b>. Wait for the handwriting model to be ready, then Home &gt; Học Hành &gt; select a level &gt; Play level N.', 36, 155, W - 72, 10)
    text('<b>What you should see:</b> a writing area beside the question replaces the number pad. Write the answer, lift the Pencil and pause briefly to submit. First-time model preparation needs internet; Wi-Fi is recommended.', 36, 232, W - 72, 10)
    # Schematic only: no captured UI or simulated handwriting recognition.
    c.setFillColor(PALE)
    c.roundRect(36, H - 565, W - 72, 247, 9, fill=1, stroke=0)
    text('SCHEMATIC - HỌC HÀNH / APPLE PENCIL', 50, 331, W - 100, 9.2, True, SOFT)
    text('Question', 60, 379, 150, 9.5, color=SOFT)
    text('12 + 3 =', 60, 406, 220, 30, True)
    text('Write here', 306, 398, 180, 13, color=SOFT)
    c.setStrokeColor(EDGE)
    c.line(304, H - 447, 519, H - 447)
    text('Writing area', 306, 459, 180, 8.5, color=SOFT)
    c.setStrokeColor(EDGE)
    c.line(50, H - 501, W - 50, H - 501)
    text('Use number pad', 60, 520, 230, 11, True)
    text('Skip', W - 110, 520, 55, 11, True)
    text('Controls share one row below the question area.', 50, 550, W - 100, 8.5, color=SOFT)
    diagrams.append({'page': page, 'title': 'Apple Pencil answer area and control row', 'source': f'src/hocHanh/Play.tsx + src/pencil/PencilAnswer.tsx at {COMMIT[:7]}; schematic, not a screenshot', 'controls': ['Use number pad', 'Skip'], 'writing_area': 'Beside equation', 'original_question_example': '12 + 3'})
    text('SCHEMATIC, not an app capture. Positions show the relationship between controls; proportions are illustrative.', 36, 578, W - 72, 8, color=SOFT)
    box('Switch back during a level', '<b>Use number pad</b> returns to keys without leaving the level. <b>Skip</b> is on the same control row. Use a compatible iPad with Apple Pencil to review handwriting.', 36, 619, W - 72, 82)
    text('Without an Apple Pencil, Học Hành uses the number pad as usual.', 36, 720, W - 72, 10)
    text('This new handwriting path applies to Học Hành. The earlier pages still apply when reviewing with the number pad.', 36, 750, W - 72, 9.2, color=SOFT)
    c.showPage()
c.save()
(HERE / f'pdf-provenance{SUFFIX}.json').write_text(json.dumps({
    'pdf': str(OUT.relative_to(ROOT)), 'pages': PAGES, 'app_source_commit': COMMIT,
    f'binary_{BUILD}_capture': False, 'image_policy': 'Existing simulator/Expo Go QA captures on staging only; original files unchanged. Privacy masks and crops recorded below. No staging notice removed by retouching.',
    f'build_{BUILD}_image_review': {'new_captures': [], 'pencil': 'No existing Pencil capture; Expo Go lacks custom NhamPencil module, so available is false. Added labelled schematic.', 'replaced': [{'file': '1v1-bo-cuoc-hoi.png', 'reason': 'Underlying 1v1 question typography changed in ecf368f; replaced whole in-match capture with a Give up schematic.'}], 'retained': f'Other shown screens unaffected by ffddb89..{COMMIT[:7]}. Học Hành See how is a separate component from Play. No old in-match Học Hành or Ranked screenshot used.', 'caption_revision': 'Build 43 keeps all build-42 images/crops/masks and schematics; only displayed build numbers change.' if BUILD == 43 else None} if BUILD >= 42 else None,
    'screenshots': provenance, 'schematics': diagrams, 'text_blocks': blocks,
}, ensure_ascii=False, indent=2) + '\n')
print(json.dumps({'pdf': str(OUT), 'notes_characters': len(notes), 'whats_new_characters': {k: len(v) for k, v in whats_new.items()}, 'screenshots': len(provenance)}, ensure_ascii=False))
