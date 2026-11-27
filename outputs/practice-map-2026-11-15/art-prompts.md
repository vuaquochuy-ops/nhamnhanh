# Prompt vẽ thử nền bản đồ luyện tập (Draft, 15/11/2026)

Mục đích: Huy nhờ Codex tạo ảnh thử **4 phong cách** cho cùng một cảnh, **chặng Lớp 1 · cấp Tiểu học**, để chọn hướng. Chưa phải tài sản chính thức của game.

## Gửi Codex

> Dùng công cụ tạo ảnh của bạn, tạo **mỗi option 1 ảnh** theo prompt bên dưới (giữ nguyên prompt tiếng Anh). Kích thước dọc **1024×1792** (hoặc gần nhất có thể). Lưu vào `outputs/practice-map-2026-11-15/art-options/` với tên `option-A.png`, `option-B.png`, `option-C.png`, `option-D.png`. Không sửa code game. Nếu không có công cụ tạo ảnh thì báo lại, đừng tự vẽ bằng code.

## Phần chung (đã gộp sẵn vào từng prompt)

- Ảnh nền **dọc cho bản đồ màn chơi mobile**, cuộn từ dưới lên.
- **Chừa một con đường uốn lượn trống ở giữa** để sau này đặt nút màn lên. Không vẽ nút, số, chữ, giao diện.
- Màu chủ đạo theo game: giấy `#EEF2F7`, mực xanh đậm `#1C2A4A`, bút đỏ `#D6362F`, dạ quang `#FFE45C`, xanh đạt `#1E8C6E`, trắng.
- Nội dung Tiểu học Việt Nam: sân trường, cổng trường, trống trường, cây phượng, đồ dùng học tập.
- Không chữ, không logo, không nhân vật người.

---

## Option A · Thế giới đồ dùng học tập 3D (gần Toy Blast nhất)

Đồ dùng học tập khổng lồ, bóng bẩy như đồ chơi, đặt trên một trang vở ô ly rộng như mặt đất.

```
Vertical mobile game level-map background, 1024x1792, top-down three-quarter view, glossy toy-like 3D render in the style of polished casual puzzle games. A giant open Vietnamese grid notebook page (light blue-grey #EEF2F7 paper with fine square grid lines and a thin red margin line) forms the ground. A wide empty winding path of clean white paper snakes from the bottom to the top through the center, left completely free of objects. Along both sides, oversized school supplies arranged like a playful landscape: yellow pencils standing like trees, a stack of textbooks like a hill, rulers as fences, a round eraser, a pencil sharpener, a crayon cup, an apple, a small kite. At the bottom: a cute small Vietnamese primary school with a red-tile roof, a school gate, a red wooden school drum on a stand, a flamboyant tree with red flowers. Soft studio lighting, gentle shadows, rounded shapes, saturated but limited palette built around navy #1C2A4A, red #D6362F, highlighter yellow #FFE45C, green #1E8C6E and white. Clean, cheerful, high detail, no text, no numbers, no UI, no people.
```

## Option B · Giấy cắt dán nhiều lớp (papercraft)

Toàn bộ cảnh làm bằng giấy cắt xếp lớp, có bóng đổ giữa các lớp; hợp chất "vở" của game.

```
Vertical mobile game level-map background, 1024x1792, layered papercraft diorama made of cut paper, visible paper thickness and soft drop shadows between layers. Base layer is light grid notebook paper (#EEF2F7 with fine square grid). A wide winding empty path cut from plain white paper runs from bottom to top through the center, kept clear. Paper-cut scenery on both sides: rolling paper hills, paper pencils, paper rulers, paper books, paper clouds, small paper stars. At the bottom a paper-cut Vietnamese primary school with gate, school drum and a flamboyant tree with red paper flowers. Strictly limited palette: navy #1C2A4A, red #D6362F, highlighter yellow #FFE45C, green #1E8C6E, white and the pale paper color. Crisp, tactile, cozy, handcrafted, no text, no numbers, no UI, no people.
```

## Option C · Bàn học nhìn từ trên xuống (đồ thật, phong cách đất sét)

Con đường là nét vẽ trên vở mở, xung quanh là bàn học với đồ dùng thật dạng đất sét mềm.

```
Vertical mobile game level-map background, 1024x1792, top-down view of a student's desk rendered in soft claymation / clay 3D style. An open Vietnamese grid notebook fills the center; a wide winding blank path drawn as a soft highlighter-yellow (#FFE45C) band runs from bottom to top across the notebook pages, left empty. Around the notebook on the desk: a navy (#1C2A4A) pencil case, pencils, a ruler, an eraser, a sharpener, a red (#D6362F) apple, a small chalkboard slate, sticky notes, a green (#1E8C6E) water bottle. Near the bottom edge a small clay model of a Vietnamese primary school with a school drum. Warm soft lighting from top-left, smooth rounded clay forms, limited palette of navy, red, highlighter yellow, green, white and pale paper #EEF2F7. Friendly, premium, no text, no numbers, no UI, no people.
```

## Option D · Tranh minh họa phẳng có chiều sâu (2.5D vector)

Khung cảnh trường học dạng tranh minh họa phẳng nhưng có lớp xa gần, viền mực đậm giống các thẻ trong app.

```
Vertical mobile game level-map background, 1024x1792, flat 2.5D vector illustration with bold navy (#1C2A4A) outlines and simple cel shading, consistent with a clean mobile app UI. A wide empty winding path of white paper with subtle grid texture runs from bottom to top through the center and stays clear. Scenery in layered depth: a Vietnamese primary schoolyard at the bottom with a red-tile-roof school, a gate, a red school drum on a wooden stand, a flamboyant tree with red flowers; further up, grassy terraces with oversized pencils, rulers and stacked books as landmarks, a kite, small clouds. Background paper tone #EEF2F7 with faint square grid. Strictly limited palette: navy #1C2A4A, red #D6362F, highlighter yellow #FFE45C, green #1E8C6E, white. Clean, modern, charming, generous empty space around the path, no text, no numbers, no UI, no people.
```

---

## Sau khi có ảnh

- Huy chọn 1 option (hoặc ghép ý). Claude viết tiếp bộ prompt cho **6 cấp còn lại** cùng phong cách, prompt **nút màn** (Thành thạo / Tốc độ / Kiểm tra / Thi, ba trạng thái), **nhãn tên chặng**, **cổng chuyển cấp**.
- Ảnh AI thường lệch màu và khó nối liền giữa các đoạn; bản chính thức nên để họa sĩ chỉnh hoặc vẽ lại theo option đã chọn.
