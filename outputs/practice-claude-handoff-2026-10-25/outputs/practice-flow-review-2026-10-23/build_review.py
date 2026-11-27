"""Build a local, immutable review package. Does not run or change application code."""
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
import hashlib, html, json, re, shutil, subprocess, sys, zipfile

ROOT = Path(__file__).resolve().parent
HUB = ROOT.parent.parent
SOURCE = ROOT / 'source'
RELEASE = Path('/private/tmp/nham-ui-staging-release-20261023')
COMMIT = 'bc4405d1dd522f24e727a9f6b682f7f3f6cd62d9'
assert subprocess.check_output(['git', '-C', str(RELEASE), 'rev-parse', 'HEAD'], text=True).strip() == COMMIT
assert not subprocess.check_output(['git', '-C', str(RELEASE), 'status', '--porcelain'], text=True).strip()
sys.dont_write_bytecode = True
sys.path.insert(0, str(SOURCE / 'scripts/training'))
from classify import TYPES, key, show

catalog = json.loads((SOURCE/'src/training/catalog.json').read_text())
paths = json.loads((SOURCE/'server/training-paths.json').read_text())
pools = json.loads((SOURCE/'server/training-content.json').read_text())
def esc(value):
    return str(value).replace('|', '\\|').replace('\n', '<br>')
def table(headers, rows):
    return '\n'.join(['| ' + ' | '.join(map(esc,headers)) + ' |', '| ' + ' | '.join('---' for _ in headers) + ' |'] + ['| ' + ' | '.join(map(esc,row)) + ' |' for row in rows])
def secs(ms):
    return f'{ms/1000:.5f}'.rstrip('0').rstrip('.').replace('.', ',')

counts = dict(forms=len(catalog), stages=sum(len(x['stages']) for x in catalog),
              learningTypes=sum(len(s['types']) for x in catalog for s in x['stages']),
              distinctStages=sum(s['kind']=='distinct_types' for x in catalog for s in x['stages']),
              mixedStages=sum(s['kind']=='fixed_batch' for x in catalog for s in x['stages']),
              speedForms=sum(x['benchmark'] is not None for x in catalog),
              speedScopes=sum(len(x.get('benchmarks', [])) for x in catalog),
              canonicalQuestions=sum(len({key(r) for rows in p.values() for r in rows}) for p in pools.values()),
              typeMemberships=sum(len(rows) for p in pools.values() for rows in p.values()))
assert (counts['forms'], counts['stages'], counts['learningTypes'], counts['speedForms'], counts['speedScopes']) == (29,49,146,27,78)

overview=[]
for item in catalog:
    b=item['benchmark']
    overview.append([item['id'], f"[{item['title']}](#dang-{item['id'].lower()})", item['group'],
                     ' → '.join(s['title'] for s in item['stages']),
                     sum(len(s['types']) for s in item['stages']),
                     f"{secs(b['targetMs'])}s · bậc{b.get('tier',4)}" if b else 'Chưa bật'])
out=['# Toàn bộ 29 dạng: path, kiểu câu, cặp thử, bộ tám câu',
     'Dữ liệu trích trực tiếp từ catalog/path/pool của commit `bc4405d`. Đây là cấu hình đang implement; không tự coi mọi cấu hình biên soạn đã được Huy duyệt chi tiết hoặc hiệu quả học đã được đo.',
     '[Về bản tổng hợp](REVIEW.md) · [Benchmark từng bậc](BENCHMARKS.md) · [Bản đồ code](CODE-MAP.md)',
     table(['Mã tra code','Tên dạng','Nhóm','Thứ tự path tự do','Số kiểu học','T speed mặc định tự do'], overview),
     f"Đếm từ pool: {counts['canonicalQuestions']:,} đề canonical khi tính riêng theo dạng; {counts['typeMemberships']:,} lượt thuộc kiểu. Số này không phải số người/ván, không khẳng định số đề còn mới của một hồ sơ.",
     '## Cách đọc cấu hình',
     'Các chặng distinct_types cần một câu mới tự làm đúng mỗi kiểu. Một kiểu không được thay bằng nhiều câu cùng kiểu khác. Chặng fixed_batch cần bộ8, ít nhất7 đúng. Chỉ dạng có chặng fixed_batch mới có bài trộn độ đúng trong path; blueprint speed tồn tại không tự tạo checkpoint đúng.',
     'Tự do đi theo thứ tự chặng bên dưới từ điểm tự chọn. Guided đưa nhánh chứa lỗi gần nhất lên trước, dùng tín chỉ/log/cặp thử; không sao chép điểm vào tự do. Probe cố định đã lộ sẽ được thay bằng câu cùng kiểu hợp lệ nếu có. Thiếu cặp mới không bị giả định hai fail.',
     'Predicate dùng ký hiệu tác giả: a/b là các toán hạng raw, u/v thường là hàng đơn vị, t/w hàng chục; H/h đếm thao tác chia đôi có giữ phần dư. Đọc `classify.py` và `domains.py` để có định nghĩa chính xác. Mã chỉ để đối chiếu nguồn, không phải copy UI cho người chơi.']
for item in catalog:
    skill=item['id']; b=item['benchmark']; type_defs={t['id']:t['text'] for t in TYPES[skill]}
    out.extend([f"## Dạng {skill}: {item['title']}", f"Nhóm: {item['group']}. Ví dụ toàn dạng: **{item['example']['q']} = {item['example']['a']}**.",
                f"Nguồn: [catalog](code/src/training/catalog.json.html), [miền toán](code/scripts/training/domains.py.html), [phân loại kiểu](code/scripts/training/classify.py.html), [nhánh/cặp thử](code/server/training-paths.json.html).",
                '### Path và điều kiện qua'])
    out.append(table(['Bước','Mã chặng','Tên','Ví dụ chuẩn bị','Cách nhẩm','Điều kiện'],
        [[i+1,s['id'],s['title'],f"{s['example']['q']} = {s['example']['a']}",s['method'],
          'Trọn bộ8; ≥7 đúng độc lập' if s['kind']=='fixed_batch' else f"Đủ {len(s['types'])} kiểu: {', '.join(s['types'])}"] for i,s in enumerate(item['stages'])]))
    out.append('### Toàn bộ kiểu cần làm được')
    rows=[]
    for s in item['stages']:
        for t in s['types']:
            samples=pools[skill][t]
            rows.append([s['title'],t,type_defs[t],len(samples),show(samples[0]) if samples else '—'])
    out.append(table(['Chặng','Mã kiểu','Phân lớp nội dung chính xác','Đề trong pool kiểu','Một ví dụ từ pool'],rows))
    out.append('### Nhánh và cặp thử guided')
    rows=[]
    for branch in paths[skill]:
        rows.append([branch['id'], ' → '.join(branch['stages']), branch['guide'],
                     ' ; '.join(f"{show(p['raw'])} [{p['type']}]" for p in branch['probes'])])
    out.append(table(['Nhánh','Chặng theo thứ tự nhánh','Hướng dẫn nhánh','Hai câu thử cấu hình'],rows))
    out.append('### Bộ tám câu toàn dạng')
    out.append(table(['Vị trí slot cấu hình','Kiểu được phép chọn'], [[i+1,' hoặc '.join(slot)] for i,slot in enumerate(item['speedBlueprint'])]))
    if skill=='P2':
        out.append('P2 dùng đúng thứ tự8 slot này; không shuffle toàn bộ câu. Có chặn hai câu25%/75% cùng N liền kề. Cơ cấu3/3/2. Đây cũng là blueprint chặng trộn.')
    elif skill=='C8':
        out.append('C8 shuffle8 kiểu bằng seed rồi chọn đề random trong từng kiểu: A1:A2:B1:B2=1:2:1:4. Đây là bộ speed; path đúng không có mixed stage riêng.')
    else:
        out.append('Engine shuffle các lựa chọn kiểu trong mỗi slot, chọn đề mới, rồi shuffle thứ tự8 câu. Đây là blueprint speed; chỉ dùng cho checkpoint đúng nếu path có fixed_batch riêng.')
    if b:
        out.append(f"Speed tự do: **T≤{secs(b['targetMs'])}s/câu đúng; ≥7/8 đúng độc lập; timing hợp lệ**. Tham khảo Nước Rút bậc{b.get('tier',4)}; {'tạm thời' if b['provisional'] else 'đủ ngưỡng mẫu cấu hình'}. Scope `{b['scope']}`. Guided không mặc định lấy scope này nếu người chơi ở bậc khác; xem bảng benchmark.")
    else:
        out.append('**Chưa bật speed:** '+item.get('speedUnavailable','Thiếu cấu hình tương thích.'))
    if skill=='S2':
        out.append('**Ca cần review:** miền chỉ8 đề. Học/xem trước làm thiếu8 đề mới cho mixed trong24h; vào mixed trực tiếp chưa lộ đề có thể chạy, không chứng minh tuyến A→mixed chạy thông suốt.')
(ROOT/'CATALOG.md').write_text('\n\n'.join(out)+'\n')

bs=['# Tất cả benchmark được khai báo trong bản staging',
    '[Về review](REVIEW.md) · [29 path](CATALOG.md)',
    'Trích nguyên giá trị config ở commit bc4405d; không query/tính lại dữ liệu production. Đơn vị trong bảng là giây/câu đúng. Scope ghi sprint-mastery-v3 là bối cảnh Nước Rút/mastery version, không phải chuẩn Cháy Não. Free dùng benchmark mặc định cố định của dạng; guided chọn đúng bậc, thiếu thì không fallback.',
    'B là benchmark thô; T là đích làm tròn lên10ms. Mean kết quả giữ độ chính xác gốc khi so T. 78 scope/27 dạng; S2 và X1 chưa có scope. Cỡ mẫu là hồ sơ owner và câu đúng của cohort, không phải số người duy nhất đã được xác minh.',
    '## Bảng đầy đủ']
rows=[]
for x in catalog:
    for b in x.get('benchmarks',[]):
        rows.append([x['title']+' ('+x['id']+')',b.get('tier',4),'Có' if b==x['benchmark'] else '',
                     secs(b['rawBenchmarkMs']),secs(b['targetMs']),b['profiles'],b['correctQuestions'],
                     'Tạm thời' if b['provisional'] else 'Đủ mẫu',b['scope'],b['snapshotAt'],b['source']])
bs.append(table(['Dạng','Bậc','Default free','B thô(s)','T(s)','Hồ sơ','Câu đúng','Mẫu','Scope','Snapshot nguồn','File aggregate'],rows))
bs.append('## ID, phiên bản và hash đầy đủ')
for x in catalog:
    if not x.get('benchmarks'):continue
    bs.append(f"### {x['title']} ({x['id']})")
    bs.append(table(['Bậc','ID','Version','Blueprint','Source SHA-256'],[[b.get('tier',4),b['id'],b['version'],b['blueprint'],b['sourceHash']] for b in x['benchmarks']]))
bs.extend(['## Giới hạn của benchmark',
           'Mốc3,34/3,67 của P2/C8 bậc4 lấy từ snapshot lịch sử21/10; các scope mới nguồn23/10 có mốc riêng. Không chép T của hai dạng mẫu sang dạng khác. Mốc trong game chuyển sang mix luyện hiện là tham khảo; chưa có bằng chứng đo hiệu quả học hoặc độ chính xác toàn dân số.',
           'Phương pháp/điều kiện mẫu: [TRAINING_SPEED_CONFIG](code/docs/TRAINING_SPEED_CONFIG.md.html), [calibrate.py](code/scripts/training/calibrate.py.html), [calibration_math.py](code/scripts/training/calibration_math.py.html). FileJSON nguyên: [catalog](source/src/training/catalog.json), [benchmarks-calibrated](source/scripts/training/benchmarks-calibrated.json), [benchmarks](source/scripts/training/benchmarks.json).'])
(ROOT/'BENCHMARKS.md').write_text('\n\n'.join(bs)+'\n')

spec_sources=[
 ('docs/product/practice.md','hub-practice.md'),
 ('docs/design/README.md','hub-design.md'),
 ('docs/decisions/2026-10-23-practice-eight-question-batches.md','decision-eight-questions.md'),
 ('docs/decisions/2026-10-23-practice-continuous-player-flow.md','decision-continuous-flow.md'),
 ('docs/decisions/2026-10-23-practice-shared-mechanism.md','decision-shared-mechanism.md'),
 ('docs/decisions/2026-10-23-square-root-eight-targets.md','decision-root169.md'),
 ('sources/practice-approved/00-START-HERE.md','00-START-HERE.md'),
 ('sources/practice-approved/01-LATEST-DECISIONS.md','01-LATEST-DECISIONS.md'),
 ('sources/practice-approved/02-FREE-PRACTICE.md','02-FREE-PRACTICE.md'),
 ('sources/practice-approved/specs/sprint-practice-direction-spec-2026-10-21.md','sprint-direction-spec.md'),
 ('sources/practice-approved/specs/sprint-practice-learning-path-proposal-2026-10-21.md','shared-path-spec.md'),
 ('sources/practice-approved/specs/percentage-practice-path-spec-2026-10-21.md','percentage-path-spec.md'),
]
copied=[]
for src,dst in spec_sources:
    p=HUB/src
    if p.exists():
        shutil.copy2(p,ROOT/'specs'/dst)
        copied.append([f'[{dst}](specs/{dst})',src,hashlib.sha256(p.read_bytes()).hexdigest()])
    else:raise FileNotFoundError(src)
for name in ['release.md','deployment.json','http.json']:
    shutil.copy2(HUB/'outputs/staging-ui-2026-10-23'/name,ROOT/'evidence'/name)
shutil.copy2(SOURCE/'design-qa.md',ROOT/'evidence/design-qa.md')
sources=['# Nguồn, phiên bản, phần đã chốt và lịch sử',
         '[Về review](REVIEW.md)',
         'Quyết định mới nhất của Huy đúng phạm vi → tài liệu chuyên đề hiện hành → source đúng commit cho hành vi đã implement → evidence riêng để xác nhận deploy. Snapshot cũ giữ nguyên; không sửa nguồn cũ thành rule mới.',
         '## Các thay đổi phải đọc đè lên snapshot cũ',
         table(['Chủ đề','Nguồn/ý định hiện hành','Không dùng nhầm'],[
          ['Bộ trộn/speed','Huy23/10: mọi bộ mới8 câu,≥7 đúng','P2 12/11 trong handoff22/10 chỉ còn lịch sử; phiên đã bắt đầu giữ contract cũ'],
          ['Chung cơ chế','P2/C8 làm mẫu cho mọi dạng; config nội dung/T theo từng dạng','Không lấy ngưỡng giây hoặc số chặng P2/C8 áp tất cả'],
          ['Tự do','Không log/M/probe chọn entry; cùng cấu trúc path từ chặng tự chọn','Không kéo tự do vào xếp trình độ hoặc cấp tín chỉ từ game'],
          ['Liên tục','Một session qua các bước sau entry, chọn hồ sơ chỉ giả lập','Không xem bảng expected là màn hub user hoặc quay catalog mỗi chặng'],
          ['Căn','Thêm√169 đủ8 đề; chưa có T tốc độ miền mới','Không dùng benchmark6–12 để chứng nhận miền6–13'],
          ['UI','Chat Continue sprint practice UI design + refined handoff + comments32–41','Tông màu/component giống chưa có nghĩa layout nghiệm thu'],
          ['Cháy Não','Luồng riêng đang xây ở chat khác','Không nhập Draft/ngưỡng0,05/Wilson vào policy Sprint releasebc4405d'],
         ]),
         '## Bản sao tài liệu đã dùng để lập review',
         'Các bản sao giữ nguyên nội dung, kể cả link tương đối lịch sử có thể không chạy ngoài hub. Những link đó không phải link điều hướng chính của bộ review. Hash dưới đây giúp phân biệt snapshot. Review và các phụ lục mới là chỉ mục đọc bản triển khai hiện tại.',
         table(['Bản sao trong gói','Đường dẫn trong hub','SHA-256'],copied),
         '## Nguồn UI đã chỉ định',
         'Chat **Continue sprint practice UI design**, ID01a15fbb-8c25-7d33-bd72-3a66e764a094, đã được đọc bằng read_thread ở vòng thực hiện trước. Refine cuối:01a16332-7d12-73e2-ac0a-64508459a730; handoff:01a16336-d9db-7e33-8ceb-26c2e15bc55f. Refined free là nguồn mới, comments32–41 bổ sung guided. Không coi source screenshot cũ có12/11 là thay quyết định8/7 mới.',
         table(['Tài sản','Vị trí nguồn'],[
          ['Figma local refined','/Users/danghuy/Documents/Codex/2026-10-22/em/outputs/nham-free-practice-refined-handoff.fig'],
          ['Review flow free','/Users/danghuy/Documents/Codex/2026-10-22/em/outputs/nham-free-practice-shared-flow.html'],
          ['Guided comments32–41','/Users/danghuy/Documents/Codex/2026-10-22/em/outputs/nham-comments-32-41-review.html'],
          ['Guided hub/teach/path','/Users/danghuy/Documents/Codex/2026-10-22/em/outputs/nham-comments-32-41-renders/desktop-02.png, desktop-04.png, desktop-22.png'],
          ['Figma cloud đã dẫn','https://www.figma.com/design/gOYhpJe7smO4AX73qEY835/'],
         ]),
         'Bộ code có đầy đủ assets runtime; không đóng lại toàn bộ file Figma/export74state. Nguồn UI lớn giữ ở đường dẫn gốc trên máy. Không dùng ảnh QA trung gian như ảnh chứng minh runtime cuối đã khớp.',
         '## Tài liệu lịch sử còn trong repository',
         '`source/docs/PRACTICE_STAGING.md` có các đoạn cũ nói48chặng/27dạng thiếu speed/P2đặc lệ. `source/docs/TRAINING_PATH_EXPERIENCE.md` và `TRAINING_SPEED_CONFIG.md`, configJSON và engine ởbc4405d là mô tả gần hơn, nhưng code/nguồn quyết định vẫn cần đối chiếu. Không chỉnh README cũ trong lượt chỉ tổng hợp này.',
         '## Giới hạn độ phủ',
         'Bộ này tổng hợp hành vi sourcebc4405d và các nguồn chuyên đề đã chỉ định, không tuyên bố đã đọc lại từng lượt của mọi conversation lịch sử. Những điểm chưa khớp được giữ thành điểm review; không nâng lời đề xuất cũ của trợ lý thành quyết định Huy. Evidence release cũ được sao nguyên; kiểm tra source/link/hash hiện tại không thay thế vòng QA mới.',
         '## Dữ liệu riêng không đóng gói',
         'Không có production snapshot, rawSQLite,10hồ sơ thật/histories chi tiết, IDmapping, password,cookie,token,node_modules hoặc.git. Chỉ toàn bộ trackedsource và aggregate config đã có trong repo. Các đường dẫn nguồn nội bộ dùng để truy vết; gói này được tạo cục bộ, không publish ra dịch vụ khác.']
(ROOT/'SOURCES.md').write_text('\n\n'.join(sources)+'\n')

core_files=[
 'App.tsx','src/training/TrainingScreen.tsx','src/training/PracticePresentation.tsx',
 'src/training/PracticePath.tsx','src/training/GuidedPracticeLesson.tsx','src/training/SuggestionEvidence.tsx',
 'src/training/TrainingFixtures.tsx','src/training/pathFlow.ts','src/training/types.ts','src/training/batchPolicy.ts',
 'server/trainingEngine.ts','server/training.ts','server/trainingFixtures.ts','server/accounts.ts','server/deleteAccount.ts',
 'src/components/QuestionBoard.tsx','src/components/NumPad.tsx','src/components/PlaySurface.tsx',
 'src/engine/input.ts','src/engine/inputGuard.ts','src/account/api.ts','src/net/serverUrl.ts',
 'server/training-paths.json','src/training/catalog.json',
 'scripts/training/domains.py','scripts/training/classify.py','scripts/training/branches.py','scripts/training/blueprints.py',
 'scripts/training/build.py','scripts/training/calibrate.py','scripts/training/calibration_math.py',
 'scripts/training/benchmarks.json','scripts/training/benchmarks-calibrated.json','scripts/training/fixture-oracle.py',
 'docs/TRAINING_PATH_EXPERIENCE.md','docs/TRAINING_SPEED_CONFIG.md','docs/PRACTICE_STAGING.md',
 'server/trainingtest.ts','server/trainingflowtest.ts','server/trainingnettest.ts','server/trainingfixturetest.ts',
 'server/trainingexplanationtest.ts','server/Dockerfile.staging','server/stagingWeb.ts',
 'server/databasePath.ts','server/boot.ts','server/package.json','package.json',
]
functions={
 'server/trainingEngine.ts':['benchmarkForTier','unpack','representations','canonical','solution','rank','candidates','choose','pickAny','batch','minimumCorrect','expose','sessionKey','enablePath','freePathNext','start','result','finish','command','view','guidedNext'],
 'server/training.ts':['initTraining','recordTrainingGame','findQuestion','recommendations','trainingRequest','recordTrainingPartial','claimTraining'],
 'server/trainingFixtures.ts':['initTrainingFixtures','fixtureImportAuthorized','fixtureComparison','importTrainingFixtures','fixtureContext','fixtureTraining','selectTrainingFixture','fixtureAudit'],
 'src/training/TrainingScreen.tsx':['Progress','TrainingScreen','send','act','load','selectFixture','answer','press','start','exit','choose','chooseSuggestion','showPreview'],
}
responsibility={
 'benchmarkForTier':'Đúng scope dạng/bậc/version', 'unpack':'Prompt/đáp án từ raw', 'representations':'Biểu diễn phép giao hoán',
 'canonical':'Khử trùng đề thực chất', 'solution':'Tất cả lời giải/trung gian', 'rank':'Xếp mức dễ trong kiểu',
 'candidates':'Pool theo dạng/kiểu', 'choose':'Đề mới,24h,seed,mức dễ', 'pickAny':'Chọn đề từ các kiểu thay thế',
 'batch':'Tạo đủ bộ8/P2legacy; cơ cấu/shuffle', 'minimumCorrect':'Ngưỡng khóa theo phiên', 'expose':'Đánh dấu đề đã lộ',
 'sessionKey':'Khóa lưu/resume theo nguồn/entry', 'enablePath':'Khóa metadata flowVersion2', 'freePathNext':'Tiếp tục cùng session ở path tự do',
 'start':'Khởi tạo/resume,benchmark,credits,route', 'result':'Độ đúng/mean/timing/outcome/mốc', 'finish':'Lưu completion/mốc/kết quả chặng',
 'command':'Mọi chuyển state và kiểm session/revision/câu', 'view':'DTO UI/path/progress/feedback/help', 'guidedNext':'Chọn điểm vào,probe,học,nhánh/checkpoint',
 'initTraining':'Schema staging', 'recordTrainingGame':'Lưu evidence game/ticket theo owner', 'findQuestion':'Nhận diện prompt về dạng/kiểu/canonical',
 'recommendations':'Cửa sổ5,nguồn bổ sung,điểm ngân sách,top2,giải thích', 'trainingRequest':'Transaction,idempotency,preview,start/command,persistence',
 'recordTrainingPartial':'Xác minh ván dở bằng ticket/replay', 'claimTraining':'Chuyển guest→account',
 'initTrainingFixtures':'Schema pack/case/generation/reset', 'fixtureImportAuthorized':'Khóa import staging',
 'fixtureComparison':'So subset expected', 'importTrainingFixtures':'Import allowlist12case một lần,khử danh/transaction',
 'fixtureContext':'Owner ảo/clock fixed/case metadata', 'fixtureTraining':'Wrapperowner/case/generation/fixedclock/explanation',
 'selectTrainingFixture':'Chuyển case hoặc backup/reset riêng case', 'fixtureAudit':'Viewer lịch sử',
 'Progress':'Progress kiểu/bộ và path modal', 'TrainingScreen':'4pagehub/catalog/setup/play và các phase',
 'send':'Pending exactbody/khóa gửi/lỗi', 'act':'RequestID/revision/flowVersion2', 'load':'Hub/current/saved/restore',
 'selectFixture':'UI đổi/reset case và dọn pending', 'answer':'Submit/timer/inputstamp', 'press':'Tự submit đủ chữ số',
 'exit':'Leave/lưu phiên và chuyển màn', 'chooseSuggestion':'Vào guided trực tiếp', 'showPreview':'Xem ví dụ chuẩn bị',
}
cm=['# Bản đồ code và hợp đồng kỹ thuật',
    '[Về review](REVIEW.md) · [Source ZIP](nham-practice-bc4405d-source.zip) · [Duyệt code có số dòng](code/index.html)',
    'Mọi link dưới đây mở bản đóng băng commitbc4405d, có số dòng. File nguyên trong source/; không trỏ vào working tree đang đổi của chat khác.',
    '## Hàm quyết định hành vi']
for file,names in functions.items():
    lines=(SOURCE/file).read_text().splitlines(); rows=[]
    for name in names:
        pat=re.compile(r'\b(?:function\s+'+re.escape(name)+r'\s*\(|(?:const|let)\s+'+re.escape(name)+r'\s*=)')
        found=next((i for i,l in enumerate(lines,1) if pat.search(l)),None)
        if not found:raise ValueError((file,name))
        rows.append([f'[{name}](code/{file}.html#L{found})',found,responsibility.get(name,'Điều phối UI')])
    cm.extend([f'### {file}',table(['Hàm','Dòng','Trách nhiệm'],rows)])
cm.extend(['## File UI, config, API, kiểm thử và phát hành',
           table(['File nguyên','Bản đọc có số dòng'],[[f'[{f}](source/{f})',f'[Đọc code](code/{f}.html)'] for f in core_files]),
           'Pool đầy đủ [training-content.json](source/server/training-content.json) có trong source/ZIP; dùng CATALOG để đọc theo dạng thay vì mở file lớn một lần.',
           '## Dữ liệu bắt buộc của một session',
           '`id/revision/source/skill/stage/mode/contentVersion/phase`; `types/completed/questions/index/rows`; `benchmark/batchPolicy/batchSlots/confirmationStage`; `flow(entry,goal,stages,completed,results)`; `route(branches,entered,skipped,probes,probeIndex,phase,credits,evidence)`; `milestones/passed/seed/question/result`. Xem types DTO và interfaceSession/Owner trong engine cho cấu trúc đầy đủ.',
           '## Trình tự request',
           'UI act → send/pending → account api cùng origin → accounts routing/identity → fixture wrapper (nếu có) → trainingRequest transaction → engine start/command → owner/result/cache persisted → DTO view → accept render → effectpresent/next. Engine không nhận điểm/tick từ UI để tự cộng.',
           '## Bằng chứng kiểm thử',
           'Test source giúp đọc hợp đồng đã kiểm, không là bằng chứng toàn bộ UX đã đúng. trainingtest/flow/net/fixture/explanation phân biệt test engine,HTTP,case isolation và lý do. Reports release xác định bộ đã chạy trên đúng commit. Lượt tổng hợp không chạy lại game tests hoặc thêm test mirror code.'])
(ROOT/'CODE-MAP.md').write_text('\n\n'.join(cm)+'\n')

CSS='''
:root{color-scheme:light;font-family:system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#1d2b4d;background:#f3f5f9;line-height:1.7}
*{box-sizing:border-box}body{margin:0}header{background:#1d2b4d;color:white;padding:22px 30px}header a{color:#ffe862}header small{display:block;color:#c7d2e4}nav{position:sticky;top:0;background:#fffdf1;border-bottom:1px solid #ddd5ae;padding:12px 24px;display:flex;gap:20px;flex-wrap:wrap;z-index:5}
main{max-width:1180px;margin:auto;padding:30px;background:white;min-height:80vh}a{color:#164ead;text-decoration:underline;text-underline-offset:3px}a:hover{color:#8c4f00}h1{font-size:34px;line-height:1.25}h2{font-size:26px;border-top:1px solid #dce2ec;padding-top:30px;margin-top:42px;scroll-margin-top:96px}h3{font-size:20px;margin-top:28px;scroll-margin-top:96px}p{margin:14px 0}li{margin:8px 0}.table-wrap{overflow:auto;margin:18px 0}table{border-collapse:collapse;width:100%;font-size:14px}th{background:#fff5c7;text-align:left}th,td{border:1px solid #d9e0ea;padding:10px 12px;vertical-align:top;min-width:90px}code{background:#eef1f6;padding:2px 5px;border-radius:4px;font-size:0.9em;overflow-wrap:anywhere}pre{overflow:auto;background:#eef1f6;padding:18px;line-height:1.5}pre code{padding:0;white-space:pre}.toc{background:#f3f6fb;padding:18px 24px;border-radius:12px;margin:24px 0}.toc a{display:block;margin:4px 0}.tag{background:#ffe862;color:#1d2b4d;padding:3px 8px;border-radius:4px;font-size:13px}.code-lines{font:13px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace;overflow:auto;white-space:pre}.code-line{display:block;min-height:21px;scroll-margin-top:100px}.code-line:target{background:#fff0a8}.ln{display:inline-block;min-width:56px;text-align:right;padding-right:14px;color:#718098;text-decoration:none;user-select:none}.code-body{padding:20px;max-width:none}.code-body code{background:none;padding:0}footer{padding:22px 30px;text-align:center;color:#56637b}input{font:inherit;padding:10px;border:1px solid #9ba7b9;border-radius:8px;width:100%;max-width:600px}
@media(max-width:700px){main{padding:18px}h1{font-size:28px}h2{font-size:23px}nav{gap:12px;padding:10px 14px;font-size:13px}header{padding:18px}td,th{padding:8px}}
@media print{nav,.toc,header small{display:none}header{background:white;color:#1d2b4d;padding:0}main{max-width:none;padding:0}h2{break-before:auto}table{font-size:11px}a{color:inherit}}
'''
def page(title,body,prefix='',code=False):
    return f'''<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{html.escape(title)}</title><style>{CSS}</style><header><span class="tag">CHỈ TỔNG HỢP · bc4405d</span><small>Nhẩm Nhanh · staging · 23/10/2026 · chưa nghiệm thu UI</small></header><nav><a href="{prefix}review.html">Luồng &amp; logic</a><a href="{prefix}catalog.html">29 dạng</a><a href="{prefix}benchmarks.html">78 benchmark</a><a href="{prefix}code-map.html">Bản đồ code</a><a href="{prefix}sources.html">Nguồn</a><a href="{prefix}code/index.html">Đọc code</a><a href="{prefix}nham-practice-bc4405d-source.zip">Source ZIP</a></nav><main{' class="code-body"' if code else ''}>{body}</main><footer>Bản review cục bộ. Code/config đóng băng; không thay đổi staging hoặc production.</footer></html>'''

doc_pages={'REVIEW.md':'review.html','CATALOG.md':'catalog.html','BENCHMARKS.md':'benchmarks.html','CODE-MAP.md':'code-map.html','SOURCES.md':'sources.html'}
def url(value):
    if value in doc_pages:return doc_pages[value]
    if value.startswith('source/'):
        f=value[len('source/'):]
        if f in core_files:return 'code/'+f+'.html'
    return value
def inline(s):
    tokens=[]
    def hold(v):
        tokens.append(v);return f'\x01{len(tokens)-1}\x02'
    s=re.sub(r'`([^`]+)`',lambda m:hold('<code>'+html.escape(m[1])+'</code>'),s)
    s=re.sub(r'\[([^\]]+)\]\(([^)]+)\)',lambda m:hold('<a href="'+html.escape(url(m[2]),quote=True)+'">'+html.escape(m[1])+'</a>'),s)
    s=html.escape(s).replace('&lt;br&gt;','<br>')
    s=re.sub(r'\*\*([^*]+)\*\*',r'<strong>\1</strong>',s)
    s=s.replace('\\|','|')
    return re.sub(r'\x01(\d+)\x02',lambda m:tokens[int(m[1])],s)
def slug(s):
    if s.startswith('Dạng '):return 'dang-'+s.split(':')[0].split()[-1].lower()
    return re.sub(r'[^\w\-]+','-',s.lower()).strip('-')
def render_markdown(text):
    lines=text.splitlines(); out=[]; toc=[]; i=0
    while i<len(lines):
        line=lines[i]
        if not line.strip():i+=1;continue
        if line.startswith('```'):
            block=[];i+=1
            while i<len(lines) and not lines[i].startswith('```'):block.append(lines[i]);i+=1
            out.append('<pre><code>'+html.escape('\n'.join(block))+'</code></pre>');i+=1;continue
        if line.startswith('#'):
            n=len(line)-len(line.lstrip('#'));title=line[n:].strip();anchor=slug(title)
            out.append(f'<h{n} id="{anchor}">{inline(title)}</h{n}>')
            if n==2:toc.append((anchor,title))
            i+=1;continue
        if line.startswith('|'):
            rows=[]
            while i<len(lines) and lines[i].startswith('|'):
                rows.append([x.strip().replace('\\|','|') for x in re.split(r'(?<!\\)\|',lines[i].strip().strip('|'))]);i+=1
            if len(rows)>1 and all(re.fullmatch('[-: ]+',c) for c in rows[1]):rows.pop(1)
            out.append('<div class="table-wrap"><table><thead><tr>'+''.join('<th>'+inline(c)+'</th>' for c in rows[0])+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+inline(c)+'</td>' for c in r)+'</tr>' for r in rows[1:])+'</tbody></table></div>');continue
        list_match=re.match(r'^(- |\d+\. )',line)
        if list_match:
            ordered=line[0].isdigit();tag='ol' if ordered else 'ul';items=[]
            while i<len(lines):
                m=re.match(r'^(\d+\. |[-] )(.*)',lines[i])
                if not m or m[1][0].isdigit()!=ordered:break
                items.append('<li>'+inline(m[2])+'</li>');i+=1
            out.append('<'+tag+'>'+''.join(items)+'</'+tag+'>');continue
        para=[line];i+=1
        while i<len(lines) and lines[i].strip() and not re.match(r'^(#|\||```|- |\d+\. )',lines[i]):para.append(lines[i]);i+=1
        out.append('<p>'+inline(' '.join(para))+'</p>')
    if toc:
        out.insert(2,'<div class="toc"><strong>Mục lục</strong>'+''.join('<a href="#'+a+'">'+html.escape(t)+'</a>' for a,t in toc)+'</div>')
    return ''.join(out)
for md,filename in doc_pages.items():
    text=(ROOT/md).read_text();(ROOT/filename).write_text(page(text.splitlines()[0].lstrip('# '),render_markdown(text)))

code_rows=[]
for f in core_files:
    p=SOURCE/f
    if not p.exists():raise FileNotFoundError(f)
    lines=p.read_text().splitlines();dest=ROOT/'code'/(f+'.html');dest.parent.mkdir(parents=True,exist_ok=True)
    prefix='../'*(len(Path(f).parts))
    body='<h1>'+html.escape(f)+'</h1><p>Commit '+COMMIT+' · '+str(len(lines))+' dòng · <a href="'+prefix+'source/'+f+'">File nguyên</a></p><div class="code-lines">'+''.join(f'<span class="code-line" id="L{i}"><a class="ln" href="#L{i}">{i}</a>{html.escape(l)}</span>' for i,l in enumerate(lines,1))+'</div>'
    dest.write_text(page(f,body,prefix,code=True));code_rows.append((f,len(lines)))
index='<h1>Đọc code theo file</h1><p>Tất cả file dưới đây có số dòng và là bản đóng băng bc4405d. Source ZIP còn chứa đầy đủ các file khác trong repository.</p><input id="q" placeholder="Lọc tên file…" aria-label="Lọc tên file"><ul id="files">'+''.join('<li><a href="'+html.escape(f)+'.html">'+html.escape(f)+'</a> · '+str(n)+' dòng</li>' for f,n in code_rows)+'</ul><script>document.getElementById("q").oninput=function(){let q=this.value.toLowerCase();document.querySelectorAll("#files li").forEach(x=>x.hidden=!x.textContent.toLowerCase().includes(q))}</script>'
(ROOT/'code/index.html').write_text(page('Mã nguồn',index,'../'))

files=[]
tracked=subprocess.check_output(['git','-C',str(RELEASE),'ls-files','-z']).decode().split('\0')
for name in filter(None,tracked):
    p=SOURCE/name
    actual=p.read_bytes();expected=subprocess.check_output(['git','-C',str(RELEASE),'show',COMMIT+':'+name])
    if actual!=expected:raise AssertionError('Source differs: '+name)
    files.append({'path':name,'bytes':len(actual),'sha256':hashlib.sha256(actual).hexdigest()})
archive=ROOT/'nham-practice-bc4405d-source.zip'
manifest={'createdAtVN':datetime.now(ZoneInfo('Asia/Ho_Chi_Minh')).isoformat(),
          'purpose':'Local code/flow consolidation only; no code change or deployment',
          'commit':COMMIT,'branch':'codex/practice-staging-20261022',
          'repository':'https://github.com/vuaquochuy-ops/nham-nhanh-giai-doan-1',
          'releaseCheckout':str(RELEASE),'counts':counts,'sourceFileCount':len(files),
          'sourceBytes':sum(x['bytes'] for x in files),'sourceZipSha256':hashlib.sha256(archive.read_bytes()).hexdigest(),
          'sourceFiles':files,'copiedSpecCount':len(copied),
          'excluded':['.git','node_modules','runtime DB','production snapshots','private fixture histories','passwords','cookies','tokens'],
          'limitations':['Visual QA pending','Fixture correctness conformance is not recommendation efficacy','No fresh player analysis']}
(ROOT/'MANIFEST.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')

# Validate package-owned navigation, source links and code line anchors.
broken=[];checked=0
for p in [ROOT/f for f in doc_pages.values()]+list((ROOT/'code').rglob('*.html')):
    data=p.read_text()
    ids=set(re.findall(r'\bid="([^"]+)"',data))
    for href in re.findall(r'href="([^"]+)"',data):
        href=html.unescape(href)
        if re.match(r'^[a-z]+:',href):continue
        target,_,anchor=href.partition('#');q=(p.parent/target).resolve() if target else p
        checked+=1
        if not q.exists():broken.append((str(p.relative_to(ROOT)),href,'missing'))
        elif anchor and q.suffix=='.html' and anchor not in (ids if q==p else set(re.findall(r'\bid="([^"]+)"',q.read_text()))):broken.append((str(p.relative_to(ROOT)),href,'anchor'))
assert not broken,broken[:30]
with zipfile.ZipFile(archive) as z:
    assert z.testzip() is None
    assert len(z.namelist())-sum(n.endswith('/') for n in z.namelist())==len(files)
(ROOT/'VALIDATION.json').write_text(json.dumps({'sourceMatchesCommit':True,'sourceFileCount':len(files),'sourceZipIntegrity':'pass','localNavigationLinksChecked':checked,'brokenLinks':broken,'counts':counts,'applicationTestsRunThisTask':False,'applicationCodeChanged':False,'deployedThisTask':False,'playerDataReadThisTask':False},ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'files':len(files),'counts':counts,'links':checked,'output':str(ROOT)},ensure_ascii=False,indent=2))
