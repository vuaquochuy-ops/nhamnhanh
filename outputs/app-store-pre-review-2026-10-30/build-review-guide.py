from pathlib import Path
from html import escape
import subprocess
import hashlib
import json

from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor, white
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
OUT = ROOT / 'output/pdf'
TMP = ROOT / 'tmp/pdfs/review-guide'
OUT.mkdir(parents=True, exist_ok=True)
TMP.mkdir(parents=True, exist_ok=True)
CAP = ROOT / 'outputs/app-store-creatives-2026-10-29/stills'
RAW_VIDEO = Path('/Users/danghuy/Downloads/Ipad.mov')
PENCIL = TMP / 'ipad-pencil-real-frame.png'
subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-ss', '12', '-i', str(RAW_VIDEO), '-frames:v', '1', str(PENCIL)], check=True)

pdfmetrics.registerFont(TTFont('Arial', '/System/Library/Fonts/Supplemental/Arial.ttf'))
pdfmetrics.registerFont(TTFont('ArialBold', '/System/Library/Fonts/Supplemental/Arial Bold.ttf'))
pdfmetrics.registerFontFamily('Arial', normal='Arial', bold='ArialBold', italic='Arial', boldItalic='ArialBold')

W, H = A4
NAVY = HexColor('#1E2C4C')
MUTED = HexColor('#596B89')
YELLOW = HexColor('#FFE665')
PALE = HexColor('#F2F5FA')
EDGE = HexColor('#D4DDEA')
MINT = HexColor('#E2F4EC')
DEST = OUT / 'Nham-Nhanh-App-Review-Guide.pdf'
c = canvas.Canvas(str(DEST), pagesize=A4, pageCompression=1)
c.setTitle('Nhẩm Nhanh - App Review Guide - Version 1.0 (21)')
c.setAuthor('Nhẩm Nhanh')
c.setSubject('Reviewer navigation, demo access, practice, multiplayer, Pencil and account controls')
c.setCreator('Nhẩm Nhanh review preparation')
text_boxes = []

def para(text, x, top, width, size=10.5, color=NAVY, bold=False, leading=None):
    st = ParagraphStyle('body', fontName='ArialBold' if bold else 'Arial', fontSize=size,
                        leading=leading or size * 1.38, textColor=color, spaceAfter=0)
    p = Paragraph(text, st)
    _, h = p.wrap(width, H)
    if top >= 45 and top - h < 45:
        raise ValueError(f'Text extends into footer: {text[:55]} at {top-h}')
    p.drawOn(c, x, top - h)
    text_boxes.append((text, x, top - h, width, h))
    return top - h

def line(x1, y1, x2, y2, color=EDGE, width=.8):
    c.setStrokeColor(color); c.setLineWidth(width); c.line(x1, y1, x2, y2)

def badge(n, x, y, r=10):
    c.setFillColor(YELLOW); c.setStrokeColor(NAVY); c.setLineWidth(1.1)
    c.circle(x, y, r, stroke=1, fill=1)
    c.setFillColor(NAVY); c.setFont('ArialBold', 10)
    c.drawCentredString(x, y-3.4, str(n))

def header(kicker, title, subtitle, page):
    c.setFillColor(white); c.rect(0, 0, W, H, fill=1, stroke=0)
    c.setFillColor(YELLOW); c.roundRect(36, H-47, 112, 19, 5, fill=1, stroke=0)
    para('APP REVIEW GUIDE', 44, H-32, 110, size=8, bold=True)
    para(f'{page:02d} / 05', W-83, H-33, 55, size=8.5, color=MUTED)
    para(kicker.upper(), 36, H-69, W-72, size=9, color=MUTED, bold=True)
    para(title, 36, H-87, W-72, size=25, bold=True, leading=29)
    para(subtitle, 36, H-125, W-72, size=10, color=MUTED)
    line(36, 49, W-36, 49)
    para('Nhẩm Nhanh  |  App 1.0 - build 21  |  iPhone + iPad  |  30 Oct 2026', 36, 39, W-100, size=7.8, color=MUTED)
    para(str(page), W-50, 39, 15, size=8, color=MUTED)

def shot(path, x, top, height):
    im = Image.open(path)
    width = height * im.width / im.height
    y = top - height
    c.drawImage(str(path), x, y, width=width, height=height, mask='auto')
    c.setStrokeColor(EDGE); c.setLineWidth(.8); c.rect(x, y, width, height, fill=0, stroke=1)
    return (x, y, width, height)

def target(n, rect, rx, ry):
    x,y,w,h=rect
    badge(n, x+rx*w, y+(1-ry)*h)

def step(n, title, body, x, top, width):
    badge(n, x+10, top-10)
    y=para(title, x+28, top-1, width-28, size=12, bold=True)
    y=para(body, x+28, y-7, width-28, size=10.4)
    return y-22

def box(text, x, top, width, height, fill=PALE, size=10):
    c.setFillColor(fill); c.roundRect(x, top-height, width, height, 9, fill=1, stroke=0)
    return para(text, x+12, top-11, width-24, size=size)

def finish():
    c.showPage()

header('Start here', 'Find the main review paths', 'Free mental-arithmetic game. Guest play and account features are both available.', 1)
home=shot(CAP/'captures-en/home.png', 36, 674, 521)
target(1,home,.98,.07); target(2,home,.92,.72); target(3,home,.61,.915)
x=302; w=W-36-x; y=670
y=step(1,'Account and language', 'Tap the gear at the top right. Use <b>Sign in</b> with the demo credentials in App Store Connect. The developer has tested signing out and back in.',x,y,w)
y=step(2,'Practice from Home','Tap <b>Practice corner</b>. Choose a topic, open its example, then try guided practice and an independent check. See page 2.',x,y,w)
y=step(3,'Play with another device','Open <b>Friends</b> to create or join a 1v1 or group room. Another participant is required. See page 4.',x,y,w)
box('<b>Guest access</b><br/>Solo modes and the practice library can be opened without registering. Account sign-in is used to review cross-device account progress.',x,y,w,101,fill=MINT)
para('Screenshot shows an example session. Records, suggestions and progress will differ on a new account.',36,132,W-72,size=9,color=MUTED)
box('<b>Demo login:</b> use the Username and Password fields in App Review Information. No additional registration, invitation or authentication code is required for the supplied account.',36,101,W-72,44,size=9)
finish()

header('Practice', 'Review a complete learning path', 'Home > Practice corner > choose a topic. The library contains 83 topics.',2)
para('1  CHOOSE A TOPIC',45,677,235,size=9,bold=True,color=MUTED)
para('2  OPEN THE EXAMPLE',322,677,235,size=9,bold=True,color=MUTED)
r1=shot(CAP/'captures-en/catalog.png',45,658,445)
r2=shot(CAP/'captures-en/prep-x11.png',322,658,445)
target(1,r1,.83,.34); target(2,r2,.9,.93)
y=189
cw=(W-96)/3
for i,(title,body) in enumerate([
('Choose','Search for <b>Multiply by 11</b>, or select another topic from a category.'),
('Learn and practise','View the visual example, then follow the on-screen guided steps and practice.'),
('Check and resume','Try an independent check. Reopen the topic to inspect saved progress.')]):
    xx=36+i*(cw+12)
    c.setFillColor(PALE);c.roundRect(xx,y-98,cw,98,8,fill=1,stroke=0)
    para(title,xx+10,y-10,cw-20,size=10.7,bold=True)
    para(body,xx+10,y-30,cw-20,size=9.6)
para('An active connection is needed for server-confirmed progress and assessment results. Practice uses the number pad or a physical keyboard; Pencil is available in solo gameplay.',36,79,W-72,size=9,color=MUTED)
finish()

header('Solo gameplay and iPad', 'Try the number pad or Pencil', 'Pencil is optional. The number pad is available on iPhone and iPad.',3)
rp=shot(PENCIL,36,672,427)
x=382; w=W-36-x;y=670
y=step(1,'Start a solo run','From Home choose <b>Sprint</b>, <b>Brain Burn</b> or <b>Tower Climb</b>.',x,y,w)
y=step(2,'Write on an iPad','On a compatible iPad with Apple Pencil, use the handwriting area. Allow the recognition model to download during initial preparation.',x,y,w)
y=step(3,'Use the number pad','Tap <b>Use number pad</b> at the lower left to switch input. Practice itself uses keys, not Pencil.',x,y,w)
para('Frame from an actual iPad recording. The pictured run is illustrative; it is not a required saved result.',36,227,315,size=9,color=MUTED)
cw=(W-96)/3
for i,(title,body) in enumerate([
('Sprint','20 questions. Five tiers. The results show time and records.'),
('Brain Burn','A 60-second challenge. Answer questions before time expires.'),
('Tower Climb','Climb with three hearts. The run ends when all hearts are lost.')]):
    xx=36+i*(cw+12)
    box('<b>'+title+'</b><br/>'+body,xx,188,cw,88,size=10)
para('Handwriting recognition uses Google ML Kit on the iPad. Model downloads and SDK diagnostics are described in the privacy policy. Submitted numeric answers follow the ordinary server scoring/verification path.',36,84,W-72,size=9,color=MUTED)
finish()

header('Multiplayer', 'Connect a second participant', 'Friends > create a room > enter the generated six-digit code on another device.',4)
rm=shot(CAP/'captures/cungban.png',36,672,468)
x=290; w=W-36-x;y=670
y=step(1,'Create the room','In <b>Friends</b>, choose <b>Create 1v1 room</b> or <b>Create group room</b>. If prompted, enter a player nickname.',x,y,w)
y=step(2,'Join on device two','Open <b>Friends</b> on the other device and enter the six-digit code created by device one. The code identifies the room type.',x,y,w)
y=step(3,'Play and compare','Once both participants are in the room, start the round using the on-screen controls. The results show the players\' performances.',x,y,w)
box('<b>Network required</b><br/>Both participants need an internet connection. Create a fresh room for review; the screenshot does not contain a reusable invitation.',x,y,w,94,fill=MINT)
para('Vietnamese 1v1 setup shown. “Tạo phòng mới” = Create room; “Đã có mã phòng?” = Have a room code?; “Vào phòng” = Join room.',36,184,W-72,size=9,color=MUTED)
box('<b>Review route</b><br/>Device 1: create room &nbsp; > &nbsp; share the generated code &nbsp; > &nbsp; Device 2: join &nbsp; > &nbsp; start a round.',36,127,W-72,61,size=10.5)
finish()

header('Account, language and player safety', 'Inspect the account controls', 'Open Account with the gear icon. Names below include the Vietnamese labels.',5)
def flow_row(label, nodes, top, note, color=PALE):
    para(label,36,top,W-72,size=13,bold=True)
    y=top-27;gap=12;n=len(nodes);bw=(W-72-gap*(n-1))/n
    for i,txt in enumerate(nodes):
        xx=36+i*(bw+gap)
        box(txt,xx,y,bw,59,fill=color,size=10)
        if i<n-1:
            c.setFillColor(MUTED);c.setFont('ArialBold',13);c.drawCentredString(xx+bw+gap/2,y-33,'>')
    return para(note,36,y-71,W-72,size=10,color=MUTED)-27
y=671
y=flow_row('Sign in and sync', ['Account<br/>(Tài khoản)','Sign in<br/>(Đăng nhập)','Demo credentials<br/>from App Store Connect'],y,'Play a run with the demo account to create account progress. Sign into the same account on another device to inspect synchronized progress.',MINT)
y=flow_row('Choose Vietnamese or English',['Account','Ngôn ngữ / Language','Tiếng Việt<br/>or English'],y,'This changes the app interface language. It does not require creating a second account.')
y=flow_row('Delete the signed-in account',['Account','Delete account<br/>(Xóa tài khoản)','Password + explicit<br/>confirmation'],y,'The deletion screen requires the current password and a final confirmation. This deletes the signed-in account permanently.')
para('Report or block a player',36,y,W-72,size=13,bold=True)
y=para('In leaderboards or multiplayer rooms, open <b>Player safety</b> (<b>An toàn người chơi</b>, sometimes shown as a three-dot control), select a player and choose report or block. Reports go privately to the operator. Manage blocks in <b>Account > Blocked players</b>. Public nicknames are user-generated; there is no player-to-player chat. Automatic name filtering targets clear racial slurs.',36,y-24,W-72,size=10.5)-18
para('<b>Support:</b> <link href="https://nham-nhanh.vercel.app/support.en.html" color="#1E2C4C">nham-nhanh.vercel.app/support.en.html</link><br/><b>Privacy:</b> <link href="https://nham-nhanh.vercel.app/privacy.en.html" color="#1E2C4C">nham-nhanh.vercel.app/privacy.en.html</link>',36,y,W-72,size=9.8)
finish()
c.save()

sources=[CAP/'captures-en/home.png',CAP/'captures-en/catalog.png',CAP/'captures-en/prep-x11.png',CAP/'captures/cungban.png',RAW_VIDEO]
manifest={'output':str(DEST),'page_count':5,'app_version':'1.0 / binary 1.0.0 (21)',
          'source_commit':'ea49fae2344c761cd8f820980b1995fdd6b5cd32',
          'sources':[{'path':str(p),'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in sources],
          'limitations':['Navigation illustration, not independent on-device acceptance.',
                         'Pencil frame from raw Ipad.mov at 12 seconds; no generated handwriting.',
                         'No credentials, private contacts, room invitation or raw player records in PDF.',
                         'Screenshot data/progress are illustrative; no claim of preloaded demo history.',
                         'Not uploaded to App Store Connect.']}
(HERE/'guide-provenance.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
print(str(DEST))
print(f'{DEST.stat().st_size:,} bytes; {len(text_boxes)} text blocks; 5 pages')
