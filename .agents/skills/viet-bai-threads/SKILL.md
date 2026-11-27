---
name: viet-bai-threads
description: Viết bài Threads cho Nhẩm Nhanh đúng giọng người thật (không "AI"), theo kiểu các bài đã thắng. Dùng khi Huy nhờ viết/sửa bài Threads, bài để bạn bè đăng, hoặc hỏi "viết bài kiểu thối não". Bản v0, giả thuyết chưa kiểm chứng đủ.
---

# Viết bài Threads Nhẩm Nhanh

Mục tiêu: ra bài mà người đọc tưởng một bạn thật vừa gõ ra, không phải bài được "soạn". Mục tiêu reach, không phải thông báo sản phẩm.

## Đọc trước khi viết (theo thứ tự)
1. `references/danh-sach-cam.md`: dấu hiệu AI, **luật cứng**.
2. `references/corpus-huy-gan-nhan.md`: bài thắng/thua Huy gắn nhãn. Chọn 2 bài thắng gần persona nhất làm mẫu giọng.
3. `references/giong-gia-thuyet.md`: giả thuyết vì sao thắng/thua (chưa kiểm chứng, n nhỏ, đừng coi là luật).
4. `references/cap-truoc-sau.md`: các lần Huy sửa bản AI. Tránh lặp lại lỗi trong đó.
5. `references/audience.md`: ai đọc kênh này (nữ 18–34).
6. `references/cam-xuc-no.md`: bảng cảm xúc để chọn tham số `cảm xúc`.
7. `references/persona.md`: giọng theo người đăng (P1–P6).
8. `references/cau-truc.md`: thư viện cấu trúc bài (S1–S10).
9. `references/hoc-tu-congchuahatdieu.md`: case ngoài làm top-of-funnel bền (series cố định, caption ngắn, ảnh thật).
10. `references/tai-khoan-persona.md`: danh mục account persona (mỗi account một persona + định dạng ảnh + câu cửa miệng), rủi ro nền tảng.
11. `references/kho-su-that.md`: sự thật thật của Huy. **Chỉ dùng chi tiết có trong file này hoặc Huy vừa nói.**

## Đầu vào cần có
- 4 biến: nhãn ("lớp mấy"), nỗi đau (TikTok, não đơ...), bằng chứng (ảnh/video gì), lời mời (nếu có).
- 1 cảm xúc chính (chọn từ `cam-xuc-no.md`); mỗi bài chỉ một.
- Mốc lịch của ngày đăng (ngày lễ, sự kiện) nếu có: dùng làm hook, chỉ đúng ngày đó.
- 1–3 sự thật thật. Thiếu thì **hỏi Huy**, không bịa số, điểm, giờ, câu sai.
- Persona người đăng (P1–P6 trong `persona.md`) và cấu trúc bài (S1–S10 trong `cau-truc.md`). Mặc định: P1 + S1.

## Quy trình
1. Chọn persona + cấu trúc + cảm xúc; lấy 1 mẫu thắng gần nhất cùng persona/cấu trúc. Nếu Huy nhờ "một loạt bài" hoặc "kế hoạch tuần", trả một bộ đa dạng: mỗi bài một tổ hợp persona × cấu trúc × cảm xúc khác nhau, ghi nhãn tổ hợp ở đầu mỗi bài (để Huy theo dõi hit-rate, không đăng nhãn). **Phân bổ: ít nhất 50% bài là message đã work (M1–M4, exploit, vẫn đổi một biến mỗi lần), tối đa 50% là explore** (xem `tai-khoan-persona.md`, mục Phân bổ nỗ lực).
2. Viết **3 bản khác nhau về cách mở và độ dài**:
   - A cụt: 2–3 dòng, nổ một phát (kiểu #4/#6).
   - B nổ: ~4 dòng, cảm xúc dâng, kết bằng lệnh hoặc chửi người đọc.
   - C tự giễu hoặc gáy: mâu thuẫn bản sắc, kết cực đoan.
3. Tự soát từng bản với `danh-sach-cam.md`. Sửa đến khi không dính.
4. Trả cho Huy: 3 bản + **ảnh brief** (ảnh/màn nào, chữ trong ảnh nếu có, bố cục; nhiều account sống bằng hình, caption chỉ là phản ứng ngắn; ảnh phải là ảnh thật từ game, không dựng chat giả như của người chơi thật) + "link để ở reply ghim, không để trong bài". Không giải thích dài.

## Với bài nhờ người khác đăng
Không đưa bài hoàn chỉnh. Cho **ý chính dạng gạch đầu dòng**: cảm xúc cần có, 1 sự thật thật của họ, nhãn kết quả, hướng cuối bài. Họ tự viết bằng giọng họ.

## Nguyên tắc rút từ ví dụ (giả thuyết, cập nhật khi có thêm dữ liệu)
- Nổ cảm xúc rồi quay ra người đọc; không quay vào trong để giải thích hay nhìn lại.
- Game là nhân vật: "nó chấm t lớp 6", "nó chửi t ngu".
- Có khoảng cách giữa tôi tưởng mình là X và kết quả là Y, kèm nhãn có số.
- Không khoe giỏi.
- Kết bằng lệnh, chửi hoặc cảm thán. Không CTA lịch sự, không xin góp ý.
- Không có mở bài, không có kết bài tròn.
- Ảnh kết quả thật (câu dễ sai, nhãn lớp X) làm bài đáng tin; lời viết không cần giải thích ảnh.
- Từ bài Huy tự viết 24/11 (`cap-truoc-sau.md` cặp 2): dùng chữ thật game hiển thị làm punchline ("trình lớp 6", "hệ Never Give Up"); câu chửi người đăng tự chế; game "gáy", "bait"; hook theo mốc lịch. Chưa biết kết quả bài này, coi là giả thuyết.

## Không làm
Không đăng bài, không viết bài giả làm người dùng thật khi chưa rõ người đăng là ai (người đăng phải thật sự chơi game và thật sự thấy như vậy; hợp tác trả tiền phải ghi rõ theo quy định quảng cáo).
