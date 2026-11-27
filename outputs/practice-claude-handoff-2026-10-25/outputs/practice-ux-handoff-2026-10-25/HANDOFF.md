# Bàn giao UX luyện tập sang chat mới

Ngày 25/10/2026, giờ Việt Nam. Chat nguồn: `01a1683d-4f58-7393-8250-dfbe7c86e95f`.

Chat tiếp nhận: `01a171ab-db3a-74c1-a520-592332eb060f` · project Nhẩm nhanh · local, cùng thư mục.

## Yêu cầu mới nhất của Huy

Sau khi thử lại Nhân 11 và Nhân ba phần, Huy nói: “Ok có vẻ ổn ổn rồi đấy, trước khi chạy hết với các dạng còn lại, move context phần build UX luyện tập sang chat khác đi ta sẽ triển khai trên chat đó”.

Chuyển nơi tiếp tục công việc, giữ prototype và context. Không coi lời này là yêu cầu deploy staging hoặc nghiệm thu toàn bộ 83 mục. Batch 1 đã được Huy thử thấy ổn về hướng trải nghiệm; chưa có visual QA đầy đủ hoặc phê duyệt mọi recipe.

## 1. Đích công việc

Hoàn thiện prototype UX học/luyện cho toàn thư viện theo từng batch, để Huy review và sửa trước khi nối game và staging. Phần còn lại không chỉ là sinh đủ câu hay mô tả bước; phải có mô hình trực quan tương tác phù hợp từng cách giải.

Chưa triển khai staging cho flow mới này. Game/selector/backend/database/migration vẫn là giai đoạn sau, cần scope và yêu cầu phát hành riêng.

## 2. Điểm tiếp tục nhanh

1. Đọc AGENTS.md và CURRENT.md ở hub, rồi file bàn giao này.
2. Đọc README của batch 1 và `src/library/visual-models.js`, `VisualModels.jsx`; đây là mẫu gần nhất Huy vừa thử thấy ổn.
3. Đọc manifest batch 1 để biết đúng 23 mục đã đổi, 5 mục chia giữ thanh cũ và 55 mục còn chờ.
4. Giữ nhịp triển khai từng batch. Nêu rõ nhóm/mô hình nào sửa trong mỗi lượt; không nói toàn 83 mục đã đủ trải nghiệm chỉ vì mọi graph đều giải được.
5. Khi Huy tiếp tục giao việc ở chat mới, triển khai các họ còn lại, kiểm thử logic và UI theo scope, rồi đưa prototype local để review. Không tự đẩy staging.

## 3. Nguồn cần đọc theo thứ tự

Các đường dưới đây tương đối so với hub:

- `docs/product/practice.md`: index rule hiện hành và các lớp lịch sử.
- `outputs/practice-visual-models-batch-1-2026-10-25/README.md` + `manifest.json`: trạng thái và đúng phạm vi mới nhất.
- `docs/product/practice-learning-ux-spec.md`: đặc tả đầy đủ khung UX; phân biệt yêu cầu, baseline thử và phần chưa chốt.
- `outputs/practice-shared-ux-spec-2026-10-25/APPLICATION-MATRIX.md`, `application-matrix.json`, `COURSE-TEMPLATE.md`: checklist83 mục; bản trước batch cần đọc cùng update mới, không phải production config.
- `outputs/practice-library-prototype-2026-10-25/README.md`: catalog/engine toàn thư viện, pipeline nội dung và giới hạn.
- `outputs/practice-shared-pilots-2026-10-25/README.md`: các pilot M4/X2 trước mở rộng.
- `outputs/practice-ladder-review-2026-10-25/README.md`: D6 đã được Huy thử nhiều vòng, nhịp10 câu.
- `docs/decisions/2026-10-24-practice-small-domain-exceptions.md`: ngoại lệ miền nhỏ đã chốt về nguyên tắc, N/min chưa chốt.
- `docs/design/README.md`, `docs/engineering/source-map.md`, `docs/sources/README.md`: provenance/thiết kế/checkout.

Nếu cần lý do lịch sử chưa có trong handoff, dùng read_thread đúng chat nguồn; không quét lại toàn bộ lịch sử mỗi lượt. Giữ nguyên snapshots `sources/` và curriculum reviewer cũ.

## 4. Nguyên tắc Huy đã nhấn mạnh

- Chung ba phần: **Hiểu cách làm → Tập làm → Tự làm**. Chung cơ chế quen thuộc, nhưng kỹ năng/thao tác thật phải theo từng loại bài.
- Cách làm/logic và mô hình mẫu phải hiện sẵn đầu màn mở dạng, trước path và benchmark; không giấu sau nút học.
- Câu đích ở trên; vùng chính là câu hỏi/phép tính của bước đang làm với ô nhập gạch dưới. Keypad789 cố định phía dưới theo ngôn ngữ game. Không dùng input trắng.
- Mô hình là cấu trúc lời giải đang được hoàn thành: số đúng đi vào đúng vị trí, ở lại; phần tiếp theo nổi lên. Số đang gõ/sai không vào mô hình.
- Không chỉ thêm ảnh trang trí hoặc hộp biểu thức + lịch sử phép con. Đó là lỗi của bản83 mục ban đầu và Huy đã phản hồi không đúng trải nghiệm.
- Một việc hiện tại/một vùng nhập; không dồn nhiều lịch sử/danh sách bước/sơ đồ lớn cùng lúc. Mobile web trước.
- Tự tìm mốc/bội/pattern là kỹ năng cần được dạy, không suy ra từ việc biết các phép con.
- Chọn bội540 của27 đồng thời biết quan hệ20×27: giữ cả hai, không hỏi lại540÷27. Chấp nhận bội khác hợp lệ rồi cập nhật đường tính theo nó.
- Dùng đại lượng cụ thể, tránh “bao nhiêu nhóm” gây nhầm nhập lượng hay hệ số.
- Giảm hỗ trợ dần trên cấu trúc quen thuộc, không đổi đột ngột cách giải hoặc loại đại lượng cần nhập.
- Sai sửa ngay tại bước, giữ phần đúng; hint có tầng và trợ giúp phép con khó tại chỗ.
- Tự làm cả câu là bằng chứng riêng; làm từng ô không tự cấp pass làm thẳng.

## 5. Nhịp học hiện thử

Quy trình/Nhận diện/Phối hợp: baseline10 câu, 1–2 đầy đủ, 3–4 tự làm thêm một phần/bớt lời dẫn, 5–6 nhẩm trong cấu trúc, 7–8 chọn thử tính thẳng hoặc giữ cấu trúc, 9–10 mặc định tính thẳng; có thể mở lại trợ giúp. Đây là lịch prototype để review, không phải adaptive policy production đã chứng minh cho mọi bài.

Nhớ trong bản thư viện thử tối đa8 câu hoặc theo kho nhỏ, nửa đầu gợi nhớ/nửa sau gọi lại. Đây vẫn là tham số thử, chưa chốt chung.

Học/tập không tính giờ. Assessment thông thường giữ hợp đồng nguồn20/18; từng câu lấy d/timing đúng nguồn, không áp P2/C8 hay một d cho mọi dạng. Mốc của phạm vi prototype: B=max(3000,round(2600*d)), T=0,6*B, đủ nhanh khi t<T. M4d2,5→3,9s; X2d3→4,68s; D6d7→10,92s. Không lấy thêm60%củaT hoặc cộng thời gian phép con để tự đổi d câu đích.

Miền nhỏ: S1/S3/S5 phải tách riêng; căn và bình phương mốc học tăng dần. 12 mục hiện có minQualified=null trong prototype, chỉ báo số câu đúng/kịp; N/min/coverage/miền chi tiết còn cần duyệt. Không gộp/lặp để đủ20, cũng không tự coi ceil(0,9N) đã được duyệt.

## 6. Trạng thái code và phạm vi

Hub tuyệt đối:
`/Users/danghuy/Documents/Codex/2026-10-22/hi-n/outputs/nham-nhanh`

Hub branch main, HEAD962ba19 tại bàn giao. Working tree có nhiều việc của chat khác, prototype là thư mục untracked chứa nhiều lượt đã làm. Không reset/clean/revert hoặc commit gom. Chat mới dùng đúng local project này, không tạo worktree/checkouts khác cho một prototype đang nằm untracked.

Prototype:
`outputs/practice-four-prototype-2026-10-24/`

- `library.html` + `src/library/`: prototype83 mục mới.
- `src/library/engine.js`: phase/task/reducer/solver runtime và state.
- `src/library/App.jsx`: catalog, prep, chơi, notes và kết quả.
- `src/library/visual-models.js`, `VisualModels.jsx`, `visual-models.css`: mapping/model state/renderer batch1.
- `public/learning-library.json`:83 mục,2932 câu,8155 node từ nguồn; không sửa số nguồn/d để làm đủ kho.
- `outputs/practice-library-prototype-2026-10-25/compile-library.py`: sinh recipe mới từ snapshots. Không chạy script cũ có side effect ghi đè curriculum reviewer.
- `src/threepart/` và `three-part.html`: giữ các pilot cũ để so, không thay bằng code library.
- `src/App.jsx`, engine gốc, reviewer83 mục cũ và hosting files được giữ.

Batch1 có23 mục:

-14 cộng/trừ: C2,C5,C5a,C5b,C6,C7,C8,C9,C9a,C10,C11,C12-add,C13,C14.
-9 nhân: M3,M4,M4a,M6,M7,M9,M10,M11,M12.

Mô hình mới: C6 tích lũy theo phần (59→99→100, phần40/1); C2 giữ chục và đổi đơn vị; nhân có thẻ tích và ghép. Preview trên prep, compact rút ô trung gian, direct giấu mô hình. M4giữ chiều34×10khớp vùng nhập;×1cho sẵn làgiven, không tô nhưlearnerdone.

5 mục chia giữ thanh đã có: kiểm manifest cho ID cụ thể.55 mục còn lại chưa chuyển sang mô hình chuyên biệt và có nhãn chờ batch sau. Catalog lọc bằngquerybatch=1, chỉ23 mục mới.

## 7. Các họ còn lại để chọn batch kế tiếp

Đây là hướng tổ chức, chưa phải phân công hoặc tất cả phương án đã duyệt:

- Bù/lùi chục và tìm mốc: C3,C4,M8,X7.
- Phần trăm/phân số và đổi tỷ lệ: các P, M5-25/M5-5. Tách rõ phần/toàn bộ, không dùng sơ đồ chỉ điền đáp án ngược giả làm học cách tìm.
- Tìm ẩn và số dư: D3,X1,X3,X4.
- Phối hợp biểu thức: các cụm được chọn/tính/thay tại chỗ; hai nhánh độc lập chấp nhận cả hai thứ tự hợp lệ.
- Bình phương/căn và gợi nhớ: mô hình đúng ý nghĩa từng họ, miền học dần; không ép một thuật toán dài cho mọi câu nhớ.
- Các thanh chia hiện có vẫn cần review fidelity với pilot D6 nếu thay đổi, không gắn chúng thành mô hình mới vừa làm.

Một batch phải có đúng scope, trạng thái pending của phần còn lại, bài mẫu để thử và test chống lộ dữ kiện/nhập sai. Không lặp lại việc sinh chung một renderer cho mọi graph.

## 8. Lưu bài và review

- Key phiên library: `nham-library-review-v1:<courseId>`; notes: `nham-library-feedback-v1`.
- Giữ bài dở, completion và notes. Không yêu cầu xóa localStorage để sửa lỗi.
- Approval cũ không tự phê duyệt renderer mới. Batch1 córeviewVersionvisual-batch1-v1; UI nhắc review lại mà không xóa ghi chú/approval gốc. Batch mới cần version theo scope, không reset bài không đổi.
- Trạng thái “đồng ý bản thử” là review người dùng, không đồng nghĩa đủ điều kiện production hay đã visualQA.
- Chưa đọc được nội dung notes riêng trong trình duyệt; chỉ lấy khi được xuất/đọc bằng công cụ hợp lệ, không tự nói đã xem hết góp ý của Huy.

## 9. Runtime và lỗi mở M4/M9 vừa xử lý

Links:

- `http://127.0.0.1:65436/library.html`
- `http://127.0.0.1:65436/library.html?batch=1#C6`
- `http://127.0.0.1:65436/library.html?batch=1#M4`
- `http://127.0.0.1:65436/library.html?batch=1#M9`

Huy báo không mở M4/M9. Kiểm tra thấy server65436đã dừng (curlconnectionrefused/000); đã chạy lại Vite ở đúng127.0.0.1:65436. Unified exec session80637 ở chat nguồn; đừng cho rằng session id dùng được từ mọi chat, kiểm HTTP/process trước.

Lệnh nếu server dừng, từ project prototype:
`npm run dev -- --host 127.0.0.1 --port 65436 --strictPort`

Lần trước sandboxlisten bịEPERM, chạy qua approvalrequire_escalatedđã được chấp thuận. Không đổi port khiến links cũ hỏng. Sau restart HTML và moduleVisualModelsHTTP200,8ca SSRbootM4/M9có/khôngbatchqueryvàbàidởqua. Chưa tái hiện được lỗi renderer riêng. Huy sau đó nói bản thử có vẻ ổn rồi.

## 10. Test và giới hạn xác minh

Chạy đúng thư mục prototype:

```sh
node --test tests/library-visual-models.test.mjs tests/library.test.mjs tests/three-part-pilots.cjs tests/three-part*.test.mjs tests/sites-worker.test.mjs
node tests/library-visual-render.cjs
node tests/library-render.cjs
node tests/library-routes.cjs
npm run build
```

Bằng chứng:11tests mô hình/944câu batch,90tests thư viện,105legacy/packageđã qua ở các lượt liên quan. Fullsuite205qua trước testreview-versionthứ11;11focusedcuốiqua.423SSRbatch và10343SSRtoànthưviệnqua,8ca bootroutesM4/M9qua. Build/package và HTTPqua.

Browser trước trả Worksettingsdisabled, gần nhất CUAtransportclosedbeforeresponse. Không bypass bằng PlaywrightCLI/OS automation/browserkhác khi chưa được yêu cầu. Huy đã cho nhận draft chưa visualQA, không hỏi lại cùng phép. QA file phải giữblocked cho tới khi có capture/so thật; không gọi SSR/build/HTTP là đã thử mobile hoặc render browser.

Bundle mới nhất batch1: library-BY1V9DUR.js/CSSlibrary-CTWdpkfd.css. Bundle bốn mẫu gốc main-DIzMGYmG.jsgiữnguyên. Mỗi lần build có thể đổi tên, đây chỉ là dấu vết thời điểm, không hardcode.

## 11. Ranh giới quan trọng

- Chỉ prototype local và context của chat này đã đổi; chưa nối game/selector/DB hoặc deploy staging trong các lượt prototype.
- Staging trước có checkout `work/tower-practice-staging`, source c34b286 ở thời điểm tạo curriculum; đó là provenance, không khẳng định HEAD/live hiện tại. Kiểm lại trước khi làm runtime thật.
- Tách bài phải nối resolver trước aggregate/rank/topK/cutoff; đạt một bài/method/mức không đóng bài khác. Tự luyện không dùng log cá nhân để chọn đường.
- Chỉ sau Huy review/chốt rồi mới triển khai staging theo yêu cầu phát hành tiếp theo; không mang 83graph vào staging trước khi có mô hình/nội dung/contract đủ.
