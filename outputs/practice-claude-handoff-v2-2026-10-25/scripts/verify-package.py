#!/usr/bin/env python3
"""Verify immutable handoff payload before beginning edits."""
from pathlib import Path
import hashlib,json,sys
root=Path(__file__).resolve().parents[1]
manifest=json.loads((root/'MANIFEST.json').read_text())
errors=[]
for entry in manifest['files']:
 p=root/entry['path']
 if not p.is_file():errors.append({'path':entry['path'],'error':'missing'})
 elif hashlib.sha256(p.read_bytes()).hexdigest()!=entry['sha256']:errors.append({'path':entry['path'],'error':'hash mismatch'})
print(json.dumps({'checked':len(manifest['files']),'status':'FAIL' if errors else 'PASS','errors':errors},ensure_ascii=False,indent=2))
sys.exit(1 if errors else 0)
