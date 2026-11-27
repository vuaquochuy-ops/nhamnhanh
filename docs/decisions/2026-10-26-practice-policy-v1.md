# Chốt ngưỡng 12 miền nhỏ và chọn gợi ý Cháy Não V1

Ngày 26/10/2026. **Đã chốt theo yêu cầu trực tiếp của Huy: “Ok triển khai như bạn đề xuất đi”**, sau khi được trình bày đầy đủ bảng N/min của 12 miền, quy tắc không hồi tố, và công thức tốc độ T/max(A,T) cùng ví dụ. Lượt “tiếp tục” sau đó yêu cầu hoàn tất công việc đang làm. Quyết định này bổ sung các approval trước chỉ cho phép bài ngắn/flow và ngưỡng0,05, không yêu cầu Huy duyệt lại những phần đã chốt.

## Miền nhỏ

Policy `small-domains-20261026-v1`: mỗi bài hỏi hết N fact đúng miền, mỗi fact một lần, xáo thứ tự; minQualified=ceil(0,9N) theo đúng bảng ở [policy chi tiết](../product/practice-production-policy-draft.md). S1 9/10; S3 5/5; S5 8/8; SQ13-19 7/7; SQ20-29 9/10; SQ30-39 9/10; SQ40-50 10/11; ROOT6-12 7/7; ROOT13-19 7/7; ROOT20-25 6/6; ROOT26-35 9/10; ROOT36-50 14/15.

Giữ thời gian/qualified đúng độc lập, không trợ giúp/gián đoạn. Không ghép/lặp cho đủ20, không dùng log cá nhân để chọn đường luyện tự do. Master đủ83course; fresh full pass theo gợi ý đóng đúng course/mode/scope, evidence mới có thể khơi lại. Tự luyện vẫn có thể nhận Master nhưng không đóng nhu cầu guided.

Phiên/kết quả pending cũ giữ rule cũ, không tự đổi thành master; tiến độ học/tập/master hợp lệ khác giữ. START exam mới chụp rule mới. Giữ bank/miền/recipe/số câu/thời gian; chỉ bổ sung policy chấm riêng. Không phát tán pass nhóm thành các miền con; claim yêu cầu provenance của policy mới.

## Cháy Não

Policy `blitz-balanced-selection-v1`: dùng T dạng tích phân Wilson trên mức thiếu hụt d=clamp((r−0,6)/0,4,0,1); P=max(A,T); đủ điều kiện cạnh tranh khi P≥0,05, tối đa hai dạng, không quota/không bắt đủ. Cùng điểm A/T thì ưu tiên độ đúng, giữ các tie-break hiện có. Giữ cửa sổ/bằng chứng/timing/cutoff hiện hành và tách credit vào học với bằng chứng tạo nhu cầu. Công thức T/max đã có code; lượt này khóa tên version và trạng thái policy, không thay số học.

Ngưỡng0,05/Wilson90/<60% đã chốt vẫn giữ. T không phải cận tin cậy thời gian90%; max là lựa chọn sản phẩm, không chứng minh hai nhu cầu có cùng hiệu quả giáo dục. Rule này chọn gợi ý luyện, không đổi điểm/thanh trong trận hoặc pass bài v2 thường20/18. Không cần tiếp tục ghi T/max là Draft chờ duyệt production.

## Trạng thái triển khai

Local `83bdd5e5fc67c459979c2210d7b8e7e967c0ad4f`, nhánh `codex/practice-policy-v1-20261026`, checkout `work/practice-policy-v1-20261026`; nền staging mới7bc8850 giữ reviewClaude, ghép ba sửa audit thànhac33a81/e99a37a. [Bằng chứng](../../outputs/practice-policy-v1-2026-10-26/README.md):11nhóm policy,41HTTPmới,27SSR, hồi quy v2/logic/target/context/evidence/Blitz/Tower/operations/goals/fixture,TS/export/package118qua. Chưa push/deploy hoặc QA browser/máy thật mới; mở serverbrowserQA bị auto-review từ chối do hếtquota reviewer. Không nới rào chắn hoặc bypass. Production activation/main/hosting và nghiệm thu là việc riêng, approvalpolicy không tự là lệnh deploy.
