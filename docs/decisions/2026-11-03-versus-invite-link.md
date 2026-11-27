# 03/11 — Link mời đấu 1v1

Trạng thái: **Huy duyệt 03/11 prototype bản 2 và copy trong spec; đã implement/deploy staging d6d3da9; QA hai profile Chrome đã qua, máy thật còn Pending; production4da3098 đã phát hành theo lệnh riêngHuy, xem [release](../../outputs/codex-batch-production-2026-11-03/README.md).** Spec: [SPEC](../../outputs/versus-invite-link-2026-11-03/SPEC.md). Prototype: https://claude.ai/artifact/8KZmTPNquUwwxQBJ8Pf1Ar. Lượt giao chung: [CODEX_BATCH](../../outputs/codex-batch-2026-11-03/CODEX_BATCH.md).

## Lý do
Huy muốn mời đấu 1v1 dễ hơn. Hiện người được mời phải mở game, vào 1v1, nhập tên và gõ mã 6 số. Đua nhóm đã có link `?group=` vào thẳng phòng.

## Đề xuất
1. Link `?vs=6 số`, cùng mẫu link nhóm, không chứa tên/định danh.
2. Màn chờ của chủ phòng có khối "Mời bạn vào đấu": Gửi link mời (bảng chia sẻ của máy), Sao chép link, Sao chép mã. Mã phòng giữ nguyên.
3. Người bấm link: máy có tên thì tự vào phòng; chưa có tên thì chỉ cần nhập tên rồi Vào phòng, ẩn Tạo phòng/ô mã.
4. Phòng đóng/đầy: màn lỗi riêng, có Tạo phòng mới/Nhập mã khác. Server trả code lỗi.
5. Android trong app không join khi đang tự chuyển Chrome, tránh giữ chỗ hai lần/lỗi cùng chủ.
6. Bản 2 theo góp ý Huy (design chán): thế đối đầu VS, vé mời; khi đủ 2 người hiện lịch sử đối đầu (tỷ số, 5 trận gần nhất, câu nhắc), server gửi tóm tắt cặp trước trận.
7. Đo bằng event `versus_invite` và `joinVia` link/code.

Ngoài phạm vi: ảnh xem trước riêng từng phòng, đổi luật 1v1, app native.

## Bổ sung EN đã duyệt 03/11

Nguồn: Huy trả lời trong chat triển khai “Duyệt 4 câu EN này”. Dùng “Copied.”; “Invite copied. Paste it into a message to your friend.”; “Could not copy. You can read the room code above.”; tiêu đề share “Nhẩm Nhanh · 1v1 Duel”. Không thay các câu VI/EN khác đã duyệt.

[Trạng thái triển khai và giới hạn QA](../../outputs/codex-batch-2026-11-03/IMPLEMENTATION_STATUS.md).
