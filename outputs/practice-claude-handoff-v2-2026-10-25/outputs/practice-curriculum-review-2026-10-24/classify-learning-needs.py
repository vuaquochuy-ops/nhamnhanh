from pathlib import Path
import json
P=Path(__file__).resolve().parent
units=json.loads((P/'curriculum.json').read_text())['units']
groups=[
 dict(id='recall',title='Hiểu ý nghĩa rồi luyện nhớ',ids=['C1','M1','M2','D1','D2','S1','S3','S5','ROOT6-12'],criterion='Đích chính là nhớ cặp kết quả quen thuộc; hình/nhóm giúp hiểu hoặc nhớ lại, không bắt tách một thuật toán dài mỗi câu.',example='7×8: thấy7nhóm8, gắn với56, thử lại cùng kiểu rồi trộn. Không bắt pass một bài5×8và một bài2×8trước mọi lượt.',risk='C1có thể dạy bù10để nhớ, căn6–12phải hiểu phép ngược; không khẳng định người học đã thuộc hoặc không cần cách dựng.'),
 dict(id='procedure',title='Thực hiện và phối hợp quy trình đã rõ',ids=['C2','C5','C5a','C5b','C6','C7','C8','C9','C9a','C10','C11','C12-add','C13','C14','M3','M4','M4a','M5-25','M5-5','M6','M7','M9','M10','M11','M12','P1-10','P1-50','P2-25','P2-75','P2-20','P4-5','P4-15','P3','P5','P6-up','P6-down','SQ13-19','SQ20-29','SQ30-39','SQ40-50'],criterion='Sau khi hiểu rule, đường tính nhất quán; đích luyện là làm được phép con, giữ giá trị và tự nối từ câu gốc. Ít yêu cầu chọn chiến lược theo cấu trúc mới.',example='Nhân11: n×10→10n+n→n×11. Cần lượt cầu nối còn nguyên đề, gợi ý ít dần; không chỉ chuyển đột ngột từ phép con rời sang câu đích.',risk='Tách theo hàng vẫn phải được dạy. M7còn8×17thì đó là nền cần hỗ trợ/tập, không tự coi là thao tác dễ. Dù pass phép con vẫn cần kiểm tra làm thẳng.'),
 dict(id='construct',title='Nhận ra cấu trúc và tự dựng cách giải',ids=['C3','C4','M8','D3','D4','D4a','D5','D6','D7','P7','S9-square','ROOT13-19','ROOT20-25','ROOT26-35','ROOT36-50','S9-root','X1','X3','X4','X7'],criterion='Có một quyết định phụ thuộc đề: chọn mốc/phần tách, tìm khoảng/ứng viên, nhận phần–toàn bộ hoặc suy ra phép ngược. Phải luyện chính quyết định ấy trong ngữ cảnh câu đích.',example='16+7: tự tìm mốc20, phần thiếu4và phần còn3. 432÷18: tìm phần thương tròn, thay vì được cho sẵn18×20.',risk='Không phải mọi câu có mẹo đẹp hoặc một cách đúng duy nhất. Phương pháp dạy khác có thể đổi phân loại; không chấm sai lời giải hợp lệ chỉ vì khác đường mẫu.'),
 dict(id='coordinate',title='Đọc cấu trúc và phối hợp nhiều kỹ năng',ids=['C12-chain','X2-add','X2-sub','X5-add','X5-sub','X5a-add','X5a-sub','X6-add','X6-sub','X8-square-root','X8-root-square','X9','T1-times25-root','T1-square-product'],criterion='Khó chính có thể là biết phần nào làm trước và giữ nhiều kết quả. Có thể chứa cả kỹ năng nhớ, quy trình và nhận diện từ các nhóm kia; không tạo một chiến lược mới cho mỗi dấu.',example='30−3×4: tự nhận cụm nhân trước, giữ30vàdấu−, thay cụm bằng12rồi tính18. Không chỉ hỏi3×4và30−12ởhai câu rời.',risk='X8/X9/T1còn yêu cầu căn/bình phương khó: có nhu cầu nhận diện lồng bên trong. Không gán nhóm phối hợp để bỏ mất phần học đó.'),
]
seen={}
for g in groups:
 for uid in g['ids']:
  assert uid not in seen,uid;seen[uid]=g['id']
assert set(seen)=={u['id'] for u in units}
needs={
 'C1':'Nhớ tổng nhỏ; bù10là cách hỗ trợ có thể dùng, không phải gate chung.',
 'C3':'Tự tìm chục tiếp theo và số cần bù; tách số cộng theo phần còn thiếu.',
 'C4':'Tự tách số trừ để đi qua chục; trường hợp số tròn chục không tạo bước trừ0.',
 'M7':'Nền8×17cần tách80+56hoặc nối bài nhân2chữsố×1chữsố, không bỏ qua.',
 'M8':'Dưới/trên100là biến thể của bù trừ; cách khai thác cảhai số gần100là phương pháp khác cần chọn riêng.',
 'D3':'Tìm bội lớn nhất không vượt số bị chia rồi tìm dư; dư nhỏ hơn số chia.',
 'D4':'Tìm phần thương tròn theo số chia/số bị chia; không đưa sẵn20.',
 'D4a':'Chọn mốc thương31–79, phần còn lại dùng cùng số chia.',
 'D5':'Thương có thể3chữ số; chọn phần trăm/chục phù hợp, không giả định chỉ phần chục.',
 'D6':'Chọn mốc hoặc biến đổi số chia hợp lệ; bản thân18×20không đo việc tự chọn20.',
 'D7':'Ước lượng/so bội để tìm phần thương; bản thân27×60không đo việc tự chọn60.',
 'P7':'Dựng quan hệ tỷ lệ đã biết với toàn bộ;25%không đại diện đủ40/60/75%.',
 'X7':'Nhận hai số cách đều mốc; tự tìm mốc và độ chênh trước bình phương.',
 'S9-square':'Tự chọn mốc quen thuộc; không bỏ dạy độchênh²khó.',
 'C12-chain':'Thứ tự cộng/trừ và giữ kết quả giữa; phủ cả tổng tròn và không tròn.',
}
rows=[]
for u in units:
 g=next(g for g in groups if g['id']==seen[u['id']])
 note=needs.get(u['id'])
 if not note:
  if u['id'].startswith('ROOT') or u['id']=='S9-root':note='Tìm khoảng, ứng viên và kiểm tra bình phương; không đưa đáp án căn để nhân lại rồi gọi là đã dạy cách tìm.'
  elif g['id']=='coordinate':note='Tự nhận thứ tự và giữ kết quả của các cụm. Nếu cụm con còn khó, cần hỗ trợ đúng kỹ năng con.'
  elif u['id'].startswith('SQ'):note='Mức số cố định mốc10/20/30/40; học nghĩa hình bốn phần trước khi luyện tính. Biến thể đúngmốc không tạo×0.'
  else:note=g['risk']
 rows.append(dict(id=u['id'],title=u['title'],primaryGroup=g['id'],notes=note))
result=dict(status='Draft phân loại để cùng Huy thảo luận, chưa triển khai',basis='Theo cách dạy dự kiến và thao tác người học cần tự quyết; không phải phân loại bất biến của toán hoặc kết quả đo người chơi.',units=rows,groups=groups,checked=dict(units=83,assignedExactlyOnce=True),unchanged=['viewer','curriculum','question banks','game','selector','benchmarks','pass policy'])
(P/'learning-groups.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
md='# Phân nhóm83mục luyện theo nhu cầu học — Draft\n\nHuy yêu cầu đi từng dạng, chia nhóm phép cấu thành/nhận diện rồi chốt trải nghiệm từng nhóm. Chưa duyệt các gán nhóm cụ thể, không sửa prototype hoặc policy.\n\nĐơn vị83là mục luyện theo phương pháp/mức, không83mã toán gốc. Mỗi mục gán một nhóm chính để tổ chức review; ghi nhu cầu giao nhau bằng ghi chú, không nhân bản mục hoặc gộp thành một bài trộn.\n\n'
for g in groups:
 md+=f"## {g['title']} — {len(g['ids'])} mục\n\n{g['criterion']}\n\nVí dụ: {g['example']}\n\nGiới hạn: {g['risk']}\n\n| Mục | Tên | Điều cần kiểm tra khi review |\n|---|---|---|\n"
 for r in rows:
  if r['primaryGroup']==g['id']:md+=f"|{r['id']}|{r['title']}|{r['notes']}|\n"
md+='''\n## Trải nghiệm cần chốt theo nhóm\n\n- Nhớ: hiểu ý nghĩa bằng minh họa ngắn; tự nhớ đáp án; sai thì được gợi gợi nhớ; thử câu khác và trộn. Không bắt lặp nguyên đoạn học trước mỗi câu.\n- Quy trình: thấy cả câu, phần đang học được làm nổi; kết quả trung gian ở lại đúng vị trí; gợi ý dần ít; tự làm nguyên câu. Không mặc định pass phép con là đã phối hợp được.\n- Nhận diện/dựng: bắt đầu từ đề nguyên bản và thao tác ra quyết định, không cho sẵn mốc/số tách. Có thể nhập phần thiếu trực tiếp trong phép tính; không tự thêm quiz tên chiến lược hoặc một gate20câu.\n- Phối hợp: học đánh dấu cụm cần làm trước, thay cụm bằng kết quả tại chỗ; dần bỏ khung/dòng giữ kết quả; cuối cùng làm nguyên câu độc lập. Không chuyển người chơi qua một catalog mới cho mỗi phép con.\n\nMọi nhóm giữ ngôn ngữ hình ảnh/phép tính/bàn phím quen thuộc; lần đầu được hiểu bằng hành động và ví dụ. Lượt học không tự chấm tốc độ như bài đo. Sai chỉ dừng ở phần vướng và có đường sửa/thử tiếp, không reset cả quá trình. Đây là mục tiêu thiết kế để thảo luận, không phải chính sách mới đã duyệt.\n\nNên bắt đầu review nhóm quy trình với Nhân11(cách làm đã rõ) và M7(nền còn khó), rồi nhóm dựng với C3/D6/P7. Nhóm nhớ có thể chốt độc lập bằng bảng nhân; nhóm phối hợp dùngX2. Độ dài/N/pass/timecủa mỗi nhóm chỉ chốt sau khi thống nhất trải nghiệm, không suy ra bằng số nhóm.\n'''
(P/'learning-groups.md').write_text(md)
print({g['title']:len(g['ids']) for g in groups})
