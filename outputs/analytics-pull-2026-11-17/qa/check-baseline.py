"""Compare existing failing network tests against untouched origin/main; synthetic DB only."""
import json
import os
from pathlib import Path
import re
import shlex
import subprocess
import tarfile
import tempfile
import time
import urllib.request
hub=Path.cwd()
repo=hub/'work/versus-production-20261114'
qa=hub/'outputs/analytics-pull-2026-11-17/qa'
with tempfile.TemporaryDirectory(prefix='analytics-baseline-') as tmp:
    root=Path(tmp)
    archive=root/'source.tar'
    with archive.open('wb') as out:
        subprocess.run(['git','archive','7037283'],cwd=repo,stdout=out,check=True)
    with tarfile.open(archive) as tar:
        tar.extractall(root,filter='data')
    for relative in ('node_modules','server/node_modules'):
        (root/relative).symlink_to((repo/relative).resolve(),target_is_directory=True)
    env={**os.environ,'DB_PATH':str(root/'fixture.sqlite'),'PORT':'0','ADMIN_TOKEN':'baseline-test-only','NODE_ENV':'development'}
    with (root/'server.log').open('w') as out:
        server=subprocess.Popen(['node','--import','tsx','index.ts'],cwd=root/'server',env=env,stdout=out,stderr=subprocess.STDOUT)
        try:
            for _ in range(400):
                logs=(root/'server.log').read_text()
                match=re.search(r'Kiểm thử ở cổng (\d+)',logs)
                if match:
                    port=match[1]
                    break
                if server.poll() is not None:
                    raise RuntimeError(logs)
                time.sleep(.1)
            else:
                raise RuntimeError('Baseline did not start')
            env['TEST_SERVER_URL']='ws://127.0.0.1:'+port
            scripts=json.loads((root/'server/package.json').read_text())['scripts']
            failures=['test:versus-combat-net','test:versus-pairs-net']
            result={}
            for name in failures:
                parts=shlex.split(scripts[name])
                args=['node']+(parts[1:] if parts[0]=='node' else ['--import','tsx',*parts[1:]])
                run=subprocess.run(args,cwd=root/'server',env=env,capture_output=True,text=True,timeout=180)
                result[name]=run.returncode
                (qa/(name.replace(':','-')+'-baseline.log')).write_text(run.stdout+run.stderr)
                print(name,run.returncode,flush=True)
            (qa/'baseline-result.json').write_text(json.dumps({'commit':'7037283','results':result},indent=2)+'\n')
        finally:
            server.terminate()
            try: server.wait(timeout=10)
            except subprocess.TimeoutExpired: server.kill();server.wait()
