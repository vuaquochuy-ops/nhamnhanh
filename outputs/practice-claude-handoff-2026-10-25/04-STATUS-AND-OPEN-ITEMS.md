# Trạng thái và các điểm còn mở

## Đã có trong code local

83 mục đều đi qua khung lời giải hiện dần. Phản hồi xuất17:13 gồm82ghi chú:58mục cần sửa đã có code sửa,23mục đã duyệt ở thời điểm export giữ lại version lúc đó; C12-add không có nội dung sửa, C6 không có ghi chú. Sau đó có nhiều vòng sửa riêng C1/C12-chain/M1/M2/M3/M4/M4a/M5/M6/M7. Approval của bản cũ không tự phê duyệt renderer mới.

Bảng `COURSES.md` được sinh từ chính source hiện đóng gói, gồm reviewVersion từng bài. Đây là bảng code/version, không phải danh sách trạng thái đồng ý live. Bảng phản hồi17:13 ở `outputs/practice-feedback-2026-10-25/REVIEW-MATRIX.md` là snapshot đúng thời điểm đó.

## Những điều chưa được chốt

- 12 assessment miền nhỏ còn minQualified=null: S1,S3,S5; SQ13-19,SQ20-29,SQ30-39,SQ40-50; ROOT6-12,ROOT13-19,ROOT20-25,ROOT26-35,ROOT36-50. Không tự dùngceil(0,9N), lặp/gộp để đủ20hoặc cấp pass.
- Miền căn/bình phương, coverage/exposure, số câu và ngưỡng cuối cùng còn cần duyệt đúng từng bài.
- Cơ chế Nhớ và lịch gợi nhớ hiện là thử nghiệm; các hình đã có không tự chứng minh chính sách học thuộc đã duyệt.
- Lịch10câu là baseline review hiện có, chưa là adaptive policy chung được kiểm chứng. Không khôi phục gate “2/3câu đúng thì tự chuyển” của pilot cũ.
- Mapping83mục→selector trước aggregation/rank/topK, completion/cutoff đúng method/domain, migration thành tích cũ và phân phối production chưa được hoàn tất bằng việc có prototype.
- Các đề xuất selector Cháy Não/Leo Tháp phải đọc trạng thái riêng. Không áp draft của một mode sang mode khác hoặc thay rule selector trong vòng hiệu ứng.

Các điểm này không cản polish phần đã đủ rõ. Nếu một thay đổi thực sự cần chốt sản phẩm, nêu cụ thể bài/trạng thái đang vướng sau khi đọc nguồn; không hỏi lại quyết định đã có.

## QA và phát hành

Logic/build/ReactSSR có nhiều bằng chứng theo từng vòng. Ở các chỉnh cuối ngày, browser bị công cụ của phiên trước chặn và chưa có screenshot/visualQA mới/máy thật. Không đồng nhất trường hợp này với việc thiết kế hoặc Huy chưa bật quyền; khả năng công cụ từng bất nhất. Claude kiểm lại khả năng môi trường mới và thử trực tiếp nếu được hỗ trợ.

Gói bàn giao chưa xác minh live staging/cloud Figma ngày25/10. Bằng chứng release24/10 được giữ để truy vết, không phải cam kết live tại thời điểm Claude mở gói. Không có deploy, production merge, TestFlight hoặc AppReview trong yêu cầu gom context này.

## Nguồn nên tra khi cần chi tiết

- `docs/product/practice-learning-ux-spec.md`: đầy đủ UX/data/error/timing/migration/acceptance, đọc cùng các cập nhật muộn.
- `docs/decisions/2026-10-25-*.md`: các quyết định mới nhất, kèm nguồn/lý do.
- `outputs/practice-shared-ux-spec-2026-10-25/`: ma trận83bài và template.
- `outputs/practice-curriculum-review-2026-10-24/`:83phiếu, kho sinh/tác vụ, mapping và review cũ.
- `outputs/practice-feedback-2026-10-25/`: góp ý17:13, làm rõ và phạm vi sửa.
- `sources/practice-approved/`: snapshot ban đầu có Figma/flow và benchmark lịch sử; không sửa thành spec mới.
- `docs/sources/threads.json`: đầu mối chat gốc; đã ghi giới hạn độ phủ, không tuyên bố đã đọc toàn bộ mọi chat.
