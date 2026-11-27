"""Exact JPEG bytes are a stronger equality check than equal decoded pixels."""
import hashlib,json,sys
from pathlib import Path
root=Path(sys.argv[1]);rows=[]
for first in sorted(root.glob('*-scale-1.jpg')):
    second=first.with_name(first.name.replace('-scale-1.jpg','-scale-1.35.jpg'))
    a,b=[hashlib.sha256(p.read_bytes()).hexdigest() for p in [first,second]]
    rows.append({'case':first.stem.removesuffix('-scale-1'),'identicalBytes':a==b,'sha256At1':a,'sha256At135':b})
(root/'scale-comparison.json').write_text(json.dumps(rows,indent=2)+'\n')
web=[]
for first in sorted(root.glob('web-*-before.jpg')):
    second=first.with_name(first.name.replace('-before.jpg','-after.jpg'))
    web.append({'case':first.stem.removesuffix('-before'),'identicalBytes':first.read_bytes()==second.read_bytes()})
(root/'web-image-comparison.json').write_text(json.dumps(web,indent=2)+'\n')
dom=json.loads((root/'web-dom-comparison.json').read_text())
result={'fontScalePairs':len(rows),'fontScaleIdentical':sum(r['identicalBytes'] for r in rows),'webImagePairs':len(web),'webImagesIdentical':sum(r['identicalBytes']for r in web),'webDomPairs':len(dom),'webDomIdentical':sum(r['before']==r['after']for r in dom)}
print(json.dumps(result));assert all(r['identicalBytes']for r in rows+web);assert all(r['before']==r['after']for r in dom)
