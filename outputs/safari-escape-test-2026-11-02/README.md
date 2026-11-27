# Trình duyệt trong app → Safari/Chrome · triển khai web 02/11/2026

03/11 — **Đã phát hành web production `cf375ab` theo lệnh mới của Huy**, cùng homescreen và lời mời v2, giữ config production. [Release, QA sau deploy và phần chưa thử](../homescreen-production-2026-11-03/README.md). Các mốc “chỉ staging/chưa production” dưới đây là lịch sử. Không đổi cấu hình mail production hoặc phát hành native.

**Đã implement và deploy staging; chưa production, chưa nghiệm thu máy thật.** [Mở staging](https://nham-practice-web-staging.up.railway.app/). Bật cho 100% người được nhận diện in-app, không có nhóm đối chứng. Hành vi theo [kế hoạch T1–T6](CODEX_PLAN.md) và [quyết định Huy](../../docs/decisions/2026-11-02-inapp-browser-escape.md).

> 02/11: staging chung đã chuyển sang bản auth **049e15b** để QA riêng theo lệnh Huy; hiện không còn runtime escape trên URL này. Feature escape **c6a9025 / codex/inapp-browser-escape-20261102** và bằng chứng deploy dưới đây vẫn giữ nguyên. Không coi link staging hiện tại là bản escape. [Bàn giao auth](../login-prototype-2026-11-02/README.md).

## Source và phát hành

- Nền production sau `git fetch`: **fa5d0fa**, mới hơn fa013a9. Không dùng checkout `game/` cũ ed17e7f.
- Feature: **c6a9025** (implementation f8ae56a + keepalive cho Android), nhánh **codex/inapp-browser-escape-20261102**, đã push. Checkout: `work/sprint-result-20261031`. Tracked tree sạch; giữ `dist-escape/` là output QA untracked của lượt này. Không đưa build output vào commit.
- Staging: **8d48930**, nhánh auto-deploy `codex/practice-staging-20261022`, tích hợp từ staging trước 1cf7665. So feature chỉ còn khác `railway.json` / `vercel.json` của staging. [Deployment cuối](staging-deployment.json); Railway **f367b412 SUCCESS** (02/11 khoảng 14:44 VN). Đợt đầu 9424694 / a784cb91 cũng SUCCESS; [bằng chứng đầu](staging-deployment-initial.json).
- Main vẫn **fa5d0fa** trong remote đã fetch. Không merge main/deploy production, không đổi domain/native/TestFlight hay cấu hình staging vào feature.
- Chi tiết triển khai: [INAPP_BROWSER_ESCAPE.md](../../work/sprint-result-20261031/docs/INAPP_BROWSER_ESCAPE.md). `APP_VERSION = 2026-11-02-inapp-escape-v1`; giữ nguyên hàm `browserGroup()`.

## Hành vi đã có

Android tạo mã chuyển rồi thử `intent://` trước khi mount AccountProvider/màn chơi; destination và fallback đều có `ac=1`. Event tự chuyển dùng keepalive vì listener pagehide chưa được game gắn ở bước này. Không chuyển được thì giữ entry tự động và vào game bình thường.

iPhone/Android fallback: chỉ mời ở ván solo đầu của mỗi lần mở trang, tối đa hai lần mở có bấm “Để sau”. Các ván sau/lần mở thứ ba dùng nút vàng. Bảng chờ lưu local/receipt và đợi hiệu ứng kỷ lục/lên bậc kết thúc rồi thêm khoảng 0,9 giây; không thay score/timer/ticket. Phối hợp overlay khảo sát, giữ safe area, dùng Button/theme/i18n của game. Cần tạo mã handoff thành công trước khi tự hiện hướng dẫn. Mất mạng có lỗi/thử lại, không âm thầm chuyển mà bỏ tiến độ.

Mã 192-bit một lần, TTL 15 phút; URL chỉ có mã `h`, không có visitor/user ID hay cookie/token dài hạn. Giữ query có sẵn và history state. Bên đích nhận tiến độ trước khi tải owner/mastery và phát ticket; nhận xong xóa `h`. Không hiện bảng ở Safari/Chrome thường hoặc bên đích đã chuyển.

## T4 mang được gì và còn giới hạn gì

| Phần tiến độ | Hiện trạng |
| --- | --- |
| Owner khách và lịch sử solo server | Khôi phục cùng guest HttpOnly cookie; gộp các guest ticket của trình duyệt đích vào source. Staging đã giữ đủ 3 ván của hai guest khác nhau. |
| Bậc/PB Nước Rút được server xác nhận | Dùng claimMastery hiện có, giữ bậc/completion cao hơn và best theo luật/bậc. Staging nguồn bậc 2 + đích bậc 1 → bậc 2. Cache mastery tải lại theo owner. |
| Tiến độ luyện server | Dùng claimTraining hiện có: completions, saved work/session, exposures và evidence/lịch sử. Unit HTTP/SQLite đã gộp source/destination; chưa chơi trọn bài luyện xuyên hai app thật. |
| PB local, ghost, danh hiệu, nhật ký ván khách | Allowlist PB theo luật/mode, PB bậc cao, ghost gắn PB, best title, guest pending/saved archive. PB lấy tốt hơn; không đưa queue tài khoản vào capsule. |
| Luyện local và review | Gộp attempts/matches theo ID, tránh trùng. |
| Summary kết quả, NQ local, hành trình Zen cũ | Giữ phần phát triển hơn; summary dùng max lượt/chức danh và ưu tiên last/stale của đích. Không cộng hai NQ hoặc dựng số lượt tổng giả từ aggregate thiếu ID. Actual run archives vẫn giữ. |
| Danh tính đo lường | Lưu cặp visitor nguồn/đích trong `escape_redemptions`, whitelist analytics export riêng. Chưa sửa ngầm công thức D1 của report cũ; phân tích phải resolve cặp này. |
| Phiên đăng nhập | Không chuyển phiên tài khoản. Đích đã đăng nhập thì nhận guest bằng claim vào chính tài khoản đích, giữ session; unit PASS. |
| Phòng/credential multiplayer đang mở; lịch sử multiplayer riêng ở owner đích | Không chuyển/gộp trong đợt solo này. Không đổi rule/identity/ticket của trận. |

Capsule đang ở RAM server: restart/deploy làm mã chưa đổi mất hiệu lực; lấy mã mới từ source. Topology hiện tại một process; nhiều replica cần kho capsule chung. Snapshot tối đa **1,2 MB UTF-8**, pool **64 MB / 10.000 mã**; vượt giới hạn thì báo lỗi và giữ source, không cắt lịch sử âm thầm. Nếu storage đích lỗi giữa chừng, receipt local cho phép retry mà không đổi mã lần hai. Nếu HTTP response mất trước khi nhận receipt hoặc storage không ghi được, có thể phải lấy mã mới từ source. Đây là giới hạn kỹ thuật còn lại, chưa gọi là chuyển được mọi archive bất kể dung lượng.

## Kiểm thử có bằng chứng

- **PASS** [unit + HTTP/SQLite handoff](handoff-test.log): UA Threads/Instagram/FB/Zalo/TikTok/LINE/WebView/Safari/Chrome/CriOS/FxiOS/iPad; query, duplicate query, automatic entry, guard ac, giới hạn hai lần; PB/ghost/history merge; expiry/reuse; cookie/owner; destination đã đăng nhập; whitelist tracking/source/elapsed.
- **PASS** [client module thật](client-test.log): native/browser thường không gọi escape; storage bị chặn vẫn vào web; Android early intent/fallback/create-failure giữ automatic entry; counter theo lần mở, navigation-safe tracking; khôi phục receipt khi ghi local dở, không redeem mã đã dùng lại.
- **PASS** TS app/server, staging export, [i18n 248 render VI/EN](i18n-ui.log), [Docker production](package-production.log) và [Docker staging](package-staging.log) 133 runtime dependencies. [Design detector](design-detector.json) `[]`.
- Full regression ban đầu: **132 PASS / 5 FAIL**, [log đầy đủ](regression.log). Lỗi i18n-ui mới là mock resolver chưa nhận import API của module mới, **đã sửa harness và rerun PASS**. Suite escape-client thêm sau runner, PASS riêng. Bốn lỗi cũ còn: `tower-client` (mock Platform), `tower-screen-qa` (mock process), `practice-client` (mock Platform), `copy` (chuỗi thư viện cũ). Đã có cùng bốn nhóm ở release trước; không gọi full suite xanh. Các suite engine/referee/replay/67/native có trong lượt full đã PASS. Các sửa cuối chạy focused/client/TS/i18n/export; không tuyên bố đã rerun toàn bộ sau mỗi chỉnh nhỏ.
- **PASS browser thật, UA mô phỏng trong HTML proxy QA riêng**: bảng Safari sau ván đầu, PB trong tiêu đề; VI/EN ở **375×812 / 1280×900**, không tràn ngang. Chơi bằng nút/phím UI thật, lưu ván khách. Ở EN có phá PB và lên bậc 2, bảng xuất hiện sau ăn mừng. Bấm “Để sau” ở hai lần mở; lần mở thứ ba Android fallback chỉ có chip, bấm chip mới hiện bảng Chrome. Ảnh [VI375](web-375-vi.jpg), [VI1280](web-1280-vi.jpg), [EN375](web-375-en.jpg), [EN1280](web-1280-en.jpg), [Android fallback EN/reduced motion](android-fallback-375-en-reduced.jpg). Reduced motion mô phỏng bằng matchMedia ở proxy, dùng adapter animation chung; chưa đo FPS thiết bị. Không có tham số preview vượt UA được đưa vào build production.
- **PASS browser hai storage origin độc lập localhost/127.0.0.1**: source PB **0:38.29**, Safari đích mô phỏng nhận cùng PB và tiến độ **1/2**, xóa h/giữ attribution. [Ảnh đích](handoff-destination-1280.jpg). Đây là browser test, không phải Safari iPhone thật.
- **PASS staging HTTP lúc 14:39:54 VN**, bản đầu 9424694 (server handoff giống bản cuối): tạo ba replay khách giả, nguồn đạt bậc 2 + đích bậc 1 → sau đổi bậc 2, guest history 3, cùng owner, mã dùng lại **410**, PB local tốt hơn được giữ. [Aggregate evidence](staging-handoff-qa.json), [script](staging-handoff-qa.mts). Dữ liệu giả tạo riêng, không sửa người chơi có sẵn/production. Không ghi cookie/visitor ID/raw player records vào báo cáo.
- **PASS staging browser thường**: Home 375/1280 tải được, không hiện bảng; [375](staging-home-375.jpg), [1280](staging-home-1280.jpg). Giữ profile guest có sẵn, không đăng nhập/chơi/reset profile đó. Sau reload final có trạng thái checking tạm; console error lấy mẫu `[]`, không suy rằng toàn rollout không có lỗi.
- **PASS bản cuối lúc 14:46:38 VN**, [bundle/health](staging-final-verification.json): HTML/bundle 200, bundle `f2c5739f` khớp byte export c6a9025, DB ready+writable/error null. Browser reload cuối đã về Sign in/guest sau trạng thái checking; [ảnh cuối](staging-final-home.jpg). Có một lần tải bundle bằng Python bị ngắt giữa chừng trong đợt kiểm tra cuối, đã retry; không xóa lỗi quan sát này khỏi báo cáo.

## Máy thật và điểm tiếp tục trước production

| Máy/app | Staging hiện tại |
| --- | --- |
| iPhone + Threads: sau ván đầu, menu ⋯, mở Safari, chuyển owner/PB/bậc | **Chưa thử.** iPhone Mirroring hiện “Unlock Your iPhone”; không truy cập được menu app. |
| Tên nút bước 2 của Threads iOS + ảnh | **Chưa xác nhận.** “Mở trong trình duyệt” / “Open in browser” vẫn là copy tạm cho staging. |
| iPhone + Instagram / Zalo | **Chưa thử.** |
| Android + Threads: tự mở Chrome và fallback không mở được | **Chưa thử máy thật.** Logic intent/guard/fallback đã unit; giao diện fallback đã browser QA. |
| Phiên bản iOS / Android / Threads | **Chưa thu được.** Không thay bằng số version trong UA mô phỏng. |

Điểm tiếp tục: mở khóa iPhone và mở link staging **từ trong Threads**, hoàn thành một ván solo; chụp menu, đổi Safari rồi đối chiếu PB/bậc/lịch sử. Làm tiếp Instagram/Zalo và Android/Threads (cả có/không Chrome), ghi đúng OS/app versions. Review [bản copy tiếng Anh](EN_COPY.md). Sau khi có kết quả máy thật và lệnh riêng Huy mới xét production; khi bật production phải ghi mốc giờ VN để so trước/sau và nhóm Safari/Chrome cùng kỳ. Chưa có mốc bật production trong đợt này. Repo prototype công khai cũ còn giữ, chưa xóa.

---

Phần dưới là nhật ký tham chiếu **trước triển khai**, không thay trạng thái staging ở trên.

## Nhật ký prototype và thử nghiệm trước triển khai

Trạng thái: **đã host trên GitHub Pages theo đồng ý của Huy (02/11)**: https://vuaquochuy-ops.github.io/nham-nhanh-escape-test/ (repo công khai `vuaquochuy-ops/nham-nhanh-escape-test`, chỉ chứa `index.html`; xóa repo sau khi test). Chưa có kết quả thử máy thật. Không đụng code game, production hay app chờ duyệt.

## Mục đích

Kiểm tra trên máy thật xem từ trình duyệt trong app (Threads, Instagram, Zalo, Messenger) có đưa người chơi sang Safari/Chrome được không, trước khi đưa nút này vào game. Bối cảnh: người mobile đến từ link Threads mở trong trình duyệt của app trên iPhone có D1 3,4%, mở bằng Safari 22,8% ([phân tích](../product-health-2026-11-02/README.md)).

## Trang làm gì

`index.html` là một file tĩnh, không tải tài nguyên ngoài, không gửi dữ liệu đi đâu.

- Nhận diện thiết bị, app đang mở (Threads qua token `Barcelona`, Instagram, Facebook/Messenger, Zalo, TikTok, LINE, WebView Android `; wv)`) và nhóm `browser` mà game sẽ ghi (cùng quy tắc `browserGroup()` ở `game/src/account/track.ts`).
- iPhone: nút **Mở bằng Safari** chuyển tới `x-safari-https://<cùng trang>?from=inapp&t=<mã>`.
- Android: nút **Mở bằng Chrome** dùng `intent://…;package=com.android.chrome;S.browser_fallback_url=…`.
- Thêm `?auto=1` vào link để thử tự chuyển ngay khi vào trang (so với bấm nút).
- Sau 2 giây nếu trang vẫn hiển thị, hiện hướng dẫn thủ công (menu ⋯ → mở trong trình duyệt).
- Khi Safari/Chrome mở trang với `from=inapp`, khung trạng thái chuyển xanh và hiện **mã chuyển** giống mã ở trang trước: đây là mô phỏng việc mang tiến độ khách sang trình duyệt mới.
- Phần "Ghi kết quả" tạo đoạn text (gồm user agent) để sao chép gửi lại.

## Cách host (cần Huy làm hoặc cho phép)

Trang phải chạy trên một địa chỉ `https` thật; artifact/file local không thử được.

1. Nhanh nhất: kéo thả thư mục này vào Netlify Drop (app.netlify.com/drop) để có link tạm.
2. Gần với thật nhất: tạo project Vercel tĩnh riêng, gắn `test.nhamnhanh.com`. Không đặt vào `game-web/public` vì sẽ đi kèm deploy production.

## Kịch bản thử

Gửi link vào nơi chỉ mình thấy (bài Threads giới hạn người xem, hoặc tạm đặt ở bio), rồi trên máy thật:

| # | Máy | App | Link | Ghi |
| --- | --- | --- | --- | --- |
| 1 | iPhone | Threads | thường, bấm nút Safari | có hộp hỏi? mở đúng trang? mã chuyển khớp? |
| 2 | iPhone | Threads | `?auto=1` | tự chuyển có bị chặn không |
| 3 | iPhone | Instagram / Zalo / Messenger | thường | so với Threads |
| 4 | Android | Threads | thường, bấm nút Chrome | |
| 5 | Android | Threads | `?auto=1` | |

Mỗi lần bấm "Sao chép kết quả" và dán vào chat. Ghi cả phiên bản iOS và Threads.

## Quyết định sau khi thử

- Nút Safari chạy trên Threads iPhone → đưa nút vào game sau ván đầu, kèm mã chuyển tiến độ thật và tracking (hiện nhắc / bấm / mở thành công).
- Không chạy → dùng hướng dẫn thủ công có mũi tên chỉ menu, chụp lại đúng giao diện Threads hiện tại.
- Android chạy tự động → có thể tự chuyển ngay, nhưng vẫn nên đo tỷ lệ bỏ trang.

## Kết quả thử máy thật

- **02/11 11:40 · iPhone · Threads (link gửi qua tin nhắn):** trang nhận đúng "trình duyệt trong Threads", game xếp nhóm `other` → xác nhận nhóm D1 3,4% là trình duyệt trong app Threads trên iPhone. Bấm "Mở bằng Safari" (`x-safari-https`, bấm nút): **không có gì xảy ra**, không có hộp hỏi; trang hiện hướng dẫn thủ công sau 2s. Phiên bản iOS/Threads chưa ghi.
- **02/11 · thêm vào trang:** lớp hướng dẫn mở Safari thủ công (mũi tên chỉ ⋯, mã chuyển gắn sẵn vào URL bằng `history.replaceState`), bộ đếm lần mở (kiểm tra Threads giữ localStorage), và nút thử link riêng của app (`zalo://`, `instagram://`) + link App Store để xem Threads có cho chuyển sang app khác không. Quảng cáo Xanh SM mở thẳng app vì là quảng cáo Meta đích app có deep link; bài đăng/link thường không có đường này.

## Prototype nhắc mở Safari sau ván đầu (Draft, theo yêu cầu Huy 02/11)

`prototype/index.html`, host tại https://vuaquochuy-ops.github.io/nham-nhanh-escape-test/prototype/ (thêm `?preview=inapp` để xem lớp nhắc trên máy tính).

- Ván Nước Rút rút gọn 10 câu (mốc thử 22s), bàn phím kiểu máy tính, sai +2s, bỏ +3s; giao diện theo `game/src/theme.ts`.
- Lớp nhắc **chỉ hiện sau khi xong ván đầu**, chỉ trong trình duyệt trong app, ~0,9s sau màn kết quả. Nội dung nhấn 2 lợi ích: lưu kỷ lục/bậc và chơi mượt hơn; 2 bước bấm ⋯ → Mở trong trình duyệt; mũi tên chỉ ⋯; dự phòng sao chép link; "Để sau" → nút vàng "Lưu kỷ lục: mở bằng Safari" ở màn kết quả các ván sau.
- Kỷ lục gắn vào URL (`?pb=`) sau mỗi ván; khi mở trong Safari, trang nhận kỷ lục và hiện "Đã lưu kỷ lục … sang Safari". Prototype không lưu lên máy chủ; bản thật cần mã chuyển một lần do server cấp để mang cả bậc/lịch sử.
- Đã chơi thử tự động ở khổ 375px trong browser pane: lớp nhắc hiện đúng sau ván, nhận kỷ lục qua URL đúng. Chưa thử trong Threads trên iPhone thật; tên nút trong menu ⋯ vẫn là phỏng đoán.
- **02/11 12:18 · Huy thử trên iPhone/Threads:** luồng ổn; yêu cầu tiêu đề mở đầu bằng "Chơi trên Safari để…" → đổi thành "Chơi trên Safari để giữ kỷ lục X" (nút vàng cũng đổi theo). Thêm giới hạn: mỗi lần mở trong app, bảng hiện sau ván đầu; đã bấm "Để sau" ở 2 lần mở thì từ lần thứ 3 chỉ còn nút vàng ở màn kết quả. Bộ đếm lưu trong bộ nhớ của trình duyệt Threads; chưa xác nhận Threads giữ bộ nhớ này giữa các lần mở.
- **02/11 · Android:** trình duyệt trong app trên Android tự chuyển sang Chrome ngay khi vào (`intent://…;package=com.android.chrome`, fallback quay lại trang với `ac=1` để không lặp). Nếu không chuyển được, bảng nhắc sau ván đầu dùng chữ Android ("Chơi trên Chrome…", ⋮ → Mở trong Chrome). Tham số sẵn có của link (ví dụ `?link=thread123`) được giữ khi chuyển; đã kiểm tra bằng `?preview=android` trên browser pane. Chưa thử Android thật.

### Bổ sung QA máy thật 02/11 22:48 VN (bản tích hợp homescreen)

Staging587cf55/featurehomescreen3f00aa2 cóescape+auth+homescreen. iPhone13ProMax/iOS26.5; ThreadsUA Barcelona450.0.0.31.61. VánsolođầuBlitz29điểm→bảngSafarihiện; create20022:47:01VN. Ảnh và trạng tháitiếp tại [báo cáo homescreen](../homescreen-icon-2026-11-02/IMPLEMENTATION_STATUS.md), [menuThreads thực](../homescreen-icon-2026-11-02/qa/iphone-threads-menu.jpg). MenuEN là “Open in external browser”; chưa menuVI. Mirroring chạm mụcngoàiappchỉthấymenuđóng, chờthửtrựctiếp, chưaRedeemPASS. Android chưa cóthiếtbị. Chưa production.

23:00VN cập nhật: Huy bấm trực tiếp “Open in external browser” đã mởSafari; escape redeem20022:51:01VN, PBblitz29 được gộp vượt14 cũ, giữ sprint155400ms/bậc1. ThêmiconQA5 từSafari, homescreen redeem20022:58:15/C8xanh/PB29 đúng. Luồng iPhone PASS phạmvi PB/bậc; historycountUI/video/Android và menuVI còn thiếu. Không production.
