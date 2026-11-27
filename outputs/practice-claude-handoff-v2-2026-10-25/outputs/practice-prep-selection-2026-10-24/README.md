# Sửa nút chọn phương pháp/bước —24/10/2026

Source59a30c17f079a91b77bb5d458dcb0c437be65f30, branch codex/practice-operation-v1, working tree sạch. Đã deploy staging SUCCESS01:16:57 VN24/10, deploymentd5f1ba2a-49d3-4ec2-9f63-7f0071ec874b; HTTPS01:17:22 VN xác minh đúngbundle và API chọn25%→75%→20% bằng guest riêng. Preview65335 phục vụ bundle index-d4455a685bc5c957fa6aa6003a710923.js.

Ảnh user01:12 giữ tại user-before.png. OperationPrep khóa method/stage bằng disabled={guided} dù vẫn có kiểu dáng nút bình thường. Ảnh không tự cho biết React state, nhưng source chỉ khóa các nút này theo guided, và lỗi có thể tái hiện bằng component với guided=true.

Sửa cả method và stage: chỉ busy mới disable. Chọn cùng lựa chọn giữ nguyên gợi ý; chọn khác clearguided để request dùng free practice, giữ targetGame. Caption thông báo chọn khác là tự luyện. Cần đổi source vì server luôn resolve phương pháp guided từ mục tiêu, không cho client tự gửi method khác để ghi nhầm đạt mục tiêu. Selector, ngân hàng câu, benchmark,20/18 không đổi.

Kiểm tra: actual OperationPrep callbacks/SSR25%→75% và chọn bước khác; lesson đổi, busy khóa toàn bộ controls.300vídụ số/583phéptính/60mục; app TypeScript/export PASS. Operation130000câu/148journeys/452entries PASS, có paired assertion guided không thể ép phương pháp khác nhưng free chọn75% được. local.json xác nhận bundle/copy mới. Không claim browser interaction/visual pass; CUA vẫn blocked từ lần kiểm tra gần nhất.

Không reset hồ sơ hoặc đổi production/native. Staging đã online59a30c1. deployment.json và https.json lưu bằng chứng; cả ba request đều free/20câu/min18, không dùng hồ sơ của Huy. Chưa thử click thực tế qua browser; callback/SSR và API là hai lớp kiểm tra khác nhau, không thay visual QA.
