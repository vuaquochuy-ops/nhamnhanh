import json,subprocess,os,html
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A=os.path.join(ROOT,'assets')
daily=json.load(open(A+'/daily_new.json'))
# ---- chart (SVG) ----
W,H=1120,330; L,R,T,B=62,10,52,34
pw=W-L-R; ph=H-T-B; n=len(daily); ymax=5500
bw=pw/n
def X(i): return L+i*bw
def Y(v): return T+ph-v/ymax*ph
svg=[f'<svg viewBox="0 0 {W} {H}" width="{W}" height="{H}" xmlns="http://www.w3.org/2000/svg" font-family="Helvetica Neue,Arial,sans-serif">']
for v in (0,1000,2000,3000,4000,5000):
    svg.append(f'<line x1="{L}" x2="{W-R}" y1="{Y(v)}" y2="{Y(v)}" stroke="#1A2238" stroke-opacity="{0.35 if v==0 else 0.12}" stroke-width="1"/>')
    svg.append(f'<text x="{L-8}" y="{Y(v)+5}" text-anchor="end" font-size="14" fill="#4A5270">{v:,}</text>')
for i,(d,w,a) in enumerate(daily):
    svg.append(f'<rect x="{X(i)+bw*0.14:.1f}" y="{Y(w):.1f}" width="{bw*0.72:.1f}" height="{max(0,ph-(Y(w)-T)):.1f}" fill="#1A2238"/>')
    if a: svg.append(f'<rect x="{X(i)+bw*0.14:.1f}" y="{Y(w+a):.1f}" width="{bw*0.72:.1f}" height="{(Y(w)-Y(w+a)):.1f}" fill="#FFC93C" stroke="#1A2238" stroke-width="1"/>')
idx={d:i for i,(d,_,_) in enumerate(daily)}
for lab,d in (('13 Oct','2026-10-13'),('20 Oct','2026-10-20'),('27 Oct','2026-10-27'),('3 Nov','2026-11-03'),('10 Nov','2026-11-10'),('17 Nov','2026-11-17')):
    svg.append(f'<text x="{X(idx[d])+bw/2:.1f}" y="{H-10}" text-anchor="middle" font-size="14" fill="#4A5270">{lab}</text>')
tot={d:w+a for d,w,a in daily}
for d in ('2026-10-14','2026-10-28','2026-11-03','2026-11-14','2026-11-15'):
    i=idx[d]; dx=-10 if d=='2026-11-14' else (10 if d=='2026-11-15' else 0)
    svg.append(f'<text x="{X(i)+bw/2+dx:.1f}" y="{Y(tot[d])-6:.1f}" text-anchor="middle" font-size="15" font-weight="800" fill="#1A2238">{tot[d]:,}</text>')
# milestones
for d,lab,dx,anchor in (('2026-10-13','13 Oct: started distributing',0,'start'),('2026-11-05','5 Nov: iOS app live',0,'end')):
    x=X(idx[d])+bw/2
    svg.append(f'<line x1="{x:.1f}" x2="{x:.1f}" y1="{T-16}" y2="{T+ph}" stroke="#D8352A" stroke-width="2" stroke-dasharray="5 4"/>')
    svg.append(f'<text x="{x+(8 if anchor=="start" else -8):.1f}" y="{T-22}" text-anchor="{anchor}" font-size="16" font-weight="800" fill="#D8352A">{lab}</text>')
svg.append('</svg>')
chart='\n'.join(svg)

CSS='''
@page{size:1280px 720px;margin:0}
*{box-sizing:border-box;margin:0;padding:0}
body{font-family:"Helvetica Neue",Arial,sans-serif;color:#1A2238;background:#fff;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.s{width:1280px;height:720px;position:relative;overflow:hidden;page-break-after:always;
 background-color:#FBF9EE;
 background-image:linear-gradient(#E6E1C8 1px,transparent 1px),linear-gradient(90deg,#E6E1C8 1px,transparent 1px);
 background-size:32px 32px;background-position:-1px -1px}
.s:last-child{page-break-after:auto}
.k{position:absolute;left:70px;top:44px;font-size:15px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#4A5270}
.f{position:absolute;left:70px;bottom:26px;font-size:13px;color:#4A5270;width:1140px}
.pn{position:absolute;right:70px;top:44px;font-size:15px;font-weight:800;color:#4A5270}
h1{font-size:46px;line-height:1.08;font-weight:900;letter-spacing:-.02em}
.hl{background:linear-gradient(transparent 58%,#FFD84D 58%);padding:0 4px}
.abs{position:absolute}
.big{font-weight:900;letter-spacing:-.03em;line-height:.95}
.lab{font-size:16px;font-weight:700;color:#4A5270;line-height:1.3}
.sm{font-size:14px;color:#4A5270;line-height:1.35}
.phone{position:absolute;border:3px solid #1A2238;border-radius:22px;overflow:hidden;box-shadow:5px 6px 0 #1A2238;background:#fff}
.phone img{display:block;width:100%}
.tag{position:absolute;background:#1A2238;color:#fff;font-size:13px;font-weight:800;padding:4px 10px;border-radius:4px;letter-spacing:.04em}
'''
slides=[]
# ---- Slide 1
modes=[('Sprint','20 correct answers, race the clock. 5 tiers'),('Blitz','60 seconds. Score and combos'),('Tower','Climb floors with 3 hearts, beat the bosses'),('1v1','Head-to-head with a friend'),('Group race','Rooms of 2 to 8 players')]
mrows=''.join(f'<div style="display:flex;gap:16px;align-items:baseline;margin-bottom:11px"><div style="width:130px;font-size:21px;font-weight:900">{a}</div><div style="font-size:18px;color:#2C3550">{b}</div></div>' for a,b in modes)
slides.append(f'''<section class="s">
<div class="k">Nhẩm Nhanh</div><div class="pn">1 / 5</div>
<div class="abs" style="left:70px;top:96px;width:560px"><div class="big" style="font-size:92px">Nhẩm<br>Nhanh</div>
<div style="font-size:26px;font-weight:700;line-height:1.28;margin-top:22px">A mental-math game. Solve fast, and it grades your speed <span class="hl">by school level</span>, no sugarcoating.</div></div>
<div class="abs" style="left:70px;top:436px;width:560px">{mrows}</div>
<div class="abs" style="left:70px;top:640px;width:560px;font-size:17px;font-weight:800">Web  ·  iPhone  ·  iPad (play with Apple Pencil)</div>
<div class="phone" style="left:672px;top:92px;width:182px"><img src="../assets/iphone_5.jpg"></div>
<div class="phone" style="left:874px;top:92px;width:182px"><img src="../assets/iphone_18.jpg"></div>
<div class="phone" style="left:1076px;top:92px;width:182px;"><img src="../assets/iphone_27.jpg"></div>
<div class="abs sm" style="left:672px;top:92px;display:none"></div>
<div class="abs" style="left:672px;top:494px;width:586px;height:150px;border:3px solid #1A2238;border-radius:14px;overflow:hidden;box-shadow:5px 6px 0 #1A2238;background:#fff"><img src="../assets/ipad_crop.jpg" style="width:100%;margin-top:-62px"></div>
<div class="tag" style="left:684px;top:506px">iPad + Apple Pencil</div>
<div class="f">Screen captures from a Sprint run (iPhone, 0:05 → 0:18 → 0:27) and iPad handwriting input. Over 20K player devices across web and iOS (telemetry device IDs, not unique people).</div>
</section>''')
# ---- Slide 2
slides.append(f'''<section class="s">
<div class="k">Where players come from</div><div class="pn">2 / 5</div>
<h1 class="abs" style="left:70px;top:76px;width:1140px">Five weeks, one main channel: <span class="hl">organic content</span></h1>
<div class="abs" style="left:70px;top:150px;width:1140px;height:340px">{chart}</div>
<div class="abs lab" style="left:70px;top:488px;display:flex;gap:26px;align-items:center"><span style="display:inline-block;width:16px;height:16px;background:#1A2238"></span>Web<span style="display:inline-block;width:16px;height:16px;background:#FFC93C;border:1px solid #1A2238"></span>iOS app<span style="font-weight:600;font-size:14px">New player devices per day (first answer entered), 9 Oct to 17 Nov</span></div>
<div class="abs" style="left:70px;top:528px;width:360px"><div class="lab" style="margin-bottom:4px">Devices that opened the game</div>
<div class="big" style="font-size:60px">29,375</div>
<div class="sm" style="margin-top:6px"><b style="color:#1A2238">Web 25,617</b> · <b style="color:#1A2238">iOS app 3,758</b><br>20,749 of them played at least once</div></div>
<div class="abs" style="left:480px;top:532px;width:330px;font-size:18px;line-height:1.38"><b>Main channel: organic content, mainly Threads.</b><br>I post, a few posts take off, traffic spikes.</div>
<div class="abs" style="left:850px;top:532px;width:360px;font-size:18px;line-height:1.38"><b>Spikes fade within days.</b> I can get attention, but I don't have a repeatable acquisition process yet. No paid UA so far.</div>
<div class="f" style="bottom:20px">Counts are devices, not unique people or App Store downloads (iOS: 3,827 app devices seen by 18 Nov; Apple's own count not available). Links were not tagged, so spikes can't be attributed to individual posts. 18 Nov excluded (incomplete). iOS telemetry before 7 Nov = a handful of early devices.</div>
</section>''')
# ---- Slide 3
def stat(num,unit,lab,sub,x,y,size=104,color='#1A2238'):
    return f'<div class="abs" style="left:{x}px;top:{y}px;width:360px"><div class="big" style="font-size:{size}px;color:{color}">{num}<span style="font-size:{size*0.4:.0f}px">{unit}</span></div><div class="lab" style="margin-top:8px">{lab}</div><div class="sm">{sub}</div></div>'
slides.append(f'''<section class="s">
<div class="k">Retention</div><div class="pn">3 / 5</div>
<h1 class="abs" style="left:70px;top:76px;width:1140px">iOS players come back. <span class="hl">Web players mostly don't.</span></h1>
<div class="abs" style="left:70px;top:166px;font-size:20px;font-weight:900;letter-spacing:.06em">iOS APP</div>
{stat('44.6','%','Day 1 return','Cohort 14–16 Nov · n = 3,167',70,196)}
{stat('17.2','%','Day 7 return','Cohort 7–10 Nov · n = 256',470,196)}
<div class="abs" style="left:850px;top:166px;font-size:20px;font-weight:900;letter-spacing:.06em">WEB</div>
{stat('11.3','%','Day 1 return','Cohort 14–16 Nov · n = 3,704',850,196,64,'#4A5270')}
{stat('1.2','%','Day 7 return','Cohort 7–10 Nov · n = 344',850,326,64,'#4A5270')}
<div class="abs" style="left:70px;top:388px;width:740px;border-top:2px solid #1A2238;padding-top:14px;display:flex;gap:34px">
<div style="width:210px"><div style="font-size:40px;font-weight:900">2.0 <span style="font-size:20px;color:#4A5270">vs 1.5</span></div><div class="sm">sessions per active device per day, iOS vs web (15–17 Nov)</div></div>
<div style="width:210px"><div style="font-size:40px;font-weight:900">11.1 <span style="font-size:20px;color:#4A5270">vs 6.6</span></div><div class="sm">median minutes per active device per day, iOS vs web</div></div>
<div style="width:210px"><div style="font-size:40px;font-weight:900">78% <span style="font-size:20px;color:#4A5270">vs 39%</span></div><div class="sm">of devices finished 2+ games, iOS vs web (all time)</div></div></div>
<div class="abs" style="left:70px;top:526px;width:740px;background:#FFE680;border:3px solid #1A2238;border-radius:12px;padding:16px 20px;font-size:18px;line-height:1.35;box-shadow:5px 6px 0 #1A2238"><b>My hypothesis (not tested):</b> many web visitors arrive through rage-bait style posts. They are curious, come in to rate their own level, get a verdict, and leave.</div>
<div class="abs sm" style="left:850px;top:476px;width:360px;font-size:15px">Different cohorts, platforms and audiences: iOS and web can't be compared as cause and effect. Day 7 for the 14–15 Nov spike isn't observable yet.</div>
<div class="f">2+ games: snapshot 18 Nov 03:39 VN. Day-N = share of the cohort's devices active again on day N (VN time), snapshot 18 Nov 15:52 VN. Minutes = first to last event of each session, summed per day; not foreground time.</div>
</section>''')
# ---- Slide 4
slides.append('''<section class="s">
<div class="k">My goal</div><div class="pn">4 / 5</div>
<div class="abs lab" style="left:70px;top:110px;font-size:22px">What I'm building toward</div>
<div class="abs big" style="left:66px;top:150px;font-size:150px">$20K</div>
<div class="abs" style="left:70px;top:316px;font-size:30px;font-weight:900;line-height:1.2">per month in profit, for me.<br>As a solo founder.</div>
<div class="abs" style="left:70px;top:430px;width:480px;font-size:18px;line-height:1.45"><b>Where I am:</b> this is my first game. Limited time, little experience in the games industry. Revenue, CPI, LTV and ROAS are <u>not measured yet</u>. Rewarded ads, interstitials and in-app purchase are options I'm weighing, not decisions.</div>
<div class="abs" style="left:640px;top:110px;width:570px;background:#FFE680;border:3px solid #1A2238;border-radius:16px;padding:34px 36px;box-shadow:8px 9px 0 #1A2238">
<div class="lab" style="font-size:17px;letter-spacing:.06em;text-transform:uppercase;margin-bottom:14px">The main question</div>
<div style="font-size:44px;font-weight:900;line-height:1.12;letter-spacing:-.01em">If you were in my position, what would you focus on over the next 4–6 weeks?</div></div>
<div class="abs" style="left:640px;top:468px;width:570px;font-size:18px;line-height:1.5;color:#2C3550">Retention, growth and monetization all feel like they matter. I don't yet know which one to put first.</div>
<div class="f">This is a personal goal, not a forecast or a plan I have validated.</div>
</section>''')
# ---- Slide 5
qs=[('Retention','How would you diagnose it at this stage? Web visitors come to test themselves and rarely return. How do I turn one curious visit into a habit?'),
('Growth','Keep testing organic content, or start small paid UA tests? What should be ready first?'),
('Monetization','What would you test first, and how do I tell whether it hurts retention?'),
('Mistakes','What mistakes should I avoid?')]
qrows=''.join(f'<div style="display:flex;gap:22px;margin-bottom:24px"><div class="big" style="font-size:52px;width:56px;flex:none;color:#D8352A">{i+1}</div><div><div style="font-size:15px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:#4A5270">{a}</div><div style="font-size:23px;line-height:1.32;font-weight:600;margin-top:3px">{b}</div></div></div>' for i,(a,b) in enumerate(qs))
slides.append(f'''<section class="s">
<div class="k">Questions</div><div class="pn">5 / 5</div>
<h1 class="abs" style="left:70px;top:76px;width:1140px">What I'd love your take on</h1>
<div class="abs" style="left:70px;top:176px;width:740px">{qrows}</div>
<div class="abs" style="left:880px;top:176px;width:330px;border:3px solid #1A2238;border-radius:16px;padding:28px;background:#fff;box-shadow:8px 9px 0 #1A2238">
<div style="font-size:26px;font-weight:900;line-height:1.2">Try it, and tell me what feels wrong.</div>
<div style="margin-top:18px;font-size:22px;font-weight:800">nhamnhanh.com</div>
<div style="margin-top:6px;font-size:17px;color:#2C3550">iOS: search “Nhẩm Nhanh” on the App Store</div>
<div style="margin-top:18px;font-size:15px;color:#4A5270;line-height:1.4">Works on web, iPhone and iPad. A couple of rounds is enough.</div></div>
<div class="f">Thank you for your time.</div>
</section>''')
page=f'<!doctype html><html><head><meta charset="utf-8"><title>Nhẩm Nhanh</title><style>{CSS}</style></head><body>{"".join(slides)}</body></html>'
open(ROOT+'/build/deck.html','w').write(page)
CH='/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
subprocess.run([CH,'--headless=new','--disable-gpu','--no-pdf-header-footer','--allow-file-access-from-files',f'--print-to-pdf={ROOT}/build/deck_raw.pdf',f'file://{ROOT}/build/deck.html'],check=True,capture_output=True,cwd=ROOT)
print('ok')
