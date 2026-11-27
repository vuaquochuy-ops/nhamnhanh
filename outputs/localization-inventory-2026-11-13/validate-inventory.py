"""Validate provenance, counts and important extraction boundaries, not gameplay."""
import collections
import hashlib
import json
import subprocess
from pathlib import Path

HERE = Path(__file__).resolve().parent
HUB = HERE.parent.parent
def load(name): return json.loads((HERE / name).read_text())
summary, manifest, catalog_rows = load('summary.json'), load('files.json'), load('catalogs.json')
checks = []
for baseline in summary['baselines']:
    name, root, commit = baseline['name'], HUB / baseline['checkout'], baseline['commit']
    assert subprocess.check_output(['git', '-C', str(root), 'rev-parse', 'HEAD'], text=True).strip() == commit
    assert not subprocess.check_output(['git', '-C', str(root), 'status', '--porcelain'])
    entries = {}
    for line in subprocess.check_output(['git', '-C', str(root), 'ls-tree', '-r', commit], text=True).splitlines():
        meta, file = line.split('\t', 1); entries[file] = meta.split()[2]
    fm = {r['file']: r for r in manifest if r['baseline'] == name}
    assert entries.keys() == fm.keys()
    assert all(entries[f] == fm[f]['gitBlob'] for f in entries)
    rows = load(f'{name}-candidates.json')
    assert len({r['candidateId'] for r in rows}) == len(rows)
    count = summary['counts'][name]
    assert count['candidateGroups'] == len(rows)
    assert count['occurrences'] == sum(r['count'] for r in rows)
    assert count['distinctCandidateText'] == len({r['text'] for r in rows})
    assert count['candidateFiles'] == len({r['file'] for r in rows})
    assert count['bySurface'] == dict(collections.Counter(r['surface'] for r in rows))
    assert all(fm[r['file']]['scope'] == 'scan' for r in rows)
    assert all(r['locations'] and r['count'] >= len(r['locations']) for r in rows)
    assert all(r['englishStatus'] != 'missing' for r in rows)
    for cat in ('src/i18n/en.json', 'src/training/localized/en.json'):
        original = json.loads(subprocess.check_output(['git', '-C', str(root), 'show', commit + ':' + cat]))
        exported = {r['source']: r['english'] for r in catalog_rows if r['baseline'] == name and r['catalog'] == cat}
        assert original == exported
    assert any(r['kind'] == 'jsx-text' for r in rows)
    assert any(r['kind'] == 'jsx-attribute' and r.get('context') == 'accessibilityLabel' for r in rows)
    assert any(r['kind'] == 'template' and r.get('params') for r in rows)
    assert any(r['kind'] == 'concatenation' for r in rows)
    assert any(r['kind'] == 'html-text' and r['file'] == 'public/privacy.en.html' for r in rows)
    assert any(r['text'] == 'NGU' for r in rows), 'Unaccented labels must not depend on the Vietnamese accent detector'
    for file in ('src/training/library/learning-library.json', 'server/practiceLibrary/learning-library.json'):
        assert any(r['file'] == file and r['kind'] == 'json-value' and r['count'] > 1 for r in rows)
    assert fm['src/training/library/learning-library.json']['gitBlob'] == fm['server/practiceLibrary/learning-library.json']['gitBlob']
    if name == 'native':
        assert any(r['kind'] == 'swift-string' and r['text'] == 'Write your answer with Apple Pencil' for r in rows)
    checks.append(dict(baseline=name, provenance=True, catalogExport=True, counts=True, criticalSurfaces=True, cleanCheckout=True))

# Exercise syntax cases beyond accented strings without running the supplied code.
fixture = [{'baseline': 'fixture', 'file': 'example.tsx', 'source': '''
import {Text} from 'react-native';
const sql = 'SELECT private FROM users';
const greeting = `Hi ${name}, ${count} questions`;
const message = 'Hello ' + playerName;
const view = <Text accessibilityLabel="Next question" testID="technical">Sai</Text>;
'''}]
raw = subprocess.check_output(['node', str(HERE/'extract-ast.cjs'), summary['parser']['path']], input=json.dumps(fixture).encode())
rows = json.loads(raw)
assert any(r['kind'] == 'template' and r['params'] == ['arg0','arg1'] and r['text'] == 'Hi {arg0}, {arg1} questions' for r in rows)
assert any(r['kind'] == 'concatenation' and r['text'] == 'Hello {arg0}' for r in rows)
assert any(r['kind'] == 'jsx-attribute' and r['context'] == 'accessibilityLabel' for r in rows)
assert not any(r['text'] == 'react-native' for r in rows)
result = dict(status='PASS', checks=checks, syntaxFixture='PASS', limitation='Static inventory validation only; no browser/native QA or translation correctness claim')
(HERE/'validation.json').write_text(json.dumps(result, ensure_ascii=False, indent=2)+'\n')
print(json.dumps(result, ensure_ascii=False, indent=2))
