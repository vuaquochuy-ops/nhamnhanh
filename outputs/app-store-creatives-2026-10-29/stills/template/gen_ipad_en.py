"""Ảnh iPad 13" dọc (2064×2752): cùng concept với bộ iPhone (vở ô ly, logo, phím 3D, khung mảnh chung, dải vàng),
mỗi ảnh một bố cục. Chạy: python3 gen_ipad.py → template/ipad-NN-*.html và ../ipad-NN-*.png."""
import subprocess, pathlib

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / "en"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
W, H = 2064, 2752

def key(cls, ch, s, r, **pos):
    p = ";".join(f"{k}:{v}px" for k, v in pos.items())
    return f'<div class="key {cls}" style="--s:{s}px;--r:{r}deg;{p}">{ch}</div>'

def tablet(img, w, r, left, top, dim=False):
    return f'<div class="tablet" style="--w:{w}px;--r:{r}deg;left:{left}px;top:{top}px{";filter:saturate(.55) brightness(.97)" if dim else ""}"><img src="../captures-ipad-en/{img}" alt=""></div>'

def pop(img, w, r, left, top):
    return f'<div class="pop" style="--r:{r}deg;left:{left}px;top:{top}px;width:{w}px"><img src="../captures-ipad-en/{img}" alt=""></div>'

def burst(cls, left, top, s=100, r=10):
    return f'<div class="burst {cls}" style="left:{left}px;top:{top}px;width:{s}px;height:{s}px;--r:{r}deg"></div>'

def pen(text, left, top, size, r):
    return f'<div class="pen" style="left:{left}px;top:{top}px;font-size:{size}px;--r:{r}deg">{text}</div>'

WAVES = {
    "arc":   "M0 140 C 520 30, 1544 30, 2064 140",
    "rise":  "M0 230 C 660 210, 1400 60, 2064 40",
    "fall":  "M0 50 C 600 70, 1380 220, 2064 230",
    "swell": "M0 120 C 400 220, 820 20, 1250 110 S 1810 200, 2064 80",
}

def wave(kind):
    d = WAVES[kind]
    return (f'<div class="wave" style="height:900px"><svg viewBox="0 0 2064 900" preserveAspectRatio="none">'
            f'<path d="{d} L2064 900 L0 900Z" fill="#FFE45C"/>'
            f'<path d="{d}" fill="none" stroke="#1C2A4A" stroke-width="9"/></svg></div>')

def chip(img, w, r, left, top):
    return (f'<div class="pop" style="--r:{r}deg;left:{left}px;top:{top}px;width:{w}px;padding:22px;border-width:11px;'
            f'border-radius:36px"><img src="../captures-ipad-en/{img}" alt=""></div>')

def tag(text, r, left, top, cls=""):
    return f'<div class="tag {cls}" style="--r:{r}deg;left:{left}px;top:{top}px">{text}</div>'

SHOTS = [
    dict(n="ipad-01-write-it", wave="swell", h1="WRITE IT DOWN", p='Just write, <em>the app reads it.</em>', body=[
        key("white", "✎", 260, -12, left=-50, top=60), key("yellow", "+", 220, 14, right=-40, top=90),
        tablet("pencil-253.png", 1380, -4, 380, 560),
        pop("crop-pen-clean.png", 1500, 4, 150, 1330),
        burst("", 1720, 1020), burst("red", 140, 1060, 70, 20), burst("ink", 1880, 1620, 60),
    ]),
    dict(n="ipad-02-beat-brain-rot", wave="rise", h1="BEAT BRAIN ROT", p='Less scrolling, <em>more math.</em>', body=[
        key("white", "×", 260, -14, left=-50, top=60), key("red", "=", 230, 14, right=-40, top=90),
        tablet("keypad.png", 1060, 4, 820, 560),
        chip("q1.png", 440, -8, 80, 620), chip("q7.png", 560, 6, 120, 900),
        chip("q6.png", 540, -5, 60, 1180), chip("q8.png", 380, 7, 160, 1460),
        chip("q9.png", 540, -6, 80, 1700),
        chip("q4.png", 420, -7, 1560, 480),
        burst("", 720, 560), burst("red", 1960, 1300, 64), burst("ink", 700, 1560, 56, 20),
    ]),
    dict(n="ipad-03-get-smarter", wave="swell", h1="GET SMARTER", p='Learn the trick, <em>think faster.</em>', body=[
        key("yellow", "÷", 240, -12, left=-40, top=70), key("white", "×", 250, 12, right=-50, top=70),
        tablet("catalog.png", 980, 8, 1000, 640),
        tablet("prep-nhan11.png", 1040, -6, 80, 600),
        pop("crop-x11.png", 1200, -3, 230, 960),
        pen("aha!", 1200, 1700, 112, -6),
        '<svg class="ink" style="left:1040px;top:1600px" width="170" height="150" viewBox="0 0 170 150"><path d="M160 140 C 100 140, 50 100, 30 30"/><path d="M8 66 L30 24 L62 60"/></svg>',
        burst("", 1900, 1150), burst("red", 140, 1240, 70),
    ]),
    dict(n="ipad-04-break-records", wave="arc", h1="BREAK RECORDS", p='Faster today <em>than yesterday.</em>', body=[
        key("white", "×", 270, -14, left=-60, top=50), key("yellow", "+", 200, 12, left=90, top=720),
        key("red", "=", 260, 16, right=-50, top=90), key("white", "9", 200, -10, right=90, top=760),
        tablet("result-vai.png", 1340, 3, 362, 600),
        pop("crop-vai.png", 1300, -7, 120, 1010),
        burst("", 1560, 1180), burst("red", 1720, 1860, 70), burst("ink", 120, 1150, 60, 20),
    ]),
    dict(n="ipad-05-challenge-friends", wave="swell", h1="CHALLENGE FRIENDS", p='Who\'s faster? <em>Find out.</em>', body=[
        key("white", "1", 240, -14, left=-40, top=70), key("white", "0", 240, 14, right=-40, top=70),
        tablet("ipad-vs-live.png", 940, -8, 20, 700),
        tablet("ipad-vs-result.png", 940, 8, 1100, 700),
        key("red", "VS", 300, -6, left=880, top=1420),
        pop("crop-vs-banner.png", 980, 6, 1040, 600),
        burst("", 1960, 1300), burst("red", 760, 560, 70, 20), burst("ink", 160, 1620, 60),
    ]),
    dict(n="ipad-06-three-modes", wave="arc", h1="3 WAYS TO PLAY", p='<em>Sprint</em>, Brain Burn, Tower Climb.', body=[
        tablet("ipad-chaynao.png", 820, -8, -40, 900),
        tablet("ipad-leothap.png", 820, 8, 1280, 900),
        tablet("pencil-253.png", 940, 0, 562, 780),
        tag("BRAIN BURN", 0, 90, 620),
        tag("SPRINT", 0, 840, 620, "red"),
        tag("TOWER CLIMB", 0, 1460, 620),
        burst("", 200, 500), burst("red", 1900, 500, 70), burst("ink", 1960, 860, 56, 20),
    ]),
    dict(n="ipad-07-brain-temple", theme="temple", wave="arc", h1="BRAIN TEMPLE", p='Carve your name <em>among legends.</em>', body=[
        '<div class="meander" style="top:50px;--mh:56px"></div>', '<div class="meander" style="top:2660px;--mh:56px"></div>',
        tablet("temple-blur.png", 1300, 0, 382, 560),
        pop("crop-temple-top3.png", 1300, 0, 382, 800),
        tag("TOP 1", 0, 960, 800, "red"), tag("TOP 2", -4, 380, 1300, "mini"), tag("TOP 3", 4, 1480, 1310, "mini"),
        burst("", 200, 760, 60), burst("", 1860, 700, 70), burst("", 1880, 1700, 50),
    ]),
]

PAGE = '''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>{n}</title><link rel="stylesheet" href="pop.css"><link rel="stylesheet" href="temple.css">
<style>
html, body {{ width:{W}px; height:{H}px; }}
.frame {{ width:{W}px; height:{H}px; background-size: auto, 384px 384px, 384px 384px, 96px 96px, 96px 96px;
  background-image: radial-gradient(ellipse 1200px 1200px at 50% 1300px, rgba(255,228,92,.38) 0%, rgba(255,228,92,0) 70%),
    linear-gradient(var(--grid-major) 4px, transparent 4px), linear-gradient(90deg, var(--grid-major) 4px, transparent 4px),
    linear-gradient(var(--grid) 2px, transparent 2px), linear-gradient(90deg, var(--grid) 2px, transparent 2px); }}
.logo {{ top: 240px; gap: 40px; }}
.logo img {{ width: 200px; height: 200px; border-radius: 48px; }}
.logo .word {{ font-size: 156px; letter-spacing: -5px; }}
.tablet {{ position:absolute; width:var(--w); aspect-ratio: 2064 / 2752; padding: calc(var(--w) * .028); background: var(--ink);
  border-radius: calc(var(--w) * .07); box-shadow: 24px 30px 0 0 rgba(28,42,74,.85), 0 80px 120px rgba(28,42,74,.25); transform: rotate(var(--r)); }}
.tablet img {{ display:block; width:100%; height:100%; object-fit:cover; border-radius: calc(var(--w) * .045); }}
.pop {{ padding: 36px; border-width: 14px; border-radius: 52px;
  box-shadow: 0 0 0 9px var(--ink), 22px 24px 0 9px var(--ink), 0 0 120px 40px rgba(255,228,92,.75); }}
.key {{ border-width: 9px; }}
.caption {{ left: 80px; right: 80px; bottom: 300px; }}
.caption p {{ font-size: 96px; margin-top: 40px; }}
.pen {{ position:absolute; z-index:6; text-shadow:0 0 8px #fff,0 0 16px #fff,0 0 24px #fff; color:#D6362F; font-family:"Bradley Hand",sans-serif; font-weight:700; transform:rotate(var(--r)); white-space:nowrap }}
svg.ink {{ position:absolute; overflow:visible }} .tag {{ position:absolute; z-index:5; padding:26px 44px; background:#FFE45C; color:#1C2A4A; font-weight:900; font-size:76px; letter-spacing:-1px; border-radius:30px; border:8px solid #1C2A4A; box-shadow:16px 18px 0 0 #1C2A4A; transform:rotate(var(--r)); white-space:nowrap }} .tag.red {{ background:#D6362F; color:#fff }} .tag.big {{ font-size:104px; padding:30px 56px }} .tag.mini {{ background:#fff; font-size:58px; padding:16px 30px; border-width:6px; box-shadow:10px 12px 0 0 #1C2A4A }} svg.ink path {{ fill:none; stroke:#D6362F; stroke-width:12; stroke-linecap:round; stroke-linejoin:round }}
</style></head>
<body><div class="frame band-yellow {theme}">
  <div class="logo"><img src="../captures-ipad-en/icon.png" alt=""><span class="word">Nhẩm Nhanh<i>.</i></span></div>
  {body}
  {wave}
  <div class="caption"><h1 style="font-size:{fs}px;white-space:nowrap">{h1}</h1><p>{p}</p></div>
</div></body></html>
'''

for s in SHOTS:
    html = PAGE.format(theme=s.get("theme", ""), n=s["n"], W=W, H=H, body="\n  ".join(s["body"]), wave=wave(s["wave"]), h1=s["h1"], p=s["p"],
                       fs=int(min(280, int(2900 / len(s["h1"]))) * (0.74 if s.get("theme")=="temple" else 1)))
    src = HERE / f'{s["n"]}.html'
    src.write_text(html, encoding="utf-8")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                    f"--window-size={W},{H}", f"--screenshot={OUT / (s['n'] + '.png')}", src.as_uri()],
                   check=True, capture_output=True)
    print("rendered", s["n"])
