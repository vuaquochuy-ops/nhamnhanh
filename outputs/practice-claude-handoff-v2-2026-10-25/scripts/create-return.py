#!/usr/bin/env python3
"""Package edited prototype source and real QA report; never installs or deploys."""
from pathlib import Path
import argparse,hashlib,json,zipfile,datetime
ROOT=Path(__file__).resolve().parents[1]
OMIT={'node_modules','.git','dist','.vite','__pycache__','.aws','.ssh','.codex','.agents'}
BAD_EXT={'.db','.sqlite','.sqlite3','.pem','.key','.p12','.ipa','.mobileprovision'}
def payload_files(folder):
 for p in sorted(folder.rglob('*')):
  rel=p.relative_to(folder)
  if p.is_file() and not p.is_symlink() and not any(v in OMIT for v in rel.parts) and not p.name.startswith('.env') and p.name!='.DS_Store' and p.suffix.lower() not in BAD_EXT:
   yield p,rel

def create(report,output):
 baseline=json.loads((ROOT/'BASELINE-SOURCE-MANIFEST.json').read_text())
 source=ROOT/baseline['prototype']
 if not report.is_file() or not report.read_text().strip(): raise SystemExit('Write a real RETURN-REPORT.md before creating the return.')
 old={x['path']:x['sha256'] for x in baseline['files']}
 current={str(rel):hashlib.sha256(p.read_bytes()).hexdigest() for p,rel in payload_files(source)}
 changed={'baselineManifestSha256':hashlib.sha256((ROOT/'BASELINE-SOURCE-MANIFEST.json').read_bytes()).hexdigest(),'prototype':baseline['prototype'],'createdAtUTC':datetime.datetime.now(datetime.timezone.utc).isoformat(),'added':[k for k in current if k not in old],'modified':[k for k in current if k in old and current[k]!=old[k]],'deleted':[k for k in old if k not in current],'currentSourceHashes':current}
 if output.exists(): raise SystemExit('Output already exists; choose another --output path to preserve the previous return.')
 prefix='nham-nhanh-claude-return-v2/'
 with zipfile.ZipFile(output,'w',zipfile.ZIP_DEFLATED) as archive:
  for p,rel in payload_files(source):archive.write(p,prefix+'source/'+str(rel))
  archive.write(ROOT/'BASELINE-SOURCE-MANIFEST.json',prefix+'BASELINE-SOURCE-MANIFEST.json')
  archive.write(report,prefix+'RETURN-REPORT.md')
  archive.writestr(prefix+'CHANGES.json',json.dumps(changed,ensure_ascii=False,indent=2)+'\n')
  evidence=ROOT/'return-evidence'
  if evidence.exists():
   for p,rel in payload_files(evidence):archive.write(p,prefix+'return-evidence/'+str(rel))
 print(json.dumps({'zip':str(output),'sourceFiles':len(current),'added':len(changed['added']),'modified':len(changed['modified']),'deleted':len(changed['deleted'])}))
if __name__=='__main__':
 args=argparse.ArgumentParser();args.add_argument('--report',type=Path,default=ROOT/'RETURN-REPORT.md');args.add_argument('--output',type=Path,default=ROOT/'nham-nhanh-claude-return-v2.zip');a=args.parse_args();create(a.report.resolve(),a.output.resolve())
