# Thử nén trên bản sao — hoàn tất 01/11/2026 15:51 VN

**Kết quả: bản sao SQLite giảm từ 3,287 GB xuống 2,074 GB, tiết kiệm 1,212 GB (36,89%), giữ đầy đủ dữ liệu đã đối chiếu. Chưa áp dụng production.** Đây là phép thử lưu payload nén trong SQLite, không phải chỉ ZIP cả file để cất backup.

Huy yêu cầu thử nén trên bản sao, kiểm tra kỹ kết quả/tiến độ và chưa áp dụng production. Không xóa record/backup trên server, không đổi retention, deploy, restart, biến môi trường hoặc policy luyện tập. Không lấy thay đổi của chat đang làm BXH.

## Nguồn và phạm vi

- Full backup hiện có `nham-backup-20261101T081119363Z.sqlite.gz`, tải qua nút **Tải bản sao gần nhất** trên admin đã đăng nhập. Không bấm tạo backup mới. Tên file ghi 01/11 **15:11:19 VN**; event nhận cuối trong backup **15:11:15 VN**. Backup snapshot cũ hơn lúc tải, không gọi nó là dữ liệu tại 15:50.
- Gzip 465.776.855 byte; SQLite giải nén 3.286.556.672 byte. SHA-256 file gzip `e19318fa241dc193eece12b6ab21529442e52f4cbf9d181275c0414c4f7e4477`, dữ liệu SQLite `29d24a5ddfc2f667183ecd0b2bfc81cb93116e5cdd3c5fa80a17cc62db4d159d`. File gốc giữ private/mode0600, hash trước/sau không đổi.
- Theo skill nham-nhanh-data, kéo thêm analytics snapshot mới: **15:24:13 VN**, lastReceived **15:24:11 VN**. Manifest/schema/quick_check/counts đã qua. Dùng để xác nhận trên tập log mới hơn; không dùng bản analytics thiếu training_owners/training_requests thay full backup.
- Không lọc test khỏi kiểm kê byte: cả record test/QA cũng chiếm đĩa và đều phải giữ. Snapshot có 0 research_flags; không tuyên bố đó là số người thật đã lọc. Đơn vị đếm là dòng dữ liệu/hồ sơ owner/visitor, không phải người.
- Mã đọc tiến độ lấy bằng `git archive 8647a26ff0ade8978c9b8b9c6ecfa1dcb3552096` vào private tmp, đúng source production đã xác nhận. Checkout dùng chung `work/sprint-result-20261031` chuyển sang công việc BXH của chat khác trong lúc thử; không sửa checkout đó. Không có commit runtime mới.

## Cách nén và kết quả

Nén **lossless zlib level6**, thêm marker/version `NNZ1\0`, chỉ thay bằng BLOB khi thực sự nhỏ hơn bản UTF-8. Ô quá ngắn giữ TEXT gốc. Chỉ thử ba cột: `research_events.data`, `training_requests.body`, `training_requests.response`. Không bỏ metadata, câu đúng/sai, ID, timestamp, null, kết quả hoặc nhật ký; giữ rowid để không đổi các query dùng thứ tự rowid.

| Phạm vi | Trước | Sau | Giảm |
| --- | ---: | ---: | ---: |
| Toàn SQLite trên full backup | **3.286,56 MB** | **2.074,28 MB** | **1.212,27 MB / 36,89%** |
| Log research_events, gồm index, control cùng cách dựng | 2.168,69 MB | 1.367,45 MB | 801,24 MB / 36,95% |
| training_requests, gồm index, control cùng cách dựng | 476,52 MB | 123,04 MB | 353,47 MB / 74,18% |
| research_events.data, chỉ nội dung, snapshot mới | 1.229,19 MB | 617,60 MB | 611,59 MB / 49,76% |

**Phân biệt nén và sắp xếp lại database:** so với file gốc, tổng giảm 1.212,27 MB gồm **1.154,71 MB do nén ở hai bảng** theo control và khoảng **57,56 MB chênh lệch dựng lại cấu trúc trang/index**. Không quy toàn bộ 1,212 GB thành lợi ích codec. Các số byte dùng hệ thập phân. Đây là snapshot cụ thể, không dự báo mọi database tương lai đều giảm đúng tỷ lệ này.

Riêng payload full backup:

- research_events.data: 1.228.950.187 → 617.478.547 byte; 1.327.908 ô nén, 9.983 ô giữ nguyên.
- training_requests.body: 19.572.777 → 13.667.923 byte.
- training_requests.response: 414.233.355 → 66.868.600 byte; đủ 47.912 response.

Backup hiện hữu đã gzip toàn database. Chưa đo backup của database nén theo cùng mức gzip, nên **không cộng thêm mức tiết kiệm backup** hoặc nói volume chắc chắn còn bao nhiêu sau migration.

## Kiểm tra không mất dữ liệu

[Bằng chứng toàn database](trial-evidence.json), [log mới](fresh-evidence.json), [đọc bằng mã game](runtime-evidence.json).

1. **Toàn bộ 66 bảng nghiệp vụ, 2.956.809 dòng:** SHA-256 theo từng trường có kiểu dữ liệu và độ dài, gồm rowid/thứ tự, trước nén và sau giải nén khớp tất cả. Giữ SQL schema, index, view/trigger có trong nguồn; sqlite_sequence khớp riêng. Không chỉ so row count.
2. Các bảng tài khoản, runs, guest_tickets, ratings, rating_history, sprint_mastery_state/attempts/completions, training_owners, training_game_evidence, training_history_sources, tower_streams/chunks/receipts, bảng đo lường và những bảng còn lại đều nằm trong đối chiếu toàn trường. Tất cả bảng ngoài ba cột mục tiêu giữ nguyên giá trị SQLite/type.
3. **SQLite integrity_check và foreign_key_check** trên nguồn và candidate đều PASS, không vi phạm liên kết. Hash backup gốc trước/sau không đổi; nguồn mở chỉ đọc/immutable.
4. Log mới: đủ **1.338.162 dòng**, giải nén từng payload khớp từng byte UTF-8, hash trước/sau `77a91166a461f92c0948266b89041ae7f9e04370edf504c4ca0be10e42bbdf13`.
5. **Mã game đúng commit** trên fixture private chỉ đọc: 261 training owner, 814 libraryState views (gồm trang tổng và từng course đã lưu), 750 phản hồi cũ chọn theo lâu nhất/mới nhất/lớn nhất/thứ tự rowid, đủ 13 loại thao tác; tất cả khớp nguyên phản hồi trước nén. Fixtures gồm 553 saved course/448 journal; không ghi ID hay nội dung vào báo cáo chung.
6. Mở lại DB fixture: masteryState của **3.978 owner** khớp trước/sau reopen; các bảng nguồn của chúng đã hash đối chiếu với full backup. Thử UDF/view giải nén với SQL length/json_valid trên 1.000 log PASS. Payload hỏng bị báo lỗi, không âm thầm thay bằng `{}`. total_changes=0 trên lượt đọc runtime.

## Giới hạn và việc còn trước khi triển khai

- Candidate đầy đủ được dựng trong RAM và kiểm cả integrity/schema/tất cả record; đã đo page_count506417 ×4096 =2.074.284.032 byte. **Không giữ bản candidate toàn bộ dạng file sau lượt cuối**, vì ổ Mac thiếu chỗ. Giữ full backup gốc và fixture DB nhỏ/private để tái hiện; scripts/evidence đủ chạy lại. Thử ghi candidate/ghi archive trước đó gặp hết đĩa **trên Mac**, file output dở do chat tạo đã bỏ; không xóa dữ liệu của chat khác hay file production. Gzip integrity của bản gốc và round-trip payload đã qua, chưa tuyên bố đã restore file candidate đầy đủ lên một môi trường game.
- Phải bổ sung codec vào các đường đọc/ghi thực, report worker, analytics export, replay training_requests và query dùng JSON/length trước khi dùng BLOB trên production. Adapter TEMP view/UDF trong phép thử chỉ chứng minh một đường đọc, chưa là implementation migration hoàn chỉnh.
- Chưa kiểm tải đồng thời, browser/máy thật, request latency production hoặc đường ghi/migrate/resume/rollback khi đang chơi. Nén có thêm chi phí CPU; chỉ triển khai sau staging và đo riêng các đường này.
- Không chạy VACUUM hoặc migration tại chỗ trên volume còn ít chỗ. Cần kế hoạch đủ khoảng trống/backup và rollback riêng nếu triển khai. Không mặc định chuyển file nén này vào game hiện tại là chạy được.

Health production sau thử khoảng **15:49:53 VN**: ok:true, storageReady, DBready+writable, error null, freeBytes447.901.696; backup vẫn bản cũ 465.776.855 byte. Không có production deployment do lượt này thực hiện.

## Tái hiện

Các script chỉ làm việc với path được truyền; nguyên liệu thật chỉ ở private tmp/Downloads. Thư viện thử cục bộ APSW3.54.1.0, indexed_gzip1.10.3, Python3.14; schema/index lấy từ backup. [trial.py](trial.py) + [gzip_sqlite.py](gzip_sqlite.py) dựng candidate/đối chiếu và control; [fresh.py](fresh.py) đo payload log mới; [fixtures.py](fixtures.py) xuất fixture private; [runtime-parity.ts](runtime-parity.ts) kiểm đường đọc mã game. Script runtime được đặt bên cạnh `source/` từ git archive khi chạy. Không đưa database/fixture thật/credential vào Git hoặc outputs dùng chung.
