"""Frozen-source localization inventory. No app execution, DB, or network access."""
import collections
import datetime
import hashlib
import json
import re
import subprocess
from html.parser import HTMLParser
from pathlib import Path

HERE = Path(__file__).resolve().parent
HUB = HERE.parent.parent
BASELINES = [
    ('web', 'work/production-batch-20261110', '771986b989a69d93d165622021e7409914a7fae4'),
    ('native', 'work/app-1.0.1-20261104', 'e242378a9f8db6ded647ee79d58162e9b24e5027'),
]
CATALOGS = ['src/i18n/en.json', 'src/training/localized/en.json']
VI = re.compile(r'[àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ]', re.I)
LABELS = {'OK', 'NGU', 'VÃI', 'Sai', 'Xong', 'Ba', 'Hai', 'Email', 'English', 'Password', 'Cancel', 'Retry', 'Back', 'Next', 'Submit', 'Loading', 'Support', 'Privacy'}
UI_PROPS = {'title', 'label', 'description', 'hint', 'why', 'intro', 'subtitle', 'message', 'error', 'placeholder', 'accessibilityLabel', 'accessibilityHint', 'aria-label', 'aria-description', 'aria-valuetext', 'alt', 'text', 'reason', 'help', 'name', 'prompt', 'content'}
def norm(s): return re.sub(r'\s+', ' ', s).strip()
def sha(s): return hashlib.sha256(s.encode()).hexdigest()
def dump(name, data):
    (HERE / name).write_text(json.dumps(data, ensure_ascii=False, indent=2) + '\n')
def git(root, *args): return subprocess.check_output(['git', '-C', str(root), *args])
def scope(file):
    if not (file.startswith(('src/', 'server/', 'public/', 'assets/', 'modules/', 'plugins/')) or file in ('App.tsx', 'app.json', 'index.ts')): return 'outside-runtime-scope'
    if re.search(r'(?:test|fixture|harness|mock|benchmark)', file, re.I) or file.endswith('.d.ts'): return 'test-or-type-only'
    if Path(file).name in ('package.json', 'package-lock.json', 'tsconfig.json', 'expo-module.config.json') or file.endswith('manifest.json'): return 'configuration-or-other'
    if 'LICENSE' in file.upper(): return 'third-party-license-review'
    if file.endswith(('.png', '.jpg', '.jpeg', '.wav', '.mp3', '.ttf', '.otf')): return 'asset-manual-review'
    if Path(file).suffix in ('.ts', '.tsx', '.js', '.jsx', '.cjs', '.mjs', '.json', '.html', '.svg', '.swift', '.webmanifest', '.css', '.txt'): return 'scan'
    return 'configuration-or-other'
def surface(file):
    if file in CATALOGS: return 'catalog'
    if file.startswith('server/'):
        if re.search(r'Admin|Report|research|analytics|backup|Worker|Cli|coverage', file): return 'internal-server-review'
        if re.search(r'recovery|Recovery|passwordReset|accountMail|mail\.ts', file): return 'account-email-server'
        if re.search(r'training|practiceLibrary', file): return 'practice-server-content'
        return 'player-server-review'
    if file.startswith('public/'): return 'static-web'
    if file.startswith(('modules/', 'plugins/')) or file == 'app.json': return 'native-platform'
    if file.startswith('src/training/'): return 'practice-client'
    if file.startswith('src/engine/'): return 'game-content-engine'
    if file.startswith(('src/group/', 'src/versus/')): return 'multiplayer'
    if file.startswith('src/share/'): return 'share'
    if file.startswith(('src/account/', 'src/safety/')): return 'account-safety'
    if file.startswith('src/i18n/'): return 'localization-runtime'
    if file.startswith(('src/pencil/', 'src/native/')): return 'native-platform'
    return 'ui-game-review'
def reason(text, kind, context=None):
    s = norm(text)
    if not s or re.match(r'^(?:SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|PRAGMA)\b', s, re.I): return None
    if kind == 'jsx-attribute' and context not in UI_PROPS: return None
    if VI.search(s): return 'vietnamese-content-candidate'
    if kind in ('html-text', 'html-attribute', 'jsx-text') and re.search(r'[A-Za-z]', s): return 'visible-text-candidate'
    if s in LABELS: return 'short-label-candidate'
    if context in UI_PROPS and re.search(r'[A-Za-z]', s) and not re.fullmatch(r'[\w./:#-]+', s): return 'display-field-candidate'
    if re.search(r'[A-Za-z]{2,}\s+[A-Za-z]{2,}', s) and not re.search(r'(?:=>|\bfunction\b|\bconst\b|\bexport\b|\bimport\b|\breturn\b|^https?://)', s): return 'english-or-technical-review'
    return None

files_manifest, candidates, ast_inputs, catalogs, asset_list = [], [], [], {}, []
def add(baseline, file, text, kind, **extra):
    why = reason(text, kind, extra.get('context'))
    if why: candidates.append(dict(baseline=baseline, file=file, text=norm(text), kind=kind, surface=surface(file), detection=why, **extra))

class PageParser(HTMLParser):
    def __init__(self, baseline, file):
        super().__init__(convert_charrefs=True)
        self.baseline, self.file, self.hidden = baseline, file, []
    def handle_starttag(self, tag, attrs):
        if tag in ('script', 'style'): self.hidden.append(tag)
        attrs = dict(attrs)
        for key in ('title', 'alt', 'placeholder', 'aria-label', 'aria-description', 'aria-valuetext'):
            if attrs.get(key): add(self.baseline, self.file, attrs[key], 'html-attribute', line=self.getpos()[0], context=key)
        if tag == 'meta' and attrs.get('content') and (attrs.get('name') in ('description', 'twitter:title', 'twitter:description') or attrs.get('property') in ('og:title', 'og:description')):
            add(self.baseline, self.file, attrs['content'], 'html-attribute', line=self.getpos()[0], context=attrs.get('name', attrs.get('property')))
    def handle_endtag(self, tag):
        if self.hidden and tag == self.hidden[-1]: self.hidden.pop()
    def handle_data(self, data):
        if not self.hidden: add(self.baseline, self.file, data, 'html-text', line=self.getpos()[0])

def walk_json(baseline, file, value, pointer=''):
    if isinstance(value, dict):
        for k, v in value.items(): walk_json(baseline, file, v, pointer + '/' + k.replace('~', '~0').replace('/', '~1'))
    elif isinstance(value, list):
        for i, v in enumerate(value): walk_json(baseline, file, v, pointer + '/' + str(i))
    elif isinstance(value, str): add(baseline, file, value, 'json-value', pointer=pointer, context=pointer.rsplit('/', 1)[-1])

for baseline, relative, commit in BASELINES:
    root = HUB / relative
    assert git(root, 'rev-parse', 'HEAD').decode().strip() == commit, 'Baseline moved; explicitly review before rerun'
    entries = []
    for line in git(root, 'ls-tree', '-r', commit).decode().splitlines():
        meta, file = line.split('\t', 1)
        mode, typ, blob = meta.split()
        category = scope(file)
        files_manifest.append(dict(baseline=baseline, file=file, gitBlob=blob, scope=category, surface=surface(file)))
        if category == 'scan': entries.append((file, blob))
        elif category == 'asset-manual-review': asset_list.append(dict(baseline=baseline, file=file, gitBlob=blob, status='not-inspected-for-embedded-text'))
    # Batch reads immutable Git blobs, including when a working checkout changes.
    packed = subprocess.check_output(['git', '-C', str(root), 'cat-file', '--batch'], input=''.join(blob+'\n' for _, blob in entries).encode())
    pos = 0
    catalogs[baseline] = {}
    for file, blob in entries:
        end = packed.index(b'\n', pos)
        header = packed[pos:end].decode().split()
        length = int(header[2]); raw = packed[end+1:end+1+length]; pos = end+length+2
        source = raw.decode('utf-8')
        ext = Path(file).suffix
        if file in CATALOGS:
            catalogs[baseline][file] = json.loads(source)
        elif ext in ('.json', '.webmanifest'):
            walk_json(baseline, file, json.loads(source))
        elif ext in ('.html', '.svg'):
            PageParser(baseline, file).feed(source)
            # Inventory script text and JSON-LD separately from visible HTML.
            for m in re.finditer(r'<script\b[^>]*>([\s\S]*?)</script>', source, re.I):
                offset = source[:m.start(1)].count('\n')
                ast_inputs.append(dict(baseline=baseline, file=file, source='\n'*offset + m.group(1)))
        elif ext == '.swift':
            clean = re.sub(r'/\*[\s\S]*?\*/|//[^\n]*', lambda m: '\n'*m.group().count('\n'), source)
            for m in re.finditer(r'"((?:[^"\\]|\\.)*)"', clean):
                add(baseline, file, m.group(1), 'swift-string', line=clean[:m.start()].count('\n')+1)
        elif ext == '.css':
            for m in re.finditer(r'content\s*:\s*[\'"]([^\'"]+)', source):
                add(baseline, file, m.group(1), 'css-content', line=source[:m.start()].count('\n')+1)
        elif ext in ('.ts', '.tsx', '.js', '.jsx', '.cjs', '.mjs'):
            ast_inputs.append(dict(baseline=baseline, file=file, source=source))
        elif ext == '.txt':
            for i, line in enumerate(source.splitlines(), 1): add(baseline, file, line, 'text-line', line=i)

ts_paths = sorted(HUB.glob('work/*/node_modules/typescript/lib/typescript.js'))
assert ts_paths, 'TypeScript parser must be available; no network install is performed'
typescript = ts_paths[0].resolve()
ast_result = subprocess.check_output(['node', str(HERE / 'extract-ast.cjs'), str(typescript)], input=json.dumps(ast_inputs).encode())
for row in json.loads(ast_result):
    baseline, file, text, kind = [row.pop(k) for k in ('baseline', 'file', 'text', 'kind')]
    add(baseline, file, text, kind, **row)

# Repeated educational JSON labels are counted, not mistaken for distinct messages.
groups = {}
for row in candidates:
    key = (row['baseline'], row['file'], row['kind'], row['text'])
    if key not in groups:
        groups[key] = {k: v for k, v in row.items() if k not in ('line', 'column', 'pointer')}
        groups[key].update(count=0, locations=[])
    g = groups[key]; g['count'] += 1
    if len(g['locations']) < 8: g['locations'].append({k: row[k] for k in ('line', 'column', 'pointer') if k in row})
rows = sorted(groups.values(), key=lambda x: (x['baseline'], x['surface'], x['file'], x['text'], x['kind']))
for row in rows:
    row['candidateId'] = sha('\0'.join([row[k] for k in ('baseline', 'file', 'kind', 'text')]))[:16]
    row['reviewStatus'] = 'candidate-not-yet-approved-message'
    matches = []
    for file, cat in catalogs[row['baseline']].items():
        if row['text'] in cat: matches.append(file)
    row['englishExactCatalogs'] = matches
    row['englishStatus'] = 'exact-key-exists-not-runtime-proof' if matches else 'requires-runtime-or-manual-review-not-proven-missing'

catalog_rows = []
for baseline, cats in catalogs.items():
    for file, cat in cats.items():
        for key, value in sorted(cat.items()):
            catalog_rows.append(dict(baseline=baseline, catalog=file, source=key, english=value,
                placeholders=sorted(set(re.findall(r'\{([\w#]+)\}', key)))))
comparison = {}
for file in CATALOGS:
    a, b = catalogs['web'][file], catalogs['native'][file]
    comparison[file] = dict(webKeys=len(a), nativeKeys=len(b), commonKeys=len(a.keys() & b.keys()),
        webOnly=sorted(a.keys()-b.keys()), nativeOnly=sorted(b.keys()-a.keys()),
        differentEnglish=[dict(source=k, web=a[k], native=b[k]) for k in sorted(a.keys() & b.keys()) if a[k] != b[k]])
overlaps = {}
for baseline, cats in catalogs.items():
    general, practice = [cats[file] for file in CATALOGS]
    shared = general.keys() & practice.keys()
    overlaps[baseline] = dict(sharedKeys=len(shared), differentEnglish=[dict(source=k, general=general[k], practice=practice[k]) for k in sorted(shared) if general[k] != practice[k]])
summary = dict(generatedAt=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=7))).isoformat(),
    unit='candidate = unique baseline + file + extraction kind + normalized text; occurrences and distinct text are separate',
    baselines=[dict(name=b, checkout=r, commit=c, branch=git(HUB/r, 'branch', '--show-current').decode().strip(),
        dirty=bool(git(HUB/r,'status','--porcelain'))) for b,r,c in BASELINES],
    parser=dict(path=str(typescript), sha256=hashlib.sha256(typescript.read_bytes()).hexdigest()),
    counts={}, catalogComparison={k:{n:v for n,v in x.items() if n in ('webKeys','nativeKeys','commonKeys')} for k,x in comparison.items()})
for baseline, _, _ in BASELINES:
    rs = [r for r in rows if r['baseline']==baseline]
    manifest = [r for r in files_manifest if r['baseline']==baseline]
    summary['counts'][baseline] = dict(trackedFiles=len(manifest), fileScopes=dict(collections.Counter(r['scope'] for r in manifest)),
        candidateGroups=len(rs), occurrences=sum(r['count'] for r in rs), distinctCandidateText=len({r['text'] for r in rs}),
        candidateFiles=len({r['file'] for r in rs}), bySurface=dict(collections.Counter(r['surface'] for r in rs)),
        byKind=dict(collections.Counter(r['kind'] for r in rs)))
    dump(f'{baseline}-candidates.json', rs)
dump('catalogs.json', catalog_rows)
dump('catalog-diff.json', comparison)
dump('catalog-overlap.json', overlaps)
dump('files.json', files_manifest)
dump('assets-review.json', asset_list)
dump('summary.json', summary)
print(json.dumps(summary, ensure_ascii=False, indent=2))
