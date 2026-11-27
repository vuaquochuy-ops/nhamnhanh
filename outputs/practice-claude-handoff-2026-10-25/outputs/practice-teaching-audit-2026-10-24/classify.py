from pathlib import Path
import json,collections
root=Path(__file__).parent
d=json.loads((root/'inventory.json').read_text());by=collections.defaultdict(list)
for r in d['records']:by[r['id']].append(r)
# Editorial classifications after source/lesson/actual-question inspection, not an automated learning score.
notes={
'C1':('B','Ví dụ cộng đôi3+3 không giới thiệu trường hợp9+5 cần bù10; guide của câu9+5 có chiến lược nhưng chỉ tới sau bài.','Giữ một bước; thêm ví dụ cộng đôi và qua10, hướng dẫn được mở ngay khi cần.'),
'C2':('B','Có cách tách đơn vị/chục trong ví dụ, nhưng đã bỏ bài thao tác riêng vì miền nền nhỏ; chỉ còn làm thẳng có giờ.','Giữ20câu làm thẳng; thêm lượt làm theo hướng dẫn tách đơn vị→ghép chục, không ép thành một bài20 phép đơn vị trùng nhau.'),
'C3':('B','Ví dụ12+8 dừng đúng20 nên không minh họa bước cộng phần còn lại; câu thực tế16+7 cần cả hai thao tác.','Dùng ví dụ có phần dư như16+7=16+4+3; giải thích chọn4 để lên20, không chỉ hiện16+4=20.'),
'C4':('B','Có tách về chục rồi trừ tiếp, nhưng guide bước40−2 chỉ cho38.','Giữ đường; minh họa trừ qua chục bằng đếm lùi/tách2, hỗ trợ tại câu đang vướng.'),
'C5':('C','Tách số hạng thành chục+đơn vị phù hợp miền không nhớ; chưa thấy phải thay cấu trúc bước trong mẫu.','Giữ đường; thêm phần học/giải thích tại câu dùng chung, không tạo thêm gate.'),
'C5a':('C','Tách số trừ thành chục+đơn vị phù hợp miền không mượn.','Giữ đường; minh họa giá trị hàng và duy trì một ví dụ xuyên suốt.'),
'C5b':('B','Điểm khó là21+9/77+5 qua chục, nhưng bước đơn vị thường chỉ hiện đáp án.','Giải thích bù chục ở chính thao tác cuối, không chỉ tách số hạng ban đầu.'),
'C6':('B','Có tách chục/đơn vị nhưng129+7=136 không chỉ cách xử lý nhớ; mẫu13+17 chưa phủ nhớ sang trăm.','Dạy bù10 và một ca nhớ sang trăm; chỉ trộn ca khó sau khi đã giới thiệu.'),
'C7':('B','Guide21−4=17/10−9=1 không chỉ cách mượn hoặc lùi qua chục.','Dạy trừ về chục rồi phần còn lại; giữ các bước đã có.'),
'C8':('B','Bài tách chục/đơn vị nhưng câu365+8 vẫn cần bù10 mà guide chỉ ghi373.','Bổ sung cách bù10, chuyển qua trăm khi xuất hiện.'),
'C9':('B','Phép con700−30 hoặc424−8 có mượn nhưng chỉ hiện kết quả.','Dạy mượn qua số0 và tách qua chục/trăm, hỗ trợ trong câu.'),
'C9a':('B','Đích yêu cầu nhớ hai hàng; đường hiện vẫn tách hai phần và các phép con không chỉ sự chuyển hàng.','Một ví dụ nhớ hai hàng đầy đủ, tô mốc đổi chục/trăm, không áp thêm thời gian mới.'),
'C10':('B','Ví dụ126+107 bỏ phần chục; vào bước chục lại dùng ví dụ khác. NhãnTính phần trăm dễ bị hiểu thành%.','Chọn ví dụ có đủ trăm/chục/đơn vị và nhớ; đổi thànhTính hàng trăm.'),
'C11':('B','Có đường trăm/chục/đơn vị nhưng các phép102−80/22−9 chưa giải thích mượn; nhãnphần trăm mơ hồ.','Thêm ca mượn qua0 và lời giải tầng dưới; tên hàng trăm rõ.'),
'C12':('B','Hai nhánh cộng lớn/chuỗi cộng-trừ; nhánh chuỗi dùng lời dẫn ngoặc/nhân/chia không liên quan. Nhánh cộng có tênphần trăm.','Dạy riêng giá trị hàng và quy tắc trái sang phải của cộng/trừ; giữ nhánh tách biệt.'),
'C13':('B','Các phép con10954+40/10011+9 vẫn có nhớ; tách theo hàng không giải thích cách nhẩm chỗ nhớ.','Dạy rõ mốc bù hàng; gọi tênhàng nghìn/hàng trăm/hàng chục, không chỉ dán kết quả.'),
'C14':('B','Các bước theo hàng vẫn chứa phép trừ có mượn; guide chỉ viết kết quả; tênphần trăm mơ hồ.','Thêm ví dụ mượn qua0 và câu gợi ý tách số trừ; đổi nhãn hàng.'),
'M1':('B','Một bài nhớ toàn bảng2–5, ví dụ2×2; guide thực tế4×4 chỉ cho16.','Tổ chức ôn theo bảng, dùng nhóm bằng nhau/gấp đôi; sau phần học mới kiểm tra hỗn hợp20câu.'),
'M2':('B','Ví dụ6×3 bằng cộng6số3 chưa giúp nhẩm nhanh7×8/9×9; guide chỉ cho tích.','Ôn các bảng6–9 với mốc dễ và cách suy ra fact; cho tự chọn vào làm thẳng nếu đã biết.'),
'M3':('B','Rút thành một bài làm thẳng; ví dụ11×2 giản lược nhân đơn vị×1 nên không lộ đủ việc nhân hai phần.','Ví dụ không suy biến như23×3; làm theo chục/đơn vị trước khi tự làm, không thêm gate nền thiếu20fact.'),
'M4':('C','Nhân11 có chuỗi×10→cộng số ban đầu→làm thẳng, phù hợp mục tiêu thao tác.','Giữ đường; phần học mở ví dụ có nhớ và kết quả4chữ số, có giải thích khi sai.'),
'M4a':('B','Có đủ ví dụ tách14×3 nhưng không có lượt làm theo vì bị rút còn làm thẳng.','Giữ bộ20; bổ sung luyện có hỗ trợ tách tích và cộng phần có nhớ trước lượt đo.'),
'M5':('C','Hai phương pháp×5/×25 có cách chia đôi/chia4 rồi nhân10/100; có hướng dẫn cụ thể chia4.','Giữ đường; dạy vì sao5=10÷2/25=100÷4 và cách nối lại bước×100 đã không tách thành gate.'),
'M6':('B','Đã chia các tích thành phần; bước3×4 hay6×3 vẫn chỉ hiện đáp án, chưa có lối ôn bảng nhân khi bị vướng.','Giữ đường; gắn hỗ trợ bảng nhân/cộng có nhớ tại từng phép con.'),
'M7':('B','Bước12×2 có hỗ trợ, nhưng làm thẳng19×15 vẫn dùng15×9 như một kết quả có sẵn.','Dạy nhân số hai chữ số với đơn vị trước khi ghép; khôi phục thao tác đã bỏ trong phần học, không tự thêm gate20.'),
'M8':('B','Có phương pháp bù100; ví dụ91×91 chỉ minh họa trừ, trong kho còn các ca cộng bù trên100.','Giới thiệu cả dưới/trên100, dạy chọn dấu; giữ các bước và hỗ trợ nhân phần chênh.'),
'M9':('B','Ví dụ105×3 bỏ hàng chục; bước chục dùng số khác. Phép3×20 guide chỉ cho60; nhãnNhân phần trăm mơ hồ.','Chọn số có đủ ba hàng, dạy×20=×2rồi×10, đổiNhân hàng trăm.'),
'M10':('B','Đã chia bước nhưng bước đầu23×20 hay73×80 chỉ có đáp án, thiếu×số tròn chục.','Dạy nhân đơn vị rồi thêm0; hỗ trợ phép con tương đươngM6 trước khi ghép.'),
'M11':('B','Tương tựM10 ở miền lớn:56×50=2800 và87×80=6960 không chỉ cách tính.','Giữ đường, dạy×5/×8rồi×10 và nhân phần đơn vị có nhớ; không coi một phép con là đương nhiên dễ.'),
'M12':('B','Bước113×3 tách thành110×3+3×3 nhưng110×3 còn là phép khó chưa giải tiếp; bài cuối có219×40.','Lời giải lồng phải nối được đến hàng trăm/chục/đơn vị và×10; có lối ônM9.'),
'D1':('B','Một bước chia theo bảng2–5; hướng dẫn thường nhân ngược với đáp án đã biết.','Ôn cặp tích↔thương/nhóm bằng nhau; nếu đã biết thì vào thẳng20câu.'),
'D2':('B','Một bước chia bảng6–9, guide72÷9 nêu9×8=72 nhưng không giúp người chưa nhớ bảng.','Ôn các cặp tương ứng trước lượt đo; hỗ trợ bảng nhân trong câu.'),
'D3':('A','Bước tìm thương nguyên59÷7 chỉ ghi=8; ví dụ73÷3 bắt đầu luôn từ24nhóm, chưa dạy tìm24.','Dạy tìm bội lớn nhất không vượt số bị chia, kiểm tra bội kế tiếp rồi lấy phần dư.'),
'D4':('A','Bước đầuPhần chục thương112÷4 chỉ cho20, không cho cách ước lượng20.','Hướng dẫn so4×20=80≤112<4×30=120 rồi chia phần còn lại; phần học phải dạy chọn mốc.'),
'D4a':('A','Phần chục thương459÷9=50 và bảng nhân số tròn chỉ là đáp án; chưa có chiến lược chọn50.','Ước mốc theo bảng nhân/giá trị hàng, so bội trên-dưới; không dùng chính thương cần tìm làm lời giải.'),
'D5':('A','Thương có thể3chữ số nhưng vẫn gom phần130 vào một thao tácphần chục; ví dụ126÷9 quá nhỏ để đại diện.','Tách cách tìm phần lớn theo hàng trăm/chục, rồi hiệu chỉnh và phần dư; minh họa thương2và3chữ số.'),
'D6':('A','Ước thương với số chia2chữ số chưa được dạy; phép con115÷23 chỉ dùngbảng nhân23.','Dạy thử bội/ước lượng và kiểm tra, hỗ trợ nhân số chia; tránh giả định thuộc bảng11–29.'),
'D7':('A','Tương tựD6; phép con351÷39 giải bằng39×9=351, ví dụ1008÷48 có thương21 quá dễ so miền.','Dạy ước lượng theo mốc và điều chỉnh; minh họa ca thương lớn/nhân hai chữ số rõ.'),
'P1':('C','10%↔÷10 và50%↔÷2 là chuyển đổi rõ, mỗi nhánh có ví dụ tương ứng.','Giữ một bước mỗi nhánh; hỗ trợ chia10/chia2 tại câu nếu chưa thành thạo.'),
'P2':('B','25%/75% đã có chia đôi→chia đôi;20% dùng×2÷10 nhưng lời dẫn chung, helper có tách20+0 thừa.','Giữ đường; dạy ý nghĩa phần tư/ba phần tư/một phần năm, loại bước0, thêm ví dụ lớn và giúp ngay lúc sai.'),
'P3':('B','Cóchia mẫu→nhân tửnhưng lời dẫn không gọi rõ mẫu số/tử số; các phép con vẫn đòi hỏi chia/nhân đã biết.','Nêu mẫu số chia số thành bao nhiêu phần, tử số lấy bao nhiêu; hỗ trợ phép con, giữ đường.'),
'P4':('C','5%=nửa10%;15%=10%+5%, hướng dẫn và các kết quả nối nhau đúng.','Giữ đường; hiển thị cả thao tác bị gộp trong phần học và hỗ trợ chia10/chia2.'),
'P5':('A','Ví dụ15% nói10%+5%, nhưng các bước dùng5%×3; chưa dạy đổi65% thành13nhóm5%.','Chọn một phương pháp thống nhất, giải thích5%=÷20 vàsố phần=p÷5, có ví dụ65% hoặc85%.'),
'P6':('A','Đường có5%→nhân→cộng/trừ nhưng lời dẫn chỉtìm phần dễ; chưa dạy giữ số gốc và tăng/giảm nghĩa là gì.','Dạy số gốc±phần thay đổi, giải thích phần trăm trước khi tính; tách ví dụ tăng/giảm.'),
'P7':('A','Bài tìm số gốc dùng lời dẫn lấy một phần dễ tính như bài tính xuôi; phép18000÷60 giải bằngđã biết300.','Dạy vì sao số gốc=phần đã biết×100÷p; giữ nhân100trước để ô nhập luôn số nguyên; hỗ trợ chia số tròn.'),
'G_POWER_RECALL':('A','Gộp23fact của bình phương/lập phương/lũy thừa2, chỉ dạy3²;2¹¹ không có mốc gấp đôi.','Giữ một bài20câu nhóm nếu giữ rule hiện hành, nhưng học riêng ba họ trước; lũy thừa2dùng chuỗi gấp đôi.'),
'G_ROOT_RECALL':('A','Một ví dụ√36 nhưng kho căn6–50; guide√2116 nêu46×46, tức kiểm tra lại đáp án.','Dạy quan hệ bình phương↔căn và tìm khoảng/candidate; học theo dải trước khi trộn45fact.'),
'G_SQUARE_METHOD':('A','Hai mốc10/25 gom một nhánh; chưa giải thích vì sao công thức đúng/chọn mốc nào; bình phương phần chênh có thể khó tiếp.','Dạy mốc và ba thành phần của(m+r)²; giới hạn phần chênh hoặc hỗ trợ đến phép nền, không dừng ởk².'),
'S9':('A','Nhánh căn cần tìm51–99 nhưng chỉ nhân ngược đáp án; nhánh bình phương51² dùng1², câu khác đòi37² mà chỉ cho37×37.','Căn dùng khoảng và kiểm tra ứng viên; bình phương chọn mốc hợp lý/hỗ trợ phần chênh, không dùng ví dụ suy biến51² đại diện toàn miền.'),
'X1':('C','Phép ngược tổng−số đã biết được nói rõ, một thao tác đích phù hợp.','Giữ một bước; thêm giải thích thay?bằng số kiểm tra lại và trợ giúp tại câu.'),
'X2':('C','Thứ tự nhân trước cộng/trừ được nói rõ và tách đúng thành nhân→ghép.','Giữ đường; highlight đúng toán tử đang làm, có lối ôn bảng nhân nếu cần.'),
'X3':('B','Nêu đúng phép ngược nhưng104−67=37 không có cách trừ, bỏ qua khó khăn số học bên trong.','Giữ một bước tìm ẩn; lồng hướng dẫn trừ có mượn hoặc liên kết bài phù hợp.'),
'X4':('B','Nêu đúng phép chia tìm ẩn, nhưng152÷8=19 không chỉ cách chia.','Giữ nhiệm vụ tìm ẩn; hỗ trợ chia từng phần chứ không coi đổi ký hiệu là đã giải xong.'),
'X5':('B','Có ngoặc→nhân, nhưng bước ngoặc vẫn cần cộng/trừ có nhớ và lời giải toàn phép chỉ ghi đáp án con.','Giữ đường; lồng hướng dẫn phép con, chỉ rõ đang thay kết quả vào vị trí nào.'),
'X5a':('B','Khung ba thao tác đúng; phụ thuộc cộng/trừ và nhân2chữ số vẫn chưa có hỗ trợ đúng nơi vướng.','Giữ đường, giải thích theo từng nút và cho mở cách nhẩm nút đó.'),
'X6':('B','Có nhân/chia→ghép; các phép bảng nhân/chia được coi đã thuộc; lời dẫn chung cóngoặckhi không có ngoặc.','Dạy hai nhánh song song và phép ghép; sửa lời dẫn, hỗ trợ bảng nhân/chia.'),
'X7':('A','Đích29×11 được đổi thành20²−9² nhưng không nói tìm mốc giữa; lời dẫn lại làngoặc/nhân/chia.','Dạy nhận hai số đối xứng quanh mốc20,hiệu9, công thức tích=hiệu hai bình phương; không chỉ luyện400−81.'),
'X8':('A','Bước căn/bình phương bị bỏ khỏi đường, chỉ luyện ghép số cho sẵn; vào làm thẳng lại đòi cả hai kỹ năng.','Giới thiệu/ôn căn và bình phương trước, giữ hỗ trợ số con rồi giảm dần; không tự coi học cộng/trừ là biết căn.'),
'X9':('A','Chặng đầu cho sẵn kết quả căn, làm thẳng lại hỏi√196 rồi27×15; ví dụ√64+2 cho kết quả tròn10 quá dễ.','Dạy/ôn căn đúng miền6–20 và nhân2chữ số; ví dụ không suy biến, có bước bỏ hỗ trợ rõ.'),
'T1':('A','Bước37² chỉ viết37×37; nhánh×25không có gate riêng vì kho19fact, căn26–50 vẫn chỉ nhân ngược.','Tách ba kỹ năng nền trong phần học: bình phương,×25,căn; hỗ trợ từng nút rồi ghép, không coi cắt gate là bỏ học.'),
}
assert set(notes)==set(by),(set(by)-set(notes),set(notes)-set(by))
levels={'A':'Cần biên soạn lại phần dạy/nấc tư duy','B':'Giữ khung, bổ sung học và giải thích cụ thể','C':'Chưa thấy cần đổi khung trong mẫu; vẫn cần sửa luồng chung'}
result=[]
for item,rows in by.items():
 level,issue,proposal=notes[item]
 result.append({'id':item,'title':rows[0]['title'],'level':level,'issue':issue,'proposal':proposal,'sources':sorted(set(s for r in rows for s in r['sources'])),'methods':[r['method'] for r in rows],'stageCount':sum(len(r['stages']) for r in rows)})
(root/'classifications.json').write_text(json.dumps({'levels':levels,'counts':dict(collections.Counter(r['level'] for r in result)),'items':result},ensure_ascii=False,indent=2)+'\n')
print(collections.Counter(r['level'] for r in result))
print('A IDs',[r['id'] for r in result if r['level']=='A'])
