"""Âm đối đầu tự tổng hợp: nạp, bắn nhiều tầng, va chạm, hồi và nhịp nguy hiểm."""
import math, random, struct, wave
from pathlib import Path
out=Path(__file__).resolve().parent.parent/'assets/sounds'
rate=22050
def render(name,duration,fn):
    rng=random.Random(719);samples=[fn(i/rate,rng) for i in range(round(duration*rate))]
    peak=max(abs(x) for x in samples) or 1
    with wave.open(str(out/(name+'.wav')),'wb') as f:
        f.setparams((1,2,rate,0,'NONE','not compressed'))
        f.writeframes(b''.join(struct.pack('<h',round(max(-1,min(1,x/peak*.72))*32767)) for x in samples))
for stage in range(1,5):
    def shot(t,rng,k=stage):
        attack=min(1,t/.004);body=math.sin(2*math.pi*((180+35*k)*t-95*t*t))*math.exp(-t*22)
        snap=(rng.random()*2-1)*math.exp(-t*55)*.28
        chord=sum(math.sin(2*math.pi*f*t) for f in [440*2**((k-1)/12),660*2**((k-1)/12)])/2*math.exp(-t*18)*(.12+.035*k)
        return attack*(body*.65+snap+chord)
    render('duel-shot'+str(stage),.24,shot)
render('duel-hit',.3,lambda t,r: min(1,t/.003)*(math.sin(2*math.pi*(95*t-75*t*t))*math.exp(-t*15)*.8+(r.random()*2-1)*math.exp(-t*36)*.3))
render('duel-wrong',.15,lambda t,r: min(1,t/.003)*(math.sin(2*math.pi*(210*t-450*t*t))*.65+(r.random()*2-1)*.15)*math.exp(-t*28))
def heal(t,r):
    return sum(math.sin(2*math.pi*f*max(0,t-k*.045))*math.exp(-max(0,t-k*.045)*12)*(1 if t>=k*.045 else 0) for k,f in enumerate([523.25,659.25,783.99,1046.5]))*.22
render('duel-heal',.45,heal)
render('duel-danger',.38,lambda t,r: sum(math.sin(2*math.pi*68*max(0,t-k*.14))*math.exp(-max(0,t-k*.14)*28)*(1 if t>=k*.14 else 0) for k in range(2))*.6)
