# Refine C6, X5a cộng/trừ và hai bài T1

25/10/2026, giờ Việt Nam. **Prototype local, đã kiểm thử, chờ Huy review.** Hub `main`/`962ba190134c01d267e9232a84b1211482688934`; chưa commit/push/deploy. Không sửa game/staging/native/DB.

Nguồn: ba ảnh Huy `Screenshot 2026-10-25 at 23.30.19.png`, `23.31.01.png`, `23.32.35.png` và yêu cầu refine minh hoạ/hướng dẫn theo các dạng đã chốt trong chat hiện tại. Phạm vi năm mục hiện đầy đủ trong ảnh: C6, X5a-add, X5a-sub, T1-times25-root, T1-square-product. X6-add chỉ hiện một phần nhãn ở mép ảnh, chưa đổi theo lượt này.

## Thay đổi

- **C6:** dùng chung AddSubSequence của C5/C7. 59+41 hiển thị41=40+1, giữ59+40=99 rồi99+1=100 trong cùng dòng. Phần đang dùng được đánh dấu; bỏ thẻ “sau phần” và nhãn+40/+1 lặp bên ngoài. Không đổi chương trình/kho.
- **X5a cộng/trừ:** ba chặng ngoặc → nhân kết quả → cộng/trừ cuối. Ngoặc và phép cuối dùng cách cộng/bớt theo chục/đơn vị của C; tích dùng hai thẻ phần chục/đơn vị như M6. Ví dụ65×9 làm60×9,5×9 rồi ghép; bỏ cửu chương bắt buộc6×9 rồi nhân10. Chi tiết nhỏ vẫn mở qua trợ giúp phép đang hỏi.
- **T1 nhân25 + căn:** cụm nhân25 dùng mô hình M5-25:25=100÷4, chia4 bằng hai lần chia đôi rồi nhân100. Prep giải thích trước; runtime chỉ hiện các phép đã đúng và câu hỏi hiện tại. Cụm căn có hình vuông ghi diện tích, tìm cạnh×cạnh; chỉ kết quả đúng mới thành cạnh. Hai cụm độc lập vẫn chọn thứ tự giải được ở mức tự chọn.
- **T1 bình phương − tích:** dùng lại squareProgram/SquareArea vừa sửa, hai dải hỏi riêng và điền vào đúng mảnh. 46²=1600+240+240+36. Tích28×14 dùng hai thẻ28×10/28×4 như M7, ghép rồi lấy hiệu. Chục tròn40²/50² giữ một phép bình phương, không sinh mảnh0. Chia nhóm theo ID nguồn động, không mặc định bình phương luôn sáu node.
- Prep mở đầy đủ ba chặng; runtime chỉ mở chặng đang làm và giữ kết quả/chi tiết chặng cũ. Chặng chưa tới không bày chi tiết; biểu thức chỉ hiện bản thay cụm khi đã có kết quả để tránh lặp đề ban đầu. Một vùng nhập chính, không tạo form trên hình. Câu dài cuộn trong vùng bài, không thu phím.
- Hướng dẫn ngoài thẻ danh mục và prep đã đổi riêng cho X5a/T1; C6 nói rõ cộng40 rồi1. Không đổi nội dung snapshot để sửa nhãn danh mục.

Chương trình mới ở `src/library/coordinated-program.js`, renderer `CoordinatedStages.jsx`, dùng lại các component đã duyệt. ID kết quả gốc giữ để nối biểu thức/assessment; node mới có namespace `__part_*`/`n1__half` và các `sq_*` đã dùng trước.

Phiên X5a có node chi tiết cũ `__số`, phiên T1 đã làm bước chia4 cũ hoặc phần bình phương cũ giữ chương trình cũ nốt câu. Không xóa/suy đáp án chưa làm, giữ input/accepted values/completion/ghi chú. Các câu mới dùng bản mới. C6 chỉ đổi renderer nên phiên đang dở thấy bố cục mới ngay. C6 reviewVersion`visual-c6-sequence-v2`, bốn bài phối hợp`visual-coordinated-stages-v3`; notes/approval cũ lưu, yêu cầu review lại bản hình mới.

Giữ lịch hỗ trợ,10câu tập/20câu kiểm tra, source d/benchmark/pass, N nhỏ pending; không tạo gate adaptive hoặc policy game mới.

## Kiểm chứng

[150 kiểm tra](test-results.txt), [build/package](build-results.txt) qua. Bộ mới kiểm toàn210fact của năm mục, mọi bước đúng toán, chỉ accepted values hiện trong hình, nhập sai/gõ/restore không thay mô hình.939snapshot cần chương trình legacy giữ nguyên và hoàn thành; các snapshot còn lại giữ accepted values khi tiếp tục. Hai thứ tự độc lập và rút/mở hỗ trợ, direct/exam qua.

Hồi quy toàn thư viện [2.932câu/14.064trạng thái/166route](regression-checks.json) qua. Hash kho không đổi `fcfefb55a3b442381e51ee24ae94de69bdcc75a97c7433e92cffedba90b18f32`. Hai assertion cũ kỳ vọngC6 còn renderer cũ đã cập nhật theo yêu cầu mới; không đổi kỳ vọng các bài khác.

Browser CUA dùng fixture `tests/qa/division-anchor.html`, persist=false; không đọc/ghi phiên/notes Huy:

- Prep cả năm mục390×844: hướng dẫn riêng, mô hình đầy đủ, documentWidth390. [Mô tả/đo](browser-prep.json), [ảnhC6](screenshots/C6-prep-390.png), [X5acộng](screenshots/X5a-add-prep-390.png), [X5atrừ](screenshots/X5a-sub-prep-390.png), [T1nhân25](screenshots/T1-times25-root-prep-390.png), [T1bìnhphương](screenshots/T1-square-product-prep-390.png).
- X5a-add runtime(31+16)×4+48: tại40×4 nhập9sai→160đúng; giữ160 trên thẻ, sau đó28→188→228→236 hoàn tất. [Ảnh](screenshots/X5a-add-runtime-390.png).
- T1bìnhphương:41²−29×14, tại dải thứ hai nhập40→1→1640→1680→1681, chuyển sang29×10/29×4;290→116→406→1275 hoàn tất. [Ảnh dải](screenshots/T1-square-runtime-390.png).
- T1nhân25: thấy80÷2=40, bước tiếp40÷2; sau cụm nhân2000, hình căn2025 hỏi cạnh.45→2045 hoàn tất. [Ảnh căn](screenshots/T1-root-runtime-390.png).
- Runtime cả năm ở320×568: [đo](browser-mobile.json), không tràn ngang; inputbottom270,06–279,36 < dock285. Mô hình và lịch sử cuộn khi màn thấp; không tuyên bố mọi phần luôn cùng nằm trong viewport. Console cuối khôngwarn/error. Đã đóng tabQA/resetviewport.

Chưa máy thật, accessibility đầy đủ hoặc browser trọn mọi fact/nhánh. Chưa nghiệm thu toàn83mục/deploy. Server65436 tiếp tục chạy; Huy tải lại các route năm mục để review. Phiên legacy giữ nốt câu cũ, không reset để ép thấy bản mới.
