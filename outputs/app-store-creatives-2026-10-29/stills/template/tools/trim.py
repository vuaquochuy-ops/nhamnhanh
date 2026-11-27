"""Xoay thẳng một vùng ảnh rồi cắt sát theo mực.
python3 trim.py SRC OUT W:H:X:Y ANGLE_DEG red|ink red|none"""
import sys, subprocess, tempfile, os
src, out, crop, ang, mask, key = sys.argv[1:7]
w, h, x, y = map(int, crop.split(':'))
vf = f"crop={crop},rotate={ang}*PI/180:c=white,format=rgb24"
tmp = tempfile.mktemp(suffix='.raw')
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', vf, '-f', 'rawvideo', tmp], check=True)
d = open(tmp, 'rb').read(); os.remove(tmp)
def hit(i):
    r, g, b = d[i], d[i+1], d[i+2]
    return (r > 160 and r-g > 80 and r-b > 80) if mask == 'red' else (r < 90 and g < 90 and b < 120)
xs = []; ys = []
for yy in range(h):
    row = yy*w*3
    for xx in range(0, w):
        if hit(row + xx*3): xs.append(xx); ys.append(yy)
x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
vf2 = vf + f",crop={x1-x0+1}:{y1-y0+1}:{x0}:{y0}"
if key == 'red':
    c = "if(gt(r(X,Y),140)*gt(r(X,Y)-g(X,Y),60),{0}(X,Y),255)"
    vf2 += ",geq=r='%s':g='%s':b='%s'" % (c.format('r'), c.format('g'), c.format('b'))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', vf2, out], check=True)
print(out, x0, x1, y0, y1)
