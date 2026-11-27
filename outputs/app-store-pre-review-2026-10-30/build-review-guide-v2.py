from pathlib import Path
from html import escape
import json,hashlib,shutil,io
from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor,white
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import Paragraph
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.utils import ImageReader

ROOT=Path(__file__).resolve().parents[2]; HERE=Path(__file__).resolve().parent
OUT=ROOT/'output/pdf'; TMP=ROOT/'tmp/pdfs/review-guide-v2'; TMP.mkdir(parents=True,exist_ok=True)
CAP=ROOT/'outputs/app-store-creatives-2026-10-29/stills'; ASSET=HERE/'guide-v2-assets'
DEST=OUT/'Nham-Nhanh-App-Review-Guide.pdf'
ARCHIVE=HERE/'history/Nham-Nhanh-App-Review-Guide-v1.pdf'
ARCHIVE.parent.mkdir(exist_ok=True)
if DEST.exists() and not ARCHIVE.exists():shutil.copy2(DEST,ARCHIVE)
for name,filename in [('Arial','Arial.ttf'),('ArialBold','Arial Bold.ttf')]:
 pdfmetrics.registerFont(TTFont(name,'/System/Library/Fonts/Supplemental/'+filename))
pdfmetrics.registerFontFamily('Arial',normal='Arial',bold='ArialBold',italic='Arial',boldItalic='ArialBold')
W,H=A4;NAVY=HexColor('#1e2c4c');MUTED=HexColor('#596b89');YELLOW=HexColor('#ffe665');PALE=HexColor('#f1f5fa');EDGE=HexColor('#d4ddea');MINT=HexColor('#e2f4ec');BLUE=HexColor('#e7f1ff')
c=canvas.Canvas(str(DEST),pagesize=A4,pageCompression=1)
c.setTitle('Nhẩm Nhanh - Complete App Review Walkthrough - 1.0 (21)')
c.setAuthor('Nhẩm Nhanh');c.setSubject('All game modes, practice, multiplayer, records and account controls');c.setCreator('Nhẩm Nhanh review guide v2')
blocks=[];used=set();pages=[]

def p(text,x,top,width,size=10.4,bold=False,color=NAVY,leading=None):
 style=ParagraphStyle('p',fontName='ArialBold' if bold else 'Arial',fontSize=size,leading=leading or size*1.36,textColor=color)
 q=Paragraph(text,style);_,h=q.wrap(width,H)
 if top>=50 and top-h<48:raise ValueError('Footer overlap: '+text[:80]+str(top-h))
 q.drawOn(c,x,top-h);blocks.append({'text':text,'x':x,'y':top-h,'width':width,'height':h})
 return top-h
def line(x1,y1,x2,y2,color=EDGE):
 c.setStrokeColor(color);c.setLineWidth(.8);c.line(x1,y1,x2,y2)
def rect(x,top,w,h,fill=PALE):
 c.setFillColor(fill);c.roundRect(x,top-h,w,h,8,fill=1,stroke=0)
def box(text,x,top,w,h,fill=PALE,size=10.1):
 rect(x,top,w,h,fill);b=p(text,x+12,top-11,w-24,size)
 if b<top-h+5:raise ValueError('Card overflow: '+text[:80])
 return top-h
def badge(n,x,y):
 c.setFillColor(YELLOW);c.setStrokeColor(NAVY);c.circle(x,y,9,stroke=1,fill=1)
 c.setFillColor(NAVY);c.setFont('ArialBold',9);c.drawCentredString(x,y-3,str(n))
def header(n,key,title,sub,requirement):
 c.bookmarkPage(key);c.addOutlineEntry(title,key,level=0,closed=False);pages.append({'page':n,'key':key,'title':title})
 c.setFillColor(white);c.rect(0,0,W,H,fill=1,stroke=0)
 rect(36,H-28,116,19,YELLOW);p('APP REVIEW / v2',44,H-32,110,8,bold=True)
 p(f'{n:02d} / 10',W-82,H-32,50,8.5,color=MUTED)
 p(title,36,H-72,W-72,25,bold=True,leading=29)
 p(sub,36,H-111,W-72,10,color=MUTED)
 box(requirement,36,H-142,W-72,37,fill=BLUE,size=9.3)
 line(36,47,W-36,47)
 p('Nhẩm Nhanh | App 1.0 - build 21 | iPhone + iPad | 30 Oct 2026',36,37,W-108,7.5,color=MUTED)
 p('Review map',W-113,37,65,7.5,color=MUTED)
 c.linkRect('', 'map',(W-116,23,W-43,40),relative=0,thickness=0)
def shot(path,x,top,h):
 path=Path(path);im=Image.open(path);w=h*im.width/im.height;y=top-h
 if x+w>W-30:raise ValueError('Image exceeds page '+str(path))
 encoded=io.BytesIO();im.convert('RGB').save(encoded,format='JPEG',quality=91,optimize=True)
 encoded.seek(0)
 c.drawImage(ImageReader(encoded),x,y,width=w,height=h);c.setStrokeColor(EDGE);c.rect(x,y,w,h,fill=0,stroke=1);used.add(str(path))
 return (x,y,w,h)
def label(text,x,top,w):p(text.upper(),x,top,w,8.6,bold=True,color=MUTED)
def step(n,title,body,x,top,w,size=10.2):
 badge(n,x+9,top-9);y=p(title,x+26,top,w-26,11.7,bold=True)
 y=p(body,x+26,y-6,w-26,size)
 return y-19
def cards(items,top,h=107):
 cw=(W-96)/3
 for i,(title,body) in enumerate(items):
  xx=36+i*(cw+12);rect(xx,top,cw,h)
  b=p(title,xx+11,top-10,cw-22,10.8,bold=True)
  b=p(body,xx+11,b-7,cw-22,9.7)
  if b<top-h+6:raise ValueError('Step card overflow '+title)
def expected(text,top=104,h=42):box('<b>Expected result:</b> '+text,36,top,W-72,h,fill=MINT,size=9.6)
def end():c.showPage()

# 1: review map; all modes receive equal status and direct page links.
header(1,'map','Review every main feature','A practical walkthrough for the submitted app, with entry points and observable outcomes.','<b>Access:</b> one device for solo/practice; two devices or participants for multiplayer; demo login for account sync.')
rh=shot(CAP/'captures-en/home.png',36,633,402)
x=250;w=W-36-x;y=632
routes=[('Sprint / Nước Rút',2,'sprint'),('Brain Burn / Cháy Não',3,'blitz'),('Tower Climb / Leo Tháp',4,'tower'),('Practice / Góc luyện tập',5,'practice'),('Head-to-head 1v1',6,'versus'),('Group Race / Đua nhóm',7,'group'),('Temple, records and sharing',8,'temple'),('Account, sync, deletion and safety',9,'account'),('Optional Pencil and audio',10,'pencil')]
for title,page,key in routes:
 p(title,x,y,w-35,10.2,bold=True);p(str(page),W-55,y,20,10.2,bold=True,color=MUTED)
 c.linkRect('',key,(x,y-17,W-36,y+2),relative=0,thickness=0);line(x,y-22,W-36,y-22);y-=36
p('Open Account using the gear at the top right of Home. Interface language: <b>Account > Ngôn ngữ / Language</b>.',x,y-8,w,10)
box('<b>Guest + demo:</b> solo gameplay and the practice library are available without registration. Use the credentials in <b>App Review Information > Sign-In Information</b> to review account features. No additional verification code is required for that account.',36,207,W-72,75,fill=MINT)
p('The app is free, with no ads, in-app purchases or subscriptions. NQ is a game score, not IQ or a medical assessment. The game includes playful, sometimes crude, feedback.',36,116,W-72,9.7)
p('Screenshots illustrate navigation and example sessions. Live questions, records and progress may differ. This guide accompanies the working app; it is not a substitute for access to it.',36,77,W-72,8.5,color=MUTED)
end()

# 2: Sprint.
header(2,'sprint','Sprint / Nước Rút','Home > Sprint > Play the current tier. A fresh account begins at Tier 1.','<b>Goal:</b> solve 20 questions correctly. Lower total time is better; wrong answers add 2s and skips add 3s.')
label('During the run',45,638,230);label('Results and next actions',322,638,230)
shot(ASSET/'sprint-play.png',45,619,386);shot(ASSET/'sprint-end.png',322,619,386)
cards([('1  Start and answer','Tap the yellow Play button and wait for the countdown. Enter each answer using the number pad; the app checks it as you type.'),('2  Complete the run','Continue until the solved counter reaches 20. You can test Skip to see the displayed +3s penalty.'),('3  Inspect the outcome','Review total time, penalties and personal record. Use replay/next-tier, Temple, or the result-to-practice action.')],214,113)
expected('A results screen shows the completed run. Tier advancement follows the conditions shown on Home; one finish does not always unlock a tier.',98,44)
end()

# 3: Brain Burn.
header(3,'blitz','Brain Burn / Cháy Não','Home > Brain Burn > start the 60-second challenge.','<b>Goal:</b> score as many points as possible before the timer reaches zero. Higher score is better.')
label('Score, timer and answer input',45,638,235);label('End of the timed run',322,638,235)
shot(CAP/'captures-en/chaynao.png',45,619,386);shot(ASSET/'blitz-end.png',322,619,386)
cards([('1  Play for 60 seconds','Answer successive questions while watching Remaining and Score. Correct answers build the combo and score.'),('2  Check feedback','A wrong answer deducts 20 points; Skip deducts 30. Wrong/skip resets the combo. The displayed feedback explains the penalty.'),('3  Let time expire','At zero, inspect score, correct/wrong counts, combo and record. Try replay or open practice for a difficult question type.')],214,113)
expected('The timer ends the run and opens its result. A first record or a higher score can trigger a record celebration.',98,44)
end()

# 4: Tower Climb.
header(4,'tower','Tower Climb / Leo Tháp','Home > Tower Climb > start with three hearts.','<b>Goal:</b> climb floors and accumulate points. Watch hearts, the per-question time and the floor progress.')
rt=shot(CAP/'captures-en/leothap.png',36,635,452)
x=282;w=W-36-x;y=633
y=step(1,'Start at Floor 1','Complete questions within each question\'s time budget. The screen shows the floor and remaining hearts.',x,y,w)
y=step(2,'Reach a boss','Clear the floor\'s regular questions, then answer its boss. A boss clear awards bonus points and restores one heart, up to three.',x,y,w)
y=step(3,'Try a heart-loss path','A wrong answer, Skip or timeout costs one heart. To reach an ending quickly, let question timers expire or use Skip until all hearts are lost.',x,y,w)
y=step(4,'Inspect the final result','At zero hearts, review floor reached, score and correct-answer counts. Replay starts a new climb from Floor 1.',x,y,w)
box('<b>End condition:</b> zero hearts. There is no fixed 60-second limit for the whole climb. The time budget applies to each question.',x,y,w,76,fill=MINT,size=9.8)
expected('The result summarizes the completed climb. The screenshot shows a boss question and its heart-recovery reward.',134,46)
p('The shown score is an example session, not progress preloaded into the reviewer account.',36,71,W-72,8.6,color=MUTED)
end()

# 5: Practice.
header(5,'practice','Practice / Góc luyện tập','Home > Practice corner > choose a topic from the 83-topic library.','<b>Route:</b> learn the method > practise with support > solve independently. Internet is needed to confirm progress/results.')
label('Find a topic',45,638,220);label('Method and guided entry',322,638,220)
shot(CAP/'captures-en/catalog.png',45,619,386);shot(CAP/'captures-en/prep-x11.png',322,619,386)
cards([('1  Choose a topic','For a reproducible path, search Multiply by 11. Open the topic, inspect the visual worked example and expand its explanation if offered.'),('2  Follow the stages','Start the guided example, enter the missing answers and continue through supported practice using the on-screen controls.'),('3  Check and reopen','Attempt the independent check. Return to the library and reopen the topic to inspect saved or resumable progress.')],214,113)
expected('The topic shows its stage/progress after server confirmation. Practice uses keys or a physical keyboard, not Pencil.',98,44)
end()

# 6: 1v1.
header(6,'versus','Head-to-head / Đấu 1v1','Friends > Create 1v1 room. Have a second participant/device available.','<b>Required:</b> internet on both devices. Both participants must mark themselves Ready in the room.')
label('Create or join the room (Vietnamese)',45,638,245);label('Result and rematch (English)',322,638,235)
shot(CAP/'captures/cungban.png',45,619,386);shot(CAP/'captures-en/versus-result.png',322,619,386)
cards([('1  Create and join','Device 1 creates a room and shares its six-digit code. On device 2, use a guest or different account. Open Friends, enter the code and join with a nickname.'),('2  Both tap Ready','Mark both players Ready (Sẵn sàng). After the countdown, solve questions. Combos can send penalty questions to the opponent.'),('3  Finish and rematch','Complete the race and any received penalty-question debt. Inspect match score, stats and recent matches. Both can ready again for a rematch.')],214,113)
expected('A two-player result records the round. Multiplayer does not contribute to NQ. Use a fresh room code, not the illustrated session.',98,44)
end()

# 7: Group Race. This is a workflow diagram, not invented app UI.
header(7,'group','Group Race / Đua nhóm','Friends > Create group room. Supports 2-8 participants; two devices are enough to review.','<b>Round:</b> 30 questions, three hearts, up to three minutes. Every participating player must be connected and Ready.')
p('DEVICE 1 - CREATE',45,635,245,10.4,bold=True);p('DEVICE 2 - JOIN',322,635,230,10.4,bold=True)
rows=[('Create group room','Enter the generated code','Enter a nickname if prompted. The room displays a six-digit code.','Use a guest or different account. Open Friends, enter the code and confirm both players appear in the roster.'),('Mark Ready','Mark Ready','Tap Sẵn sàng đấu / Ready.','Tap Ready too. A spectator does not need to ready; ensure both reviewers are participating.'),('Race after the countdown','Race in the same room','Solve questions and watch hearts, remaining questions and rankings.','Wrong, Skip or timeout costs a heart. Penalty questions can be sent by combos.'),('Inspect round + session','Inspect the same result','The result shows the round and the cumulative session standings.','Ready again to play another round. Group session points are separate from NQ.')]
y=611
for i,(a,b,ta,tb) in enumerate(rows,1):
 for xx,title,body in [(36,a,ta),(310,b,tb)]:
  rect(xx,y,249,91,MINT if i==4 else PALE);badge(i,xx+16,y-18)
  yy=p(title,xx+33,y-11,202,11,bold=True)
  bb=p(body,xx+12,yy-10,225,10)
  if bb<y-86:raise ValueError('Group flow overflow')
 line(291,y-43,303,y-43);y-=104
p('Optional: finish the session',36,187,W-72,12,bold=True)
p('After a completed round, use Chốt buổi · Vinh danh / session finalization if offered. All connected participants must agree. The session podium is then shown; starting a new session resets its running points while retaining the previous summary.',36,164,W-72,10.2)
expected('Both clients show the same room/round state and cumulative standings. If the game does not start, check the roster, participation, connection and Ready states.',98,43)
end()

# 8: Temple, records and sharing.
header(8,'temple','Temple, records and sharing','Open the Temple tab, or choose Temple from a solo result.','<b>Scope:</b> Sprint Tier 1 has a public leaderboard; higher tiers appear in the personal journey. NQ needs eligible answers.')
shot(CAP/'captures-en/temple-blur.png',36,635,454)
x=282;w=W-36-x;y=633
y=step(1,'Switch leaderboard modes','Choose Sprint, Brain Burn, Tower Climb or NQ. Sprint compares lower times; the score modes compare higher scores.',x,y,w)
y=step(2,'Inspect personal progress','In Sprint, switch to My journey to see each tier\'s personal record and locked/current tiers. Reopen after a server-confirmed run.',x,y,w)
y=step(3,'Understand a new account','A new account can show no record or unranked/provisional status. NQ public ranking requires 60 eligible answers. NQ is a game score, not IQ.',x,y,w)
y=step(4,'Open sharing from a result','Finish a solo run, then tap Share &amp; challenge friends. Inspect the generated result card and system share sheet; it can be cancelled without posting.',x,y,w)
expected('Mode tabs and personal records reflect their own scope; a fresh account is not expected to contain the illustrated records.',135,43)
p('Other player names are obscured in this reference image. Live boards will contain the app\'s public player nicknames.',36,74,W-72,8.6,color=MUTED)
end()

# 9: account controls, including expected state after real use.
header(9,'account','Account, sync and player safety','Open Account using the gear on Home or Friends. Demo credentials are supplied separately.','<b>Demo:</b> the developer tested a fresh sign-in. Use the Username/Password fields in App Review Information.')
sections=[
('Sign in and check account sync','Account > Sign in (Đăng nhập). Enter the supplied demo credentials. Finish a solo run on device 1, then sign in to the same account on device 2 and reopen account progress.','Expected: account identity is shown and server-confirmed progress is available to that account on the other device.'),
('Create an account or recover access','Account > Create account asks for a display name, email and password. The login form also has Forgot password. Use the supplied demo directly if only reviewing existing-account features.','Expected: ordinary account flows are reachable without an invitation or third-party social login.'),
('Delete an account','To preserve the supplied demo, create and sign in to a separate temporary account. Open Account > Delete account (Xóa tài khoản), enter its password, confirm the deletion statement and tap the final delete button.','Expected: the signed-in account is permanently removed and the app returns to guest access.'),
('Report, block and unblock','In leaderboards or multiplayer rooms, open Player safety (An toàn người chơi / three-dot control), select a player, then report or block. Manage blocks in Account > Blocked players.','Expected: a report is sent privately to the operator; blocking hides the player and prevents sharing a room.'),
('Language, music, sound and support','In Account, open Ngôn ngữ / Language to choose Tiếng Việt or English. Adjust music and sound in settings. Support and privacy links are provided below.','Public nicknames are user-generated; there is no player-to-player chat. Automatic name filtering targets clear racial slurs.')]
y=636
for i,(title,action,outcome) in enumerate(sections,1):
 badge(i,45,y-8);yy=p(title,63,y,W-99,11.3,bold=True)
 yy=p(action,63,yy-5,W-99,9.6,leading=12.5)
 yy=p(outcome,63,yy-4,W-99,9,color=MUTED,leading=11.5)
 line(63,yy-8,W-36,yy-8);y=yy-19
p('<b>Support:</b> <link href="https://nham-nhanh.vercel.app/support.en.html">nham-nhanh.vercel.app/support.en.html</link><br/><b>Privacy:</b> <link href="https://nham-nhanh.vercel.app/privacy.en.html">nham-nhanh.vercel.app/privacy.en.html</link>',36,y,W-72,9.4)
end()

# 10: iPad optional input and audio.
header(10,'pencil','Optional Pencil input and audio','Use a compatible iPad and Apple Pencil, or review the same solo modes with the number pad.','<b>Optional hardware:</b> Pencil is not required for the app. Practice uses the number pad or a physical keyboard.')
shot(ASSET/'pencil-play.png',36,635,410)
x=369;w=W-36-x;y=633
y=step(1,'Prepare handwriting','Start a solo game and select handwriting if needed. Allow the recognition model to download during initial preparation.',x,y,w,size=9.8)
y=step(2,'Write the whole answer','Write every digit in the answer area and pause for recognition. Use Clear ink to erase and retry.',x,y,w,size=9.8)
y=step(3,'Switch input','Tap Use number pad at the lower left to switch back to keys. Pencil is not used in Practice.',x,y,w,size=9.8)
box('<b>Recognition:</b> Google ML Kit processes ink on the iPad. Model downloads and SDK diagnostics are disclosed in the privacy policy. Submitted numeric answers use the ordinary backend scoring path.',36,198,W-72,65,size=9.6)
box('<b>Audio check:</b> enable in-app Sound/Music, raise device volume and turn Silent Mode off. Record/result cues depend on the actual result; a new record is needed to trigger the record celebration.',36,118,W-72,58,fill=MINT,size=9.6)
end()
c.save()

from pypdf import PdfReader
r=PdfReader(DEST)
assert len(r.pages)==10
text='\n'.join(page.extract_text() or '' for page in r.pages)
for term in ['Sprint / Nước Rút','Brain Burn / Cháy Não','Tower Climb / Leo Tháp','Group Race / Đua nhóm','Sẵn sàng','60 eligible answers']:
 assert term in text,term
assert 'appreview100' not in text.lower()
assert '\ufffd' not in text
assert len(r.outline)==10
manifest={'output':str(DEST),'sha256':hashlib.sha256(DEST.read_bytes()).hexdigest(),'bytes':DEST.stat().st_size,'pages':pages,'bookmarks':10,'app_source':'ea49fae2344c761cd8f820980b1995fdd6b5cd32','image_sources':[{'path':p,'sha256':hashlib.sha256(Path(p).read_bytes()).hexdigest()} for p in sorted(used)],'notes':['All game modes covered separately.','Group/account pages are action diagrams, not simulated app screenshots.','No fresh device acceptance or production play was performed.','No credentials embedded.','Not uploaded to Apple.']}
(HERE/'guide-provenance-v2.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2))
print(f'Created {DEST}: {DEST.stat().st_size:,} bytes; 10 pages; 10 bookmarks')
