from pathlib import Path
import json
p=Path(__file__).resolve().parent
data=json.loads((p/'curriculum.json').read_text())
data['questionReview']=json.loads((p/'questions.json').read_text())
raw=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('</','<'+chr(92)+'/')
html=(p/'viewer-template.html').read_text().replace('__CURRICULUM_JSON__',raw)
(p/'review.html').write_text(html)
public=p.parent/'practice-four-prototype-2026-10-24/public'
public.mkdir(exist_ok=True)
(public/'curriculum-review.html').write_text(html)
print('Wrote standalone review and additive public/curriculum-review.html; existing prototype source unchanged.')
