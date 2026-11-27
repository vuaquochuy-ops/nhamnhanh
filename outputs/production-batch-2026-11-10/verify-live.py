import concurrent.futures
import hashlib
import json
from pathlib import Path
import re
import urllib.request
import xml.etree.ElementTree as ET

root = Path(__file__).resolve().parents[2] / 'work/production-batch-20261110'
site = 'https://nhamnhanh.com'
def get(url):
    req = urllib.request.Request(url, headers={'Cache-Control': 'no-cache', 'User-Agent': 'NhamNhanh-Release-QA'})
    with urllib.request.urlopen(req,timeout=20) as response:
        return response.status, response.read(), dict(response.headers)

status, body, headers = get(site + '/')
html = body.decode()
assert status == 200 and 'noindex' not in html.lower()
assert not any(k.lower()=='x-robots-tag' and 'noindex' in v for k,v in headers.items())
assert 'https://nhamnhanh.com/og-image.png' in html
scripts = re.findall(r'<script[^>]+src="([^"]+)"', html)
bundle_path = next(p for p in scripts if 'index-' in p)
_, bundle, _ = get(site + bundle_path)
for key in (b'app-download:inapp-dismissed:v2', b'app-download:safari-dismissed:v1',
            b'ticketWaitMs', b'ticketHttpStatus', b'app_download'):
    assert key in bundle, key
local = (root/'dist'/bundle_path.lstrip('/')).read_bytes() if (root/'dist'/bundle_path.lstrip('/')).exists() else None
print('Homepage and new bundle', bundle_path, 'exactLocalMatch', local == bundle)

_, robots, _ = get(site+'/robots.txt')
assert b'Disallow: /\n' not in robots and b'https://nhamnhanh.com/sitemap.xml' in robots
_, sitemap, _ = get(site+'/sitemap.xml')
ns={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
urls = [n.text for n in ET.fromstring(sitemap).findall('s:url/s:loc',ns)]
def check_page(url):
    status, body, headers = get(url)
    page = body.decode()
    assert status == 200 and 'noindex' not in page.lower()
    assert re.search(r'<link[^>]+rel="canonical"[^>]+href="'+re.escape(url)+r'"',page),url
    if url != site+'/':
        assert len(re.findall(r'<h1[ >]',page))==1,url
        assert 'https://nhamnhanh.com/og-image.png' in page,url
    return url, status
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as executor:
    print('SEO pages',list(executor.map(check_page,urls)))
for path in ('og-image.png','seo.css','apple-touch-icon.png'):
    status, body, _ = get(site+'/'+path)
    assert status == 200
    assert body == (root/'dist'/path).read_bytes(),path
print('SEO assets exact')
for host in ('nhamnhanh.com','nham-nhanh.vercel.app'):
    status, body, _ = get('https://'+host+'/api/me')
    assert status == 200 and isinstance(json.loads(body),dict)
print('API me both domains 200')
status, body, _ = get('https://nham-nhanh-giai-doan-1-production.up.railway.app/health')
health = json.loads(body)
assert status==200 and health['database']['ready'] and health['database']['writable'] and health['database']['error'] is None
print('Database ready and writable',health['database'].get('backup'))
