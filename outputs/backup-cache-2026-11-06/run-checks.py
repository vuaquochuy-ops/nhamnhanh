from pathlib import Path
import os,subprocess
root=Path(__file__).resolve().parents[2];repo=root/'work/report-cost-20261106';out=root/'outputs/backup-cache-2026-11-06/qa'
for label,args in [('typescript-app',[str(repo/'node_modules/.bin/tsc'),'--noEmit']),('typescript-server',[str(repo/'server/node_modules/.bin/tsc'),'--noEmit','-p','server/tsconfig.json'])]:
 with (out/(label+'.log')).open('w') as f:subprocess.run(args,cwd=repo,stdout=f,stderr=subprocess.STDOUT,check=True)
with (out/'export-web.log').open('w') as f:
 subprocess.run([str(repo/'node_modules/.bin/expo'),'export','--platform','web','--output-dir','dist'],cwd=repo,env={**os.environ,'EXPO_PUBLIC_SERVER_URL':'http://127.0.0.1:39967','EXPO_PUBLIC_APP_ENV':'staging'},stdout=f,stderr=subprocess.STDOUT,check=True)
script=repo/'scripts/test-all.py';source=script.read_text().replace('39159','39967')
exec(compile(source,str(script),'exec'),{'__file__':str(script),'__name__':'__main__'})
