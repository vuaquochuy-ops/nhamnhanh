# Bàn giao: ảnh/video App Store · 30/10/2026

**Trạng thái cuối (30/10): Huy chốt cả bộ.** Video iPhone `app-preview-iphone-sim-draft4.mp4` (+poster draft2), video iPad `app-preview-ipad-draft3.mp4` (+poster draft2), ảnh `stills/01–06*.png` và `stills/ipad-01–07*.png`. Quyết định: [ảnh](../../docs/decisions/2026-10-30-app-store-stills.md). Còn lại: upload App Store Connect khi Huy cho phép; bản tiếng Anh chưa làm.

Đọc kèm [MATERIALS.md](MATERIALS.md) (structure, caption vi/en, checklist material, ghi chú Take 1). Chưa ghi gì lên App Store Connect, chưa commit file nào trong thư mục này.

## Đã chốt (Huy)
- **Video đứng đầu**, là vũ khí chính.
- Video = **một ván Nước Rút liền mạch**, combo leo tới ×20, kết thúc bằng con dấu **"VÃI!" kỷ lục mới**. Không ghép cảnh chế độ khác, chữ overlay tối thiểu.
- Ảnh tĩnh: Claude tự đề xuất (Draft, Huy chưa duyệt chi tiết): 7 ảnh iPhone — Rủ bạn vào đấu · Học mẹo bằng hình · 83 bài luyện · Cháy Não 60s · Leo Tháp 3 tim · Leo 5 bậc · Kỷ lục/NQ. iPad 6 ảnh, mở bằng Apple Pencil.
- Muốn video sạch như Block Blast (không status bar, mượt) → **quay trên simulator** thay vì Screen Recording trên iPhone. Huy chọn phương án status bar sạch 9:41 (không sửa code). Ẩn hẳn status bar là phương án phụ, cần sửa `StatusBar` ở `App.tsx:487`, chỉ cho bản quay.

## Hành vi game liên quan (đã đối chiếu code)
- Combo mốc chia hết cho 5 bật nhãn (×5/×10/×15/×20), banner "BÓC LỬA · ×10", "NÃO VÀO GUỒNG · ×15" — `src/components/ComboFeedback.tsx`.
- Con dấu "VÃI!" chỉ ra khi **phá kỷ lục cũ đã có** (`record.isNew && record.previous !== null`); kỷ lục đầu tiên chỉ hiện banner "KỶ LỤC ĐẦU TIÊN!" — `src/screens/ResultScreen.tsx`, `src/components/RecordSlam.tsx`.
- Tiếng "VÃI!" được sửa ở `ea49fae` (TestFlight 21), không có trong build 20.

## Take 1 (quay iPhone, 29/10 17:38)
- Gốc `~/Downloads/ScreenRecording_10-29-2026 17-38-52_1.mov`: 35.7s, HEVC 1284×2778. Ván 20/20 không sai, combo ×20, **27.82s**, phá kỷ lục 35.77s → "VÃI!" đúng kịch bản.
- Bản cắt nháp `app-preview-iphone-draft1.mp4` (thư mục này): 29.17s, H.264 886×1920, 30fps, AAC 256k/48kHz. Lệnh ffmpeg: trim gốc 1.25→21.75s + 24.65→33.3s (jump cut lúc câu 18×4 còn trống), scale 886:1920, fps 30.
- Lỗi còn lại: status bar có viên đỏ ghi màn hình + pin 60% → lý do quay lại.
- **Kỷ lục trên iPhone của Huy giờ là 27.82s**; ván quay mới phải nhanh hơn, hoặc dùng tài khoản/khách khác có kỷ lục cũ chậm.

## Simulator đã chạy (30/10 00:55 VN)
- Máy **"NN Preview 17 Pro Max"** UDID `24D4519A-1E4A-47DF-A2C7-532C5B2AFD20`, runtime **iOS 27.0 (24A434)**, đã boot, app đang mở, status bar override 9:41/pin 100%/4 vạch/wifi. Khách mới, chưa có kỷ lục. Xem máy bằng `/Applications/Xcode.app/Contents/Applications/DeviceHub.app` (Xcode 27 không còn Simulator.app).
- Runtime iOS 27.1 (cả `24A94425` lẫn `24A94232`) có `restrictedToDeviceTypes` = chỉ iPhone Duo → không dùng được. `24A94232` đã tải rồi xoá (Huy duyệt).
- **Bản quay ≠ binary TestFlight 21**, lý do và cách làm:
  - Google MLKit (chỉ dùng cho Pencil iPad, `modules/nham-pencil`) không có slice arm64-simulator; runtime iOS 27 chỉ chạy arm64. Huy chọn "bản quay bỏ Pencil".
  - Bản tạm ở scratchpad phiên Claude (`scratchpad/work/rec`): `git archive ea49fae` + clone `ios/` của checkout `work/app-practice-key-fix-20261029`; `NhamPencilModule.swift` thành stub `supported=false`, bỏ `EXCLUDED_ARCHS arm64` và `-framework MLKit*` trong xcconfig Pods của bản tạm. Pods tham chiếu tương đối sang `work/ios-local-device-20261027` và `game-ios` → symlink chỉ đọc ở scratchpad. Build Release arm64 bằng Xcode 27.1 SUCCEEDED.
  - SDK 27 bắt UIScene life cycle → app crash khi mở. Đã sửa bằng `xcrun vtool -set-build-version iossim 16.4 26.0 -replace` trên binary của bản quay (`NhmNhanh-rec.app`) + ad-hoc codesign. Gameplay JS/RN giữ nguyên `ea49fae`.
  - Checkout gốc không bị sửa; không commit. Scratchpad mất khi phiên kết thúc → nếu cần build lại phải làm lại các bước trên.
- Hệ quả: chưa quay được iPad Pencil trên simulator; bỏ ẩn UIScene cho iOS 27 là việc riêng của app trước khi build bằng Xcode 27.
- Đĩa còn ~15 GB sau khi cài iOS 27.0.

## Take 2 simulator (30/10 01:05 VN)
- Gốc `take2-sim-raw.mp4` (thư mục này, 141 MB, H.264 1320×2868 ~60fps VFR, **không có tiếng**: simctl recordVideo không ghi audio). Gồm 3 ván Huy chơi; ván dùng được là ván cuối, ~163–212s: 20/20, combo ×20, phạt +0s, 0:41.31, "VÃI! Kỷ lục mới — cũ là 0:54.00".
- Đầu ván có banner app "Bạn đang chơi không… lưu vào hồ sơ" đè status bar (~164–168s) → bản cắt bắt đầu từ 170.15s (3/20).
- Bản cắt `app-preview-iphone-sim-draft2.mp4`: 29.47s, H.264 High 886×1920 30fps CFR, AAC stereo 48kHz 256k **im lặng**. 7 đoạn giữ (giây gốc): 170.15–184.65, 185.55–187.55, 189.25–191.75, 196.25–197.65, 199.45–200.75, 202.45–203.75, 206.35–212.8; 6 jump cut đều nằm giữa cùng một câu (đã soát khung trước/sau). Đồng hồ trong game nhảy ở chỗ cắt; màn kết quả vẫn ghi 0:41.31.
- Lưu ý kỹ thuật: simulator ngừng phát frame khi màn hình đứng yên → mỗi đoạn phải `fps=30,trim=duration=` riêng, nếu không frame cuối kéo dài thành ~77s.
- Poster `app-preview-iphone-sim-draft2-poster.png` (26.0s, con dấu vừa chạm, chưa có confetti).
- Chưa có: tiếng (cần thiết bị loopback như BlackHole hoặc ghép tiếng từ Take 1/asset app), Huy duyệt nhịp cắt.

## Bản 3 có tiếng ghép từ asset app (30/10 01:10 VN)
- `app-preview-iphone-sim-draft3.mp4`: hình y hệt draft2, tiếng dựng lại từ `assets/sounds` + `assets/music` của `ea49fae` theo luật trong code: `NumPad` key (0.35), `playCorrect`/`answerFeedback` (correct*/comboStage*, mốc ×5/×10/×15/×20 dùng `combo` 0.85 + duck nhạc 260ms), nhạc game 4 lớp A–D theo `setMusicIntensity(stage+progress*0.6)` ×MASTER 0.5, sang mix menu khi vào màn kết quả; `ResultScreen`: `stamp` +0.99s, `vai` +1.5s + duck 1600ms.
- Mốc sự kiện dò từ khung hình (bộ đếm câu, ô đáp án): 17 câu đúng 4→20/20, màn kết quả 24.43s, "VÃI!" 25.93s. Tiếng gõ phím là ước lượng (mỗi lần chữ số hiện + lần gửi), không phải từng chạm thật. Nhạc chạy liên tục qua các jump cut; pha vòng 16s chọn tuỳ ý.
- Âm lượng tích hợp −16.1 LUFS, peak −1.7 dBFS; AAC stereo 48kHz 256k. Graph ffmpeg lưu ở `app-preview-iphone-sim-draft3-audio-graph.txt`.
- Chưa nghe duyệt bằng tai (Claude không nghe được) → Huy cần nghe thử.

## Bản 4: liền mạch từ đếm ngược, tăng tốc dần (30/10 01:25 VN) — ✅ HUY CHỐT
- Huy chốt bản 4 lúc 30/10 (["Ổn, chốt bản 4"]). Quyết định: [docs/decisions/2026-10-30-app-preview-video-iphone.md](../../docs/decisions/2026-10-30-app-preview-video-iphone.md). Draft 1–3 chỉ còn là lịch sử.
- `app-preview-iphone-sim-draft4.mp4`: 29.45s, 886×1920 30fps, AAC stereo 48k, −16.1 LUFS / peak −1.7 dBFS. Theo yêu cầu Huy: không jump cut, đi từ đếm ngược "3".
- Nguồn: `take2-sim-raw.mp4` từ 164.4s (số 3) tới 211.5s ("VÃI!" + 2.2s). Tốc độ tăng tuyến tính theo thời gian nguồn từ 1.0x lên 2.63x ở câu 20/20; màn kết quả + "VÃI!" chạy 1x. Mốc ra: 10/20 ≈ 11.9s, kết quả 25.7s, "VÃI!" 27.25s.
- Banner app "Bạn đang chơi không… lưu vào hồ sơ…" đè status bar 0–5.3s đầu ván → **đã dán dải status bar sạch** (lấy từ khung sau đó; bản không lưới ô ly khi đang đếm ngược, có lưới sau đó; mép feather 165–198px). Đây là chỉnh sửa hình, không phải UI thật lúc đó.
- Tiếng: như bản 3 nhưng thêm `count` cho 3-2-1, mốc sự kiện đổi sang thời gian sau tăng tốc; nhạc giữ tempo thật. Script dựng: `app-preview-iphone-sim-draft4-build.py` (đường dẫn scratchpad bên trong cần sửa nếu chạy lại; cần `base60.mp4` = raw 164.0s +48.1s CFR 60fps).

## Bản tiếng Anh: ảnh tĩnh (30/10, đang làm)
- **iPhone EN 6 ảnh đã dựng (Draft chờ Huy):** `stills/en/01-beat-brain-rot` … `06-brain-temple`, tổng quan `stills/en/overview-iphone-en.png`. Dựng lại: `python3 stills/template/gen_en.py` (cùng bố cục bản VI, ảnh từ `stills/captures-en/` cùng tên file). Nguồn: video Huy quay iPhone thật app English (`~/Downloads/Sprint.mov` 0:32.44 WOW, `Brain Burn.mov`, `Tower Climb.mov`, `1v1-phone.mov`) + simulator EN. Bục Brain Temple dùng tên giả Emma/Leo/Noah. Công cụ cắt mảnh lưu bền ở `stills/template/tools/` (trim.py, eqcut.py).
- **iPad EN 7 ảnh đã dựng (Draft):** `stills/en/ipad-0*`, `gen_ipad_en.py`; nguồn thêm `~/Downloads/Brainburn.mov`, `Tower.mov`, `1v1-Ipad.mov`. Ngày status bar VI đổi "Tue 9 Jan". Gói `final-en/` + `CODEX_HANDOFF.md` + zip `nham-nhanh-app-store-final-en.zip` (video tạm bản VI).
- (cũ) iPad EN: có `~/Downloads/Ipad.mov` (Pencil, WOW 0:41.04) và ảnh bàn phím iPad Huy gửi; **chưa có Brain Burn / Tower Climb / 1v1 trên iPad** (3 video đó quay iPhone).
- Huy chọn: làm **ảnh tĩnh EN trước**, video tạm dùng bản tiếng Việt.
- Hai simulator đã chuyển app sang English bằng AsyncStorage `language:choice:v1 = {"choice":"en"}` (kỷ lục giữ nguyên). Tên EN trong app: Sprint, Brain Burn, Tower Climb, Brain Temple, "WOW! NEW RECORD", tagline "A little math to clear *the brain fog.*".
- Đã chụp: iPhone `stills/captures-en/` home, temple, suggestions (TOP PRIORITY), catalog, prep-x11; iPad `stills/captures-ipad-en/` home, temple.
- **Chuỗi chưa dịch trong app (bug i18n, không sửa trong việc này):** "83/83 dạng" ở thư viện, mô tả gợi ý "1/3 câu sai hoặc bỏ qua. Luyện để giữ điểm và combo." ở màn Practice → khi dựng ảnh cần che/cắt tránh.
- Còn cần Huy quay (app English): ván Sprint iPhone sim (ra WOW!), Brain Burn, Tower Climb, 1v1; iPad thật: Pencil, bàn phím, Brain Burn, Tower Climb, 1v1, kết quả WOW!.

## Bộ iPad theo cấu trúc iPhone (30/10 03:50 VN, đang làm)
- Huy chốt bộ 5 ảnh iPhone (`stills/01–05`). iPad = Pencil + cùng 5 ý: `ipad-01-viet-bang-but`, `ipad-02-chong-thoi-nao` (máy bàn phím Combo ×16 + 7 thẻ phép tính cắt từ video Pencil dọc `captures-ipad/eq*.png`), `ipad-03-thong-minh-hon` (Nhân 11 + thư viện, mảnh "34 × 11 = ?"), `ipad-04-pha-ky-luc`. Bộ iPad cũ (có Ngôi đền) chuyển vào `stills/old-ipad-v1/`.
- 30/10 11:25: Huy quay 3 video iPad thật (`~/Downloads/ScreenRecording_10-30-2026 11-15-16_1.mov` Cháy Não, `11-18-02_1.mov` Leo Tháp, `11-21-46_1.MP4` 1v1, 1440×1920). Khung chọn: Cháy Não 48.5s (36×3, Combo ×22, còn 0:13, 2.237 điểm), Leo Tháp 103.0s (TẦNG 8! Thiên hà, Combo ×29), 1v1 10.5s (đẩy câu phạt sang Huy) + 38.5s (kết quả 1–0, "HUY NGU HƠN NGƯỜI CHƠI"). Status bar 11:2x + viên ghi màn hình đỏ được thay bằng dải 09:41/100% từ video iPad Pencil (colorkey trên nền đặc màu app); banner gốc ở màn kết quả làm mờ để không lặp với mảnh bật ra.
- Đủ 6 ảnh iPad: thêm `ipad-05-dau-voi-ban.png`, `ipad-06-ba-cach-choi.png`; tổng quan `stills/overview-ipad.png`. Draft chờ Huy duyệt.

## Bộ ảnh iPad 6 ảnh dọc (30/10 03:15 VN, Draft chờ Huy duyệt)
- Huy chốt video iPad bản 3 (`app-preview-ipad-draft3.mp4`).
- 6 ảnh 2064×2752: `stills/ipad-01-viet-bang-but.png` (khung Pencil 61×11=671 từ video dọc), `ipad-02-chong-thoi-nao.png`, `ipad-03-thong-minh-hon.png`, `ipad-04-nham-gioi-hon.png` (lưới 83 dạng), `ipad-05-pha-ky-luc.png` (kết quả 0:42.51 + VÃI! từ video), `ipad-06-ngoi-den.png`. Tổng quan `stills/overview-ipad.png`. Dựng lại: `python3 stills/template/gen_ipad.py`.
- Ngôi đền: đã **làm mờ tên/email người chơi thật** ở bục và danh sách (`captures-ipad/temple-blur.png`); thẻ "Bộ não của bạn" hiện 0:41.31 (dữ liệu chép từ simulator iPhone), khác 0:42.51 trên iPad thật.
- Ảnh #2 đổi theo góp ý Huy (Home "chả có content"): dùng ảnh Huy gửi chơi bàn phím trên iPad thật (16/20, Combo ×16, 19×4); status bar 03:05/97% được thay bằng dải 09:41/100% từ khung video iPad thật → `captures-ipad/keypad-combo16.png`, mảnh `crop-combo16.png`.
- Không có Cháy Não/Leo Tháp/1v1 trên iPad (cần người chơi); thay bằng Pencil + Ngôi đền theo MATERIALS.
- Status bar: ảnh simulator ghi "09:41 Fri 30 Oct", khung từ iPad thật ghi "09:41 Th 3 9 thg 1".

## Video iPad draft 2 dọc (30/10 03:00 VN, chờ Huy duyệt)
- Huy chọn bộ iPad **dọc** và quay lại: `~/Downloads/Ipaddocfinal.mov` (50.9s, H.264 1200×1600, tiếng PCM). Ván Pencil 20/20, combo ×20, **0:42.51**, VÃI! phá kỷ lục 0:50.92, Thủ khoa.
- `app-preview-ipad-draft2.mp4`: 29.6s, 1200×1600 30fps, AAC 48k, −15.3 LUFS. Từ đếm ngược "3", 14 bậc 1.06x→2.73x, màn kết quả + VÃI! 1x (44.5–48.5s gốc), tiếng thật atempo. Script `app-preview-ipad-draft2-build.py`, poster `app-preview-ipad-draft2-poster.png`.
- Draft 1 (ngang, tối đa 3.6x) chỉ còn là lịch sử.
- **Draft 3** `app-preview-ipad-draft3.mp4` = draft 2 + tiếng `assets/sounds/vai.wav` (bản ghi thiếu tiếng VÃI!) chèn ở 27.05s lúc con dấu bắt đầu đập (khớp app: vai phát cùng lúc setRecordSlam), nền hạ còn 35% trong 1.6s như duckMusic(1600). −15.3 LUFS, peak −0.7 dBFS.

## Video iPad draft 1 (30/10 02:50 VN, đã thay bằng draft 2)
- Nguồn: Huy quay trên iPad thật qua QuickTime `~/Downloads/ipadfinal.mov` (60.1s, H.264 1600×1200 **ngang**, ~58fps VFR, có tiếng game PCM). Status bar sạch 09:41 / 100%. Ván Nước Rút viết tay bằng Pencil, 20/20, combo ×20, 0:50.92, "VÃI!" phá kỷ lục (cũ ~1:01.23), danh hiệu Thủ khoa.
- `app-preview-ipad-draft1.mp4`: 29.6s, H.264 1600×1200 30fps, AAC stereo 48k, −15.3 LUFS. Liền mạch từ đếm ngược "2", tăng tốc theo 14 bậc 1.1x→3.6x, màn kết quả + VÃI! 1x (52.8–56.7s gốc). **Tiếng thật của ván** tăng tốc bằng atempo (giữ cao độ), không ghép asset. Script: `app-preview-ipad-draft1-build.py`. Poster `app-preview-ipad-draft1-poster.png` (27.8s).
- Khung Pencil cho ảnh iPad #1: `stills/captures-ipad/pencil-29.4.png` (56×11 = 616, combo ×12), `pencil-51.8.png` (29×4 = 116, combo ×19).
- Lưu ý: video iPad là **ngang**; Apple chấp nhận 1600×1200. Ảnh iPad chụp simulator là dọc → cần chốt hướng cho bộ ảnh iPad.

## iPad (30/10 02:40 VN, đang làm)
- Huy chốt bộ 7 ảnh iPhone. iPad: Huy **muốn giữ video viết bằng Pencil** → quay trên iPad thật (TestFlight 21) qua QuickTime (Screen + Speaker = iPad), Claude dựng 1200×1600 + tăng tốc như bản 4 iPhone. Chờ file từ Huy.
- Simulator iPad Pro 13-inch (M5) `0F7CB0E5-F3D5-42CA-B189-51F3FBA38DE4`, iOS 27.0, cài bản quay; đã chép AsyncStorage từ simulator iPhone (kỷ lục 0:41.31 / 2.172 / 3.441). Gợi ý luyện tập theo thiết bị trên server nên iPad chưa có gợi ý.
- Capture `stills/captures-ipad/`: `home.png`, `catalog.png` (lưới 3 cột), `prep-nhan11.png`, `temple.png`. **Ngôi đền hiện tên/email người chơi thật trên bảng xếp hạng → không dùng nguyên màn cho App Store** (che hoặc chỉ cắt phần "Bộ não của bạn").
- Còn cần: Cháy Não / Leo Tháp / 1v1 trên iPad (cần người chơi), template 2064×2752.

## Bộ ảnh tĩnh iPhone đủ 7/7 (30/10 02:20 VN, Draft chờ Huy duyệt)
- Thêm `stills/05-dau-voi-ban.png`: trận 1v1 thật phòng 210979 trên production (simulator "Min" vs "Trang" do Huy chơi từ iPhone; Huy xác nhận "Trang" là mình). Min thắng 1–0, banner "TRANG NGU HƠN MIN". Capture `captures/versus-push.png`, `versus-result.png`. Ghi chú: phòng do lệnh chạm/gõ bị trễ tạo ra ngoài ý định; Claude dừng hỏi trước khi chơi.
- Tổng quan 7 ảnh: `stills/overview-iphone.png`. Huy đã OK bố cục khác nhau cho từng ảnh trước khi làm #5.
- Huy góp ý bộ đầu giống nhau quá → mỗi ảnh một bố cục riêng, cùng concept; xem [stills/README.md](stills/README.md) mục "Mỗi ảnh một bố cục".
- Huy chốt bố cục dải vàng + giảm chữ. Đã render 1320×2868: `stills/01-chong-thoi-nao.png`, `02-thong-minh-hon.png`, `03-nham-gioi-hon.png`, `04-pha-ky-luc.png`, `06-chay-nao.png`, `07-leo-thap.png`; tổng quan `stills/overview-iphone.png`. Dựng lại: `python3 stills/template/gen.py` (Chrome headless).
- Capture thật trên simulator (bản quay `ea49fae` stub Pencil, **nối server production** theo Huy chọn 30/10; thiết bị khách simulator đã ghi các ván Cháy Não 2.172 / Leo Tháp 3.441 / Nước Rút 0:41.31 vào production → cần gắn cờ test khi phân tích): `captures/home.png`, `prep-nhan11.png`, `suggestions.png`, `catalog.png`, `chaynao.png` (combo ×22, còn 0:06), `leothap.png` ("TẦNG 2!", combo ×9). Cháy Não/Leo Tháp do Huy chơi, Claude chụp liên tục rồi chọn khung.
- Simulator tool cần `xcode-select` trỏ Xcode.app (Huy đã chạy 30/10).

## Ảnh tĩnh iPhone: bản lai (30/10 02:05 VN, Draft)
- Huy không thích bản giấy thuần bằng bản năng lượng kiểu Block Blast. Hướng hiện tại: bố cục năng lượng trên nền vở ô ly, `stills/template/pop.css`, mẫu `stills/04-record-pop.png`. Chi tiết ở [stills/README.md](stills/README.md).

## Ảnh tĩnh iPhone: đổi hướng sang vở ô ly (30/10 01:55 VN, Draft — đã thay)
- Huy góp ý mẫu Block Blast: concept ổn nhưng không sao chép Block Blast; mỗi ảnh phải có mục đích lôi kéo; nền phải là vở ô ly trắng như app. Định vị Huy đưa ra: **đến vì chống thối não, ở lại vì thông minh hơn, phá kỷ lục, nhẩm tốt hơn**.
- Bảng 7 ảnh theo hành trình + ngôn ngữ hình mới: [stills/README.md](stills/README.md) (Draft). Template mới `stills/template/paper.css`; mẫu `stills/04-record.png` (ảnh #4 "Hôm nay nhanh hơn hôm qua."). Mẫu tối `sample-record.png` + `style.css` chỉ còn là lịch sử.

## Ảnh tĩnh iPhone kiểu Block Blast (30/10 01:40 VN, Draft — đã thay)
- Huy gửi 4 ảnh Block Blast làm mẫu phong cách: nền màu đậm có hoạ tiết, logo trên cùng, máy nghiêng, mảnh bật ra có viền phát sáng, caption to màu vàng trên dải sóng đáy.
- Template HTML/CSS `stills/template/` (palette từ `src/theme.ts`: ink #1C2A4A, vàng dạ quang #FFE45C, đỏ bút #D6362F; nền mực đậm kẻ ô ly; phím 3D bay ở góc như icon app). Render bằng Chrome headless 1320×2868: `"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --hide-scrollbars --force-device-scale-factor=1 --window-size=1320,2868 --screenshot=out.png file://…/x.html`.
- Mẫu `stills/sample-record.png` ("PHÁ KỶ LỤC") dùng capture thật từ take 2: `captures/sprint-combo19.png`, `now.png` (kết quả 0:41.31), mảnh cắt `crop-vai.png`, `crop-combo.png`. Chờ Huy duyệt phong cách.
- Chặn để chụp 7 màn còn lại: Claude cần điều hướng simulator → Huy chạy `sudo xcode-select -s /Applications/Xcode.app/Contents/Developer`. Dữ liệu dàn dựng (1v1 cần tài khoản thứ hai, Ngôi đền/Leo Tháp cần tiến độ) chưa có.

## Bước tiếp theo
1–3. ✅ Xong (xem mục trên). Nếu simulator reboot phải chạy lại `xcrun simctl status_bar booted override --time 9:41 --batteryLevel 100 --batteryState charged --cellularBars 4 --wifiBars 3`.
4. ✅ Take 2 đã quay (xem trên). Cũ: Huy chơi khách một ván chậm (~35–40s) để có kỷ lục cũ, rồi quay ván thật: `xcrun simctl io booted recordVideo --codec h264 take.mp4` (Ctrl+C để dừng sau khi "VÃI!" đứng ~2s). Chơi bằng chuột/trackpad, nhịp ~1–1.3s/câu, không dùng bot tốc độ siêu người.
5. ✅ Video iPhone chốt = draft4. Cũ: Cắt ≤30s như Take 1 (giữ đếm ngược nếu ván ≤~25s), export H.264 886×1920 30fps; chọn poster frame lúc "VÃI!" vừa chạm. Simulator 17 Pro Max ra 1320×2868 → scale về 886×1920.
6. Sau video: quay take iPad 13", chụp ảnh tĩnh theo bảng trong MATERIALS.md, làm template khung ảnh (nền giấy ô ly, caption mực đậm).
7. Cập nhật CURRENT.md khi có kết quả; không upload Apple/gửi review nếu Huy chưa cho phép.
