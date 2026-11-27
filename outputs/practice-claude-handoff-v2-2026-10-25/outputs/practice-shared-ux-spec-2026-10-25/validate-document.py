"""Check document completeness/provenance, not runtime or approval status."""
from pathlib import Path
import json,re
ROOT=Path(__file__).resolve().parents[2];HERE=Path(__file__).resolve().parent
spec=ROOT/'docs/product/practice-learning-ux-spec.md'
files=[spec,*HERE.glob('*.md')];bad=[];local=0
for p in files:
 for t in re.findall(r'\]\(([^\n]+?)\)',p.read_text()):
  t=t.strip('<>')
  if '://' in t or t.startswith('#'):continue
  local+=1
  if not (p.parent/t.split('#')[0]).exists():bad.append({'file':str(p.relative_to(ROOT)),'target':t})
assert not bad,bad
s=spec.read_text();heads=re.findall(r'^## (\d+)\.',s,re.M);assert heads==list(map(str,range(1,18)))
m=json.loads((HERE/'application-matrix.json').read_text())['units'];assert len(m)==len({x['courseId'] for x in m})==83
assert len({source for x in m for source in x['sourceIds']})==65
pending=[x for x in m if x['assessment']['count'] is None];assert len(pending)==12
assert all(x['assessment']['minQualified'] is None for x in pending)
assert not any(x['contentApproved'] or x['browserVisualVerified'] or x['deployedNewFlow'] for x in m)
src=json.loads((ROOT/'outputs/practice-curriculum-review-2026-10-24/source-bank.json').read_text())['sources']
for id,expect in [('M4',3900),('X2',4680),('D6',10920),('C3',2808)]:
 q=next(x for x in src if x['id']==id);assert round(.6*max(3000,round(2600*q['d'])))==q['targetMs']==expect
result={'status':'PASS','specNumberedSections':len(heads),'localLinksChecked':local,'missingLinks':bad,'matrixUnits':83,'smallDomainAssessmentPending':12,'benchmarkExamplesVerifiedAgainstSource':4,'documentWordCount':len(s.split()),'scope':'Document structure, local links, matrix completeness, benchmark arithmetic. Not curriculum approval, runtime or visual QA.'}
(HERE/'document-checks.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps(result,ensure_ascii=False,indent=2))
