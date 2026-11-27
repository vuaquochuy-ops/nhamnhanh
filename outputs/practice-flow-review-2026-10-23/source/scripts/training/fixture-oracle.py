# Independent rule evaluator. Consumes only question-domain facts, never runtime recommendations.
import json,pathlib,collections,math,argparse,os
parser=argparse.ArgumentParser(description='Independent rule oracle for deidentified staging cases; input/output stay private.')
parser.add_argument('input',type=pathlib.Path);parser.add_argument('output',type=pathlib.Path)
args=parser.parse_args()
pack=json.loads(args.input.read_text());cat={x['id']:x for x in pack['catalog']}
def oracle(c):
 if c['completed']:return [],[]
 sprint=[r for r in sorted(c['runs'],key=lambda r:-r['created']) if r['result']['mode']=='sprint' and r['result'].get('sprintTier')==c['tier'] and r['result'].get('rules')=='s7' and r['result'].get('masteryVersion')=='sprint-mastery-v3'][:5]
 dedup={}; groups=collections.defaultdict(list)
 for r in sprint:
  for i in reversed(range(len(r['facts']))):
   f=r['facts'][i];q=r['result']['log'][i]
   if f is None or q.get('timedOut'):continue
   key=(f['skill'],f['key'])
   if key not in dedup:
    row=dict(f,q=q,run=r['id'],at=r['created'],ms=q.get('ms') if r['timing'] else None)
    dedup[key]=row;groups[f['skill']].append(row)
 choices=[];audit=[]
 for skill,rows in groups.items():
  errors=[x for x in rows if not x['q']['correct'] or x['q'].get('skipped')];eruns={x['run'] for x in errors};external=set()
  if len(eruns)==1:
   for mode in ['blitz','zen']:
    equivalent=[]
    for r in sorted(c['runs'],key=lambda r:-r['created']):
     if r['result']['mode']==mode and any(f['skill']==skill for matches in r['equivalents'] for f in matches):equivalent.append(r)
    seen=set()
    for r in equivalent[:5]:
     for matches,q in zip(r['equivalents'],r['result']['log']):
      f=next((f for f in matches if f['skill']==skill),None)
      if not f or q.get('timedOut') or f['key'] in seen:continue
      seen.add(f['key'])
      if not q['correct'] or q.get('skipped'):external.add(r['id'])
  accuracy=len(eruns)>=2 or len(eruns)==1 and len(external)>=2
  b=cat[skill]['benchmark'];good=[x for x in rows if x['q']['correct'] and not x['q'].get('skipped') and x['ms'] is not None]
  means=[sum(x['ms'] for x in good if x['run']==r)/len([x for x in good if x['run']==r]) for r in {x['run'] for x in good}]
  slow=sum(m>b['rawBenchmarkMs'] for m in means) if b and c['tier']==4 else 0
  speed=b is not None and len(good)>=5 and slow>=2
  audit.append({'skill':skill,'wrongSprintRuns':len(eruns),'supplementalWrongRuns':len(external),'validCorrectQuestions':len(good),'slowRuns':slow,'eligibleAccuracy':accuracy,'eligibleSpeed':speed})
  if not accuracy and not speed:continue
  M=sum(x['ms'] for x in good)/len(good) if speed else None
  stage=next((s['id'] for s in cat[skill]['stages'] if errors and errors[0]['type'] in s['types']),cat[skill]['stages'][0]['id']) if accuracy else None
  milestones=sorted(set([math.ceil((M+(b['targetMs']-M)*i/3)/10)*10 if i<3 else b['targetMs'] for i in [1,2,3]]),reverse=True) if M is not None else []
  newest_type={}
  for x in rows:newest_type.setdefault(x['type'],x)
  credits=[t for t,x in newest_type.items() if x['q']['correct'] and not x['q'].get('skipped')]
  # All real inputs deliberately have unknown timing: no quantified budget is asserted.
  if any(r['timing'] and r['result']['correct']>=20 for r in sprint):raise Exception('Add independent measured-budget oracle before using these cases')
  choices.append({'skill':skill,'mode':'accuracy' if accuracy else 'speed','meanMs':M,'targetMs':b['targetMs'] if speed else None,'milestones':milestones,'stage':stage,'credits':credits,'evidenceQuality':'direct' if len(eruns)>=2 or not accuracy and speed else 'supplemented','budgetMeasured':False,'repeat':max(len(eruns),slow),'latest':max(x['at'] for x in rows)})
 choices.sort(key=lambda x:(-x['repeat'],-int(x['evidenceQuality']=='direct'),-x['latest'],x['skill']))
 return [{k:v for k,v in x.items() if k not in ['repeat','latest']} for x in choices[:2]],audit
fields=['skill','mode','meanMs','targetMs','milestones','stage','credits','evidenceQuality','budgetMeasured'];differences=[]
for c in pack['cases']:
 expected,audit=oracle(c);c['expected']=expected;c['audit']=audit
 actual=[{k:x.get(k) for k in fields} for x in c['actual']]
 if actual!=expected:differences.append({'id':c['id'],'expected':expected,'actual':actual})
print('oracle comparison',len(pack['cases'])-len(differences),'/',len(pack['cases']),'differences',json.dumps(differences,ensure_ascii=False))
fd=os.open(args.output,os.O_WRONLY|os.O_CREAT|os.O_TRUNC,0o600)
with os.fdopen(fd,'w') as f:json.dump(pack,f)
args.output.chmod(0o600)
raise SystemExit(bool(differences))
