# Danh sách việc tối ưu Nhẩm Nhanh · 02/11/2026 (Draft)

Mục tiêu: retention khoảng P70 benchmark GameAnalytics (D1 ~28%, D7 ~6%). Hiện tại: D1 11,0%, D7 2,6% (snapshot 02/11 09:40 VN). Chi tiết số liệu ở [README](README.md).

Hướng ưu tiên (Draft): dồn phần lớn công sức vào **người mới → quay lại lần 2**. Dùng nhóm đã ở lại làm nguồn **rủ thêm người** (thách bạn) và làm mẫu học hỏi.

## A. Đã chốt, đang giao Codex (chỉ staging)
| # | Việc | Trạng thái | Tài liệu |
|---|---|---|---|
| A1 | Từ trình duyệt trong app → Safari/Chrome (iPhone: bảng sau ván đầu; Android: tự chuyển) | Plan + prompt đã có | [CODEX_PLAN](../safari-escape-test-2026-11-02/CODEX_PLAN.md) |
| A2 | Sửa đăng nhập/đăng ký/lấy lại tài khoản (Zalo hỗ trợ) | Plan + prompt đã có | [CODEX_PLAN](../login-prototype-2026-11-02/CODEX_PLAN.md) |

## R. Hiểu người chơi bằng hành vi, không cần phỏng vấn (02/11)
Huy: phỏng vấn trước đây không hiệu quả. Thay bằng các phép thử nhỏ đo trên hành vi.
| # | Việc | Trả lời câu hỏi |
|---|---|---|
| R1 | Câu hỏi 1 chạm khi người chơi quay lại: "Bạn mở lại Nhẩm Nhanh bằng cách nào?" (tab còn mở / link hoặc bài đã lưu / thấy bài trên Threads / tự tìm / bạn gửi / icon màn hình chính) | Đường quay lại thật là gì |
| R2 | Nút "Nhắc tôi ngày mai" sau phiên đầu (Zalo / thêm vào màn hình chính), chưa cần làm xong tính năng | Người chơi có muốn được nhắc không |
| R3 | A/B trên đợt bài Threads tiếp theo (~2.000 người mới/ngày): một thay đổi mỗi lần, đo D1 | Thay đổi nào kéo D1 thật |
| R4 | Thăm dò bằng chính bài/bình luận Threads | Hỏi được người đã rời game |

## B. Đề xuất, chờ Huy quyết (xếp theo ưu tiên; B2–B10 cũng chờ kết quả R)
| # | Việc | Nhóm nhắm | Câu hỏi cần quyết |
|---|---|---|---|
| B1 | ~~Độ khó & mastery~~ **tạm dừng 02/11**: chưa có bằng chứng người chơi chơi vì mastery ([tài liệu](../difficulty-2026-11-02/README.md) mục 8) | — | — |
| B2 | Thử thách ngày + chuỗi ngày + bảng xếp hạng ngày | Người mới → thói quen (D7) | Phạm vi bản đầu |
| B3 | Thách bạn không cần online cùng lúc (link mang bộ câu + kết quả) | Nhóm đã ở lại → rủ người mới | Gộp với B2? |
| B4 | **Thêm vào màn hình chính: Huy quyết đẩy luôn 02/11** ([kế hoạch + prototype](../homescreen-icon-2026-11-02/README.md)): sửa icon, bài Threads, hướng dẫn trong game nối với A1, Android cài 1 chạm; app native khi Apple duyệt | Cả hai | Gộp vào plan Codex A1? |
| B5 | Mời thử Cháy Não/Leo Tháp sau ván Nước Rút (38% người mới chỉ chơi Nước Rút) | Người mới | Có giữ nhóm đối chứng? |
| B6 | Mời tạo tài khoản ở màn kỷ lục mới | Người mới | Đã có trong A2 (L5) |
| B7 | Bàn phím: hỏi kiểu 123/789 ở ván đầu, chặn bấm đúp nhầm; chữ "Ngu"/"Vãi" mặc định nhẹ cho người mới | Người mới | |
| B8 | Bậc cho Cháy Não (bậc đầu dễ đạt) | Nhóm đã ở lại | Rule Cháy Não còn Draft |
| B9 | Hiệu ứng gameplay cho lên bậc/phá kỷ lục/thắng bạn | Nhóm đã ở lại | Sau B1–B3 |
| B10 | Ghép trận ngẫu nhiên 1v1 | Nhóm đã ở lại | Chờ đủ người online |

## C. Nền đo lường (không tăng retention, nhưng cần để biết việc nào có tác dụng)
| # | Việc |
|---|---|
| C1 | Gắn cờ thiết bị/tài khoản test (`research_flags` đang trống) |
| C2 | Đếm D1/D7 theo người (nối khi chuyển trình duyệt/đăng nhập), song song theo visitor |
| C3 | `client_error` gửi nội dung lỗi (5,7% người chơi gặp lỗi không rõ) |
| C4 | Bảng admin tự tính lại độ khó từng dạng hằng tuần |

## D. Dọn dẹp
- Xóa repo công khai `vuaquochuy-ops/nham-nhanh-escape-test` khi Codex không cần prototype nữa.
