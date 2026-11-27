"""Read-only release evidence: public assets and health, no player records."""
import datetime
import hashlib
import json
from pathlib import Path
import re
import urllib.request

folder = Path(__file__).resolve().parent
web = 'https://nham-nhanh.vercel.app'
backend = 'https://nham-nhanh-giai-doan-1-production.up.railway.app'
local = Path('/tmp/nham-login-prod-20261029')
result = {'checkedAt': datetime.datetime.now(datetime.timezone.utc).isoformat()}

def get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers={'Cache-Control': 'no-cache'}), timeout=20) as response:
        return response.status, response.read()

result['webStatus'], html = get(web + '/')
script = re.search(r'src="([^"]*_expo/static/js/web/[^"?]+)', html.decode()).group(1)
url = web + '/' + script.lstrip('/')
result['bundleStatus'], bundle = get(url)
result['bundlePath'] = script
result['bundleSha256'] = hashlib.sha256(bundle).hexdigest()
local_scripts = list(local.glob('_expo/static/js/web/*.js'))
result['localBundleSha256'] = hashlib.sha256(local_scripts[0].read_bytes()).hexdigest()
result['exactBundle'] = result['bundleSha256'] == result['localBundleSha256']
result['backendStatus'], health = get(backend + '/health')
result['health'] = json.loads(health)
result['proxyMeStatus'], me = get(web + '/api/me')
profile = json.loads(me)
result['proxyProfileSchema'] = 'user' in profile and isinstance(profile.get('records'), list)
(folder / 'http-live.json').write_text(json.dumps(result, ensure_ascii=False, indent=2) + '\n')
print(json.dumps(result, ensure_ascii=False))
