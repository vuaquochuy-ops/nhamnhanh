"""Dựng ảnh điện thoại Google Play 1080×1920 (9:16) từ template App Store iPhone đã chốt 30/10.
Giữ nguyên bố cục 1320 px ở giữa, nới khung ra 1614 px (9:16 ở cao 2868) để nền vở ô ly, dải sóng vàng
và quầng sáng phủ hết bề ngang, rồi thu về 1080×1920."""
import pathlib, subprocess
HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE.parents[2] / "app-store-creatives-2026-10-29/stills/template"
OUT = HERE.parent / "phone"
OUT.mkdir(exist_ok=True)
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
W, H, PAD = 1614, 2868, (1614 - 1320) // 2
OVR = f"""<style>
html,body{{width:{W}px!important}}
.frame{{width:{W}px!important;background-position:0 0,{12+PAD%288}px 12px,{12+PAD%288}px 12px,{12+PAD%72}px 12px,{12+PAD%72}px 12px!important}}
.frame>*:not(.logo):not(.wave):not(.caption){{translate:{PAD}px 0}}
.phone{{border-radius:calc(var(--w,760px)*.10)!important;padding:calc(var(--w,760px)*.026)!important}}.phone img{{border-radius:calc(var(--w,760px)*.075)!important}}
</style></head>"""
SHOTS = ["01-chong-thoi-nao", "02-thong-minh-hon", "03-pha-ky-luc", "04-dau-voi-ban", "05-ba-cach-choi", "06-ngoi-den"]
for i, n in enumerate(SHOTS, 1):
    html = (SRC / f"{n}.html").read_text(encoding="utf-8")
    html = html.replace('href="pop.css"', f'href="{(SRC/"pop.css").as_uri()}"').replace('href="temple.css"', f'href="{(SRC/"temple.css").as_uri()}"')
    html = html.replace('src="../captures/', f'src="{(HERE/"captures-android").as_uri()}/').replace("</head>", OVR, 1)
    tmp = HERE / f"_{n}.html"; tmp.write_text(html, encoding="utf-8")
    raw = HERE / f"_{n}.png"
    subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                    f"--window-size={W},{H}", f"--screenshot={raw}", tmp.as_uri()], check=True, capture_output=True)
    dst = OUT / f"phone-{i:02d}-{n[3:]}.png"
    subprocess.run(["sips", "-z", "1920", "1080", str(raw), "--out", str(dst)], check=True, capture_output=True)
    print(dst.name)
