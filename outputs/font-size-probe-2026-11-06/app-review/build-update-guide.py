from pathlib import Path
import io,json,hashlib
from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.lib.colors import HexColor,white
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
ROOT=Path(__file__).resolve().parents[3]
OUT=ROOT/'output/pdf/Nham-Nhanh-1.0.1-36-Update-Review.pdf';OUT.parent.mkdir(parents=True,exist_ok=True)
for n,f in [('Body','Arial.ttf'),('Bold','Arial Bold.ttf')]:pdfmetrics.registerFont(TTFont(n,'/System/Library/Fonts/Supplemental/'+f))
pdfmetrics.registerFontFamily('Body',normal='Body',bold='Bold')
W,H=A4;INK=HexColor('#1c2a4a');SOFT=HexColor('#596a81');Y=HexColor('#ffe465');PALE=HexColor('#eef2f7');EDGE=HexColor('#d2ddeb')
c=canvas.Canvas(str(OUT),pagesize=A4,pageCompression=1);c.setTitle('Nhẩm Nhanh 1.0.1 (36) - Update Review');c.setAuthor('Nhẩm Nhanh');c.setSubject('Complete iOS update compared with distributed App Store 1.0 (21)')
provenance=[];blocks=[];page=0

def text(s,x,y,w,size=10,bold=False,color=INK):
 p=Paragraph(s,ParagraphStyle('p',fontName='Bold' if bold else 'Body',fontSize=size,leading=size*1.35,textColor=color));_,h=p.wrap(w,H)
 assert y<=40 or y-h>43,(s,y,h)
 p.drawOn(c,x,y-h);blocks.append({'page':page,'text':s,'rect':[x,y-h,w,h]});return y-h

def header(title,sub):
 global page;page+=1;c.setFillColor(white);c.rect(0,0,W,H,fill=1,stroke=0);c.setFillColor(Y);c.roundRect(36,H-55,190,26,6,fill=1,stroke=0);text('UPDATE REVIEW  /  1.0.1 (36)',46,H-36,180,8.5,True)
 text(title,36,H-78,W-72,23,True);text(sub,36,H-112,W-72,9.6,color=SOFT)
 c.setStrokeColor(EDGE);c.line(36,42,W-36,42);text('Nhẩm Nhanh  |  Changes in this update',36,31,420,7.5,color=SOFT);text(str(page)+' / 5',W-65,31,32,7.5,color=SOFT)

def shot(rel,x,y,w,h,crop=None):
 p=ROOT/rel;im=Image.open(p).convert('RGB');im=im.crop(crop) if crop else im;scale=min(w/im.width,h/im.height);sw,sh=im.width*scale,im.height*scale
 im.thumbnail((1600,1800));b=io.BytesIO();im.save(b,format='JPEG',quality=86);b.seek(0);c.drawImage(ImageReader(b),x,y-sh,width=sw,height=sh);c.setStrokeColor(EDGE);c.rect(x,y-sh,sw,sh,stroke=1,fill=0)
 provenance.append({'page':page,'source':rel,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'crop':crop,'use':'Earlier QA capture of the same retained layout; not a build36 capture'})
 return y-sh

def band(title,body,x,y,w,h):
 c.setFillColor(PALE);c.roundRect(x,y-h,w,h,8,fill=1,stroke=0);bottom=text(title,x+12,y-10,w-24,11,True);bottom=text(body,x+12,bottom-6,w-24,9.5);assert bottom>y-h+8;return y-h

header('Results and playing together','Complete iOS update: submitted 1.0.1 (36) compared with App Store 1.0 (21).')
col=(W-88)/2
text('1. Refined results and tier rankings',36,680,col,12,True)
text('2. Invitations and Group Race lobby',52+col,680,col,12,True)
text('Mode-specific records/ties, comparisons, question detail, next goals and tier sharing. Sprint rankings filter by tier.',36,651,col,9.6)
text('Direct 1v1 links, room recovery, pair history and 20-question rules. Group Race lobby, ready/host states and sharing.',52+col,651,col,9.6)
shot('outputs/release-1.0.1-2026-11-05/screens/Test-KeyboardOrientation-2026.11.05_20-52-35-+0700/CAE83B5D-5CC2-441C-A2C6-118208CEDCD9.png',55,594,204,331,(470,80,1590,2690))
shot('outputs/release-1.0.1-2026-11-05/screens/ios-se-rerun/FC8B6870-8AB1-463B-9CBE-BE2696293951.png',318,594,204,331)
text('Illustrative QA result (Vietnamese).',36,253,col,8,color=SOFT)
text('Illustrative QA lobby; room code is an example.',52+col,253,col,8,color=SOFT)
band('Review path','Home > Sprint: finish a run and inspect the result. Then open Temple > Sprint and switch between Total and a tier.',36,224,col,111)
band('Review path','Friends > 1v1 / Group Race: create, join on device 2 with a different player, Ready and play. Inspect 1v1 history/20-question rules, Group Race states and standings.',52+col,224,col,111)
text('These captures show the updated layouts retained in build 36. They illustrate navigation; session scores and room codes are not preloaded into the review account.',36,91,W-72,8.5,color=SOFT)
c.showPage()
header('iPad practice and Pencil','Layout, language and handwriting fixes included in the submitted build.')
text('3. Practice fits iPad in both orientations',36,681,W-72,13,True)
text('One-column practice layouts keep instructions, the question and input accessible in portrait and landscape. English resume buttons now read “Continue example” and “Continue question 1/10”, with a live question count.',36,655,W-72,10)
shot('outputs/ipad-practice-2026-11-05/screens-fix2/air3-landscape/lib-exam-en.png',36,598,306,230)
text('Updated iPad layout - earlier QA capture (English).',36,357,306,8,color=SOFT)
text('<b>Review:</b> Home > Practice corner > choose a topic. Try its example and Practise step, return to Get ready to inspect Continue, then rotate during a question.',359,590,200,10)
text('4. Pencil controls and recovery',36,324,W-72,13,True)
# Explicitly a schematic, not a fabricated screenshot.
c.setFillColor(PALE);c.roundRect(36,198,W-72,100,8,fill=1,stroke=0)
text('CONTROL POSITION - SCHEMATIC',48,286,230,7.5,True,color=SOFT)
text('12 ÷ 2',65,264,120,20,True);text('=',198,264,32,20,True)
c.setStrokeColor(EDGE);c.line(269,237,524,237);text('Write here',290,257,200,11,color=SOFT)
c.setFillColor(white);c.setStrokeColor(INK);c.circle(210,219,15,stroke=1,fill=1);c.line(203,216,212,225);c.line(206,213,215,222);c.line(203,216,206,213);c.line(212,225,215,222)
text('Eraser beneath =',47,215,140,8.5,color=SOFT)
text('Recovery messages appear below the eraser.',265,218,255,8.5,color=SOFT)
text('Review: Home > Change input > Apple Pencil (compatible iPad). Start a solo run. “Write here” sits above the answer line and disappears on ink. Use the eraser below =, or double-tap a supported Pencil while the tip is lifted. Unreadable ink clears before rewriting; clearing during a stroke waits for tip-up.',36,184,W-72,9.7)
text('5. Other improvements',36,105,W-72,11.5,True)
text('Keyboard/form handling, audio recovery after leaving and returning to the app, account access/recovery, and usage-analytics controls in Account > Privacy.',36,84,W-72,9.3)
c.showPage()
header('Readability and how to play','Readability and Home rules changed since distributed App Store 1.0 (21).')
text('6. Stable game text and complete questions',36,680,W-72,14,True)
text('The app uses fixed game typography. Questions choose from six measured sizes to fit their available width, with a single-line safety fit. The change fixes final digits being cut off when system text size is enlarged.',36,649,W-72,10)
shot('outputs/font-size-probe-2026-11-06/screens/414x896-question-0-scale-1.35.jpg',48,587,226,306,(0,310,414,640))
text('Browser fixture of the real question component. This is a layout reference, not an iPhone build36 screenshot.',36,380,243,8,color=SOFT)
text('<b>Review:</b> On iPhone, enlarge Text Size in system Settings and return to a solo run. The game keeps its text sizes. Check that long questions show every character, including the final digit. Exact questions vary by run.',305,586,254,10)
text('Group Race result stamps and compact throne nameplates are more readable. The Tower Climb result now shows the reached floor number without a secondary decorative floor name.',305,476,254,10)
text('7. Full rules from Home',36,331,W-72,14,True)
text('Home > select Sprint, Brain Burn or Tower Climb > How to play. All three sheets show the corresponding rules. Sprint includes the promotion rule and current time target. Tower Climb explains hearts, eight questions followed by a boss, score and recovery. Vietnamese and English are available.',36,300,W-72,10)
band('Review access','Solo and practice are available as a guest. Use the existing demo credentials in Sign-In Information for account features. Home gear > Language > English switches language. More changes and review paths follow.',36,203,W-72,85)
text('Runtime updates',36,99,W-72,11,True)
text('This build includes Expo Updates for compatible JavaScript and asset fixes. Downloads apply on a later app launch. The reviewer can use the bundled app normally; no special update action is required.',36,77,W-72,9)
c.showPage()
header('Accounts, privacy and reliability','Account and native reliability changes since the distributed App Store version.')
text('8. Account entry and recovery',36,681,W-72,14,True)
text('Registration/sign-in defaults, remembered login names, inline validation, completion feedback and password recovery are improved. A recovery phone is optional. The support route can copy the Zalo contact; record results offer clearer account prompts.',36,650,W-72,10)
band('Review path and expected result','Account > sign in using the demo credentials supplied separately. Inspect Create account and Forgot password. Normal demo sign-in needs no invitation or one-time code. Validation appears beside the relevant field; recovery/support options remain reachable.',36,578,W-72,94)
text('9. Usage analytics and privacy controls',36,461,W-72,14,True)
text('Usage analytics is enabled by default and can be turned off in Account > Privacy > Usage analytics. Gameplay, practice and room events plus technical context follow that preference; native visit context includes system font scale and runtime-update identifiers. Privacy links explain the controls and services. Public-name safeguards/report wording are refined.',36,430,W-72,10)
band('Review path and expected result','Toggle Usage analytics off/on, reopen the settings and inspect the policy link. The choice is retained. Open player safety from a leaderboard/room to inspect reporting and blocking. Existing account deletion is in Account after sign-in; do not delete the shared demo account merely to inspect its confirmation.',36,329,W-72,105)
text('10. Forms, audio and native lifecycle',36,201,W-72,14,True)
text('Focused account/recovery fields and multiline feedback/survey/report sheets now keep fields and actions above the keyboard. iOS audio recovers more reliably after background/interruption; native scene and link lifecycle handling is updated.',36,171,W-72,10)
text('<b>Review:</b> Focus lower fields, type several lines and scroll to actions. With sound on, play, background the app for about 10 seconds, return and start another run. Fields/actions should stay reachable and correct-answer/combo sound should continue, respecting sound settings.',36,108,W-72,10)
c.showPage()
header('Practice, effects and review checklist','Remaining changes and review paths for the complete update from App Store 1.0 (21).')
text('11. Practice paths, language and progress',36,681,W-72,14,True)
text('The update includes guided/operation practice paths, suggestions and review/progress handling, fuller English copy and corrected Continue labels with a live question count. The iPad layout and Pencil changes are detailed on page 2; practice uses keys, while Pencil is optional for solo play.',36,651,W-72,10)
band('Review path and expected result','Home > Practice corner > topic/path > worked example > Practise/check > review. Return to Get ready and resume. Switch to English, repeat, and rotate iPad during a question. The chosen path/progress and current input should remain consistent; Continue should resume the correct example or question.',36,565,W-72,105)
text('12. Conditional 67 celebration in solo play',36,438,W-72,14,True)
text('Solo play adds a short 67 visual/sound celebration with coordinated timer and input pause. It follows the sound preference and uses a shorter effect with Reduced Motion.',36,407,W-72,10)
text('<b>Review:</b> Play Sprint, Brain Burn or Tower Climb. If the conditional event occurs, wait for the brief effect and continue entering answers: timer and input should resume together. It need not appear in every run.',36,355,W-72,10)
text('13. Result invitations and feedback',36,293,W-72,14,True)
text('Automatic invitations on result screens are limited; short feedback remains accessible. Inspect repeated solo results and open the feedback/survey form when offered. Optional invitations should not obscure repeated result actions; multiline input and its submit controls should remain reachable.',36,263,W-72,10)
text('Review context',36,181,W-72,13,True)
text('Multiplayer, account sync, rankings and server-confirmed progress need internet. Use different players for multiplayer; use the same account on two devices only to inspect sync. Guest solo/practice can be reviewed without signing in. Compatible Pencil hardware is required only for handwriting checks.',36,153,W-72,9.5)
text('All captures are labeled earlier QA images, a browser fixture or a schematic. Exact scores, questions, codes and account progress vary. This guide covers the iOS update, not Android-only work, website browser-transfer flows or operator dashboards.',36,79,W-72,8.5,color=SOFT)
c.showPage();c.save()
Path(__file__).with_name('pdf-provenance.json').write_text(json.dumps({'file':str(OUT),'pages':5,'screenshots':provenance,'blocks':blocks},ensure_ascii=False,indent=2))
print(OUT)
