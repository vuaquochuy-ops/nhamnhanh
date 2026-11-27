import json,os,copy
from pptx import Presentation
from pptx.util import Inches,Pt,Emu
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN,MSO_ANCHOR
from pptx.enum.shapes import MSO_SHAPE
from pptx.chart.data import CategoryChartData
from pptx.enum.chart import XL_CHART_TYPE,XL_TICK_LABEL_POSITION
from pptx.oxml.ns import qn
from lxml import etree
from PIL import Image,ImageDraw
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));A=ROOT+'/assets'
VID=os.path.abspath(ROOT+'/../app-store-creatives-2026-10-29/app-preview-iphone-en.mp4')
INK=RGBColor(0x1A,0x22,0x38);MUTE=RGBColor(0x4A,0x52,0x70);YEL=RGBColor(0xFF,0xC9,0x3C);RED=RGBColor(0xD8,0x35,0x2A);PALE=RGBColor(0xFF,0xE6,0x80);WH=RGBColor(255,255,255)
# paper background
bg=Image.new('RGB',(1280,720),(0xFB,0xF9,0xEE));d=ImageDraw.Draw(bg)
for k in range(0,1281,32): d.line([(k-1,0),(k-1,720)],fill=(0xE6,0xE1,0xC8))
for k in range(0,721,32): d.line([(0,k-1),(1280,k-1)],fill=(0xE6,0xE1,0xC8))
bg.save(A+'/paper.png')
P=Presentation();P.slide_width=Inches(13.3333);P.slide_height=Inches(7.5)
blank=P.slide_layouts[6]
px=lambda v:Emu(int(v/96*914400))
def slide():
    s=P.slides.add_slide(blank);s.shapes.add_picture(A+'/paper.png',0,0,P.slide_width,P.slide_height);return s
def tb(s,x,y,w,h,runs,size=18,bold=False,color=INK,align=PP_ALIGN.LEFT,ls=None,name=None):
    t=s.shapes.add_textbox(px(x),px(y),px(w),px(h));f=t.text_frame;f.word_wrap=True
    f.margin_left=f.margin_right=f.margin_top=f.margin_bottom=0;f.vertical_anchor=MSO_ANCHOR.TOP
    if name:t.name=name
    paras=runs if isinstance(runs,list) and runs and isinstance(runs[0],list) else [runs if isinstance(runs,list) else [(runs,{})]]
    for i,pr in enumerate(paras):
        p=f.paragraphs[0] if i==0 else f.add_paragraph();p.alignment=align
        if ls:p.line_spacing=ls
        for txt,o in pr:
            r=p.add_run();r.text=txt;r.font.name='Arial';r.font.size=Pt(o.get('size',size)*0.75)
            r.font.bold=o.get('bold',bold);r.font.color.rgb=o.get('color',color)
            if o.get('hl'):
                rPr=r._r.get_or_add_rPr();h=etree.SubElement(rPr,qn('a:highlight'));c=etree.SubElement(h,qn('a:srgbClr'));c.set('val','FFD84D')
                # highlight must precede latin
                lat=rPr.find(qn('a:latin'))
                if lat is not None:rPr.remove(h);lat.addprevious(h)
            if o.get('u'):r.font.underline=True
    return t
def box(s,x,y,w,h,fill=WH,line=INK,shadow=True,radius=0.08):
    if shadow:
        sh=s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE,px(x+6),px(y+7),px(w),px(h));sh.fill.solid();sh.fill.fore_color.rgb=INK;sh.line.fill.background();sh.adjustments[0]=radius
    b=s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE,px(x),px(y),px(w),px(h));b.fill.solid();b.fill.fore_color.rgb=fill;b.line.color.rgb=line;b.line.width=Pt(2.25);b.adjustments[0]=radius;return b
def head(s,kick,n):
    tb(s,70,44,600,20,[(kick.upper(),{'bold':True,'color':MUTE,'size':15})]);tb(s,1090,44,120,20,[(f'{n} / 5',{'bold':True,'color':MUTE,'size':15})],align=PP_ALIGN.RIGHT)
def foot(s,t,y=672):tb(s,70,y,1140,34,[(t,{'size':13,'color':MUTE})])
def notes(s,t):s.notes_slide.notes_text_frame.text=t
# ---------- slide 1
s=slide();head(s,'Nhẩm Nhanh',1)
tb(s,70,96,560,200,[[('Nhẩm',{'bold':True,'size':92})],[('Nhanh',{'bold':True,'size':92})]],ls=0.9)
tb(s,70,318,560,110,[('A mental-math game. Solve fast, and it grades your speed ',{'bold':True}),('by school level',{'bold':True,'hl':True}),(', no sugarcoating.',{'bold':True})],size=26)
modes=[('Sprint','20 correct answers, race the clock. 5 tiers'),('Blitz','60 seconds. Score and combos'),('Tower','Climb floors with 3 hearts, beat the bosses'),('1v1','Head-to-head with a friend'),('Group race','Rooms of 2 to 8 players')]
for i,(a,b) in enumerate(modes):
    tb(s,70,436+i*37,150,28,[(a,{'bold':True,'size':21})]);tb(s,216,438+i*37,420,28,[(b,{'size':18,'color':RGBColor(0x2C,0x35,0x50)})])
tb(s,70,640,560,24,[('Web  ·  iPhone  ·  iPad (play with Apple Pencil)',{'bold':True,'size':17})])
def phone(x,y,w,img):
    h=w*853/560*1.0;im=Image.open(img);h=w*im.size[1]/im.size[0]
    sh=s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE,px(x+5),px(y+6),px(w),px(h));sh.fill.solid();sh.fill.fore_color.rgb=INK;sh.line.fill.background();sh.adjustments[0]=0.09
    pic=s.shapes.add_picture(img,px(x),px(y),px(w),px(h));pic.line.color.rgb=INK;pic.line.width=Pt(2.25);return x,y,w,h
phone(672,92,182,A+'/iphone_5.jpg')
x,y,w,h=(874,92,182,182*1920/886)
sh=s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE,px(x+5),px(y+6),px(w),px(h));sh.fill.solid();sh.fill.fore_color.rgb=INK;sh.line.fill.background();sh.adjustments[0]=0.09
mv=s.shapes.add_movie(VID,px(x),px(y),px(w),px(h),poster_frame_image=A+'/iphone_18.jpg',mime_type='video/mp4');mv.name='Gameplay screen recording (Sprint, iPhone)'
phone(1076,92,182,A+'/iphone_27.jpg')
# ipad strip
ip=Image.open(A+'/ipad_crop.jpg')
sh=s.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE,px(678),px(500),px(586),px(150));sh.fill.solid();sh.fill.fore_color.rgb=INK;sh.line.fill.background();sh.adjustments[0]=0.1
c=s.shapes.add_picture(A+'/ipad_crop.jpg',px(672),px(494),px(586),px(150));c.crop_top=0.2;c.crop_bottom=0.2*0+0.07;c.line.color.rgb=INK;c.line.width=Pt(2.25)
t=box(s,684,506,170,26,fill=INK,shadow=False,radius=0.2);tb(s,694,511,160,20,[('iPad + Apple Pencil',{'bold':True,'size':13,'color':WH})])
foot(s,'Screen captures from a Sprint run (iPhone, 0:05 → 0:18 → 0:27; the middle phone is the video) and iPad handwriting input. Over 20K player devices across web and iOS (telemetry device IDs, not unique people).',676)
notes(s,"""WHAT THIS SLIDE SAYS: what the game is. Modes in code: sprint, blitz, zen/Tower, 1v1 (vs6), group race (g3); sources docs/product/gameplay.md. English mode names follow the in-app English strings (Sprint, Combo, Tier).
GRADES: the in-game bar maps speed to school level (Middle school / High school / Prodigy), visible in the screen captures. The tone ('no sugarcoating') comes from the founder's own description of the game and the Threads posts.
PLATFORMS: web (nhamnhanh.com), iPhone, iPad. game/app.json has supportsTablet: true. Apple Pencil handwriting input exists in the iPad build (see outputs/app-review-1.0.2-2026-11-17/README.md); the iPad capture is from the App Store preview video.
PROVENANCE OF IMAGES: all from outputs/app-store-creatives-2026-10-29 (app-preview-iphone-en.mp4 and app-preview-ipad-en.mp4, frames at 5s/18s/27s and iPad 8s). These are App Store preview creatives recorded from the app (simulator, status bar shows 9:41); not a claim about the current live App Store version. No personal data or debug text visible.
TRACTION: '20K+ player devices' = 20,749 devices with at least one first_input, cumulative, snapshot 18 Nov 2026 03:39 VN (platform-funnel-2026-11-18). Device IDs, not unique people; web and iOS not de-duplicated.""")
# ---------- slide 2
s=slide();head(s,'Where players come from',2)
tb(s,70,76,1140,60,[('Five weeks, one main channel: ',{'bold':True,'size':46}),('organic content',{'bold':True,'size':46,'hl':True})])
daily=json.load(open(A+'/daily_new.json'))
import datetime as dt
cats=[dt.date.fromisoformat(d).strftime('%-d %b') for d,_,_ in daily]
cd=CategoryChartData();cd.categories=cats;cd.add_series('Web',[w for _,w,_ in daily]);cd.add_series('iOS app',[a for _,_,a in daily])
CX,CY,CW,CH=70,150,1140,340
gf=s.shapes.add_chart(XL_CHART_TYPE.COLUMN_STACKED,px(CX),px(CY),px(CW),px(CH),cd);gf.name='New player devices per day (editable chart)'
ch=gf.chart;ch.has_legend=True;ch.legend.include_in_layout=False;ch.legend.font.size=Pt(11);ch.legend.font.name='Arial'
from pptx.enum.chart import XL_LEGEND_POSITION
ch.legend.position=XL_LEGEND_POSITION.BOTTOM
pl=ch.plots[0];pl.gap_width=40;pl.overlap=100
for ser,col in zip(pl.series,(INK,YEL)):
    ser.format.fill.solid();ser.format.fill.fore_color.rgb=col
    if col==YEL:ser.format.line.color.rgb=INK;ser.format.line.width=Pt(0.75)
va=ch.value_axis;va.maximum_scale=5500;va.minimum_scale=0;va.major_unit=1000;va.tick_labels.font.size=Pt(10.5);va.tick_labels.font.name='Arial';va.tick_labels.font.color.rgb=MUTE
va.major_gridlines.format.line.color.rgb=RGBColor(0xD8,0xD4,0xC0);va.format.line.fill.background();va.tick_labels.number_format='#,##0';va.tick_labels.number_format_is_linked=False
ca=ch.category_axis;ca.tick_labels.font.size=Pt(10.5);ca.tick_labels.font.name='Arial';ca.tick_labels.font.color.rgb=MUTE
# tick label spacing every 7 categories from index 4 -> use tickLblSkip
cax=ca._element
nm=cax.find(qn('c:noMultiLvlLbl'))
for tag,val in (('c:tickLblSkip','7'),('c:tickMarkSkip','1')):
    e=etree.Element(qn(tag));e.set('val',val)
    if nm is not None: nm.addprevious(e)
    else: cax.append(e)
# manual inner plot layout
pa=ch._chartSpace.find('.//'+qn('c:plotArea'));lay=pa.find(qn('c:layout'))
if lay is None:
    lay=etree.Element(qn('c:layout'));pa.insert(0,lay)
for c_ in list(lay):lay.remove(c_)
ml=etree.SubElement(lay,qn('c:manualLayout'))
LX,LY,LW,LH=0.06,0.17,0.93,0.64
for tag,val in (('c:layoutTarget','inner'),('c:xMode','edge'),('c:yMode','edge'),('c:x',LX),('c:y',LY),('c:w',LW),('c:h',LH)):
    e=etree.SubElement(ml,qn(tag));e.set('val',str(val))
n=len(daily)
def xat(i):return CX+CW*(LX+LW*(i+0.5)/n)
idx={d:i for i,(d,_,_) in enumerate(daily)}
for d,lab,anchor in (('2026-10-13','13 Oct: started distributing','l'),('2026-11-05','5 Nov: iOS app live','r')):
    x=xat(idx[d]);ln=s.shapes.add_connector(1,px(x),px(CY+CH*0.07),px(x),px(CY+CH*(LY+LH)));ln.line.color.rgb=RED;ln.line.width=Pt(1.75);ln.line.dash_style=4
    if anchor=='l':tb(s,x+8,CY+2,300,22,[(lab,{'bold':True,'size':16,'color':RED})])
    else:tb(s,x-308,CY+2,300,22,[(lab,{'bold':True,'size':16,'color':RED})],align=PP_ALIGN.RIGHT)
tot={d:w+a for d,w,a in daily}
for d in ('2026-10-14','2026-10-28','2026-11-03','2026-11-14','2026-11-15'):
    x=xat(idx[d]);yv=CY+CH*(LY+LH*(1-tot[d]/5500))
    dx={'2026-11-14':-14,'2026-11-15':16}.get(d,0)
    tb(s,x-30+dx,yv-22,60,20,[(f'{tot[d]:,}',{'bold':True,'size':15})],align=PP_ALIGN.CENTER)
tb(s,70,492,1140,20,[('New player devices per day (first answer entered), 9 Oct to 17 Nov',{'size':14,'bold':True,'color':MUTE})])
tb(s,70,528,360,24,[('Devices that opened the game',{'bold':True,'size':16,'color':MUTE})])
tb(s,70,552,360,66,[('29,375',{'bold':True,'size':60})])
tb(s,70,622,380,40,[[('Web 25,617 · iOS app 3,758',{'bold':True,'size':14})],[('20,749 of them played at least once',{'size':14,'color':MUTE})]])
tb(s,480,532,330,90,[[('Main channel: organic content, mainly Threads.',{'bold':True,'size':18})],[('I post, a few posts take off, traffic spikes.',{'size':18})]])
tb(s,850,532,360,90,[('Spikes fade within days. ',{'bold':True,'size':18}),("I can get attention, but I don't have a repeatable acquisition process yet. No paid UA so far.",{'size':18})])
foot(s,"Counts are devices, not unique people or App Store downloads (iOS: 3,827 app devices seen by 18 Nov; Apple's own count not available). Links were not tagged, so spikes can't be attributed to individual posts. 18 Nov excluded (incomplete). iOS telemetry before 7 Nov = a handful of early devices.",668)
notes(s,"""WHAT THIS SLIDE SAYS: where the user base is, how it arrived, and when distribution started.
TOTALS (cumulative, platform-funnel-2026-11-18, snapshot 18 Nov 2026 03:39:04 VN, last event 03:34:31): devices with any event 29,375 = web 25,617 + iOS app 3,758; devices with first_input 20,749 = web 17,066 + iOS 3,683. 'App' = browser=native in core events; 'web' = the rest, including webviews and 1,983 devices missing a browser value. QA/test identities excluded (209 identities, 116 visitors). Device/visitor IDs are not unique people and not App Store downloads.
CHART: daily new player devices = first first_input day (VN date) per device, from the same snapshot (aggregate.json cohorts). Web and iOS series are editable in PowerPoint (right-click > Edit data). Peaks: 14 Oct 2,392 (web); 28 Oct 1,846; 3 Nov 4,713 (4,711 web + 2 iOS); 14 Nov 2,398; 15 Nov 3,579 (2,242 web + 1,337 iOS).
MILESTONES (founder): distribution started 13 Oct 2026; iOS app live 5 Nov 2026. Telemetry shows only 1-7 iOS devices/day before 7 Nov (early/test builds), 135 on 7 Nov.
CHANNEL: organic content, mainly Threads (founder). Only the 14-15 Nov spike was confirmed by the founder as two Threads posts, which coincided with about 2,850 new app devices and about 2,700 new web players over two days. Source of other spikes (14 Oct, 28 Oct, 3 Nov) is not verified here. Links were not tagged (no ct / link code), so no per-post attribution. This is NOT a claim that two posts generated 2,850 installs.
iOS 3,827 = native installations that opened the app (snapshot 18 Nov 16:19 VN), not Apple's official download count. Last verified Apple Total Downloads: 339 up to 12 Nov (outputs/app-downloads-2026-11-15). CPI, ROAS, ad spend: none (no paid UA).""")
# ---------- slide 3
s=slide();head(s,'Retention',3)
tb(s,70,76,1140,60,[('iOS players come back. ',{'bold':True,'size':46}),("Web players mostly don't.",{'bold':True,'size':46,'hl':True})])
def stat(x,y,num,lab,sub,size,col):
    tb(s,x,y,380,size*1.1,[(num,{'bold':True,'size':size,'color':col}),('%',{'bold':True,'size':size*0.4,'color':col})])
    tb(s,x,y+size*1.08,380,22,[(lab,{'bold':True,'size':16,'color':MUTE})]);tb(s,x,y+size*1.08+22,380,22,[(sub,{'size':14,'color':MUTE})])
tb(s,70,166,300,26,[('iOS APP',{'bold':True,'size':20})]);tb(s,850,166,300,26,[('WEB',{'bold':True,'size':20})])
stat(70,196,'44.6','Day 1 return','Cohort 14–16 Nov · n = 3,167',104,INK);stat(470,196,'17.2','Day 7 return','Cohort 7–10 Nov · n = 256',104,INK)
stat(850,196,'11.3','Day 1 return','Cohort 14–16 Nov · n = 3,704',64,MUTE);stat(850,326,'1.2','Day 7 return','Cohort 7–10 Nov · n = 344',64,MUTE)
ln=s.shapes.add_connector(1,px(70),px(388),px(810),px(388));ln.line.color.rgb=INK;ln.line.width=Pt(1.5)
for i,(a,b,c) in enumerate((('2.0',' vs 1.5','sessions per active device per day, iOS vs web (15–17 Nov)'),('11.1',' vs 6.6','median minutes per active device per day, iOS vs web'),('78%',' vs 39%','of devices finished 2+ games, iOS vs web (all time)'))):
    x=70+i*244;tb(s,x,402,230,50,[(a,{'bold':True,'size':40}),(b,{'bold':True,'size':20,'color':MUTE})]);tb(s,x,450,225,50,[(c,{'size':14,'color':MUTE})])
box(s,70,526,740,86,fill=PALE)
tb(s,92,542,696,60,[('My hypothesis (not tested): ',{'bold':True,'size':18}),('many web visitors arrive through rage-bait style posts. They are curious, come in to rate their own level, get a verdict, and leave.',{'size':18})])
tb(s,850,476,360,70,[("Different cohorts, platforms and audiences: iOS and web can't be compared as cause and effect. Day 7 for the 14–15 Nov spike isn't observable yet.",{'size':15,'color':MUTE})])
foot(s,"2+ games: snapshot 18 Nov 03:39 VN. Day-N = share of the cohort's devices active again on day N (VN time), snapshot 18 Nov 15:52 VN. Minutes = first to last event of each session, summed per day; not foreground time.",668)
notes(s,"""WHAT THIS SLIDE SAYS: there is a return signal on iOS, but the reason players return (or don't) is not understood.
SOURCES: outputs/retention-review-2026-11-18 (aggregate_goals.json, snapshot 18 Nov 2026 16:19:16 VN; README section 7, report snapshot 15:52 VN) and platform-funnel-2026-11-18 for the 2+ games share.
DEFINITIONS: unit = device/visitor, anchored to the VN calendar day of a device's first first_input. D1 = share of that cohort with an event on day+1; D7 on day+7. Each metric has its own cohort and denominator; D1 and D7 are NOT one retention curve. iOS D1 44.6% (n 3,167, cohort 14-16 Nov). iOS D7 17.2% (n 256, cohort 7-10 Nov; the large 14-15 Nov wave has no D7 yet). Web D1 11.3% (n 3,704, 14-16 Nov); web D7 1.2% (n 344, 7-10 Nov). A different report (platform-funnel, snapshot 03:39) gives web D7 1.61% (n 12,962, all cohorts to 10 Nov) and iOS D1 44.25%: different snapshot/cohort windows, same direction.
ENGAGEMENT: sessions per active device-day 2.01 iOS / 1.5 web (15-17 Nov, sessions split at gaps of 30 minutes or more). Median 11.1 min iOS (mean 26.2) and 6.6 min web per active device-day = first to last event of each session, summed per day. This is observed activity time, NOT foreground time or session duration from the OS. Repeat play: share of devices that finished 2+ games, all time: iOS 2,941/3,758 = 78.3%, web 9,963/25,617 = 38.9% (opened-device denominator).
HYPOTHESIS: founder's hypothesis that rage-bait style posts bring web visitors who come to test themselves and leave. Not tested. Caveat: the 14-15 Nov iOS wave came from similar posts, so content style alone does not explain the iOS/web gap; installing an app may be a stronger commitment. Possible tests: retention by link source; retention by games played in the first session.
MAU: not computed. DAU/MAU right after traffic spikes is not evidence of stable stickiness. D30 not measured (estimates exist in drafts, not used).
Do not infer that iOS causes higher retention: players and acquisition differ.""")
# ---------- slide 4
s=slide();head(s,'My goal',4)
tb(s,70,110,500,28,[("What I'm building toward",{'bold':True,'size':22,'color':MUTE})])
tb(s,66,150,520,160,[('$20K',{'bold':True,'size':150})])
tb(s,70,316,520,90,[[('per month in profit, for me.',{'bold':True,'size':30})],[('As a solo founder.',{'bold':True,'size':30})]])
tb(s,70,430,480,150,[('Where I am: ',{'bold':True,'size':18}),("this is my first game. Limited time, little experience in the games industry. Revenue, CPI, LTV and ROAS are ",{'size':18}),('not measured yet',{'size':18,'u':True}),(". Rewarded ads, interstitials and in-app purchase are options I'm weighing, not decisions.",{'size':18})])
box(s,640,110,570,300,fill=PALE,radius=0.06)
tb(s,676,144,500,24,[('THE MAIN QUESTION',{'bold':True,'size':17,'color':MUTE})])
tb(s,676,180,500,220,[('If you were in my position, what would you focus on over the next 4–6 weeks?',{'bold':True,'size':44})],ls=0.98)
tb(s,640,468,570,60,[("Retention, growth and monetization all feel like they matter. I don't yet know which one to put first.",{'size':18,'color':RGBColor(0x2C,0x35,0x50)})])
foot(s,'This is a personal goal, not a forecast or a plan I have validated.',680)
notes(s,"""WHAT THIS SLIDE SAYS: the founder's personal goal (about $20K/month profit, USD) and the single main question.
STATUS: goal stated by the founder for this conversation. Project drafts mention a revenue target of 500 million VND/month and daily-install goals (outputs/retention-review-2026-11-18/GOALS-DAILY.md); those are Draft, not validated results, and are deliberately not shown as plans.
MONETIZATION: no verified revenue, ad revenue, CPI, LTV, ROAS or attribution. Not measured is not the same as zero. Rewarded ads, interstitials and IAP are options to ask about, not a roadmap. Mobile onboarding/first-session experience is something the founder wants to protect when thinking about ads.
CONTEXT: solo founder, limited time, first game, no deep experience in retention optimization, monetization, UA or publishing.""")
# ---------- slide 5
s=slide();head(s,'Questions',5)
tb(s,70,76,1140,60,[("What I'd love your take on",{'bold':True,'size':46})])
qs=[('Retention','How would you diagnose it at this stage? Web visitors come to test themselves and rarely return. How do I turn one curious visit into a habit?'),('Growth','Keep testing organic content, or start small paid UA tests? What should be ready first?'),('Monetization','What would you test first, and how do I tell whether it hurts retention?'),('Mistakes','What mistakes should I avoid?')]
y=176
hs=[150,100,100,60]
for i,((a,b),h) in enumerate(zip(qs,hs)):
    tb(s,70,y,56,56,[(str(i+1),{'bold':True,'size':52,'color':RED})])
    tb(s,148,y+2,660,22,[(a.upper(),{'bold':True,'size':15,'color':MUTE})]);tb(s,148,y+24,660,h-24,[(b,{'bold':True,'size':23})])
    y+=h+6
box(s,880,176,330,300,fill=WH,radius=0.06)
tb(s,908,204,280,80,[('Try it, and tell me what feels wrong.',{'bold':True,'size':26})])
tb(s,908,300,280,30,[('nhamnhanh.com',{'bold':True,'size':22})]);tb(s,908,336,280,50,[('iOS: search “Nhẩm Nhanh” on the App Store',{'size':17,'color':RGBColor(0x2C,0x35,0x50)})])
tb(s,908,402,280,60,[('Works on web, iPhone and iPad. A couple of rounds is enough.',{'size':15,'color':MUTE})])
foot(s,'Thank you for your time.',680)
notes(s,"""WHAT THIS SLIDE SAYS: the specific questions for Chi. This is a request for personal advice, not a pitch: no fundraising or publishing ask.
Questions map to: retention (her question about retention/playtime), growth (her question about channels and user base), monetization, and mistakes to avoid. The founder also invites her to try the game on web or iOS (App Store listing name to confirm before sending).""")
out=ROOT+'/Nham-Nhanh-for-Chi-5-slides.pptx';P.save(out);print(out)
