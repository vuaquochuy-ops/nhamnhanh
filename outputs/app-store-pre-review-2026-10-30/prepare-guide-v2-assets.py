from pathlib import Path
import subprocess,json
from PIL import Image,ImageDraw,ImageFont

ROOT=Path(__file__).resolve().parents[2]
OUT=Path(__file__).resolve().parent/'guide-v2-assets'
TMP=ROOT/'tmp/pdfs/review-guide-v2'
OUT.mkdir(exist_ok=True);TMP.mkdir(parents=True,exist_ok=True)
items=[('sprint-play','Sprint.mov',18),('sprint-result','Sprint.mov',46),('sprint-end','Sprint.mov',51),
 ('blitz-play','Brain Burn.mov',30),('blitz-result','Brain Burn.mov',80),('blitz-end','Brain Burn.mov',90),
 ('tower-play','Tower Climb.mov',20),('tower-late','Tower Climb.mov',62),('tower-end','Tower Climb.mov',70),
 ('versus-entry','1v1-phone.mov',8),('versus-play','1v1-phone.mov',25),('versus-result','1v1-phone.mov',44),
 ('pencil-play','Ipad.mov',16)]
manifest=[]
for label,name,t in items:
 source=Path('/Users/danghuy/Downloads')/name
 dest=OUT/(label+'.png')
 subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-ss',str(t),'-i',str(source),'-frames:v','1',str(dest)],check=True)
 manifest.append({'image':str(dest),'source':str(source),'seconds':t})
thumbw=210;cellw=230;cellh=500
board=Image.new('RGB',(cellw*7,cellh*2),'#e3e8ee');d=ImageDraw.Draw(board)
font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Arial.ttf',14)
for i,(label,_,t) in enumerate(items):
 im=Image.open(OUT/(label+'.png')).convert('RGB');im.thumbnail((thumbw,460))
 x=(i%7)*cellw+10;y=(i//7)*cellh+30
 board.paste(im,(x,y));d.text((x,y-24),f'{label} / {t}s',font=font,fill='#1e2c4c')
board.save(TMP/'asset-contact.png')
(OUT/'manifest.json').write_text(json.dumps(manifest,indent=2))
print('Prepared',len(items),'raw video frames for visual selection')
