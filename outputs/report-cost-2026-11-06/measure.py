"""Fixed read-only benchmark. Only aggregate hashes/timings/resources are saved."""
from pathlib import Path
import subprocess,sys,time,json
root=Path(__file__).resolve().parents[2]
label,repo,scope=sys.argv[1:4]
out=root/'outputs/report-cost-2026-11-06/qa'
cmd=['node','--max-old-space-size=8192','--import',str(root/'work/report-cost-20261106/server/node_modules/tsx/dist/loader.mjs'),str(root/'outputs/report-cost-2026-11-06/profile.mts'),repo,str(root/'work/analytics/latest.sqlite'),str(out/(label+'.json')),scope]
with (out/(label+'.log')).open('w') as log:
 p=subprocess.Popen(cmd,cwd=root,stdout=log,stderr=subprocess.STDOUT)
 start=time.monotonic();previous=start;last_rss=0;rss_seconds=0;samples=[]
 while p.poll() is None:
  now=time.monotonic()
  try:rss=int(subprocess.check_output(['ps','-o','rss=','-p',str(p.pid)],text=True).strip())*1024
  except (ValueError,subprocess.CalledProcessError):rss=last_rss
  rss_seconds+=(now-previous)*(rss+last_rss)/2;previous=now;last_rss=rss;samples.append(rss)
  time.sleep(.5)
 end=time.monotonic();rss_seconds+=(end-previous)*last_rss
 result={'exitCode':p.returncode,'elapsedSeconds':end-start,'peakSampleRssBytes':max(samples,default=0),'averageSampleRssBytes':rss_seconds/(end-start),'rssGiBSeconds':rss_seconds/1024**3,'samples':len(samples)}
 (out/(label+'-resources.json')).write_text(json.dumps(result,indent=2)+'\n');print(json.dumps({'label':label,**result}),flush=True)
 if p.returncode:raise SystemExit(p.returncode)
