# Kiểm chứng gói v2

Đã chạy trên bản sao độc lập trong `/private/tmp`, không sửa source gốc hoặc các snapshot bằng chứng trong gói. Node v24.10.0 / npm11.6.0; dependencies có sẵn được liên kết chỉ trong bản sao test, không đóng vàoZIP. Đây không phải kiểm chứng cài dependency từ mạng trên máy sạch.

- Build Vite88modules và contractpackaging: PASS.
- Toàn bộ `.test.mjs`: **214/214 PASS**, gồm hosting checks.
- Năm suite CJS trọng tâm mới nhất: **35/35 PASS**, gồm C6/X5a/T1, bình phương, lũy thừa, cộng từng phần và toàn thư viện.
- Hồi quy2.932câu/83mục/166route, snapshotlegacy và giữacceptedvalues đều qua; report gốc gần nhất150checks kèm nguyên trongoutputs/practice-c6-coordinated-2026-10-25.
- 1.797file có provenance ban đầu khớp hash cả bản gốc và bản sao; manifest cuối được sinh sau khi tài liệu trạng thái hoàn tất.
- Matrix83mục/2.932fact và12assessmentpending sinh từ chínhcode/sourcev2, không từnotes hay suy approval.
- Tool tạo gói trảvề đã thử trong temp: nhận đúngfileadded/modified/deleted, bao gồmreport được testtựsinh, đóng đủsource/baseline/report/changes và loại dependencies/dist/git.
- LinkMarkdown từ các tài liệu khởi đầu có đích trong gói. Linklịch sử trongdocs/source/report có thể dẫn chat/privatepath ngoài gói; không phải phụ thuộc runtime. Coverage nguồn kế thừa từ gói v1 được giữ trongreference/v1-PROVENANCE.json.
- Không có .git/node_modules/dist/file.env/credential/database/rawplayerrecords trongpayload. Không đọc/exportlocalStorage.

Không chạy browser hoặc máy thật mới trong lượt đóng gói; có ảnh/bằng chứng browser390/320px của các lượt sửa mới nhất. Không xác minh live staging/Figma, không deploy/push/merge. Reportmotionv1 là bằng chứng lịch sử doClaude ghi, không phải nghiệm thu motionv2.

Chi tiết command/result/runtime trongVALIDATION.json vàvalidation/*.log. Scriptverify-package.py kiểm payload trước khi sửa; khi Claude chỉnh source, hashkhác là điều bình thường, dùngcreate-return.py để tạo diff so BASELINE-SOURCE-MANIFEST.json.
