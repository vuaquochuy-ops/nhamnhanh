from pathlib import Path
import io, json, hashlib, re
from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor, white
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader

ROOT=Path(__file__).resolve().parents[3]
OUT=ROOT/'output/pdf/Nham-Nhanh-1.0.1-33-App-Review-Guide.pdf'
OUT.parent.mkdir(parents=True,exist_ok=True)
QA=ROOT/'outputs/release-1.0.1-2026-11-05/screens'
OLD=ROOT/'outputs/app-store-creatives-2026-10-29/stills/captures-en'
ASSET=ROOT/'outputs/app-store-pre-review-2026-10-30/guide-v2-assets'
IPAD=ROOT/'outputs/ipad-practice-2026-11-05/screens-fix2'
for name,f in [('Body','Arial.ttf'),('Bold','Arial Bold.ttf')]:
    pdfmetrics.registerFont(TTFont(name,'/System/Library/Fonts/Supplemental/'+f))
pdfmetrics.registerFontFamily('Body',normal='Body',bold='Bold',italic='Body',boldItalic='Bold')
W,H=A4; INK=HexColor('#1b2949'); MUTED=HexColor('#596a81'); YELLOW=HexColor('#ffe465')
PALE=HexColor('#f1f4f8'); EDGE=HexColor('#d6dee9'); GREEN=HexColor('#e6f3ee'); BLUE=HexColor('#e8f1fb')
c=canvas.Canvas(str(OUT),pagesize=A4,pageCompression=1)
c.setTitle('Nhẩm Nhanh 1.0.1 (33) - App Review Guide')
c.setAuthor('Nhẩm Nhanh');c.setSubject('Illustrated review paths for iPhone and iPad')
blocks=[];pictures=[];pages=[];page=0

def text(s,x,top,w,size=10.3,bold=False,color=INK,leading=None):
    sty=ParagraphStyle('p',fontName='Bold' if bold else 'Body',fontSize=size,leading=leading or size*1.35,textColor=color)
    p=Paragraph(s,sty);_,h=p.wrap(w,H)
    if top-h<53 and top>50:raise ValueError('Footer collision: '+s[:80])
    p.drawOn(c,x,top-h);blocks.append(dict(page=page,text=s,x=x,y=top-h,w=w,h=h))
    return top-h

def panel(s,x,top,w,h,color=PALE,size=10):
    c.setFillColor(color);c.roundRect(x,top-h,w,h,8,fill=1,stroke=0)
    b=text(s,x+12,top-10,w-24,size)
    if b<top-h+7:raise ValueError('Panel overflow: '+s[:100])
    return top-h

def rule(x,y,w):
    c.setStrokeColor(EDGE);c.setLineWidth(.7);c.line(x,y,x+w,y)

def num(n,x,y,r=9):
    c.setFillColor(YELLOW);c.setStrokeColor(INK);c.setLineWidth(.8);c.circle(x,y,r,fill=1,stroke=1)
    c.setFillColor(INK);c.setFont('Bold',9);c.drawCentredString(x,y-3,str(n))

def step(n,title,body,x,top,w,size=10.1):
    num(n,x+9,top-9);b=text(title,x+26,top,w-26,11.3,True)
    return text(body,x+26,b-5,w-26,size)-16

def header(key,title,subtitle):
    global page
    page+=1;pages.append(dict(page=page,key=key,title=title))
    c.bookmarkPage(key);c.addOutlineEntry(title,key,0,False)
    c.setFillColor(white);c.rect(0,0,W,H,fill=1,stroke=0)
    panel('APP REVIEW  /  1.0.1 (33)',36,H-25,181,30,YELLOW,8.2)
    text(f'{page:02d} / 09',W-81,H-30,49,8.4,color=MUTED)
    text(title,36,H-73,W-72,25,True,leading=28)
    text(subtitle,36,H-111,W-72,10,color=MUTED)
    rule(36,47,W-72)
    text('Nhẩm Nhanh - iPhone + iPad - Reviewer walkthrough',36,36,390,7.5,color=MUTED)
    text('Review map',W-104,36,70,7.5,color=MUTED)
    c.linkRect('', 'map',(W-109,22,W-36,41),relative=0,thickness=0)

def shot(p,x,top,maxw,maxh,crop=None,provenance='same source as 1.0.1 (33)',caption=None):
    p=Path(p);raw=Image.open(p).convert('RGB');original=raw.size
    if crop:raw=raw.crop(crop)
    factor=min(maxw/raw.width,maxh/raw.height);w=raw.width*factor;h=raw.height*factor
    raw.thumbnail((1700,2200));buffer=io.BytesIO();raw.save(buffer,format='JPEG',quality=88,optimize=True);buffer.seek(0)
    c.drawImage(ImageReader(buffer),x,top-h,width=w,height=h)
    c.setStrokeColor(EDGE);c.setLineWidth(.7);c.rect(x,top-h,w,h,stroke=1,fill=0)
    pictures.append(dict(page=page,path=str(p.relative_to(ROOT)),sha256=hashlib.sha256(p.read_bytes()).hexdigest(),original=original,crop=crop,provenance=provenance))
    if caption:text(caption,x,top-h-6,maxw,8.1,color=MUTED)
    return x,top-h,w,h

def expect(s,top=112,h=48):panel('<b>What to look for:</b> '+s,36,top,W-72,h,GREEN,9.7)
def end():c.showPage()

# 1. Entry points and contents.
header('map','Start here','A visual route through the submitted update. No purchase or invitation is needed to begin.')
panel('<b>Access:</b> play solo and practice as a guest. For account features, use the demo login in App Review Information > Sign-In Information.',36,690,W-72,53,GREEN)
home=shot(OLD/'home.png',42,620,210,418,provenance='earlier unchanged Home screen',caption='English Home - illustrative session')
num(1,home[0]+home[2]+11,home[1]+home[3]-30)
x=282;w=W-36-x;y=620
routes=[('Solo: Sprint, Brain Burn, Tower',2,'solo'),('Results, records and Temple',3,'results'),('Practice on iPhone and iPad',4,'practice'),('Head-to-head: two devices',5,'versus'),('Group Race: two to eight players',6,'group'),('Account, recovery and privacy',7,'account'),('Deletion, player safety, support',8,'safety'),('Optional Pencil and sound',9,'pencil')]
for title,n,key in routes:
    text(title,x,y,w-28,10.1,True);text(str(n),W-50,y,18,10,True,color=MUTED)
    c.linkRect('',key,(x,y-20,W-36,y+2),relative=0,thickness=0);rule(x,y-25,w);y-=41
text('<b>1  English:</b> tap the gear at the top right of Home, then <b>Ngôn ngữ / Language > English</b>. The bottom tabs open Play, Friends and Temple.',x,y-7,w,9.9)
panel('<b>In this update:</b> clearer results and tier leaderboards; invitation links and group lobby improvements; iPad practice layout, keyboard and audio improvements.',36,178,W-72,61,BLUE,9.8)
text('Illustrations include pre-release test sessions and earlier captures of unchanged screens. Questions, room codes, scores and progress vary. The illustrated progress is not preloaded into the reviewer account.',36,99,W-72,8.7,color=MUTED)
end()

# 2. Three equally visible solo modes.
header('solo','Play the three solo modes','Home > Sprint, Brain Burn or Tower Climb. A number pad is available on iPhone and iPad.')
cw=(W-96)/3;spec=[('Sprint / Nước Rút',ASSET/'sprint-play.png','20 correct answers','Tap Play on Home. Enter answers on the number pad. Finish 20 correct answers to reach the result. Lower total time is better.'),('Brain Burn / Cháy Não',OLD/'chaynao.png','60-second challenge','Tap Brain Burn and start. Answer until the timer reaches zero. Correct answers increase the score and combo; then inspect the result.'),('Tower Climb / Leo Tháp',OLD/'leothap.png','Three hearts','Tap Tower Climb and start. Answer within each question timer. Wrong answers, skips or timeouts lose a heart; zero hearts ends the climb.')]
for i,(title,p,goal,body) in enumerate(spec):
    xx=36+i*(cw+12);text(title,xx,688,cw,10.5,True)
    shot(p,xx+3,659,cw-6,332,provenance='earlier unchanged solo gameplay')
    text(goal,xx,313,cw,11,True)
    text(body,xx,289,cw,10)
panel('<b>Input:</b> tap digits; correct complete answers are checked automatically. Clear/delete and Skip controls are available. Practice has its own step-specific targets.',36,178,W-72,54,BLUE,9.8)
expect('Each mode reaches a result screen and offers replay. The examples show ongoing sessions; a fresh account starts with its own progress.',109,47)
end()

# 3. Current results, with a real cropped tablet capture.
header('results','Read results and rankings','After any solo run, inspect the result. Open the Temple tab for leaderboards.')
result=QA/'Test-KeyboardOrientation-2026.11.05_20-52-35-+0700/CAE83B5D-5CC2-441C-A2C6-118208CEDCD9.png'
shot(result,36,687,234,535,crop=(470,80,1590,2690),caption='iPad result excerpt (Vietnamese)')
x=298;w=W-36-x;y=684
y=step(1,'Review the outcome','Inspect time or score, record status, accuracy, combo and the game performance summary. Labels and comparisons depend on the mode and session.',x,y,w)
y=step(2,'Replay or practise','Use <b>Chơi lại / Play again</b> for another run. The yellow practice action opens work on question types from the completed game.',x,y,w)
y=step(3,'Open the Temple','Use the bottom <b>Temple / Ngôi đền</b> tab. Select Sprint, then Total or a specific tier to inspect its leaderboard. Other mode boards are also available.',x,y,w)
y=step(4,'Check account records','Sign in to inspect account records and cross-device progress. A new demo account may have little history; scores shown here belong to an example session.',x,y,w)
panel('<b>NQ:</b> an in-game performance score. It is not an IQ test or a medical assessment. Celebrations appear when their record conditions are met.',x,y,w,83,GREEN,9.7)
expect('Results offer a clear next action. Sprint boards can be viewed by tier; account records reflect the signed-in player.',108,46)
end()

# 4. Practice, including current iPad layout.
header('practice','Learn, practise, check','Home > Practice corner > choose a topic. Review one topic; each step shows its own completion target.')
shot(OLD/'prep-x11.png',36,688,205,408,provenance='earlier unchanged phone practice layout',caption='Example topic: Multiply by 11 (EN)')
shot(IPAD/'air3-landscape/lib-exam-en.png',273,688,286,223,caption='Current iPad landscape check (EN)')
x=273;w=286;y=445
y=step(1,'Choose a topic','Open the library, search for <b>Multiply by 11</b> and view its worked example.',x,y,w,9.7)
y=step(2,'Follow the stages','Use the learning and supported-practice controls, then try the independent check. Follow the target shown for that specific step.',x,y,w,9.7)
y=step(3,'Try iPad rotation','During a practice question, enter a digit and rotate portrait/landscape. The question and partial answer remain; the keypad stays accessible.',x,y,w,9.7)
panel('<b>Continue later:</b> leave and reopen the topic to inspect progress. Internet is needed for server-confirmed progress/results and account sync. Practice uses the number pad or a physical keyboard; Pencil is for solo gameplay.',36,216,W-72,78,BLUE,9.8)
expect('The worked example leads into an answerable exercise. iPad practice uses one column in both orientations, with instructions and input visible.',116,50)
end()

# 5. Multiplayer: diagram is explicitly a route, not fabricated UI.
header('versus','Review a 1v1 match','Friends / Cùng bạn > 1v1. Use two devices or participants, with a guest or different account on device 2.')
panel('<b>Two-player setup:</b> internet on both devices. For multiplayer use distinct players; for sync testing use the same account instead.',36,690,W-72,52,BLUE)
left=36;right=310;col=249;y=617
text('DEVICE 1 - HOST',left,y,col,10.2,True);text('DEVICE 2 - JOIN',right,y,col,10.2,True)
rows=[('Create a 1v1 room','Join the same room','Open Friends, choose 1v1 and create a room. Use the generated six-digit code or invitation link.','Open the invitation link, or open Friends and enter the current six-digit code. Confirm both players are present.'),('Mark Ready','Mark Ready','Tap Ready / Sẵn sàng. Wait for the second player to be ready.','Tap Ready too. The room starts after its countdown.'),('Play the round','Play the round','Enter answers on the number pad and continue to the round result.','Play in the same room. Keep both devices connected until the round ends.'),('Inspect the result','Compare the result','Review the match outcome and head-to-head history. Try another round from the room.','Confirm the same match appears. Use each player’s own account if checking saved history.')]
y=593
for i,(a,b,ta,tb) in enumerate(rows,1):
    panel(f'<b>{i}. {a}</b><br/>{ta}',left,y,col,102,GREEN if i==4 else PALE,9.8)
    panel(f'<b>{i}. {b}</b><br/>{tb}',right,y,col,102,GREEN if i==4 else PALE,9.8)
    c.setStrokeColor(INK);c.setLineWidth(1);c.line(292,y-50,303,y-50);c.line(299,y-46,303,y-50);c.line(299,y-54,303,y-50)
    y-=115
expect('A two-player round reaches its result. On iPhone, a fresh 1v1 invitation link can open the installed app and the intended room.',112,48)
end()

# 6. Current group lobby.
header('group','Review Group Race','Friends / Cùng bạn > Group Race / Đua nhóm. Two participants are enough; rooms support up to eight.')
shot(QA/'ios-se-rerun/FC8B6870-8AB1-463B-9CBE-BE2696293951.png',36,689,230,421,caption='Current iPhone lobby (VI); example code')
x=294;w=W-36-x;y=686
y=step(1,'Create and invite','Create a group room on device 1. Enter a nickname if asked. The invitation card offers a link, room code and QR code.',x,y,w)
y=step(2,'Join on device 2','Use its guest or different account. Open the link or enter the generated code. App + web is also supported.',x,y,w)
y=step(3,'Ready and start','Confirm both players are participating, not spectating. Both tap Ready; wait for the countdown.',x,y,w)
y=step(4,'Complete a round','Play to the result, inspect standings and the answer review, then ready again or leave the room.',x,y,w)
panel('<b>Room code:</b> use the code generated in your live session. The number in this image is illustrative and is not a reviewer access code.',36,217,W-72,56,BLUE,10)
expect('Both devices see the same room and round outcome. The lobby shows participant readiness and offers another round.',136,52)
end()

# 7. Account: actual same-source forms and privacy settings.
header('account','Account, language and privacy','Tap the gear at the top right of Home. The account page contains sign-in and settings.')
shot(QA/'ios-se-rerun/7E305069-CDFB-424F-9F35-EF6DE7192A27.png',36,688,220,391,caption='Sign-in screen (VI)')
shot(QA/'final-Test-KeyboardOrientation-2026.11.05_21-34-13-+0700/800D6EDF-1D9E-4825-87B1-04B4FF8C417C.png',310,688,220,391,caption='Scroll down for language and privacy (VI)')
text('<b>Sign in:</b> use the username/email and password in App Review Information > Sign-In Information. Open the app on a second device with the same account to inspect sync.',36,267,249,10.1)
text('<b>Language:</b> choose Ngôn ngữ / Language > English.<br/><br/><b>Privacy:</b> switch Usage analytics off/on. The device saves this preference across sign-in and sign-out.',310,267,249,10.1)
panel('<b>Recovery:</b> the sign-in screen offers forgotten-password and forgotten-username paths. Recovery email and optional recovery phone are private, not public leaderboard details.',36,155,W-72,62,BLUE,9.9)
end()

# 8. Clear operational routes for sensitive account controls.
header('safety','Deletion, safety and support','These controls are available from Account, leaderboards and multiplayer rooms.')
panel('<b>Account deletion</b><br/>Account > Delete account / Xóa tài khoản',36,687,W-72,57,YELLOW,11)
y=608
y=step(1,'Sign in','Use an account whose data may be deleted. A separate temporary account can be used for this destructive test to keep the shared review login available.',45,y,W-90)
y=step(2,'Open Delete account','Enter the current password, read the confirmation and choose the final delete action. The account is deleted, not merely signed out.',45,y,W-90)
rule(36,y+4,W-72)
text('PLAYER SAFETY',36,y-14,W-72,13,True)
top=y-46;cw=(W-96)/3
for i,(title,body) in enumerate([('1  Select a player','From a leaderboard or multiplayer room, use Player safety / An toàn người chơi or the three-dot control.'),('2  Report or block','Choose the player and action. Reports go privately to the operator. Blocking hides/limits interaction with that player.'),('3  Manage blocks','Open Account > Blocked players to inspect the list and unblock a player.')]):
    panel('<b>'+title+'</b><br/>'+body,36+i*(cw+12),top,cw,136,PALE,9.9)
bottom=top-156
panel('<b>Content:</b> public player nicknames; no player-to-player messaging. Automatic filtering targets clear racial slurs. Reporting and blocking are available in addition to filtering.',36,bottom,W-72,65,BLUE,10)
text('<b>Direct support:</b> <link href="https://nham-nhanh.vercel.app/support.en.html" color="#164c82">nham-nhanh.vercel.app/support.en.html</link><br/>The form accepts account, data, bug and player-safety requests without sign-in. Use an email you can access if asking for a reply.',36,bottom-83,W-72,10.1)
end()

# 9. Real Pencil capture, paired with setup and audio actions.
header('pencil','Optional Pencil and sound','Compatible iPad + Apple Pencil for solo play. All reviewers can use the number pad without Pencil.')
shot(ASSET/'pencil-play.png',36,688,230,475,provenance='earlier physical iPad capture; unchanged Pencil interaction',caption='Real handwriting example; earlier iPad capture')
x=296;w=W-36-x;y=685
y=step(1,'Prepare the model','On a compatible iPad, choose Pencil input and allow the handwriting model download to finish. Internet is needed for this initial preparation.',x,y,w)
y=step(2,'Write a numeric answer','Start a solo mode and write in its answer area. Wait for recognition; use Clear ink when needed. Try a one-digit and multi-digit answer.',x,y,w)
y=step(3,'Use keys when preferred','Switch back to the number pad. Practice uses keys or a physical keyboard, rather than Pencil input.',x,y,w)
y=step(4,'Inspect audio recovery','With sound enabled, answer correctly, leave for the iPad Home screen briefly, return and play again. Check sound/music controls in Account.',x,y,w)
panel('<b>Processing:</b> Google ML Kit recognizes handwriting on the iPad. Submitted numeric answers use the normal scoring flow. Model downloads and SDK metrics are described in the privacy policy.',36,174,W-72,66,BLUE,9.8)
text('<b>Privacy:</b> <link href="https://nham-nhanh.vercel.app/privacy.en.html" color="#164c82">nham-nhanh.vercel.app/privacy.en.html</link><br/><b>Support:</b> <link href="https://nham-nhanh.vercel.app/support.en.html" color="#164c82">nham-nhanh.vercel.app/support.en.html</link>',36,92,W-72,9.5)
end()

c.save()
provenance=dict(output=str(OUT),bytes=OUT.stat().st_size,sha256=hashlib.sha256(OUT.read_bytes()).hexdigest(),version='1.0.1',build='33',source='119cecef91ef71a9cb76e99cca348a29979f2bea',pages=pages,images=pictures,layoutBlocks=blocks,notes=['Guide only; no source/privacy/Store metadata modifications.','No credentials, raw databases or player records embedded.','Existing screenshots only: same-source QA examples and labeled earlier unchanged interactions.','Crops preserve screen content; no synthetic app UI.','Notes and PDF prepared locally; not uploaded or submitted.'])
Path(__file__).with_name('guide-provenance.json').write_text(json.dumps(provenance,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(dict(output=str(OUT),pages=len(pages),images=len(pictures),bytes=OUT.stat().st_size),ensure_ascii=False))
