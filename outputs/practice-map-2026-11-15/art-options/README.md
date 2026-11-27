# Ảnh thử phong cách nền bản đồ luyện tập — Lớp 1 · Tiểu học

## Đoạn 3 màn · Trang vở nghịch ngợm — L/M/N

Ngày 16/11/2026, giờ Việt Nam. Theo lời Huy “ok thử xem” cho đề xuất làm một đoạn 3 màn thật chỉn chu: đồ dùng có vai trò trong đường đi, màn hiện tại là giấy ghi chú, điểm được khoanh bút đỏ. Tạo ba nghiên cứu bố cục thành phần, **chưa phải màn app hoàn chỉnh**.

Thứ tự ảnh hiển thị trong lượt chat: **ảnh 1 = L, ảnh 2 = M, ảnh 3 = N**.

- Công cụ: `image_gen.imagegen`; model cụ thể không được công bố. Ba lượt tạo độc lập, `transparent_background=false`.
- Yêu cầu khung mới trong prompt: **1024 × 1280 (4:5)**, chọn theo phạm vi nghiên cứu một đoạn 3 màn; không còn là nền toàn màn 4:7 ở vòng đầu. Đầu ra thật cả ba: **1122 × 1402 px**, gần 4:5. Giữ nguyên PNG, không crop/resize.
- Ảnh tham chiếu đã xem và thực sự đính kèm cho cả ba: `../../impeccable-home-critique-2026-10-29/02-home-blitz-390.png`.
- Dữ liệu minh họa: màn 3 đã qua 9/10, màn 4 hiện tại Bảng nhân 2 và 3, màn 5 khóa. Điểm là giả định để bố cục, không phải dữ liệu người chơi.
- Giữ nguyên toàn bộ ảnh trước. Không sửa code game, không commit/push/deploy. Trạng thái Draft; chưa chọn phong cách, chưa nghiệm thu UI/touch/scroll/máy thật.

### L

File: [option-L.png](option-L.png), **1122 × 1402 px**. Kiểm tra trực quan: Bố cục tuyến cong, hộp bút ở đáy trái và đầu bút chạm đường nối tới màn 3; màn 4 là giấy ghi chú vàng. Đủ ba màn 3–5, điểm 9/10 khoanh đỏ, chữ chính đọc được. Giấy vàng lớn hơn tỷ lệ 38% bề ngang trong prompt. Công cụ vẫn thêm chuyển sắc và cảm giác khối nhỏ ở hộp bút/tẩy/giấy, chưa hoàn toàn 2D phẳng. Khóa màn 5 khá nổi bật, cần cân lại nếu chọn phát triển.

Prompt đã dùng:

```text
Create ONE exquisitely art-directed focused UI-and-illustration study for the Vietnamese mental-math game Nhẩm Nhanh: a short section of its practice journey, ONLY THREE LEVELS, portrait 1024x1280 pixels (4:5). This is a close-up of a component on the app's paper surface, not a complete phone screen, not a presentation board. No phone frame, no header toolbar, no bottom navigation, no external backdrop or explanatory captions.

The attached real app screenshot is a BRAND REFERENCE, not a composition to copy. Preserve its recognizable paper-and-ink identity: pale cool exercise paper #EEF2F7, faint precise square grid #DCE4EE, very dark navy #1C2A4A, highlighter yellow #FFE45C, red pen #D6362F, restrained green #1E8C6E, white. Bold contemporary rounded sans-serif typography, crisp navy edges, tiny hard navy offset bases where appropriate. Every element is genuinely flat 2D graphic illustration. No gradients, 3D, glossy material, realistic lighting, soft shadows, faux paper texture, white die-cut sticker borders, rendered plastic or huge black-outline clipart. Shape design and typography must feel authored by one confident illustrator/designer.

The creative idea is "a mischievous school workbook": the school supplies and pen marks actually CREATE the journey. Avoid placing isolated decorative stickers around generic level buttons. Use one coherent small illustrated stationery group; it must be structurally related to the route. The route is the line drawn by a pencil, with a natural but disciplined continuous movement. An eraser can remove a tiny part of a nonessential line end; handwritten red marks can circle a score. These are purposeful interactions, not decorative noise. Outline objects with bold but carefully weighted 5–7px navy strokes at 1024px width; route strokes thinner at 3px. Use flat colored silhouettes with very few interior details.

STATE: exactly three levels, progression rising from bottom to top: completed level "3" in the lower area, active "4" in the middle, future locked "5" in the upper area. No other level numbers. The completed level has a green check and the red handwritten score "9/10" circled loosely in red. The active level is constructed from a charming yellow sticky-note shape, very slightly rotated, with a tiny flat folded corner, containing a bold clear "4", the small words "Tiếp theo", and the lesson title "Bảng nhân 2 và 3". Include a single small clear action "Chơi" integrated into this yellow note, not a separate giant footer. Future level 5 is pale and quiet with a small lock beside it. Correct Vietnamese accents, no gibberish, stars, lives, coins or rankings. The yellow note and lesson title are the primary focus.

This is a real usable three-stop journey, with large clear tap surfaces, legible text and about half the composition left as quiet paper. Delight comes from beautiful proportions, a striking asymmetrical composition, one expressive stationery group and restrained pen annotations. Do not fill every blank area. Do not make three large rectangular cards stacked in a list. No scenery, people, trees, stars, confetti, smiley faces or unrelated doodles. No duplicated stationery symbols. One flat yellow highlighter stroke may be used as a secondary accent. Deliver a single finished component study with no concept name printed on it.

DIRECTION: "A pencil leads the way". Put one small open red-and-navy pencil case at the bottom-left, with a yellow pencil emerging diagonally toward the lower-center; a tiny white-and-red eraser sits against the case. The pencil tip physically meets the same navy ink route that travels to completed level 3 in the lower-right, then curves back toward the yellow active lesson note in the middle-left, then goes toward future level 5 at the upper-right and exits the top edge. The note is around 38% of the canvas width, neither enormous nor tiny. The pencil case, pencil and eraser form one compact continuous visual base, roughly 20% of the canvas width, flat and beautifully designed, not a pile of disconnected stickers. Let the gentle route curves and the strong yellow rectangle balance each other.
```

### M

File: [option-M.png](option-M.png), **1122 × 1402 px**. Kiểm tra trực quan: Tuyến bám lề vở, thước/bút/tẩy chung một cụm, đường từ bút đi tới màn 3 rồi 4/5. Đủ ba màn, điểm/chữ chính đúng. Tẩy thành màu xanh/trắng thay vì đỏ/trắng; tự thêm ba nét nhấn đỏ cạnh giấy. Có chuyển sắc nhẹ ở giấy/đồ vật. Bố cục vẫn chưa kiểm nghiệm trên kích thước điện thoại thật.

Prompt đã dùng:

```text
Create ONE exquisitely art-directed focused UI-and-illustration study for the Vietnamese mental-math game Nhẩm Nhanh: a short section of its practice journey, ONLY THREE LEVELS, portrait 1024x1280 pixels (4:5). This is a close-up of a component on the app's paper surface, not a complete phone screen, not a presentation board. No phone frame, no header toolbar, no bottom navigation, no external backdrop or explanatory captions.

The attached real app screenshot is a BRAND REFERENCE, not a composition to copy. Preserve its recognizable paper-and-ink identity: pale cool exercise paper #EEF2F7, faint precise square grid #DCE4EE, very dark navy #1C2A4A, highlighter yellow #FFE45C, red pen #D6362F, restrained green #1E8C6E, white. Bold contemporary rounded sans-serif typography, crisp navy edges, tiny hard navy offset bases where appropriate. Every element is genuinely flat 2D graphic illustration. No gradients, 3D, glossy material, realistic lighting, soft shadows, faux paper texture, white die-cut sticker borders, rendered plastic or huge black-outline clipart. Shape design and typography must feel authored by one confident illustrator/designer.

The creative idea is "a mischievous school workbook": the school supplies and pen marks actually CREATE the journey. Avoid placing isolated decorative stickers around generic level buttons. Use one coherent small illustrated stationery group; it must be structurally related to the route. The route is the line drawn by a pencil, with a natural but disciplined continuous movement. An eraser can remove a tiny part of a nonessential line end; handwritten red marks can circle a score. These are purposeful interactions, not decorative noise. Outline objects with bold but carefully weighted 5–7px navy strokes at 1024px width; route strokes thinner at 3px. Use flat colored silhouettes with very few interior details.

STATE: exactly three levels, progression rising from bottom to top: completed level "3" in the lower area, active "4" in the middle, future locked "5" in the upper area. No other level numbers. The completed level has a green check and the red handwritten score "9/10" circled loosely in red. The active level is constructed from a charming yellow sticky-note shape, very slightly rotated, with a tiny flat folded corner, containing a bold clear "4", the small words "Tiếp theo", and the lesson title "Bảng nhân 2 và 3". Include a single small clear action "Chơi" integrated into this yellow note, not a separate giant footer. Future level 5 is pale and quiet with a small lock beside it. Correct Vietnamese accents, no gibberish, stars, lives, coins or rankings. The yellow note and lesson title are the primary focus.

This is a real usable three-stop journey, with large clear tap surfaces, legible text and about half the composition left as quiet paper. Delight comes from beautiful proportions, a striking asymmetrical composition, one expressive stationery group and restrained pen annotations. Do not fill every blank area. Do not make three large rectangular cards stacked in a list. No scenery, people, trees, stars, confetti, smiley faces or unrelated doodles. No duplicated stationery symbols. One flat yellow highlighter stroke may be used as a secondary accent. Deliver a single finished component study with no concept name printed on it.

DIRECTION: "A lesson in the notebook margin". Use a fine red notebook margin at the left 16% of the composition. A short yellow ruler is vertically integrated into the bottom part of this margin, with NO measurement numbers, and a small navy-and-yellow pencil lies diagonally across its base. The pencil tip draws the thin route into the paper: completed level 3 is lower-left of center, the active yellow lesson note projects boldly to the right in the middle, future 5 sits upper-left of center. The route has two expressive but controlled right-angle elbows with a small freehand curve, combining notebook alignment with playfulness. Place the small eraser directly at the end of a little pencil overrun at the ruler base, clearly erasing only that harmless tail. Build the note from the same navy-and-yellow geometry as the app's buttons. The red circled 9/10 sits beside level 3. Sophisticated editorial spacing, a lovely well-balanced piece of flat product illustration.
```

### N

File: [option-N.png](option-N.png), **1122 × 1402 px**. Kiểm tra trực quan: Tuyến chéo 3→4→5, đầu bút chạm tuyến, giấy vàng có kẹp đỏ. Đủ ba màn và chữ chính đọc được. Đường nối chuyển sang đỏ dù prompt chính yêu cầu nét navy; bút/tẩy lớn hơn ý đồ nhỏ gọn, cạnh hộp bút thành hai nét lớn ở mép đáy. Một số chuyển sắc/khối nhẹ còn hiện. Đây là biến thể hình ảnh, chưa xác lập policy trạng thái/màu.

Prompt đã dùng:

```text
Create ONE exquisitely art-directed focused UI-and-illustration study for the Vietnamese mental-math game Nhẩm Nhanh: a short section of its practice journey, ONLY THREE LEVELS, portrait 1024x1280 pixels (4:5). This is a close-up of a component on the app's paper surface, not a complete phone screen, not a presentation board. No phone frame, no header toolbar, no bottom navigation, no external backdrop or explanatory captions.

The attached real app screenshot is a BRAND REFERENCE, not a composition to copy. Preserve its recognizable paper-and-ink identity: pale cool exercise paper #EEF2F7, faint precise square grid #DCE4EE, very dark navy #1C2A4A, highlighter yellow #FFE45C, red pen #D6362F, restrained green #1E8C6E, white. Bold contemporary rounded sans-serif typography, crisp navy edges, tiny hard navy offset bases where appropriate. Every element is genuinely flat 2D graphic illustration. No gradients, 3D, glossy material, realistic lighting, soft shadows, faux paper texture, white die-cut sticker borders, rendered plastic or huge black-outline clipart. Shape design and typography must feel authored by one confident illustrator/designer.

The creative idea is "a mischievous school workbook": the school supplies and pen marks actually CREATE the journey. Avoid placing isolated decorative stickers around generic level buttons. Use one coherent small illustrated stationery group; it must be structurally related to the route. The route is the line drawn by a pencil, with a natural but disciplined continuous movement. An eraser can remove a tiny part of a nonessential line end; handwritten red marks can circle a score. These are purposeful interactions, not decorative noise. Outline objects with bold but carefully weighted 5–7px navy strokes at 1024px width; route strokes thinner at 3px. Use flat colored silhouettes with very few interior details.

STATE: exactly three levels, progression rising from bottom to top: completed level "3" in the lower area, active "4" in the middle, future locked "5" in the upper area. No other level numbers. The completed level has a green check and the red handwritten score "9/10" circled loosely in red. The active level is constructed from a charming yellow sticky-note shape, very slightly rotated, with a tiny flat folded corner, containing a bold clear "4", the small words "Tiếp theo", and the lesson title "Bảng nhân 2 và 3". Include a single small clear action "Chơi" integrated into this yellow note, not a separate giant footer. Future level 5 is pale and quiet with a small lock beside it. Correct Vietnamese accents, no gibberish, stars, lives, coins or rankings. The yellow note and lesson title are the primary focus.

This is a real usable three-stop journey, with large clear tap surfaces, legible text and about half the composition left as quiet paper. Delight comes from beautiful proportions, a striking asymmetrical composition, one expressive stationery group and restrained pen annotations. Do not fill every blank area. Do not make three large rectangular cards stacked in a list. No scenery, people, trees, stars, confetti, smiley faces or unrelated doodles. No duplicated stationery symbols. One flat yellow highlighter stroke may be used as a secondary accent. Deliver a single finished component study with no concept name printed on it.

DIRECTION: "The loose workbook page". Let the journey take a diagonal rising composition from lower-left to upper-right across the grid: completed level 3 at lower-left, the active yellow lesson note prominently centered, future 5 at upper-right. The active sticky note is clipped visually to the route by one tiny red drawn paperclip, using flat line art. A long slim yellow pencil rests along the lower-right diagonal; its tip touches the route near level 3 so it convincingly draws the line. A small red-and-white eraser sits just below the pencil, aligned as one group. Behind the lower part of this group, only two partial navy contour strokes suggest the open edge of a pencil case, no additional stationery. One subtle red hand-drawn loop around the score provides the asymmetrical counterweight. The active note should have a distinctive slightly rounded rectangle silhouette and a short bold navy base, with clear generous typographic hierarchy. Make the whole scene feel like a single clever illustration that IS a UI, with clean sophisticated graphic construction.
```


## Bổ sung trang trí 2D · I/J/K decorated

Huy đánh giá bộ I/J/K khá ổn và yêu cầu thêm bút, tẩy cùng đồ dùng học tập 2D. Đã chỉnh **cả ba ảnh** do chưa chỉ định một bố cục duy nhất. Đây là bản sửa trang trí có phạm vi hẹp: giữ nội dung và bố cục chính, thêm ba sticker vào lề trống bên cạnh sticker cũ. Vẫn chỉ là ảnh thử; không sửa code game, không commit, push hoặc deploy.

Thứ tự hiển thị trong lượt chat: **ảnh 1 = I decorated, ảnh 2 = J decorated, ảnh 3 = K decorated**. Các ảnh gốc I/J/K giữ nguyên.

- Công cụ: `image_gen.imagegen`, chế độ chỉnh ảnh, mỗi ảnh một lượt riêng; model cụ thể không được công bố. `transparent_background=false`.
- Mỗi lượt đính kèm đúng ảnh gốc tương ứng đã xem: `option-I.png`, `option-J.png`, `option-K.png`.
- Gia đình sticker: bút chì vàng, tẩy đỏ/trắng, thước vàng không số, sổ trắng. Nét navy dày và viền trắng; bố trí ở khoảng trống, không che chữ/nút/đường nối.
- Kiểm tra trực quan: cả ba giữ đủ sáu màn, điểm thang 10, màn 4 vàng và phần nút chơi; các sticker mới không thấy che nội dung. Chưa phải so khớp từng pixel hoặc nghiệm thu tương tác.
- Giới hạn: công cụ vẫn tạo bóng mềm nhỏ quanh viền sticker dù prompt yêu cầu phẳng/bóng cứng rất ít; màu/nét cũ có thể thay đổi nhẹ do quá trình tạo lại ảnh. Tẩy cũ trong K giữ hình gợi khối của ảnh gốc. I đầu ra cao hơn bản gốc 1 px; giữ nguyên đầu ra, không tự resize.
- Tên và kích thước thật:
  - [option-I-decorated.png](option-I-decorated.png): **948 × 1660 px**.
  - [option-J-decorated.png](option-J-decorated.png): **948 × 1659 px**.
  - [option-K-decorated.png](option-K-decorated.png): **948 × 1659 px**.

### Prompt chỉnh I

```text
Edit the attached Nhẩm Nhanh practice-map UI image. The attached image is the EDIT TARGET, not general inspiration. Make only the following scoped change: add a few appealing small flat 2D school-supply decorations in the empty paper margins. Preserve the exact composition, dimensions and portrait aspect ratio of the target. Preserve every UI element, number, word, Vietnamese accent, score, route, lock, check, title, underline, label, button, shape and position. Do not redesign or move any of them. Do not replace the background or change the current art direction. Keep the existing school-supply sticker.

Create a balanced family of FOUR school-supply stickers in total, including the existing sticker: one yellow pencil, one red-and-white eraser, one short yellow ruler with simple navy tick marks but NO numerals, and one small closed white notebook with navy binding and a yellow corner tab. Add only the missing three. They should be charming and substantial enough to notice at mobile size, about 32–48 logical pixels on a 390px-wide screen, varying scale slightly. They are illustrative secondary accents; all level buttons and the primary action must remain the focus.

Style of added objects: genuinely flat 2D illustrated sticker graphics, beautifully controlled thick rounded navy #1C2A4A contours matching the UI's ink, white die-cut border, solid flat color fills from yellow #FFE45C, red #D6362F, paper #EEF2F7, green #1E8C6E and white, at most a very small hard navy offset edge. No 3D, isometric rendering, realistic materials, gradients, glossy highlights, lighting effects, soft drop shadows or texture. A little tilt makes them feel casually placed on a workbook. No faces on objects, no clouds, trees, scenery, confetti, starbursts or extra doodles. No new text or numbers.

Use only genuinely empty margins, leave at least 12 logical pixels of clear space between every new sticker and text, scores, route lines or level controls. Do not cover the header, back arrow, progress, level buttons, route or bottom action area. Do not turn the composition into a decorative border. Preserve the restrained airy app design, with these small supplies adding warmth and personality. Return a single edited app image, no comparison collage or external frame.
For this circular-node layout: preserve the existing lower-right pencil. Add the eraser in the open upper-left paper area beneath "Tiểu học", add the short ruler in the far-right open margin around the height of level 5, and add the small closed notebook in the far-left open margin around the height of level 3. Adjust their positions within those blank zones only so everything stays clear of labels and scores.
```

### Prompt chỉnh J

```text
Edit the attached Nhẩm Nhanh practice-map UI image. The attached image is the EDIT TARGET, not general inspiration. Make only the following scoped change: add a few appealing small flat 2D school-supply decorations in the empty paper margins. Preserve the exact composition, dimensions and portrait aspect ratio of the target. Preserve every UI element, number, word, Vietnamese accent, score, route, lock, check, title, underline, label, button, shape and position. Do not redesign or move any of them. Do not replace the background or change the current art direction. Keep the existing school-supply sticker.

Create a balanced family of FOUR school-supply stickers in total, including the existing sticker: one yellow pencil, one red-and-white eraser, one short yellow ruler with simple navy tick marks but NO numerals, and one small closed white notebook with navy binding and a yellow corner tab. Add only the missing three. They should be charming and substantial enough to notice at mobile size, about 32–48 logical pixels on a 390px-wide screen, varying scale slightly. They are illustrative secondary accents; all level buttons and the primary action must remain the focus.

Style of added objects: genuinely flat 2D illustrated sticker graphics, beautifully controlled thick rounded navy #1C2A4A contours matching the UI's ink, white die-cut border, solid flat color fills from yellow #FFE45C, red #D6362F, paper #EEF2F7, green #1E8C6E and white, at most a very small hard navy offset edge. No 3D, isometric rendering, realistic materials, gradients, glossy highlights, lighting effects, soft drop shadows or texture. A little tilt makes them feel casually placed on a workbook. No faces on objects, no clouds, trees, scenery, confetti, starbursts or extra doodles. No new text or numbers.

Use only genuinely empty margins, leave at least 12 logical pixels of clear space between every new sticker and text, scores, route lines or level controls. Do not cover the header, back arrow, progress, level buttons, route or bottom action area. Do not turn the composition into a decorative border. Preserve the restrained airy app design, with these small supplies adding warmth and personality. Return a single edited app image, no comparison collage or external frame.
For this rounded-square-node layout: preserve the existing upper-right notebook. Add a diagonally placed yellow pencil in the open left margin beneath "Tiểu học" and left of level 6, a small red-and-white eraser in the far-right blank margin around the height of the active level 4, and a short yellow ruler in the lower-right blank margin below the level-2 score and above the bottom separator. Do not touch the existing red notebook margin line or elbow connectors.
```

### Prompt chỉnh K

```text
Edit the attached Nhẩm Nhanh practice-map UI image. The attached image is the EDIT TARGET, not general inspiration. Make only the following scoped change: add a few appealing small flat 2D school-supply decorations in the empty paper margins. Preserve the exact composition, dimensions and portrait aspect ratio of the target. Preserve every UI element, number, word, Vietnamese accent, score, route, lock, check, title, underline, label, button, shape and position. Do not redesign or move any of them. Do not replace the background or change the current art direction. Keep the existing school-supply sticker.

Create a balanced family of FOUR school-supply stickers in total, including the existing sticker: one yellow pencil, one red-and-white eraser, one short yellow ruler with simple navy tick marks but NO numerals, and one small closed white notebook with navy binding and a yellow corner tab. Add only the missing three. They should be charming and substantial enough to notice at mobile size, about 32–48 logical pixels on a 390px-wide screen, varying scale slightly. They are illustrative secondary accents; all level buttons and the primary action must remain the focus.

Style of added objects: genuinely flat 2D illustrated sticker graphics, beautifully controlled thick rounded navy #1C2A4A contours matching the UI's ink, white die-cut border, solid flat color fills from yellow #FFE45C, red #D6362F, paper #EEF2F7, green #1E8C6E and white, at most a very small hard navy offset edge. No 3D, isometric rendering, realistic materials, gradients, glossy highlights, lighting effects, soft drop shadows or texture. A little tilt makes them feel casually placed on a workbook. No faces on objects, no clouds, trees, scenery, confetti, starbursts or extra doodles. No new text or numbers.

Use only genuinely empty margins, leave at least 12 logical pixels of clear space between every new sticker and text, scores, route lines or level controls. Do not cover the header, back arrow, progress, level buttons, route or bottom action area. Do not turn the composition into a decorative border. Preserve the restrained airy app design, with these small supplies adding warmth and personality. Return a single edited app image, no comparison collage or external frame.
For this ascending horizontal-tile layout: preserve the existing lower-left eraser. Add a small diagonal yellow pencil in the large blank upper-left paper area beneath "Tiểu học" and left of levels 5–6, a small closed notebook in the far-right blank margin below level 4 and away from the tile, and a short yellow ruler in the lower-right blank margin beside the level-1/2 area. Do not change the slight tile rotations or any of the short progression arrows.
```


## Vòng thiết kế màn hoàn chỉnh · I/J/K

Huy yêu cầu thử thiết kế sau khi xem các ý tưởng “trang bài tập đang làm dở” và “sticker học đường”. Vòng này tạo ảnh toàn màn có nút màn, header và nút chơi để đánh giá tổng thể, thay vì chỉ tạo background. **Chỉ ảnh mockup**, không có UI tương tác, không sửa game, không commit/push/deploy.

Thứ tự ảnh hiển thị trong lượt chat: **ảnh 1 = I, ảnh 2 = J, ảnh 3 = K**.

- Công cụ: `image_gen.imagegen`, ba lượt độc lập. Model cụ thể không được công cụ công bố. `transparent_background=false`.
- Kích thước gốc cả ba ảnh: **948 × 1659 px**, tỷ lệ 4:7. Prompt yêu cầu 1024 × 1792; giữ nguyên đầu ra, không resize/crop.
- Ảnh UI đã xem và thực sự đính kèm cho cả ba: `../../impeccable-home-critique-2026-10-29/02-home-blitz-390.png`.
- Màu/style từ theme và tài liệu thiết kế hiện hành; nội dung minh họa màn 4 lấy từ dữ liệu prototype `../prototype/Main.dc.html`: Lớp 1 có 14 màn, màn 4 là Tốc độ của Bảng nhân 2 và 3.
- Tiến độ 3/14 và điểm 9/10, 8/10, 10/10 là **dữ liệu giả để thử bố cục**, không lấy từ người chơi. Không hiển thị sao, mạng hoặc tiền.
- Giữ nguyên A–H. I/J/K vẫn Draft để Huy chọn; không thay rule chi tiết hay quyết định thiết kế đã chốt.

### I · Ink trail

File: [option-I.png](option-I.png). Kiểm tra trực quan: Nút tròn nối bằng tuyến mực cong. Đủ sáu nút 1–6, màn 4 vàng, ba điểm thang 10, chữ tiếng Việt chính đọc được. Sticker bút nhỏ ở góc. Có chuyển sắc nhẹ ở nền/nút vàng, thêm gạch vàng dưới tiến độ và nét bóng nhẹ ở sticker; chưa hoàn toàn màu phẳng như prompt. Nút 6 lên khá gần vùng header. Ảnh concept, chưa kiểm tra chạm/scroll/safe area.

Prompt đã dùng:

```text
Create a refined, production-quality mobile UI design for Nhẩm Nhanh, a Vietnamese mental-math game. ONE portrait app screen, 1024x1792 px, approximately a 390px-wide logical mobile viewport. Output app content only: no phone, bezel, status bar, browser, presentation background or mockup frame. Make one beautiful believable screen, not a moodboard.

VISUAL GROUNDING: the attached real Nhẩm Nhanh app screenshot is the authoritative brand reference. Use its pale square-grid exercise paper, very dark navy ink, confident heavy sans-serif titles, white surfaces, generous rounded corners, solid yellow buttons and sharp navy offset button bases. Preserve that recognizable visual system and improve composition intentionally. Do not copy its Home screen content, developer buttons or exact layout. Colors: paper #EEF2F7, faint grid #DCE4EE, ink #1C2A4A, highlighter yellow #FFE45C, red pen #D6362F, green tick #1E8C6E, white. Two-dimensional flat graphic UI. No soft gradients, glossy 3D, scenic illustration, green landscape, winding white ribbon road, giant stationery, people, cartoon faces or decorative clutter.

BRIEF: practice journey chapter "Lớp 1", "Tiểu học". The beauty should come from the typography, level-button geometry, white space, route rhythm and a few human pencil/pen marks on a school notebook page. A real designed interface with the level buttons present, neither a sparse background nor a busy illustrated world. Use readable Vietnamese with correct diacritics, no placeholder gibberish. Keep main text at a logical 14–16px minimum and clear hierarchy. Use the base page as the surface. Do not wrap the whole screen in a card and do not add lots of card containers.

CONTENT AND STATE, identical across directions: top left a simple back arrow, chapter heading "Lớp 1" with one short yellow highlighter underline, small subtitle "Tiểu học", top right progress "3/14 màn". The middle is a vertical journey scrolling upward: visible upcoming levels 6 and 5 near the upper section, active level 4 in the middle, completed levels 3, 2, 1 farther down. Ascending progression goes from the bottom toward the top. Exactly six visible level buttons, one per number 1–6, no duplicates or extra level numbers. Completed levels are white with small green checks and nearby handwritten red score annotations "9/10", "8/10", "10/10". Level 4 is the single focal point: highlighter yellow, dark navy outline, crisp offset navy base and a tiny label "Tiếp theo". Levels 5 and 6 are pale and subdued with a simple small lock mark; do not cover their numerals. No star scores, lives, currency, trophies, rankings or unrelated features.

A compact anchored white bottom area, with a thin divider rather than another big enclosed card, shows "Màn 4 · Tốc độ" as a small label, "Bảng nhân 2 và 3" as the lesson title and one full-width yellow navy-outlined primary action "Chơi màn 4". Leave comfortable padding and no text collisions. No bottom tab bar needed. All content must fit cleanly in the image.

ONE small charming flat 2D school-supply sticker is the entire illustration allowance, no larger than 40–48 logical pixels, with a thick navy contour and white sticker edge. Add at most two quiet red pen annotations or yellow highlighter strokes outside the score labels. Use designerly asymmetry and breathing room. No floating stars, sparkles, clouds, bushes, confetti or collections of objects. This is an image concept for visual review only.

DIRECTION NAME: "Ink trail". Make the middle a beautifully balanced, gently S-shaped navy ink trail connecting large circular level buttons, alternating around the center with substantial spacing. The route is a single restrained 2px logical stroke, with a few clean dashes toward future levels, not a physical road. The active circular 4 is about 64 logical pixels wide; other circles about 46–50. On the current level add one loose red hand-drawn oval around its small yellow "Tiếp theo" flag, like a teacher drawing attention, not a heavy badge. The one sticker is a small yellow pencil placed diagonally in the lower-right blank margin. The composition should feel like an attractive hand-annotated workbook page translated into a premium product interface.
```

### J · Exercise notebook

File: [option-J.png](option-J.png). Kiểm tra trực quan: Nút vuông bo góc so le, nối góc vuông, có lề vở đỏ và sticker sổ nhỏ. Đủ sáu nút, đúng thứ tự tăng từ dưới lên, điểm thang 10 và màn 4 rõ. Có thêm các chấm tròn tại đầu nối; vùng highlight màn 4 có texture nét bút, không phải chỉ màu phẳng. Nút 5/6 vẫn khá đậm thay vì thật nhạt. Chưa kiểm thử UI chạy.

Prompt đã dùng:

```text
Create a refined, production-quality mobile UI design for Nhẩm Nhanh, a Vietnamese mental-math game. ONE portrait app screen, 1024x1792 px, approximately a 390px-wide logical mobile viewport. Output app content only: no phone, bezel, status bar, browser, presentation background or mockup frame. Make one beautiful believable screen, not a moodboard.

VISUAL GROUNDING: the attached real Nhẩm Nhanh app screenshot is the authoritative brand reference. Use its pale square-grid exercise paper, very dark navy ink, confident heavy sans-serif titles, white surfaces, generous rounded corners, solid yellow buttons and sharp navy offset button bases. Preserve that recognizable visual system and improve composition intentionally. Do not copy its Home screen content, developer buttons or exact layout. Colors: paper #EEF2F7, faint grid #DCE4EE, ink #1C2A4A, highlighter yellow #FFE45C, red pen #D6362F, green tick #1E8C6E, white. Two-dimensional flat graphic UI. No soft gradients, glossy 3D, scenic illustration, green landscape, winding white ribbon road, giant stationery, people, cartoon faces or decorative clutter.

BRIEF: practice journey chapter "Lớp 1", "Tiểu học". The beauty should come from the typography, level-button geometry, white space, route rhythm and a few human pencil/pen marks on a school notebook page. A real designed interface with the level buttons present, neither a sparse background nor a busy illustrated world. Use readable Vietnamese with correct diacritics, no placeholder gibberish. Keep main text at a logical 14–16px minimum and clear hierarchy. Use the base page as the surface. Do not wrap the whole screen in a card and do not add lots of card containers.

CONTENT AND STATE, identical across directions: top left a simple back arrow, chapter heading "Lớp 1" with one short yellow highlighter underline, small subtitle "Tiểu học", top right progress "3/14 màn". The middle is a vertical journey scrolling upward: visible upcoming levels 6 and 5 near the upper section, active level 4 in the middle, completed levels 3, 2, 1 farther down. Ascending progression goes from the bottom toward the top. Exactly six visible level buttons, one per number 1–6, no duplicates or extra level numbers. Completed levels are white with small green checks and nearby handwritten red score annotations "9/10", "8/10", "10/10". Level 4 is the single focal point: highlighter yellow, dark navy outline, crisp offset navy base and a tiny label "Tiếp theo". Levels 5 and 6 are pale and subdued with a simple small lock mark; do not cover their numerals. No star scores, lives, currency, trophies, rankings or unrelated features.

A compact anchored white bottom area, with a thin divider rather than another big enclosed card, shows "Màn 4 · Tốc độ" as a small label, "Bảng nhân 2 và 3" as the lesson title and one full-width yellow navy-outlined primary action "Chơi màn 4". Leave comfortable padding and no text collisions. No bottom tab bar needed. All content must fit cleanly in the image.

ONE small charming flat 2D school-supply sticker is the entire illustration allowance, no larger than 40–48 logical pixels, with a thick navy contour and white sticker edge. Add at most two quiet red pen annotations or yellow highlighter strokes outside the score labels. Use designerly asymmetry and breathing room. No floating stars, sparkles, clouds, bushes, confetti or collections of objects. This is an image concept for visual review only.

DIRECTION NAME: "Exercise notebook". Compose the journey as a tidy staggered notebook exercise layout: rounded-square level buttons with strong navy outlines sit in a gentle alternating left-right ladder, each paired with one tiny status mark or score, with quiet fine navy connector elbows aligned to the grid. The route alternates enough to read as a map, without using circular bubbles or a big snake. Active rounded-square 4 has a deliberately imperfect broad yellow highlighter swipe behind the entire local level grouping. Future and completed levels stay visually light. A fine red vertical notebook margin runs near the left edge, tying the composition together. The one small sticker is a white exercise notebook with a yellow tab in the upper-right blank space beneath the header. Use polished typographic alignment and purposeful paper-like spacing; do not draw individual row cards or list boxes. Make the notebook layout feel witty, mature and compact enough to belong to the actual app.
```

### K · Marked workbook

File: [option-K.png](option-K.png). Kiểm tra trực quan: Các thẻ ngang nghiêng nhẹ xếp bậc lên, mũi tên ngắn, dấu tích/điểm nằm ngay trong thẻ. Đủ sáu nút, màn 4 nổi bật, chữ chính đọc được. Tẩy có góc nhìn gợi khối và bóng nhẹ, các thẻ có đổ màu/bóng nhẹ ngoài mục tiêu phẳng. Công cụ đổi 'tile vuông mềm' thành thẻ ngang; đây là khác biệt bố cục cần Huy chọn, chưa thành spec hay code.

Prompt đã dùng:

```text
Create a refined, production-quality mobile UI design for Nhẩm Nhanh, a Vietnamese mental-math game. ONE portrait app screen, 1024x1792 px, approximately a 390px-wide logical mobile viewport. Output app content only: no phone, bezel, status bar, browser, presentation background or mockup frame. Make one beautiful believable screen, not a moodboard.

VISUAL GROUNDING: the attached real Nhẩm Nhanh app screenshot is the authoritative brand reference. Use its pale square-grid exercise paper, very dark navy ink, confident heavy sans-serif titles, white surfaces, generous rounded corners, solid yellow buttons and sharp navy offset button bases. Preserve that recognizable visual system and improve composition intentionally. Do not copy its Home screen content, developer buttons or exact layout. Colors: paper #EEF2F7, faint grid #DCE4EE, ink #1C2A4A, highlighter yellow #FFE45C, red pen #D6362F, green tick #1E8C6E, white. Two-dimensional flat graphic UI. No soft gradients, glossy 3D, scenic illustration, green landscape, winding white ribbon road, giant stationery, people, cartoon faces or decorative clutter.

BRIEF: practice journey chapter "Lớp 1", "Tiểu học". The beauty should come from the typography, level-button geometry, white space, route rhythm and a few human pencil/pen marks on a school notebook page. A real designed interface with the level buttons present, neither a sparse background nor a busy illustrated world. Use readable Vietnamese with correct diacritics, no placeholder gibberish. Keep main text at a logical 14–16px minimum and clear hierarchy. Use the base page as the surface. Do not wrap the whole screen in a card and do not add lots of card containers.

CONTENT AND STATE, identical across directions: top left a simple back arrow, chapter heading "Lớp 1" with one short yellow highlighter underline, small subtitle "Tiểu học", top right progress "3/14 màn". The middle is a vertical journey scrolling upward: visible upcoming levels 6 and 5 near the upper section, active level 4 in the middle, completed levels 3, 2, 1 farther down. Ascending progression goes from the bottom toward the top. Exactly six visible level buttons, one per number 1–6, no duplicates or extra level numbers. Completed levels are white with small green checks and nearby handwritten red score annotations "9/10", "8/10", "10/10". Level 4 is the single focal point: highlighter yellow, dark navy outline, crisp offset navy base and a tiny label "Tiếp theo". Levels 5 and 6 are pale and subdued with a simple small lock mark; do not cover their numerals. No star scores, lives, currency, trophies, rankings or unrelated features.

A compact anchored white bottom area, with a thin divider rather than another big enclosed card, shows "Màn 4 · Tốc độ" as a small label, "Bảng nhân 2 và 3" as the lesson title and one full-width yellow navy-outlined primary action "Chơi màn 4". Leave comfortable padding and no text collisions. No bottom tab bar needed. All content must fit cleanly in the image.

ONE small charming flat 2D school-supply sticker is the entire illustration allowance, no larger than 40–48 logical pixels, with a thick navy contour and white sticker edge. Add at most two quiet red pen annotations or yellow highlighter strokes outside the score labels. Use designerly asymmetry and breathing room. No floating stars, sparkles, clouds, bushes, confetti or collections of objects. This is an image concept for visual review only.

DIRECTION NAME: "Marked workbook". Give the journey an expressive but disciplined workbook-stamp composition. Large softly squared level tiles have slightly varied small rotations (at most 3 degrees), creating a loose upward staircase across the page. Connect them with very short clean navy arrows, rather than a long visible route line. The six tiles remain large, readable and generously spaced, never a cluttered collage. Red score annotations resemble a teacher's neat felt-tip handwriting; one green check is confidently oversized beside a completed tile. Level 4 is a bold yellow rounded tile with a substantial 3px logical navy offset base, a clear hero among quieter white and pale future tiles. The one small sticker is a chunky red-and-yellow eraser at the lower-left margin, used as a single visual counterweight. A single very pale yellow highlight stroke behind the chapter heading and the restrained red marks create warmth. No extra stamps with text, medals, stars or game rewards. Aim for an iconic screenshot that unmistakably belongs to Nhẩm Nhanh and feels carefully art-directed, not generic educational clipart.
```


## Vòng mới · Tranh 2D nét dày — F/G/H

Phản hồi mới của Huy: E quá đơn giản và chưa đẹp; thử các chủ đề đồ dùng học tập, bạn bè chơi đấu với nhau, các thể loại trò chơi máy tính, chỉ vẽ 2D và tăng độ dày nét. Tạo **ba ảnh độc lập** theo đúng ba chủ đề này. Trong bộ ảnh hiển thị ở lượt chat này: **ảnh 1 = F, ảnh 2 = G, ảnh 3 = H**.

- Công cụ: `image_gen.imagegen`; model cụ thể không được công cụ công bố. Mỗi ảnh một lượt tạo độc lập, `transparent_background=false`.
- Kích thước gốc của cả ba: **948 × 1659 px**, tỷ lệ 4:7, yêu cầu 1024 × 1792 nằm trong prompt. Không resize/crop.
- Cả ba lượt đều đính kèm ảnh UI thật đã xem: `../../impeccable-home-critique-2026-10-29/02-home-blitz-390.png`, chỉ để tham chiếu ngôn ngữ màu/hình.
- Rule “không có người” của vòng A–D đã nhường yêu cầu mới “bạn bè chơi đấu nhau” ở G. Tất cả vẫn chỉ là ảnh thử Draft; không sửa code game, commit, push hoặc deploy.
- F/G/H được lưu mới, không ghi đè A–E.

### F · Sân chơi đồ dùng học tập

File: [option-F.png](option-F.png). Kiểm tra trực quan: Nét ngoài dày, các cụm đồ dùng lớn, tuyến trắng liên tục. Không thấy chữ/số/người. Có tô bóng và chuyển màu nhẹ trên đồ vật, chưa hoàn toàn là mảng phẳng như prompt. Cuốn sổ/cụm sách sát viền tuyến, cần kiểm tra cùng nút màn khi chọn dùng.

Prompt đã dùng:

```text
Create a beautiful illustrated background for the practice journey map in the Vietnamese mental-math app Nhẩm Nhanh. ONE portrait artwork, 1024x1792, 4:7, full bleed. Use the attached actual app screenshot only as the brand language reference, not a layout to copy. Background artwork, not a mockup of an app screen. No text, letters, numbers, level labels, buttons, menus, device frame or typography.

Art direction: confident, expressive flat 2D cartoon illustration, bold screen-printed poster graphics and carefully composed sticker-like shapes. VERY THICK continuous dark navy #1C2A4A outer contours, roughly 9–13 pixels at 1024px width, rounded joins, consistent and beautifully controlled. Simplify interior details while keeping lively, appealing silhouettes, character and visual storytelling. Solid colored fills, small crisp navy offset shadows only, absolutely no 3D rendering, clay, photorealism, lighting effects, gradients, paper-cut layers, soft shadows, bevels or texture grain. It should feel like premium game illustration with personality, not tiny generic outline icons and not sparse minimalist clipart.

Brand palette: pale blue-grey exercise paper #EEF2F7, faint square grid #DCE4EE, navy #1C2A4A, highlighter yellow #FFE45C, red #D6362F, green #1E8C6E, white. If children appear, use a small amount of natural warm skin colors. Favor navy, white and yellow; red and green support. Keep the light notebook-paper identity unmistakable, use the fine grid on exposed background only, and let the strong artwork contrast with it.

Compose a functional vertical journey map. A generous clean white winding ribbon with bold navy contour goes continuously from the bottom to the top edge through three broad alternating curves. The ribbon occupies about 27–32% of the width, stays completely free of objects, and allows future game level markers to be placed on top. It must be an integrated part of the illustration, neither an empty hairline on a blank page nor a realistic road. Rich but clearly grouped side scenes occupy about half the total composition, with deliberate breathing gaps. Maintain one coherent composition with three distinct scene clusters alternating left and right; never a uniform cluttered border or a page of separate stickers. Decorations may come near the route but never cover it. Leave a quiet small area near the top for future heading overlay. No more than three small decorative spark shapes in the whole image.

Concept: "The stationery playground". Turn familiar school materials into a cheerful, tactile-looking but strictly flat 2D illustrated playground. Lower-left: a boldly drawn red pencil case opened like a little starting base, with two large yellow pencils and one white round eraser. Mid-right: a chunky stack of three books forming a playful stepped structure, a green set square leaning against it, and a short yellow ruler bridging the books. Upper-left: a simple navy-and-yellow backpack and a white notebook with red binding, arranged as a strong graphic landmark. Let a single tiny red paper airplane connect the visual rhythm. Objects have substantial, satisfying silhouettes and thick contours, with large color areas and a few clever overlaps. No children or faces on the stationery. No school building, trees, flowers or realistic terrain. Make the composition energetic and charming through scale changes and asymmetry, not intricate detail.
```

### G · Bạn bè chơi cùng nhau

File: [option-G.png](option-G.png). Kiểm tra trực quan: Có sáu bạn nhỏ, tương tác thi nhẩm/chơi máy/bắt tay trên cao rõ. Tuyến giữa không bị che kín, không thấy chữ/số hoặc UI. Công cụ tự thêm khăn quàng và bụi cây ngoài mô tả; nét tóc/đồ vật có highlight và chuyển màu nhẹ nên chưa hoàn toàn phẳng. Một số chi tiết bàn tay cách điệu, chưa kiểm chứng giải phẫu ở mức asset cuối.

Prompt đã dùng:

```text
Create a beautiful illustrated background for the practice journey map in the Vietnamese mental-math app Nhẩm Nhanh. ONE portrait artwork, 1024x1792, 4:7, full bleed. Use the attached actual app screenshot only as the brand language reference, not a layout to copy. Background artwork, not a mockup of an app screen. No text, letters, numbers, level labels, buttons, menus, device frame or typography.

Art direction: confident, expressive flat 2D cartoon illustration, bold screen-printed poster graphics and carefully composed sticker-like shapes. VERY THICK continuous dark navy #1C2A4A outer contours, roughly 9–13 pixels at 1024px width, rounded joins, consistent and beautifully controlled. Simplify interior details while keeping lively, appealing silhouettes, character and visual storytelling. Solid colored fills, small crisp navy offset shadows only, absolutely no 3D rendering, clay, photorealism, lighting effects, gradients, paper-cut layers, soft shadows, bevels or texture grain. It should feel like premium game illustration with personality, not tiny generic outline icons and not sparse minimalist clipart.

Brand palette: pale blue-grey exercise paper #EEF2F7, faint square grid #DCE4EE, navy #1C2A4A, highlighter yellow #FFE45C, red #D6362F, green #1E8C6E, white. If children appear, use a small amount of natural warm skin colors. Favor navy, white and yellow; red and green support. Keep the light notebook-paper identity unmistakable, use the fine grid on exposed background only, and let the strong artwork contrast with it.

Compose a functional vertical journey map. A generous clean white winding ribbon with bold navy contour goes continuously from the bottom to the top edge through three broad alternating curves. The ribbon occupies about 27–32% of the width, stays completely free of objects, and allows future game level markers to be placed on top. It must be an integrated part of the illustration, neither an empty hairline on a blank page nor a realistic road. Rich but clearly grouped side scenes occupy about half the total composition, with deliberate breathing gaps. Maintain one coherent composition with three distinct scene clusters alternating left and right; never a uniform cluttered border or a page of separate stickers. Decorations may come near the route but never cover it. Leave a quiet small area near the top for future heading overlay. No more than three small decorative spark shapes in the whole image.

Concept: "Friendly after-school challenge". Three inviting small vignettes of Vietnamese primary-school friends enjoying games together, all strictly flat 2D with big bold outlines, rounded heads, lively facial expressions, short dark hair, simple white school shirts and navy shorts or skirts. Lower-left: two friends sitting opposite one another at a small yellow classroom table, leaning forward and smiling during a quick mental-math challenge; between them two small blank colored answer cards, no lettering. Mid-right: two friends sitting cross-legged playing a handheld console together, one holding the yellow console and the other pointing excitedly; a navy backpack beside them. Upper-left: two friends celebrating a friendly match with a high-five, one holding a small green controller. Make their interactions natural and joyful, with readable poses and good hands. Include only one small book stack near a scene. No giant school campus or landscape. The children are the engaging side landmarks; keep the center ribbon completely clear. This is playful friendship and friendly competition, no aggression or weapons, no speech bubbles.
```

### H · Arcade từ đồ dùng học tập

File: [option-H.png](option-H.png). Kiểm tra trực quan: Thể hiện ba nhóm trò chơi: xếp khối/nhảy bậc sách, đua xe bút chì, máy arcade mê cung; viền dày và tuyến trắng rõ. Không thấy chữ/số hoặc UI app. Có thêm mây/bụi cây; vẫn có chuyển màu và cảm giác khối ở xe/máy dù là tranh 2D. Đường đua phụ dừng ở mép tuyến trắng, nên cần phân biệt với tuyến chính nếu triển khai.

Prompt đã dùng:

```text
Create a beautiful illustrated background for the practice journey map in the Vietnamese mental-math app Nhẩm Nhanh. ONE portrait artwork, 1024x1792, 4:7, full bleed. Use the attached actual app screenshot only as the brand language reference, not a layout to copy. Background artwork, not a mockup of an app screen. No text, letters, numbers, level labels, buttons, menus, device frame or typography.

Art direction: confident, expressive flat 2D cartoon illustration, bold screen-printed poster graphics and carefully composed sticker-like shapes. VERY THICK continuous dark navy #1C2A4A outer contours, roughly 9–13 pixels at 1024px width, rounded joins, consistent and beautifully controlled. Simplify interior details while keeping lively, appealing silhouettes, character and visual storytelling. Solid colored fills, small crisp navy offset shadows only, absolutely no 3D rendering, clay, photorealism, lighting effects, gradients, paper-cut layers, soft shadows, bevels or texture grain. It should feel like premium game illustration with personality, not tiny generic outline icons and not sparse minimalist clipart.

Brand palette: pale blue-grey exercise paper #EEF2F7, faint square grid #DCE4EE, navy #1C2A4A, highlighter yellow #FFE45C, red #D6362F, green #1E8C6E, white. If children appear, use a small amount of natural warm skin colors. Favor navy, white and yellow; red and green support. Keep the light notebook-paper identity unmistakable, use the fine grid on exposed background only, and let the strong artwork contrast with it.

Compose a functional vertical journey map. A generous clean white winding ribbon with bold navy contour goes continuously from the bottom to the top edge through three broad alternating curves. The ribbon occupies about 27–32% of the width, stays completely free of objects, and allows future game level markers to be placed on top. It must be an integrated part of the illustration, neither an empty hairline on a blank page nor a realistic road. Rich but clearly grouped side scenes occupy about half the total composition, with deliberate breathing gaps. Maintain one coherent composition with three distinct scene clusters alternating left and right; never a uniform cluttered border or a page of separate stickers. Decorations may come near the route but never cover it. Leave a quiet small area near the top for future heading overlay. No more than three small decorative spark shapes in the whole image.

Concept: "An arcade made of school things". An imaginative school-themed computer-game journey, with three iconic videogame genres reinterpreted using stationery and Nhẩm Nhanh's navy-yellow brand. Lower-left: a chunky small yellow arcade cabinet with two simple red/green action buttons; its screen has only an abstract navy maze with a yellow dot, no text, numerals or UI labels. Mid-right: a tiny yellow pencil-shaped racing car on one short curved navy racetrack, two simple red triangular pennants, no driver. Upper-left: a miniature platform-game scene made from three chunky book platforms and four bright geometric falling puzzle blocks, with a cute small round navy-and-yellow game character jumping between them. The book platforms must not extend over the central route. Add one small bold navy game controller silhouette near the lower-left cabinet. All elements drawn as sophisticated flat cartoon game art, thick outlines and simple solid fills. No realistic computers, no glossy plastic, no space scenery, no weapons, no franchise characters or logos. The vignettes should read as recognizable games and have real visual presence, not small scattered icons.
```


## Bổ sung · Option E — Hành trình trên trang vở

Theo phản hồi mới của Huy: A–D quá phức tạp, cần một concept sát UI Nhẩm Nhanh và đẹp hơn. Đây là một hướng mới, vẫn Draft để xem phong cách; không sửa code, commit hoặc deploy.

- File: [option-E.png](option-E.png), PNG gốc **948 × 1659 px**, tỷ lệ 4:7. Không resize/crop.
- Công cụ: `image_gen.imagegen`; model cụ thể không được công cụ công bố. Một lượt tạo mới có ảnh tham chiếu, `transparent_background=false`.
- Tham chiếu thực sự đã xem và đính kèm vào lượt tạo: `../../impeccable-home-critique-2026-10-29/02-home-blitz-390.png` (ảnh Home app local đã lưu, dùng ngôn ngữ hình ảnh, không coi là xác minh UI production hôm nay).
- Nguồn palette: `game/src/theme.ts`; nguồn thiết kế: `docs/design/README.md` và `outputs/app-ui-refine-2026-10-28.md`.
- Hướng hình ảnh: nền giấy ô ly, tuyến nét đứt navy, ít điểm vàng/đỏ, cụm trường và trống nhỏ ở góc trái dưới, hai điểm trang trí ở lề; dành phần lớn diện tích cho các màn sẽ đặt sau.
- Đã xem ảnh đầu ra: không thấy chữ/số/người/UI. Tuyến nét đứt đi liên tục tới hai mép, không bị đồ vật che. Giữ được khoảng trống và chất phẳng hơn A–D.
- Sai lệch/giới hạn: tuyến lượn gần ra ngoài hành lang 60% giữa ảnh ở một vài đoạn; bút và sách lớn hơn mục tiêu 5% bề ngang trong prompt; mái trường vẫn có vài nét ngói chi tiết. Nền có chênh sáng rất nhẹ; không xác nhận từng màu khớp tuyệt đối hex. Đây là nền chưa có nút màn nên mức độ trống chưa phản ánh bố cục bản đồ hoàn chỉnh.
- Tên E để giữ nguyên bốn file A–D đã gửi, không ghi đè chúng.

Prompt đã dùng:

```text
Create one refined background illustration for the Vietnamese mental-math app Nhẩm Nhanh, for its practice level map chapter "Grade 1 · Primary school". Portrait 1024x1792, aspect ratio 4:7. This is background artwork only, with no text, numbers, buttons, level nodes, UI chrome or people.

Use the attached actual Nhẩm Nhanh app screenshot ONLY as visual-language reference: pale square-grid exercise paper, confident dark navy ink outlines, white surfaces, small highlighter-yellow accents, and very restrained crisp offset navy shadows. Do not reproduce its screen content or typography. The art should feel designed by the same designer as that app. A simple, beautiful, spacious graphic composition, with the quiet charm of a carefully drawn Vietnamese exercise-book margin.

Grounding tokens from the actual app theme: paper #EEF2F7, minor grid #DCE4EE, major grid #C6D3E3, ink #1C2A4A, highlighter #FFE45C, red pen #D6362F, green #1E8C6E, white #FFFFFF. Flat solid fills. Use only these colors. The paper is flat, seamless and fills the entire frame, not an open book or physical desk. The square grid is fine, low contrast, evenly spaced and impeccably aligned.

A slender navy dashed journey line makes three broad, slow, rounded S-curves rising continuously from the bottom edge to the top edge through the middle. It should suggest a route sketched on notebook paper, not a physical road. Around the line reserve a broad completely unobstructed corridor of empty grid paper for future level markers, roughly the central 60% of the canvas. No thick ribbon road, white river, grassy terraces or perspective landscape. Leave the upper 15% especially calm and clear, apart from the continuing slender route.

Only one small illustrative vignette, anchored at the bottom-left margin and contained entirely in the lower-left quarter: a tiny charming Vietnamese primary-school facade with a simple red triangular tiled roof, white walls, navy windows and a yellow door, plus a tiny red school drum. Draw it as an elegant flat icon-like ink illustration with very few architectural details and a small solid navy offset shadow. The entire vignette takes at most 14% of canvas height and must remain to the left of the route. No fence, no large gate, no trees or surrounding landscape.

Only two other small accents at the outer margins: one slim yellow pencil near the upper-right edge and one small closed white notebook with a navy outline and a yellow corner tab halfway up the left edge. Each accent occupies less than 5% of canvas width. All objects remain outside the central corridor. No scattered stars, confetti, clouds, flowers, extra school supplies or decorations.

Make at least 85% of the composition visually quiet paper. Beauty comes from precise spacing, clean geometry, balanced asymmetry, consistent ink strokes and confident use of the existing app palette. Crisp flat 2D editorial illustration. No 3D, glossy toys, clay, papercraft, gradients, realism, soft shading, texture grain, lighting effects, bevels or device mockup. One single full-bleed background, no multiple panels.
```

## Vòng đầu · A–D


Ngày yêu cầu: 15/11/2026 (giờ Việt Nam). Trạng thái: **Draft để Huy chọn phong cách**, chưa duyệt hoặc tích hợp vào game.

## Công cụ, model và phạm vi

- Công cụ: công cụ tạo ảnh tích hợp OpenAI `image_gen.imagegen` (tên trong phiên: `image_gen__imagegen`), theo skill `imagegen`.
- Model: công cụ không công bố ID/model phiên bản trong kết quả; không có căn cứ ghi một model cụ thể.
- Bốn lượt tạo độc lập, mỗi option một ảnh; không dùng ảnh tham chiếu. `transparent_background=false`.
- Prompt được gửi nguyên văn như bên dưới, không thêm chỉ dẫn hoặc sửa câu tiếng Anh.
- Yêu cầu kích thước nằm trong prompt; API công cụ trong phiên không có tham số kích thước riêng.
- Cả bốn file PNG gốc đều **948 × 1659 px**, đo trực tiếp từ PNG IHDR; đúng tỷ lệ **4:7**, cùng tỷ lệ với 1024 × 1792 nhưng số pixel nhỏ hơn yêu cầu. Giữ nguyên đầu ra, không resize, crop hoặc chỉnh ảnh.
- Chỉ tạo ảnh thử và README trong thư mục này; không sửa code game, không commit, không push, không deploy. Không thay trạng thái sản phẩm hoặc chọn phong cách thay Huy.
- Checkout nơi lưu output: nhánh `main`, HEAD `962ba190134c01d267e9232a84b1211482688934`. Working tree đã có nhiều thay đổi từ trước; giữ nguyên chúng.

## Kiểm tra trực quan

Đã xem từng ảnh đầu ra. Nhận xét màu là quan sát trực quan, không phải kiểm định màu từng pixel. Bốn ảnh không thấy chữ/số/UI/người rõ ràng; vạch chia thước là chi tiết đồ dùng. Các sai lệch chi tiết được giữ nguyên để đánh giá cùng prompt gốc, không tạo lại bằng prompt đã chỉnh.

| Option | File | Kích thước thật | Điểm lệch đáng chú ý |
| --- | --- | --- | --- |
| A · Đồ dùng học tập 3D | [option-A.png](option-A.png) | 948 × 1659 | Trường che đường ở đáy, trường/cây lớn; thêm kem/nâu |
| B · Giấy cắt dán nhiều lớp | [option-B.png](option-B.png) | 948 × 1659 | Trường che đường ở đáy; vàng ấm |
| C · Bàn học kiểu đất sét | [option-C.png](option-C.png) | 948 × 1659 | Gọt bút và trường che đường; nền gỗ, hồng/xanh lam ngoài palette |
| D · Minh họa phẳng có chiều sâu | [option-D.png](option-D.png) | 948 × 1659 | Đường dừng trước mép trên; thêm xanh nhạt/nâu/kem |

## Option A · Thế giới đồ dùng học tập 3D

- File: `option-A.png`
- Kích thước: **948 × 1659 px**.
- Kiểm tra: Đúng hướng đồ chơi 3D, có vở ô ly/lề đỏ, đồ dùng học tập, trường/cổng/trống và cây hoa đỏ. Không thấy chữ, số, UI hay người. Đường trắng giữa ảnh thoáng; phần dưới đi khuất sau mái trường nên không liên tục trống từ mép đáy lên. Trường và cây khá lớn, chiếm khoảng một phần ba phía dưới; chưa đúng cảm giác trường nhỏ. Màu có thêm kem/nâu gỗ và nhiều sắc xanh do vật liệu/ánh sáng; không xác nhận từng mã hex.

Prompt đã dùng (nguyên văn):

```text
Vertical mobile game level-map background, 1024x1792, top-down three-quarter view, glossy toy-like 3D render in the style of polished casual puzzle games. A giant open Vietnamese grid notebook page (light blue-grey #EEF2F7 paper with fine square grid lines and a thin red margin line) forms the ground. A wide empty winding path of clean white paper snakes from the bottom to the top through the center, left completely free of objects. Along both sides, oversized school supplies arranged like a playful landscape: yellow pencils standing like trees, a stack of textbooks like a hill, rulers as fences, a round eraser, a pencil sharpener, a crayon cup, an apple, a small kite. At the bottom: a cute small Vietnamese primary school with a red-tile roof, a school gate, a red wooden school drum on a stand, a flamboyant tree with red flowers. Soft studio lighting, gentle shadows, rounded shapes, saturated but limited palette built around navy #1C2A4A, red #D6362F, highlighter yellow #FFE45C, green #1E8C6E and white. Clean, cheerful, high detail, no text, no numbers, no UI, no people.
```

## Option B · Giấy cắt dán nhiều lớp

- File: `option-B.png`
- Kích thước: **948 × 1659 px**.
- Kiểm tra: Thể hiện rõ giấy cắt nhiều lớp, độ dày và bóng đổ. Không thấy chữ, số, UI hay người. Đường trắng giữa ảnh thoáng nhưng bị khối trường che ở phía dưới, không nối trống liên tục tới cổng/mép đáy. Vàng trông vàng ấm hơn vàng bút nhớ; giấy có texture và bóng nên không phải màu phẳng đúng từng hex. Cây hoa và trường chiếm vùng đáy khá lớn.

Prompt đã dùng (nguyên văn):

```text
Vertical mobile game level-map background, 1024x1792, layered papercraft diorama made of cut paper, visible paper thickness and soft drop shadows between layers. Base layer is light grid notebook paper (#EEF2F7 with fine square grid). A wide winding empty path cut from plain white paper runs from bottom to top through the center, kept clear. Paper-cut scenery on both sides: rolling paper hills, paper pencils, paper rulers, paper books, paper clouds, small paper stars. At the bottom a paper-cut Vietnamese primary school with gate, school drum and a flamboyant tree with red paper flowers. Strictly limited palette: navy #1C2A4A, red #D6362F, highlighter yellow #FFE45C, green #1E8C6E, white and the pale paper color. Crisp, tactile, cozy, handcrafted, no text, no numbers, no UI, no people.
```

## Option C · Bàn học nhìn từ trên xuống, kiểu đất sét

- File: `option-C.png`
- Kích thước: **948 × 1659 px**.
- Kiểm tra: Đúng hướng bàn học nhìn từ trên, vở ô ly, đường vàng và vật liệu đất sét. Không thấy chữ, số, UI hay người. Đồ gọt bút đặt ngay trên đầu đường vàng; mái trường che đoạn đường phía đáy. Đường vàng trông như dải vật liệu nổi, khác cảm giác vệt bút nhớ được vẽ lên giấy. Trường khá lớn so với yêu cầu mô hình nhỏ. Có nhiều màu ngoài palette: nâu/cam gỗ chiếm nền lớn, hồng ở giấy ghi chú và xanh lam ở tẩy; cây phía dưới không có hoa đỏ (prompt C không yêu cầu hoa).

Prompt đã dùng (nguyên văn):

```text
Vertical mobile game level-map background, 1024x1792, top-down view of a student's desk rendered in soft claymation / clay 3D style. An open Vietnamese grid notebook fills the center; a wide winding blank path drawn as a soft highlighter-yellow (#FFE45C) band runs from bottom to top across the notebook pages, left empty. Around the notebook on the desk: a navy (#1C2A4A) pencil case, pencils, a ruler, an eraser, a sharpener, a red (#D6362F) apple, a small chalkboard slate, sticky notes, a green (#1E8C6E) water bottle. Near the bottom edge a small clay model of a Vietnamese primary school with a school drum. Warm soft lighting from top-left, smooth rounded clay forms, limited palette of navy, red, highlighter yellow, green, white and pale paper #EEF2F7. Friendly, premium, no text, no numbers, no UI, no people.
```

## Option D · Tranh minh họa phẳng có chiều sâu

- File: `option-D.png`
- Kích thước: **948 × 1659 px**.
- Kiểm tra: Đúng hướng minh họa phẳng 2.5D, nét viền navy và tô bóng đơn giản; ảnh giao là PNG raster, không phải SVG. Không thấy chữ, số, UI hay người. Đường trắng có ô ly thoáng, đi qua cổng ở đáy; đầu trên kết thúc gần đường chân trời khoảng một phần sáu chiều cao ảnh, không kéo tới mép trên. Màu có thêm xanh lá nhạt ở thảm cỏ, nâu/cam ở thân cây và kem/hồng ở sân; không đạt bảng màu giới hạn nghiêm ngặt. Chi tiết hai bên vẫn khá dày, khoảng trống ngoài đường đi chưa rộng ở vùng trường/cây.

Prompt đã dùng (nguyên văn):

```text
Vertical mobile game level-map background, 1024x1792, flat 2.5D vector illustration with bold navy (#1C2A4A) outlines and simple cel shading, consistent with a clean mobile app UI. A wide empty winding path of white paper with subtle grid texture runs from bottom to top through the center and stays clear. Scenery in layered depth: a Vietnamese primary schoolyard at the bottom with a red-tile-roof school, a gate, a red school drum on a wooden stand, a flamboyant tree with red flowers; further up, grassy terraces with oversized pencils, rulers and stacked books as landmarks, a kite, small clouds. Background paper tone #EEF2F7 with faint square grid. Strictly limited palette: navy #1C2A4A, red #D6362F, highlighter yellow #FFE45C, green #1E8C6E, white. Clean, modern, charming, generous empty space around the path, no text, no numbers, no UI, no people.
```


