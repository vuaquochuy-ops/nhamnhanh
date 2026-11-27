"""Cắt một phép tính (chữ mực đậm) từ khung video, nền thành trắng.
python3 eqcut.py VIDEO OUT TIME W:H:X:Y"""
import sys, subprocess, tempfile, os
v, out, t, region = sys.argv[1:5]
W, H, X, Y = map(int, region.split(':'))
tmp = tempfile.mktemp(suffix='.raw')
subprocess.run(['ffmpeg','-v','error','-y','-ss',t,'-i',v,'-frames:v','1','-vf',f'crop={region},format=gray','-f','rawvideo',tmp],check=True)
d = open(tmp,'rb').read(); os.remove(tmp)
xs=[];ys=[]
for y in range(H):
    for x in range(W):
        if d[y*W+x] < 90: xs.append(x); ys.append(y)
x0,x1,y0,y1=min(xs),max(xs),min(ys),max(ys); p=6
c=f"crop={x1-x0+1+2*p}:{y1-y0+1+2*p}:{X+x0-p}:{Y+y0-p}"
g="if(gt((r(X,Y)+g(X,Y)+b(X,Y))/3,170),255,{0}(X,Y))"
subprocess.run(['ffmpeg','-v','error','-y','-ss',t,'-i',v,'-frames:v','1','-vf',c+",format=rgb24,geq=r='%s':g='%s':b='%s'"%(g.format('r'),g.format('g'),g.format('b')),out],check=True)
print(out)
