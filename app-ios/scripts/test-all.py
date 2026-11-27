"""Chạy hồi quy bằng server và database tạm; không chạm database production."""
import json
import shlex
import os
from pathlib import Path
import subprocess
import shlex
import tempfile
import time
import urllib.request

repo = Path(__file__).resolve().parent.parent
node = os.environ.get('TEST_NODE', 'node')
port = int(os.environ.get('TEST_PORT', '39159'))
failed = []
with tempfile.TemporaryDirectory(prefix='nham-ci-') as folder:
    env = {**os.environ, 'DB_PATH': str(Path(folder) / 'test.sqlite'),
           'PORT': str(port), 'TEST_SERVER_URL': f'ws://127.0.0.1:{port}',
           'ADMIN_TOKEN': 'test-only-not-production', 'NODE_ENV': 'development', 'NHAM_TEST_LOOPBACK': '1'}
    with (Path(folder) / 'server.log').open('w') as output:
        server = subprocess.Popen([node, '--import', 'tsx', 'index.ts'], cwd=repo / 'server', env=env, stdout=output, stderr=subprocess.STDOUT)
        try:
            for _ in range(100):
                try:
                    urllib.request.urlopen(f'http://127.0.0.1:{port}/health', timeout=1).close()
                    break
                except Exception:
                    time.sleep(.1)
            else:
                raise RuntimeError('Server kiểm thử chưa khởi động được.')
            scripts = json.loads((repo / 'server/package.json').read_text())['scripts']
            for name, command in scripts.items():
                if not name.startswith('test'):
                    continue
                parts = shlex.split(command)
                args = [node] + (parts[1:] if parts[0] == 'node' else ['--import', 'tsx', *parts[1:]])
                test_env = env
                if name in ('test:report-performance', 'test:tower-report-performance'):
                    args.insert(1, '--max-old-space-size=384')
                    test_env = {**env, 'REPORT_TEST_VISITORS': '7000'}
                if name == 'test:report-events':
                    args.insert(1, '--max-old-space-size=128')
                try:
                    result = subprocess.run(args, cwd=repo / 'server', env=test_env, capture_output=True, text=True, timeout=180)
                    print(('PASS ' if result.returncode == 0 else 'FAIL ') + name, flush=True)
                    if result.returncode:
                        print(result.stdout[-6000:] + result.stderr[-6000:])
                        failed.append(name)
                except subprocess.TimeoutExpired:
                    print('TIMEOUT ' + name, flush=True)
                    failed.append(name)
        finally:
            server.terminate()
            try:
                server.wait(timeout=10)
            except subprocess.TimeoutExpired:
                server.kill()
                server.wait()
    if failed:
        print('Các test chưa qua: ' + ', '.join(failed))
        raise SystemExit(1)
