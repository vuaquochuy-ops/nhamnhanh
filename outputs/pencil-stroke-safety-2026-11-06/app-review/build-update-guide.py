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
OUT=ROOT/'output/pdf/Nham-Nhanh-1.0.1-35-Update-Review.pdf';OUT.parent.mkdir(parents=True,exist_ok=True)
for n,f in [('Body','Arial.ttf'),('Bold','Arial Bold.ttf')]:pdfmetrics.registerFont(TTFont(n,'/System/Library/Fonts/Supplemental/'+f))
pdfmetrics.registerFontFamily('Body',normal='Body',bold='Bold')
W,H=A4;INK=HexColor('#1c2a4a');SOFT=HexColor('#596a81');Y=HexColor('#ffe465');PALE=HexColor('#eef2f7');EDGE=HexColor('#d2ddeb')
c=canvas.Canvas(str(OUT),pagesize=A4,pageCompression=1);c.setTitle('Nhẩm Nhanh 1.0.1 (35) - Update Review');c.setAuthor('Nhẩm Nhanh');c.setSubject('Only changes in version 1.0.1 and how to review them')
provenance=[];blocks=[];page=0

def text(s,x,y,w,size=10,bold=False,color=INK):
 p=Paragraph(s,ParagraphStyle('p',fontName='Bold' if bold else 'Body',fontSize=size,leading=size*1.35,textColor=color));_,h=p.wrap(w,H)
 assert y<=40 or y-h>43,(s,y,h)
 p.drawOn(c,x,y-h);blocks.append({'page':page,'text':s,'rect':[x,y-h,w,h]});return y-h

def header(title,sub):
 global page;page+=1;c.setFillColor(white);c.rect(0,0,W,H,fill=1,stroke=0);c.setFillColor(Y);c.roundRect(36,H-55,190,26,6,fill=1,stroke=0);text('UPDATE REVIEW  /  1.0.1 (35)',46,H-36,180,8.5,True)
 text(title,36,H-78,W-72,23,True);text(sub,36,H-112,W-72,9.6,color=SOFT)
 c.setStrokeColor(EDGE);c.line(36,42,W-36,42);text('Nhẩm Nhanh  |  Changes in this update',36,31,420,7.5,color=SOFT);text(str(page)+' / 2',W-65,31,32,7.5,color=SOFT)

def shot(rel,x,y,w,h,crop=None):
 p=ROOT/rel;im=Image.open(p).convert('RGB');im=im.crop(crop) if crop else im;scale=min(w/im.width,h/im.height);sw,sh=im.width*scale,im.height*scale
 im.thumbnail((1600,1800));b=io.BytesIO();im.save(b,format='JPEG',quality=86);b.seek(0);c.drawImage(ImageReader(b),x,y-sh,width=sw,height=sh);c.setStrokeColor(EDGE);c.rect(x,y-sh,sw,sh,stroke=1,fill=0)
 provenance.append({'page':page,'source':rel,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'crop':crop,'use':'Earlier QA capture of the same retained layout; not a build35 capture'})
 return y-sh

def band(title,body,x,y,w,h):
 c.setFillColor(PALE);c.roundRect(x,y-h,w,h,8,fill=1,stroke=0);bottom=text(title,x+12,y-10,w-24,11,True);bottom=text(body,x+12,bottom-6,w-24,9.5);assert bottom>y-h+8;return y-h

header('Results and playing together','What changed in this update, with short paths to review the changes.')
col=(W-88)/2
text('1. Refined results and tier rankings',36,680,col,12,True)
text('2. Invitations and Group Race lobby',52+col,680,col,12,True)
text('Clearer solo results, records and next actions; Sprint rankings can be viewed by tier.',36,651,col,9.6)
text('Updated 1v1 invitation links and a clearer Group Race lobby, ready states and sharing.',52+col,651,col,9.6)
shot('outputs/release-1.0.1-2026-11-05/screens/Test-KeyboardOrientation-2026.11.05_20-52-35-+0700/CAE83B5D-5CC2-441C-A2C6-118208CEDCD9.png',55,594,204,331,(470,80,1590,2690))
shot('outputs/release-1.0.1-2026-11-05/screens/ios-se-rerun/FC8B6870-8AB1-463B-9CBE-BE2696293951.png',318,594,204,331)
text('Illustrative QA result (Vietnamese).',36,253,col,8,color=SOFT)
text('Illustrative QA lobby; room code is an example.',52+col,253,col,8,color=SOFT)
band('Review path','Home > Sprint: finish a run and inspect the result. Then open Temple > Sprint and switch between Total and a tier.',36,224,col,111)
band('Review path','Friends > 1v1 or Group Race: create a room; on a second device join through its link or code with a guest or different account. Inspect the lobby and Ready controls.',52+col,224,col,111)
text('These captures show the updated layouts retained in build 35. They illustrate navigation; session scores and room codes are not preloaded into the review account.',36,91,W-72,8.5,color=SOFT)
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
c.showPage();c.save()
Path(__file__).with_name('pdf-provenance.json').write_text(json.dumps({'file':str(OUT),'pages':2,'screenshots':provenance,'blocks':blocks},ensure_ascii=False,indent=2))
print(OUT)
