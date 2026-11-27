"""Build conservative glyph advances from MeasureFonts.swift's actual font output."""
import json, math, sys
from pathlib import Path
repo=Path(__file__).resolve().parents[2]
raw=json.loads(Path(sys.argv[1]).read_text())
out={'unknownEm':2}
ref={'system':raw['system'],'trackingEm':raw['trackingEm'],'fonts':{}}
for platform, font in raw['fonts'].items():
    rows=font['advancesEm']
    out[platform]={c:math.ceil(max(row[c] for row in rows.values())*1e6)/1e6 for c in rows['64']}
    ref['fonts'][platform]={'font':font['font'],'advances64Em':rows['64'],'probesPt':font['probesPt']}
assert set(out)=={'unknownEm','ios','android'}, 'Measure both platform fonts before generating'
(repo/'src/components/questionGlyphWidths.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
(repo/'scripts/font-fit/reference.json').write_text(json.dumps(ref,ensure_ascii=False,indent=2)+'\n')
print('Generated SF UIKit / Roboto glyph tables and independent font probes')
