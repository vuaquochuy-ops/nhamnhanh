"""Build an editorial rollout checklist, never a production course configuration."""
import json
from pathlib import Path
from collections import Counter
ROOT=Path(__file__).resolve().parents[2]
HERE=Path(__file__).resolve().parent
SRC=ROOT/'outputs/practice-curriculum-review-2026-10-24'
curr=json.loads((SRC/'curriculum.json').read_text())
groups={x['id']:x for x in json.loads((SRC/'learning-groups.json').read_text())['units']}
names={'recall':'Nhớ','procedure':'Quy trình','construct':'Nhận diện','coordinate':'Phối hợp'}
primitives={'recall':'Gợi nhớ → gọi lại kết quả','procedure':'Giữ các phần và ghép kết quả','construct':'Tự chọn quan hệ/mốc → dựng lời giải','coordinate':'Chọn cụm hợp lệ → thay tại chỗ'}
notes={
'C1':'Chọn hướng chính: nhớ tổng hay học bù10; không vô tình biến bài nhớ thành đường nhận diện dài.',
'C2':'Giữ phần chục ở lại, chỉ thay phần đơn vị; bài ngắn thao tác không cần năm mức giả.',
'C3':'Phải tự tìm chục tiếp theo, số còn thiếu và phần còn lại; không chỉ cho sẵn4 rồi cộng.',
'C4':'Dạy vì sao lùi tới chục rồi trừ nốt; giữ đúng dấu và phần đã trừ.',
'C5':'Giữ giá trị theo hàng, cho thấy các tổng đang ghép về cùng câu đích.',
'C5a':'Giữ hàng chục/đơn vị và phân biệt trừ theo phần với đổi thứ tự toán hạng.',
'C5b':'Thể hiện phần đơn vị vượt10 chuyển vào kết quả ra sao; không chỉ ghi “cộng có nhớ”.',
'C6':'Có ví dụ nhớ sang hàng trăm; trung gian được giữ khi cộng đơn vị.',
'C7':'Chọn một phương pháp trừ rõ ràng; nếu mượn phải minh họa việc đổi hàng, không chỉ đưa kết quả.',
'C8':'Giữ hàng trăm trong cấu trúc; dạy trường hợp cộng phần chục/đơn vị tạo nhớ.',
'C9':'Giữ tổng ban đầu và từng phần đã trừ; giải thích đổi hàng nếu phương pháp dùng mượn.',
'C9a':'Ví dụ nhớ lan qua hai hàng; rút từng lớp, không xóa đồng thời các dấu nhớ.',
'C10':'Ghép theo giá trị hàng trăm/chục/đơn vị, không hiển thị lịch sử phép con ở cột rời.',
'C11':'Có ví dụ trừ phải qua nhiều hàng; chọn một quy trình và giữ ảnh hưởng các bước trước.',
'C12-add':'Đề vẫn là số4chữ số; giữ hàng nghìn trong quá trình cập nhật các phần còn lại.',
'C12-chain':'Nếu dạy trái sang phải, lời dẫn nhất quán; nếu cho nhóm hạng thuận tiện phải có validator riêng.',
'C13':'Kiểm tra nhớ lan và kết quả dài; đủ inputMode/độ rộng trên mobile.',
'C14':'Có ví dụ qua chữ số0, giải thích đổi hàng; không coi phép trừ trung gian luôn dễ.',
'M1':'Gợi nghĩa nhóm và quan hệ gấp đôi, rồi gọi lại bảng; không bắt lặp thuật toán tách nhóm mọi câu.',
'M2':'Dạy mốc quen khi quên, sau đó gọi lại; không xem thuộc bảng6–9 là hệ quả tự động của bảng2–5.',
'M3':'Tích phần chục/đơn vị ở cùng câu; giữ vị trí và ghép đúng giá trị.',
'M4':'Pilot có nhân10/nhân1/cộng, rồi bỏ dần ô; review có nhớ và kết quả4chữ số trước ready toàn miền.',
'M4a':'Có hướng dẫn phép nhân đơn vị tạo nhớ; không chỉ đổi số của M3 rồi bỏ trợ giúp.',
'M5-25':'Giải thích25=100÷4; chia đôi hai lần chỉ hợp lệ với miền/biểu diễn đã hỗ trợ.',
'M5-5':'Giải thích5=10÷2; xác nhận chia trước không tạo đầu vào ngoài miền, như số thập phân chưa dạy.',
'M6':'Giữ hai tích khi cộng có nhớ; trợ giúp nhân một chữ số với phần đơn vị.',
'M7':'Phép con như8×17 phải có cách dựng hoặc trợ giúp con, không giả định tự nhiên dễ.',
'M8':'Học tự nhận mốc100, độ thiếu của cả hai số và phần bù; quan hệ này cần dạy trước tính.',
'M9':'Giữ ba tích riêng theo hàng rồi ghép; bỏ dần một tích, không yêu cầu nhớ cả ba ngay.',
'M10':'Tích theo phần chục có thêm0 đúng nghĩa; hướng dẫn con nếu37×4còn khó.',
'M11':'Số lớn không tự là mức tự chủ mới; phải phủ các tích con khó và nhớ khi ghép.',
'M12':'Cho mở hướng dẫn con tại phần3chữ số×1chữ số; mobile giữ nguyên câu đích.',
'D1':'Gắn chia với bảng nhân tương ứng, sau đó gọi lại; không bắt thử từng số nhóm trong mọi câu.',
'D2':'Gợi nhớ bằng phép nhân liên hệ khi quên; kiểm tra độc lập vẫn là phép chia.',
'D3':'Chặn bởi hai bội kề nhau; số dư là phần còn lại và phải nhỏ hơn số chia.',
'D4':'Dùng lượng/bội cụ thể, giữ hệ số kèm bội; tự chọn bội hợp lệ rồi đi tiếp theo lựa chọn đó.',
'D4a':'Thương lớn hơn không đồng nghĩa đã biết chọn bội; dạy cách tìm bội trong miền31–79.',
'D5':'Cần bội phần lớn hơn và đường chia hết phần còn lại; hỗ trợ phép con khi thương còn lớn.',
'D6':'Pilot đã có tìm bội, bội+hệ số, rút ô trừ, direct; chưa coi browser/mobile đã nghiệm thu.',
'D7':'Không sao chép mốc10/20/30củaD6nếu không giúp giảm phần còn lại; biên soạn mốc phù hợp miền.',
'P1-10':'Giải thích một trong10phần; một thao tác nên cho đường hỗ trợ rút gọn cần review.',
'P1-50':'Gắn50%với một nửa, không tạo thêm thao tác giả để đủ nhiều mức.',
'P2-25':'Giữ quan hệ hai lần chia đôi; hình thể hiện vì sao còn một phần tư.',
'P2-75':'Thấy một phần tư rồi ba phần tư; đạt25%không thay pass75%.',
'P2-20':'Chọn một đường100%÷5hoặc nhân2rồi÷10; lời học và tập dùng cùng phương pháp tham chiếu.',
'P4-5':'Cho thấy5%là nửa10%; giữ cùng số gốc và đại lượng phần trăm.',
'P4-15':'Giữ10%và5%ở hai vị trí rồi ghép15%; không mất số gốc khi tính.',
'P3':'Chia theo mẫu rồi lấy theo tử; không lẫn tử/mẫu và không tự nhập phân số nếu game chưa cần.',
'P5':'Tự xác định cần bao nhiêu phần5%; việc đếm số phần cũng phải được dạy, không chỉ phép nhân cuối.',
'P6-up':'Tách giá trị tăng và giá trị mới; đáp án phần trăm chưa phải đáp án câu đích.',
'P6-down':'Tách giá trị giảm rồi trừ khỏi gốc; giữ rõ đang hỏi phần giảm hay giá trị sau giảm.',
'P7':'Tự tìm quan hệ phần–toàn bộ hoặc phép ngược; kiểm tra ngược không được cho trước số gốc để tìm lại.',
'S1':'Giải nghĩa bình phương là n×n, gợi nhớ ngắn rồi gọi lại; không trộn lập phương/lũy thừa2.',
'S3':'Dạy ký hiệu và các mốc gấp đôi tới2¹¹; sau đó luyện nhớ, không nhập lại cả chuỗi mỗi câu.',
'S5':'Phân biệt n³ với3n/n²; minh họa tầng nếu cần, rồi gọi lại kết quả trong họ riêng.',
'S9-square':'Phải dạy chọn mốc/độ chênh; không coi biết công thức13–50là tự động xử lý51–99.',
'S9-root':'Tìm khoảng và ứng viên trong51–99; căn là tác vụ độc lập, không lấy pass bình phương thay thế.',
'X1':'Tự nhận phần thiếu từ tổng; không coi kiểm tra ngược là bước tìm đáp án.',
'X3':'Mở hướng dẫn phép trừ con khi cần; giữ vai trò số đã biết/tổng/ẩn.',
'X4':'Nhận quan hệ nhân–chia để tìm thừa số; map đúng cả tác vụ biến đổi từLeoTháp.',
'X2-add':'Pilot tự chọn cụm nhân và thay tại chỗ; không tính15+3trước; giữ nhánh cộng riêng.',
'X2-sub':'Pilot giữ dấu trừ khi thay tích; không lẫn30−3với cụm được ưu tiên; nhánh trừ riêng.',
'X5-add':'Tự chọn ngoặc trước, thay tổng ngoặc tại chỗ rồi nhân; không đổi ưu tiên khi rút hỗ trợ.',
'X5-sub':'Tính hiệu trong ngoặc trước nhân; giữ dấu và thứ tự trong ngoặc.',
'X5a-add':'Giữ ba lớp: ngoặc→nhân→cộng cuối; mỗi lớp xong thay ngay trong biểu thức.',
'X5a-sub':'Giữ ba lớp và dấu trừ cuối; không gộp các phép khi người chơi còn chưa thấy liên hệ.',
'X6-add':'Hai cụm nhân/chia độc lập, có thể làm theo cả hai thứ tự hợp lệ; ghép sau khi có đủ.',
'X6-sub':'Hai cụm độc lập nhưng phép trừ cuối có thứ tự; chấp nhận các đường hợp lệ và giữ dấu.',
'X7':'Tự nhận mốc giữa và hai độ chênh bằng nhau; không lấy ví dụ29×11làm mẫu mặc định chỉ vì trùngNhân11.',
'X8-square-root':'Giữ bình phương và căn như hai cụm độc lập; kết quả thay tại chỗ trước lấy hiệu.',
'X8-root-square':'Hai cụm căn/bình phương trước, sau đó cộng/trừ đúng thứ tự; không khóa một nhánh độc lập vô cớ.',
'X9':'Căn trong ngoặc→hoàn thành ngoặc→nhân ngoài; mở trợ giúp căn tại chỗ khi cần.',
'T1-times25-root':'Phối hợp hai phương phápnhân25vàcăn; trợ giúp con vẫn giữ đề lớn và kết quả nhánh kia.',
'T1-square-product':'Bình phương và tích đều có nhiều thao tác; thu gọn từng cụm tại chỗ, không dựng một màn dày mọi bước.',
}
rows=[]
for u in curr['units']:
 id=u['id'];g=groups[id]['primaryGroup'];finite=bool(u['finite']);note=notes.get(id)
 if id.startswith('SQ'):
  note='Dạy mốc và phần chênh trong đúng miền này; giữ các phần bình phương khi ghép. Ranh giới miền/N/min còn Draft, không gộp mức kế tiếp để đủ20.'
 if id.startswith('ROOT'):
  note=('Gợi quan hệ bình phương–căn, sau đó tìm/gọi lại ứng viên; không đưa sẵn kết quả căn rồi chỉ yêu cầu nhân kiểm tra.' if id=='ROOT6-12' else 'Dạy tự khoanh khoảng, chọn ứng viên và kiểm tra bình phương; mở tính bình phương con tại chỗ, không cho sẵn căn cần tìm.')+' Miền/N/min còn Draft; giữ completion riêng từng mức.'
 assert note,id
 pilot=id in {'M4','D6','X2-add','X2-sub'}
 older=id=='C3'
 readiness='pilot-local-review' if pilot else 'older-pilot-needs-new-schedule' if older else 'content-adaptation-required'
 r={'courseId':id,'title':u['title'],'sourceIds':u['sources'],'actualMethod':u['method'],'domainDraft':u['domain'],
 'primaryLearningTypeDraft':g,'interactionTemplateDraft':primitives[g],
 'priorDraftExample':u['prompt'],'priorDraftStepTitles':[s['title'] for s in u['steps']],
 'requiredAdaptation':note,'compiledTargetPoolSnapshot':u['compiledPool'],
 'practice':{'countProposal':None if g=='recall' else 10,'scheduleStatus':'needs-recall-pilot' if g=='recall' else 'pilot-schedule' if pilot else 'proposed-baseline-needs-recipe-review'},
 'assessment':{'scopeStatus':'small-domain-contract-pending' if finite else 'existing-normal-contract-scope-review-required', 'count':None if finite else 20,'minQualified':None if finite else 18,'benchmarkPolicy':'per-question-source-contract-no-fallback'},
 'readiness':readiness,'contentApproved':False,'browserVisualVerified':False,'deployedNewFlow':False,
 'sourceContentLink':f'../practice-curriculum-review-2026-10-24/forms/{id}.md'}
 if pilot:r['prototypeUrl']=f'http://127.0.0.1:65436/three-part.html?course={id}&session=try&model=bar&review=ladder'
 rows.append(r)
obj={'status':'Editorial rollout checklist; not production configuration or83approved courses','sourceHead':curr['sourceHead'],'sourceCatalogVersion':'draft83-20261024','spec':'../../docs/product/practice-learning-ux-spec.md','taxonomyStatus':'inherited draft; review per course','units':rows}
(HERE/'application-matrix.json').write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n')
lines=['# Ma trận áp dụng cho 83 mục luyện','',
'**Draft triển khai,25/10/2026.** Giữ danh mục83mục để kiểm kê; phân nhóm và phạm vi từng mục chưa được duyệt toàn bộ. Không phải83mục đã code/ready. [Đặc tả chính](../../docs/product/practice-learning-ux-spec.md).','',
'Bốn mục M4/D6/X2-add/X2-sub có pilot theo flow10câu mới. C3 có prototype trước cần nối lịch mới. Những mục còn lại cần chuyển nội dung sang recipe, xử lý sai và giảm hỗ trợ. Không tự nhập244bước cũ làm các bài chấm độc lập.','',
'Kho bên dưới là số target trong snapshot compiler của catalog24/10, không phải số câu độc lập chưa gặp của một người chơi, hoặc bằng chứng cấp được mọi session. Bài kiểm tra miền nhỏ chưa chốt N/min; JSON để null.','',
'Bài thường giữ hợp đồng20/18của đúng scope hiện có; phải kiểm tra nguồn/miền vàbenchmark trước phát hành. Đây không phải việc áp P2/C8sang cả thư viện. Phần tập10câu mới là baseline đề xuất cho ba nhóm phức tạp; nhómNhớchưa chốt số câu.','']
for g,name in names.items():
 subset=[r for r in rows if r['primaryLearningTypeDraft']==g]
 lines += [f'## {name} — {len(subset)} mục','',f'**Mẫu tương tác đề xuất:** {primitives[g]}.','', '| ID / nội dung nguồn | Mục luyện | Điều cần làm trước ready | Kho đích | N/min kiểm tra | Trạng thái flow mới |','|---|---|---|---:|---|---|']
 for r in subset:
  id=r['courseId'];n='Chưa chốt' if r['assessment']['count'] is None else '20/18';status='Pilot local, chưa visualQA' if r['readiness']=='pilot-local-review' else 'C3 cũ, cần lịch mới' if id=='C3' else 'Cần biên soạn/review'
  lines.append(f"|[{id}]({r['sourceContentLink']})|{r['title']}|{r['requiredAdaptation']}|{r['compiledTargetPoolSnapshot']}|{n}|{status}|")
 lines.append('')
lines+=['## Rule chuyển từng dòng thành bài ready','',
'1. Review phạm vi/nhóm và lấy một câu đích thật, không lấy tên dạng làm bằng chứng đã biết cách dạy.',
'2. Dạy rõ việc phải tự tìm, mọi phép con khó và đường sai/hint. Chuyển chuỗi bước cũ thành cấu trúc giữ kết quả.',
'3. Viết nhiệm vụ thực tế ở từng mức, xác định dữ kiện cho sẵn/được suy ra/đã nhập đúng; bỏ một lớp mỗi lần.',
'4. Khóa coverage, inputMode, canonical fact, assessment và benchmark của đúng nguồn; ngoại lệ thiếuN/minchưa phát hành bài đo.',
'5. Test logic và đường hợp lệ, visual/mobile thực tế, mapping/complete/migrate; chỉ đánhreadytrong phạm vi đủ bằng chứng.','',
'**Không thay đổi:** curriculum/form snapshot cũ, code game/selector, thành tích và database. FileJSONlà checklist, không có quyền chạy tự động để tạo/đóng mục tiêu.','']
(HERE/'APPLICATION-MATRIX.md').write_text('\n'.join(lines))
checks={'units':len(rows),'uniqueIds':len({r['courseId'] for r in rows}),'sourceIds':len({s for r in rows for s in r['sourceIds']}),'groups':dict(Counter(r['primaryLearningTypeDraft'] for r in rows)),'newFlowPilots':sum(r['readiness']=='pilot-local-review' for r in rows),'olderPilots':sum(r['readiness']=='older-pilot-needs-new-schedule' for r in rows),'smallDomainPendingAssessments':sum(r['assessment']['count'] is None for r in rows),'allHaveSpecificAdaptation':all(r['requiredAdaptation'] for r in rows),'smallDomainThresholdsKeptUnapproved':all(r['assessment']['minQualified'] is None for r in rows if r['assessment']['count'] is None),'productionReadyAssertions':sum(r['contentApproved'] or r['browserVisualVerified'] or r['deployedNewFlow'] for r in rows)}
assert checks['units']==checks['uniqueIds']==83
assert checks['sourceIds']==65
assert checks['productionReadyAssertions']==0
assert checks['smallDomainPendingAssessments']==12
(HERE/'matrix-checks.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(checks,ensure_ascii=False,indent=2))
