"""Dựng ảnh iPhone 6.9" (1320×2868): chung concept (vở ô ly, logo, phím 3D, mảnh bật ra, dải vàng),
mỗi ảnh một bố cục riêng theo ý của nó. Chạy: python3 gen.py → template/NN-*.html và ../NN-*.png."""
import subprocess, pathlib

HERE = pathlib.Path(__file__).resolve().parent
OUT = HERE.parent / "en"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

def key(cls, ch, s, r, **pos):
    p = ";".join(f"{k}:{v}px" for k, v in pos.items())
    return f'<div class="key {cls}" style="--s:{s}px;--r:{r}deg;{p}">{ch}</div>'

def phone(img, w, r, left, top, dim=False):
    return f'<div class="phone" style="--w:{w}px;--r:{r}deg;left:{left}px;top:{top}px{";filter:saturate(.55) brightness(.97)" if dim else ""}"><img src="../captures-en/{img}" alt=""></div>'

def pop(img, w, r, left, top, bare=False, rad=0):
    cls = "pop bare" if bare else "pop"
    return f'<div class="{cls}" style="--r:{r}deg;--rad:{rad}px;left:{left}px;top:{top}px;width:{w}px"><img src="../captures-en/{img}" alt=""></div>'

def burst(cls, left, top, s=70, r=10):
    return f'<div class="burst {cls}" style="left:{left}px;top:{top}px;width:{s}px;height:{s}px;--r:{r}deg"></div>'

def pen(text, left, top, size, r):
    return f'<div class="pen" style="left:{left}px;top:{top}px;font-size:{size}px;--r:{r}deg">{text}</div>'

# Đường sóng: (vùng tô, nét viền) trong viewBox 1320×860
WAVES = {
    "arc":   "M0 140 C 330 30, 990 30, 1320 140",
    "rise":  "M0 230 C 420 210, 900 60, 1320 40",
    "fall":  "M0 50 C 380 70, 880 220, 1320 230",
    "swell": "M0 120 C 260 220, 520 20, 800 110 S 1160 200, 1320 80",
}

def wave(kind):
    d = WAVES[kind]
    return (f'<div class="wave" style="height:860px"><svg viewBox="0 0 1320 860" preserveAspectRatio="none">'
            f'<path d="{d} L1320 860 L0 860Z" fill="#FFE45C"/>'
            f'<path d="{d}" fill="none" stroke="#1C2A4A" stroke-width="7"/></svg></div>')

def chip(img, w, r, left, top):
    return (f'<div class="pop" style="--r:{r}deg;left:{left}px;top:{top}px;width:{w}px;padding:16px;border-width:8px;'
            f'border-radius:28px"><img src="../captures-en/{img}" alt=""></div>')

def tag(text, r, left, top, cls=""):
    return f'<div class="tag {cls}" style="--r:{r}deg;left:{left}px;top:{top}px">{text}</div>'

SHOTS = [
    dict(n="01-beat-brain-rot", wave="rise", h1="BEAT BRAIN ROT", p='Less scrolling, <em>more math.</em>', body=[
        key("white", "×", 200, -14, left=-40, top=50), key("red", "=", 170, 14, right=-30, top=90),
        phone("sprint-combo19.png", 760, 6, 500, 620),
        chip("eq1.png", 330, -8, 60, 640), chip("eq5.png", 420, 6, 90, 880),
        chip("eq3.png", 330, -5, 40, 1130), chip("eq6.png", 430, 7, 70, 1380),
        chip("eq7.png", 260, -9, 130, 1640), chip("eq8.png", 400, 5, 760, 1500),
        chip("eq9.png", 270, -7, 980, 560), chip("eq2.png", 330, 8, 1000, 1760),
        burst("", 470, 640), burst("red", 1230, 1300, 50), burst("ink", 520, 1610, 44, 20),
    ]),
    dict(n="02-get-smarter", wave="swell", h1="GET SMARTER", p='Learn the trick, <em>think faster.</em>', body=[
        key("yellow", "÷", 180, -12, left=-30, top=60), key("white", "×", 190, 12, right=-40, top=60),
        phone("suggestions.png", 640, 9, 640, 660),
        phone("prep-nhan11.png", 680, -7, 60, 700),
        pop("crop-prep-x11.png", 960, -3, 180, 1010),
        pen("aha!", 820, 1880, 96, -6),
        '<svg class="ink" style="left:700px;top:1770px" width="150" height="160" viewBox="0 0 160 170"><path d="M150 150 C 90 150, 50 110, 40 30"/><path d="M14 64 L40 26 L70 62"/></svg>',
        burst("", 1180, 1250), burst("red", 90, 1180, 54),
    ]),
    dict(n="03-break-records", wave="arc", h1="BREAK RECORDS", p='Faster today <em>than yesterday.</em>', body=[
        key("white", "×", 210, -14, left=-50, top=40), key("yellow", "+", 150, 12, left=60, top=560),
        key("red", "=", 200, 16, right=-40, top=70), key("white", "9", 150, -10, right=60, top=600),
        phone("now.png", 880, 4, 220, 640),
        pop("crop-vai-tight.png", 960, -7, 60, 1060),
        burst("", 1060, 1330), burst("red", 1130, 1880, 54), burst("ink", 70, 1300, 46, 20),
    ]),
    dict(n="04-challenge-friends", wave="swell", h1="CHALLENGE FRIENDS", p='Who\'s faster? <em>Find out.</em>', body=[
        key("white", "1", 180, -14, left=-30, top=60), key("white", "0", 180, 14, right=-30, top=60),
        phone("versus-push.png", 640, -10, 0, 760),
        phone("versus-result.png", 640, 10, 680, 760),
        key("red", "VS", 240, -6, left=540, top=1400),
        pop("crop-vs-banner.png", 880, 7, 430, 900),
        burst("", 1230, 1240), burst("red", 400, 850, 54, 20), burst("ink", 1180, 1480, 46),
        burst("", 90, 1500, 56, 15),
    ]),
    dict(n="05-three-modes", wave="arc", h1="3 WAYS TO PLAY", p='<em>Sprint</em>, Brain Burn, Tower Climb.', body=[
        phone("chaynao.png", 560, -9, -20, 900),
        phone("leothap.png", 560, 9, 780, 900),
        phone("sprint-27p37.png", 640, 0, 340, 790),
        tag("BRAIN BURN", 0, 50, 620),
        tag("SPRINT", 0, 520, 620, "red"),
        tag("TOWER CLIMB", 0, 900, 620),
        burst("", 120, 540), burst("red", 1200, 540, 54), burst("ink", 1240, 860, 44, 20),
    ]),
    dict(n="06-brain-temple", theme="temple", wave="arc", h1="BRAIN TEMPLE", p='Carve your name <em>among legends.</em>', body=[
        '<div class="meander" style="top:36px;--mh:40px"></div>', '<div class="meander" style="top:2790px;--mh:40px"></div>',
        phone("temple-blur.png", 800, 0, 260, 560),
        pop("crop-temple-top3.png", 860, 0, 230, 1130),
        tag("TOP 1", 0, 590, 1120, "red"), tag("TOP 2", -4, 200, 1560, "mini"), tag("TOP 3", 4, 930, 1570, "mini"),
        burst("", 140, 900, 40), burst("", 1160, 820, 46), burst("", 1180, 1900, 36),
    ]),
]

PAGE = '''<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>{n}</title><link rel="stylesheet" href="pop.css"><link rel="stylesheet" href="temple.css"></head>
<body><div class="frame band-yellow {theme}">
  <div class="logo"><img src="../captures-en/icon.png" alt=""><span class="word">Nhẩm Nhanh<i>.</i></span></div>
  {body}
  {wave}
  <div class="caption" style="bottom:300px"><h1 style="font-size:{fs}px;white-space:nowrap">{h1}</h1><p>{p}</p></div>
</div></body></html>
'''

PEN_CSS = '''<style>.pen{position:absolute;z-index:6;text-shadow:0 0 6px #fff,0 0 12px #fff,0 0 18px #fff;color:#D6362F;font-family:"Bradley Hand",sans-serif;font-weight:700;transform:rotate(var(--r));white-space:nowrap}
svg.ink{position:absolute;overflow:visible}.tag{position:absolute;z-index:5;padding:18px 30px;background:#FFE45C;color:#1C2A4A;font-weight:900;font-size:50px;letter-spacing:-1px;border-radius:22px;border:6px solid #1C2A4A;box-shadow:12px 14px 0 0 #1C2A4A;transform:rotate(var(--r));white-space:nowrap}.tag.red{background:#D6362F;color:#fff}.tag.big{font-size:72px;padding:22px 40px}.tag.mini{background:#fff;font-size:40px;padding:12px 22px;border-width:5px;box-shadow:8px 9px 0 0 #1C2A4A}svg.ink path{fill:none;stroke:#D6362F;stroke-width:9;stroke-linecap:round;stroke-linejoin:round}</style>'''

for s in SHOTS:
    html = PAGE.format(theme=s.get("theme", ""), n=s["n"], body="\n  ".join(s["body"]), wave=wave(s["wave"]), h1=s["h1"], p=s["p"],
                       fs=int(min(190, int(1900 / len(s["h1"]))) * (0.74 if s.get("theme")=="temple" else 1))).replace("</head>", PEN_CSS + "</head>")
    src = HERE / f'{s["n"]}.html'
    src.write_text(html, encoding="utf-8")
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                    "--window-size=1320,2868", f"--screenshot={OUT / (s['n'] + '.png')}", src.as_uri()],
                   check=True, capture_output=True)
    print("rendered", s["n"])
