from pathlib import Path
import ast, hashlib, html, json, re

R=Path(__file__).resolve().parent
H=R.parent.parent
F=H/'outputs/practice-flow-review-2026-10-23'
spec=H/'sources/practice-approved/specs/sprint-practice-question-generation-spec-2026-10-21.md'
s=spec.read_text()
c=json.loads((F/'source/src/training/catalog.json').read_text())
paths=json.loads((F/'source/server/training-paths.json').read_text())
blocks={m[1]:m[2] for m in re.finditer(r'^### 3\.\d+\. ([\w]+) —[^\n]*\n(.*?)(?=^### 3\.|\Z)',s,re.M|re.S)}
comparison=[]
for x in c:
 k=x['id']; b=blocks[k]
 routes=re.findall(r'^\*\*Đường học[^:\n]*:\*\* ([^;\n]+)',b,re.M)
 source_stages=[st.strip() for p in routes for st in p.split('→')]
 source_types=re.findall(r'^\| '+re.escape(k)+r'-([^ |]+) \|',b,re.M) if k!='P2' else re.findall(r'^\| (S[1-6]\.\d+) \|',b,re.M)
 learning=[st for st in x['stages'] if st['kind']=='distinct_types']
 runtime_types=[t for st in learning for t in st['types']]
 assert source_stages==[st['id'] for st in learning],(k,source_stages)
 assert set(source_types)==set(runtime_types),(k,source_types)
 comparison.append({'skill':k,'title':x['title'],'specRoutes':routes,'specLearningTypes':source_types,
                    'runtimeLearningStages':[{'id':st['id'],'title':st['title'],'types':st['types']} for st in learning],
                    'stageIdsMatchSpec':True,'typeIdsMatchSpec':True,
                    'learningStageCount':len(learning),'learningTypeCount':len(runtime_types),
                    'learningRowsRenderedByCurrentTimeline':len(paths[k]),
                    'fixedBatchStages':[st['id'] for st in x['stages'] if st['kind']=='fixed_batch']})
assert sum(x['learningTypeCount'] for x in comparison)==146
rows=[]
for x in comparison:
 stages=' → '.join(st['title']+f" ({len(st['types'])} kiểu)" for st in x['runtimeLearningStages'])
 hidden=x['learningStageCount']>x['learningRowsRenderedByCurrentTimeline']
 rows.append(f"| {x['title']} ({x['skill']}) | {stages} | {x['learningTypeCount']} | {x['learningRowsRenderedByCurrentTimeline']} | {'Gộp/che chặng trên timeline' if hidden else 'Số chặng hiển thị bằng cấu hình học'} |")
(R/'ALL-FORMS.md').write_text('''# Đối chiếu đủ29 dạng với spec sinh câu21/10

[Kết luận theo bốn ảnh](README.md)

So tĩnh đúng sourcebc4405d. **29/29 danh sách chặng học và ID kiểu khớp tài liệu sinh câu**; đây không phải xác nhận mọi predicate/timing/UI/hiệu quả học đã được kiểm lại. Tổng47chặng học/146kiểu. Cấu hình hiện có thêm2fixed_batch ởPhần trăm vàCăn, thành49chặng. Căn thêm√169/bộ8 theo quyết định23/10, không phải lỗi so với phạm vi7đề của spec cũ.

Cột số kiểu là tổng câu đúng độc lập tối thiểu để phủ tất cả kiểu từ trạng thái chưa có tín chỉ, nếu mỗi lần đều đúng. Không phải số lần thử cố định: sai/hỗ trợ cần thêm câu; guided có log/probe thì phần còn lại có thể ngắn hơn. Free chọn chặng cao chỉ đi từ chặng đó, không tự cấp tín chỉ chặng trước.

Cột timeline chỉ đếm hàng học theo branch khi hiển thị đủ metadata, chưa tính hàngtrộn/tốcđộ. Đó là lỗi gộp ởrenderer, không phải backend xóa chặng. Tám dạngA→B bị gộp còn1hàng: Cộng qua chục,Cộng hai số có nhớ,Cộng qua trăm,Trừ qua trăm,Nhân11,Thứ tự phép tính,Tìm số thiếu hai chữ số,Biểu thức có ngoặc. Phầntrăm/M5/P1cũng bị gộp nhiều chặng trongmột nhánh.

| Dạng | Các chặng học trong spec và backend | Tổng kiểu học | Hàng học trên timeline hiện tại | Kết luận |
| --- | --- | --- | --- | --- |
'''+ '\n'.join(rows)+'''

Nguồn: [spec sinh câu](../../sources/practice-approved/specs/sprint-practice-question-generation-spec-2026-10-21.md); [catalog đầy đủ](../practice-flow-review-2026-10-23/catalog.html); [renderer dòng10–12](../practice-flow-review-2026-10-23/code/src/training/PracticePath.tsx.html#L10).

18dạng có một chặng học trong cấu hình (gồmCăn có thêmcheckpoint riêng);8dạng có2chặng;Nhân25/5 có4chặng;10%/50%có3chặng;Phầntrăm có6chặng học. Không đồng nhất số lượng trên thành cùng một khuôncho mọi dạng.
''')
(R/'comparison.json').write_text(json.dumps({'commit':'bc4405d1dd522f24e727a9f6b682f7f3f6cd62d9','specSha256':hashlib.sha256(spec.read_bytes()).hexdigest(),'comparisonScope':'Static ordered learning-stage IDs and required type-ID sets only; no player data','forms':comparison},ensure_ascii=False,indent=2)+'\n')

# Improve ordinary prose spacing; identifiers in code and JSON stay unchanged.
fixes={'Ngày23/10/2026':'Ngày 23/10/2026','Nhân11':'Nhân 11','nhân11':'nhân 11','nhánh`main`':'nhánh `main`','hai kiểu':'hai kiểu',
 '4kiểu':'4 kiểu','3kiểu':'3 kiểu','2kiểu':'2 kiểu','1kiểu':'1 kiểu','6chặng':'6 chặng','3hàng':'3 hàng','1hàng':'1 hàng','1bước':'1 bước',
 '2–3câu':'2–3 câu','2–3kiểu':'2–3 kiểu','8câu':'8 câu','8/7hoặc':'8/7 hoặc','2/2hoặc':'2/2 hoặc','3/3hoặc':'3/3 hoặc',
 'F là':'F là','2tick':'2 tick','47chặng':'47 chặng','146kiểu':'146 kiểu','2fixed_batch':'2 fixed_batch','49chặng':'49 chặng',
 'kho8':'kho 8','400/144/112đề':'400/144/112 đề','656đềcanonical':'656 đề canonical','mộtđúng':'một đúng',
 'khônghứacâumớirồiquaycâucũ':'không hứa câu mới rồi quay câu cũ','khôngbắt':'không bắt','quyền bỏ hướngdẫn':'quyền bỏ hướng dẫn',
 'cóbằng chứng/cặp thử':'có bằng chứng/cặp thử','củaCodex':'của Codex','lời giải thích củaCodex':'lời giải thích của Codex',
 'testđúngcontract':'test đúng contract','chất lượnguserflow':'chất lượng userflow','sửaUIvừarồi':'sửa UI vừa rồi',
 'lỗi gomchặng':'lỗi gom chặng','triểnkhai':'triển khai','bảng năng lực/kiểu':'bảng năng lực/kiểu','chođủhìnhthức':'cho đủ hình thức',
 'là độ phủ':'là độ phủ','bản viết':'bản viết','trongmột':'trong một','đủ29':'đủ 29','ngoàiP2':'ngoài P2','củaP2':'của P2',
 'quota/chặng':'quota/chặng','chặngA':'chặng A','chặngB':'chặng B','kiểuA1':'kiểu A1','mất tiếnđộ':'mất tiến độ',
 'chỉ2':'chỉ 2','có2':'có 2','cần2':'cần 2','rồi2':'rồi 2','có1':'có 1','còn1':'còn 1','còn2':'còn 2','có3':'có 3','cần3':'cần 3',
 'toànbộjourney/máythậtđãpass':'toàn bộ journey/máy thật đã pass','đoạnđầu':'đoạn đầu','chặngdistinct_types':'chặng distinct_types',
 'hàngtrộn/tốcđộ':'hàng trộn/tốc độ','ởrenderer':'ở renderer','sourcebc4405d':'source bc4405d','học21/10':'học 21/10',
 'bộ8':'bộ 8','quyết định23/10':'quyết định 23/10','spec cũ':'spec cũ','checkpoint riêng':'checkpoint riêng',
 '18dạng':'18 dạng','8dạng':'8 dạng','2chặng':'2 chặng','4chặng':'4 chặng','3chặng':'3 chặng','Phầntrăm':'Phần trăm',
 'Nhân25/5':'Nhân 25/5','10%/50%có':'10%/50% có','tổng656':'tổng 656','cho28mã':'cho 28 mã','cảA':'cả A','toànđường':'toàn đường',
 'rõ trongspec':'rõ trong spec','ảnh16:15':'ảnh 16:15','trongA':'trong A','củaA':'của A','sangB':'sang B',
 'chưa được nối':'chưa được nối','tuyếnguided':'tuyến guided','codeUI':'code UI','dùngF':'dùng F','giữaUI':'giữa UI',
 'specpath':'spec path','thấyB':'thấy B','chạyB':'chạy B','mấtB':'mất B','đềnguồn':'đề nguồn','lạiđầu':'lại đầu',
 'đủ29dạng/146kiểu':'đủ 29 dạng/146 kiểu','Lượt nàykhông':'Lượt này không','tốcđộ':'tốc độ','nhậndiện':'nhận diện',
 'điểmvào':'điểm vào','ảnh1/4':'ảnh 1/4','ảnh1':'ảnh 1','mẫuA':'mẫu A','pool ít':'pool ít'}
for name in ['README.md','ALL-FORMS.md']:
 text=(R/name).read_text()
 fixes.update({'Spec§':'Spec §','spec§':'spec §','gộpF':'gộp F','hướng dẫnA':'hướng dẫn A','path5bước':'path 5 bước',
  'đếmUI':'đếm UI','đúngspec':'đúng spec','gombranch':'gom branch','luồngguided':'luồng guided','câuassisted':'câu assisted',
  'CÁCHNHẨM':'CÁCH NHẨM','primary“':'primary “','ngoàiđiểm':'ngoài điểm','từảnh':'từ ảnh','cósố':'có số',
  'củaviewport':'của viewport','testfocus':'test focus','audittoàn':'audit toàn','cheA/B':'che A/B','đườngtốc':'đường tốc',
  'ởmộtsốdạng':'ở một số dạng','bướccho':'bước cho','vàtest':'và test','thiếubenchmark':'thiếu benchmark',
  'dòngtimeline':'dòng timeline','bịrútgọn':'bị rút gọn','tự do mới':'tự do mới','vàoB':'vào B','thấy3':'thấy 3',
  'Phần trăm/M5/P1cũng':'Phần trăm/M5/P1 cũng','khuôncho':'khuôn cho','đổi nhãn thành“':'đổi nhãn thành “',
  'bằng câu“':'bằng câu “','Spec có6':'Spec có 6','29/29danh':'29/29 danh','dạngCăn':'dạng Căn',
  'điB':'đi B','cảA':'cả A','thấy3':'thấy 3','nhậnA':'nhận A','ảnh2':'ảnh 2','ảnh3':'ảnh 3','ảnh4':'ảnh 4',
  'hồ sơđã':'hồ sơ đã','spec này':'spec này','chặngdistinct_types':'chặng distinct_types'})
 for a,b in fixes.items():text=text.replace(a,b)
 text=re.sub(r'(\d)(chặng|kiểu|câu|mã|hàng|đề|dạng|bước|branch|tick|fixed_batch)',r'\1 \2',text)
 text=re.sub(r'\b(có|cần|còn|về|thành|gồm|tổng|mỗi|bộ|ảnh|Ảnh|rule|ngưỡng|ngoài|trước|sau|đường|Quyết định|quyết định)(?=\d)',r'\1 ',text)
 (R/name).write_text(text)

# Reuse only the old package's pure Markdown renderer functions, not its builder.
tree=ast.parse((F/'build_review.py').read_text())
namespace={'html':html,'re':re,'core_files':[],'doc_pages':{'README.md':'audit.html','ALL-FORMS.md':'all-forms.html'}}
for node in tree.body:
 if isinstance(node,ast.FunctionDef) and node.name in ['url','inline','slug','render_markdown']:
  exec(compile(ast.Module(body=[node],type_ignores=[]),'<review-renderer>','exec'),namespace)
css=next(ast.literal_eval(n.value) for n in tree.body if isinstance(n,ast.Assign) and any(isinstance(t,ast.Name) and t.id=='CSS' for t in n.targets))
for md,dest in namespace['doc_pages'].items():
 text=(R/md).read_text(); imgs=[]
 def save_image(m):
  imgs.append('<figure><img src="'+html.escape(m[2],quote=True)+'" alt="'+html.escape(m[1],quote=True)+'" style="width:100%;height:auto;border:1px solid #d9e0ea"><figcaption>'+html.escape(m[1])+'</figcaption></figure>')
  return 'AUDITIMAGE'+str(len(imgs)-1)+'END'
 text=re.sub(r'!\[([^\]]*)\]\(([^)]+)\)',save_image,text)
 body=namespace['render_markdown'](text)
 for i,img in enumerate(imgs):body=body.replace('<p>AUDITIMAGE'+str(i)+'END</p>',img)
 page='<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Đối chiếu rule và path Nhẩm Nhanh</title><style>'+css+'</style><header><strong>Nhẩm Nhanh · Đối chiếu rule/spec/code</strong><small>Bốn ảnh Huy gửi · bc4405d · chỉ audit, chưa sửa/deploy</small></header><nav><a href="audit.html">Theo từng ảnh &amp; nguyên nhân</a><a href="all-forms.html">Đủ29 dạng</a><a href="../practice-flow-review-2026-10-23/review.html">Bộ review code trước</a></nav><main>'+body+'</main></html>'
 (R/dest).write_text(page)

broken=[]
for name in ['audit.html','all-forms.html']:
 for target in re.findall(r'(?:href|src)="([^"]+)"',(R/name).read_text()):
  target=html.unescape(target).split('#')[0]
  if not target or re.match(r'^\w+:',target):continue
  if not (R/target).exists():broken.append(target)
assert not broken,broken
print(json.dumps({'comparedForms':len(comparison),'learningStages':sum(x['learningStageCount'] for x in comparison),'learningTypes':146,'allStageIdsAndTypeIdsMatchSpec':True,'collapsedLearningPaths':sum(x['learningStageCount']>x['learningRowsRenderedByCurrentTimeline'] for x in comparison),'brokenLinks':broken,'appCodeChanged':False,'deployed':False},ensure_ascii=False,indent=2))
